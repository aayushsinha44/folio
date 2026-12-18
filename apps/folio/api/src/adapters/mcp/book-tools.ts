import { bookChangesSchema, bookSettingsSchema, dateRangeSchema, newBookSchema } from "@folio/shared";
import { answer } from "@foundry/mcp";
import { z } from "zod";
import { inBook, memberBook, read, type Tools, userOf, UNITS } from "./context";

/** Books: the list, one with everything in it, and the changes to it. */
export function bookTools({ server, userId, app }: Tools) {
  server.registerTool(
    "list_books",
    { description: "The books the person is in, oldest first.", annotations: read },
    () => answer(async () => (await app()).books.listFor(userId)),
  );

  server.registerTool(
    "get_book",
    {
      description:
        "One book, with its people (each with an id, to pay with or to remove), categories, tags and budgets (each with a targetId). Use these ids in the other tools.",
      inputSchema: z.object(inBook),
      annotations: read,
    },
    ({ bookId }) =>
      answer(async () => {
        const container = await app();
        return container.getBookDetails.execute(await memberBook(container, userId, bookId));
      }),
  );

  server.registerTool(
    "create_book",
    {
      description: `Makes a book, in which the person is the admin. ${UNITS} \`budget\` is for the whole book, or null for none.`,
      inputSchema: newBookSchema,
    },
    (input) =>
      answer(async () => {
        const container = await app();
        return container.createBook.execute(await userOf(container, userId), input);
      }),
  );

  server.registerTool(
    "update_book",
    {
      description: "Renames a book or changes its period (none, weekly, monthly, quarterly or yearly). Anything left out stays. The currency cannot change.",
      inputSchema: z.object({ ...inBook, ...bookChangesSchema.partial().shape }),
      annotations: { idempotentHint: true },
    },
    ({ bookId, name, period }) =>
      answer(async () => {
        const container = await app();
        const book = await memberBook(container, userId, bookId);
        const next = { ...book, name: name ?? book.name, period: period ?? book.period };
        await container.books.update(bookId, { name: next.name, period: next.period });
        return container.getBookDetails.execute(next);
      }),
  );

  server.registerTool(
    "delete_book",
    {
      description: "Deletes a book and every expense, person and budget in it. Only the admin who made the book can.",
      inputSchema: z.object(inBook),
      annotations: { destructiveHint: true },
    },
    ({ bookId }) =>
      answer(async () => {
        const container = await app();
        await container.deleteBook.execute(await memberBook(container, userId, bookId));
      }),
  );

  server.registerTool(
    "get_report",
    {
      description: `Totals of the expenses between two dates (both optional, all time without them), by person, category and tag. ${UNITS}`,
      inputSchema: z.object({ ...inBook, ...dateRangeSchema.shape }),
      annotations: read,
    },
    ({ bookId, from, to }) =>
      answer(async () => {
        const container = await app();
        await memberBook(container, userId, bookId);
        return container.getReport.execute(bookId, { from, to });
      }),
  );

  server.registerTool(
    "import_settings",
    {
      description:
        "Applies a settings file, as the app exports it (name, period, people, categories, tags and budgets). It only adds what is missing and never removes anything. The currency must match the book's.",
      inputSchema: z.object({ ...inBook, settings: bookSettingsSchema }),
    },
    ({ bookId, settings }) =>
      answer(async () => {
        const container = await app();
        await container.importSettings.execute(await memberBook(container, userId, bookId), settings);
        // Read again, as the names and period may have changed.
        return container.getBookDetails.execute(await memberBook(container, userId, bookId));
      }),
  );
}
