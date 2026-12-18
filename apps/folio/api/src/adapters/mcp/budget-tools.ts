import { budgetSchema } from "@folio/shared";
import { answer } from "@foundry/mcp";
import { z } from "zod";
import { inBook, memberBook, read, type Tools } from "./context";

/** Budgets: the limits on a book, or on a category, person or tag, for each period. */
export function budgetTools({ server, userId, app }: Tools) {
  server.registerTool(
    "set_budget",
    {
      description:
        "Sets a budget, or changes it if its target has one. `kind` is overall (the whole book), category, person (what they paid) or tag, with `name` for the last two (a person is by `personId`). `amount` is in the smallest unit, and `alertAt` lists the percentages at which the payer is emailed, such as [80, 100]. Gives the book's budgets.",
      inputSchema: z.object({ ...inBook, budget: budgetSchema }),
    },
    ({ bookId, budget }) =>
      answer(async () => {
        const container = await app();
        await memberBook(container, userId, bookId);
        await container.setBudget.execute(bookId, budget);
        return container.budgets.list(bookId);
      }),
  );

  server.registerTool(
    "delete_budget",
    {
      description: "Removes a budget. `targetId` is from get_book.",
      inputSchema: z.object({ ...inBook, targetId: z.string().describe("The budget's targetId, from get_book.") }),
      annotations: { destructiveHint: true },
    },
    ({ bookId, targetId }) =>
      answer(async () => {
        const container = await app();
        await memberBook(container, userId, bookId);
        await container.budgets.remove(bookId, targetId);
      }),
  );
}
