import { AppError } from "@foundry/api";
import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import type { Container } from "../../container";

/** What every tool needs: the server to add them to, the app's use cases, and the person the agent acts as. */
export type Tools = {
  server: McpServer;
  env: Env;
  userId: string;
  app: () => Promise<Container>;
};

/** The book in a tool's input. Every book tool takes it. */
export const inBook = { bookId: z.string().describe("The book's id, from list_books.") };

/** Read-only tools say so, so that clients can run them without asking. */
export const read = { readOnlyHint: true };

/** The book, if the person is in it. Someone who is not is told it does not exist, as in the app. */
export async function memberBook(container: Container, userId: string, bookId: string) {
  const book = await container.books.findFor(userId, bookId);
  if (!book) throw new AppError("not_found", "This book does not exist.");
  return book;
}

/** The person as a user, for the use cases that need their name or whether their email is confirmed. */
export async function userOf(container: Container, userId: string) {
  const user = await container.users.find(userId);
  if (!user) throw new AppError("not_found", "This account no longer exists.");
  return user;
}

/** Money is whole numbers of the smallest unit, and dates are YYYY-MM-DD. Said once, in every tool that takes them. */
export const UNITS = "Money is a whole number in the smallest unit: 25050 is ₹250.50 or $250.50. Dates are YYYY-MM-DD.";
