import { createAuth } from "./adapters/auth/auth";
import { createDb } from "./adapters/db/db";
import { DrizzleBookRepository } from "./adapters/db/drizzle-book-repository";
import { DrizzleExpenseRepository } from "./adapters/db/drizzle-expense-repository";
import { DrizzleLabelRepository } from "./adapters/db/drizzle-label-repository";
import { DrizzlePersonRepository } from "./adapters/db/drizzle-person-repository";
import { DrizzleUserRepository } from "./adapters/db/drizzle-user-repository";
import { CreateBook } from "./application/create-book";
import { DeleteBook } from "./application/delete-book";
import { GetBookDetails } from "./application/get-book-details";
import { GetInvite } from "./application/get-invite";
import { GetReport } from "./application/get-report";
import { JoinBook } from "./application/join-book";
import { RemovePerson } from "./application/remove-person";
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
  const people = new DrizzlePersonRepository(db);
  const labels = new DrizzleLabelRepository(db);

  const getInvite = new GetInvite(people);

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
    people,
    users: new DrizzleUserRepository(db),
    createBook: new CreateBook(books),
    deleteBook: new DeleteBook(books),
    getBookDetails: new GetBookDetails(people, labels),
    getInvite,
    getReport: new GetReport(expenses),
    joinBook: new JoinBook(getInvite, people, books),
    removePerson: new RemovePerson(people, expenses),
    saveExpense: new SaveExpense(people, expenses, labels),
  };
}

export type Container = Awaited<ReturnType<typeof createContainer>>;
