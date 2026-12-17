import OAuthProvider from "@cloudflare/workers-oauth-provider";
import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";

/** What a token carries to the MCP tools: the user who allowed the agent in. */
export type McpUser = { userId: string };

/** A Worker's execution context: the one the OAuth library takes, which is the app's own from `wrangler types`. */
type Context = Parameters<OAuthProvider["fetch"]>[2];

type Fetcher<Env> = { fetch(request: Request, env: Env, ctx: Context): Response | Promise<Response> };

type Options<Env> = {
  /** The app's name, shown to agents and on the consent page. */
  name: string;
  version: string;
  /** The app's own Worker, for everything that is not MCP or OAuth: its API and the consent page's calls. */
  app: Fetcher<Env>;
  /** Adds the app's tools to a fresh server, made for each request, acting as `user`. */
  tools: (server: McpServer, env: Env, user: McpUser) => void;
};

/** The paths an MCP client and the browser reach. The web Worker passes them on to the API Worker. */
export const MCP_PATHS = { mcp: "/mcp", authorize: "/authorize", token: "/oauth/token", register: "/oauth/register" };

/**
 * Wraps an app's API Worker with an MCP server that agents sign in to through the browser, with OAuth:
 * `/mcp` for the tools, `/oauth/token` and `/oauth/register` for clients, and discovery under
 * `/.well-known/`. A client registers, sends the person to the app's `/authorize` page (see
 * `consentRoutes`), and gets a token for their account. Grants are kept in the `OAUTH_KV` namespace.
 * Everything else goes to `app`.
 */
export function withMcp<Env extends { OAUTH_KV: unknown }>({ name, version, app, tools }: Options<Env>) {
  const mcp = {
    fetch: (request: Request, env: Env, ctx: Context) => {
      // The provider has checked the token, and puts the grant's props on the context.
      const user = (ctx as { props: McpUser }).props;
      const handler = createMcpHandler(() => {
        const server = new McpServer({ name, version });
        tools(server, env, user);
        return server;
      });
      return handler.fetch(request);
    },
  };

  // One provider for each address the app is reached at, which is one in production.
  const providers = new Map<string, OAuthProvider<Env>>();
  const providerFor = (origin: string) => {
    if (!providers.has(origin)) {
      providers.set(
        origin,
        new OAuthProvider<Env>({
          apiRoute: MCP_PATHS.mcp,
          apiHandler: mcp,
          defaultHandler: app,
          authorizeEndpoint: MCP_PATHS.authorize,
          tokenEndpoint: MCP_PATHS.token,
          clientRegistrationEndpoint: MCP_PATHS.register,
          // Tokens are bound to the address the client connects to, which is the app's own.
          resourceMetadata: { resource: `${origin}${MCP_PATHS.mcp}`, resource_name: name },
        }),
      );
    }
    return providers.get(origin)!;
  };

  // The provider puts its helpers on `env`, once. A copy each time keeps them those of this request's provider.
  return (request: Request, env: Env, ctx: Context) =>
    providerFor(new URL(request.url).origin).fetch(request, { ...env }, ctx);
}
