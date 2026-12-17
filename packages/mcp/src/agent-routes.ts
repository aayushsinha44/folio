import type { OAuthHelpers } from "@cloudflare/workers-oauth-provider";
import { type Context, type Env, Hono } from "hono";

/** An agent the person allowed in, until its access ends or they disconnect it. */
export type ConnectedAgent = { id: string; name: string; connectedAt: number; expiresAt: number | null };

const helpers = (c: Context) => (c.env as { OAUTH_PROVIDER: OAuthHelpers }).OAUTH_PROVIDER;

/**
 * The agents the signed-in person has connected: GET lists them, newest first, and DELETE `/:id`
 * disconnects one, which ends its tokens at once. `userIdOf` reads the person's id, as in `consentRoutes`.
 */
export function agentRoutes<E extends Env>(userIdOf: (c: Context) => string) {
  return new Hono<E>()
    .get("/", async (c) => {
      const oauth = helpers(c);
      const userId = userIdOf(c);
      const grants = [];
      let cursor: string | undefined;
      do {
        const page = await oauth.listUserGrants(userId, { cursor });
        grants.push(...page.items);
        cursor = page.cursor;
      } while (cursor);

      const agents: ConnectedAgent[] = await Promise.all(
        grants.map(async (grant) => ({
          id: grant.id,
          name: (await oauth.lookupClient(grant.clientId))?.clientName ?? "An agent that is no longer registered",
          // Seconds in the library, milliseconds here, as in the rest of the app.
          connectedAt: grant.createdAt * 1000,
          expiresAt: grant.expiresAt ? grant.expiresAt * 1000 : null,
        })),
      );
      return c.json(agents.sort((a, b) => b.connectedAt - a.connectedAt));
    })
    .delete("/:id", async (c) => {
      await helpers(c).revokeGrant(c.req.param("id"), userIdOf(c));
      return c.body(null, 204);
    });
}
