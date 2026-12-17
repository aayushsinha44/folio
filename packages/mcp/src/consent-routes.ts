import { AuthorizationError, type OAuthHelpers } from "@cloudflare/workers-oauth-provider";
import { zValidator } from "@hono/zod-validator";
import { type Context, type Env, Hono } from "hono";
import { z } from "zod";
import type { McpUser } from "./mcp-worker";

/** What the consent page shows: who is asking, where the access goes, and the handle to answer with. */
export type ConsentRequest = {
  clientName: string;
  clientDomain: string | null;
  /** Where the browser goes back to, with the access. The page must show it. */
  redirectHost: string;
  /** The access goes to a program on this computer, which any local program could be. The page warns. */
  redirectIsLoopback: boolean;
  handle: string;
};

/** Sends the cookies the library set, which tie the answer to this browser. */
function withCookies(response: Response, headers: Headers) {
  for (const cookie of headers.getSetCookie()) response.headers.append("Set-Cookie", cookie);
  return response;
}

const helpers = (c: Context) => (c.env as { OAUTH_PROVIDER: OAuthHelpers }).OAUTH_PROVIDER;

/** A request that cannot go on: back to the client with the error if it is known, or a message. */
function refused(c: Context, error: unknown) {
  if (!(error instanceof AuthorizationError)) throw error;
  if (error.redirectTo) return c.json({ redirectTo: error.redirectTo });
  return c.json({ message: error.description }, 400);
}

/**
 * The API behind an app's `/authorize` page, for a signed-in user. GET, with the page's own query,
 * describes the request. POST answers it: approving gives the agent access to `userIdOf(c)`'s account,
 * and either way returns where to send the browser. `userIdOf` reads the signed-in user's id, which the
 * app's own middleware has set.
 */
export function consentRoutes<E extends Env>(userIdOf: (c: Context) => string) {
  return new Hono<E>()
    .get("/", async (c) => {
      try {
        const oauth = helpers(c);
        const request = await oauth.parseAuthRequest(c.req.raw);
        const details = await oauth.describeConsent(request);
        const consent = await oauth.beginConsent(request);
        const body: ConsentRequest = {
          clientName: details.clientName,
          clientDomain: details.clientDomain ?? null,
          redirectHost: details.redirectHost,
          redirectIsLoopback: details.redirectIsLoopback,
          handle: consent.handle,
        };
        return withCookies(c.json(body), consent.headers);
      } catch (error) {
        return refused(c, error);
      }
    })
    .post("/", zValidator("json", z.object({ handle: z.string().min(1), approve: z.boolean() })), async (c) => {
      const { handle, approve } = c.req.valid("json");
      const oauth = helpers(c);
      try {
        if (!approve) {
          const denied = await oauth.denyConsent(c.req.raw, handle);
          return withCookies(c.json({ redirectTo: denied.redirectTo }), denied.headers);
        }
        const approved = await oauth.approveConsent(c.req.raw, handle);
        const props: McpUser = { userId: userIdOf(c) };
        const { redirectTo } = await oauth.completeAuthorization({
          request: approved.request,
          userId: props.userId,
          metadata: {},
          scope: approved.request.scope,
          props,
        });
        return withCookies(c.json({ redirectTo }), approved.headers);
      } catch (error) {
        return refused(c, error);
      }
    });
}
