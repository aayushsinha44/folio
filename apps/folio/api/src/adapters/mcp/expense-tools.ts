import { expenseImportSchema, expenseQuerySchema, expenseSchema } from "@folio/shared";
import { AppError } from "@foundry/api";
import { answer } from "@foundry/mcp";
import { z } from "zod";
import { type Container } from "../../container";
import { inBook, memberBook, read, type Tools, UNITS } from "./context";

const expenseId = { expenseId: z.string().describe("The expense's id, from list_expenses.") };
const PAYER = "`paidBy` is the id of the person who paid, from get_book.";

/** Saves an expense as the person, and answers with it as it now is. */
async function save(container: Container, bookId: string, userId: string, input: z.infer<typeof expenseSchema>, id?: string) {
  const saved = await container.saveExpense.execute({ bookId, userId, expenseId: id }, input);
  return container.expenses.find(bookId, saved.id);
}

/** Expenses of a book: list, read, add, change, delete, and import from a list. */
export function expenseTools({ server, userId, app }: Tools) {
  server.registerTool(
    "list_expenses",
    {
      description:
        `Expenses, newest first, 100 a page (pass \`after\` as the last id for the next page). Filter by dates, \`paidBy\`, \`category\` or \`tag\`. Gives the count and totals of everything that matches. ${UNITS}`,
      inputSchema: z.object({ ...inBook, ...expenseQuerySchema.shape }),
      annotations: read,
    },
    ({ bookId, ...query }) =>
      answer(async () => {
        const container = await app();
        await memberBook(container, userId, bookId);
        return container.listExpenses.execute(bookId, query);
      }),
  );

  server.registerTool(
    "get_expense",
    { description: "One expense.", inputSchema: z.object({ ...inBook, ...expenseId }), annotations: read },
    ({ bookId, expenseId }) =>
      answer(async () => {
        const container = await app();
        await memberBook(container, userId, bookId);
        return found(await container.expenses.find(bookId, expenseId));
      }),
  );

  server.registerTool(
    "add_expense",
    {
      description: `Records an expense. Its category and tags are created if the book does not have them. ${PAYER} ${UNITS}`,
      inputSchema: z.object({ ...inBook, ...expenseSchema.shape }),
    },
    ({ bookId, ...input }) =>
      answer(async () => {
        const container = await app();
        await memberBook(container, userId, bookId);
        return save(container, bookId, userId, input);
      }),
  );

  server.registerTool(
    "update_expense",
    {
      description: `Changes an expense. Anything left out stays. ${PAYER} ${UNITS}`,
      inputSchema: z.object({ ...inBook, ...expenseId, ...expenseSchema.partial().shape }),
      annotations: { idempotentHint: true },
    },
    ({ bookId, expenseId: id, ...changes }) =>
      answer(async () => {
        const container = await app();
        await memberBook(container, userId, bookId);
        const { name, amount, category, tags, paidBy, date } = found(await container.expenses.find(bookId, id));
        return save(container, bookId, userId, { name, amount, category, tags, paidBy, date, ...changes }, id);
      }),
  );

  server.registerTool(
    "delete_expense",
    { description: "Deletes an expense.", inputSchema: z.object({ ...inBook, ...expenseId }), annotations: { destructiveHint: true } },
    ({ bookId, expenseId }) =>
      answer(async () => {
        const container = await app();
        await memberBook(container, userId, bookId);
        await container.expenses.remove(bookId, expenseId);
      }),
  );

  server.registerTool(
    "import_expenses",
    {
      description: `Adds up to 2000 expenses at once, skipping any the book already has, as a file import does. Here \`paidBy\` is the person's name, and people, categories and tags the book lacks are added. ${UNITS}`,
      inputSchema: z.object({ ...inBook, ...expenseImportSchema.shape }),
    },
    ({ bookId, expenses }) =>
      answer(async () => {
        const container = await app();
        await memberBook(container, userId, bookId);
        return container.importExpenses.execute(bookId, userId, expenses);
      }),
  );
}

function found<T>(expense: T | undefined): T {
  if (!expense) throw new AppError("not_found", "This expense no longer exists.");
  return expense;
}
