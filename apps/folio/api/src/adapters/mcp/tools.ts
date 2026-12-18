import type { McpServer } from "@modelcontextprotocol/server";
import type { McpUser } from "@foundry/mcp";
import { createContainer } from "../../container";
import { bookTools } from "./book-tools";
import { budgetTools } from "./budget-tools";
import { expenseTools } from "./expense-tools";
import { peopleTools } from "./people-tools";

/**
 * Folio's tools for agents, acting as the user who allowed them in. They call the same use cases as the
 * app, so the same rules hold: only books the person is in, and the admin alone deletes a book.
 */
export function folioTools(server: McpServer, env: Env, { userId }: McpUser) {
  let made: ReturnType<typeof createContainer> | undefined;
  const app = () => (made ??= createContainer(env, env.APP_URL));
  const tools = { server, env, userId, app };

  bookTools(tools);
  expenseTools(tools);
  budgetTools(tools);
  peopleTools(tools);
}
