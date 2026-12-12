import { createAuth } from "./adapters/auth/auth";
import { createDb } from "./adapters/db/db";
import { DrizzleBookRepository } from "./adapters/db/drizzle-book-repository";
import { DrizzleExpenseRepository } from "./adapters/db/drizzle-expense-repository";
import { DrizzleInviteRepository } from "./adapters/db/drizzle-invite-repository";
import { DrizzleLabelRepository } from "./adapters/db/drizzle-label-repository";
import { AcceptInvite } from "./application/accept-invite";
import { CancelInvite } from "./application/cancel-invite";
import { CreateBook } from "./application/create-book";
import { GetBookDetails } from "./application/get-book-details";
import { GetReport } from "./application/get-report";
import { InvitePerson } from "./application/invite-person";
import { SaveExpense } from "./application/save-expense";

/** Builds everything a request needs. `origin` is the address the user sees. */
export async function createContainer(env: Env, origin: string) {
  const [secret, clientId, clientSecret] = await Promise.all([
    env.BETTER_AUTH_SECRET.get(),
    env.GOOGLE_CLIENT_ID.get(),
    env.GOOGLE_CLIENT_SECRET.get(),
  ]);

  const db = createDb(env.DB);
  const books = new DrizzleBookRepository(db);
  const expenses = new DrizzleExpenseRepository(db);
  const invites = new DrizzleInviteRepository(db);
  const labels = new DrizzleLabelRepository(db);

  return {
    auth: createAuth({
      db,
      baseURL: origin,
      secret,
      google: { clientId, clientSecret },
      sessionDays: env.SESSION_DAYS,
    }),
    books,
    expenses,
    invites,
    acceptInvite: new AcceptInvite(invites, books),
    cancelInvite: new CancelInvite(invites, expenses),
    createBook: new CreateBook(books),
    getBookDetails: new GetBookDetails(books, labels),
    getReport: new GetReport(expenses),
    invitePerson: new InvitePerson(invites),
    saveExpense: new SaveExpense(books, expenses, labels),
  };
}

export type Container = Awaited<ReturnType<typeof createContainer>>;
