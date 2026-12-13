import { createAuth } from "./adapters/auth/auth";
import { createDb } from "./adapters/db/db";
import { DrizzleAlertRepository } from "./adapters/db/drizzle-alert-repository";
import { DrizzleBookRepository } from "./adapters/db/drizzle-book-repository";
import { DrizzleBudgetRepository } from "./adapters/db/drizzle-budget-repository";
import { DrizzleExpenseRepository } from "./adapters/db/drizzle-expense-repository";
import { DrizzleLabelRepository } from "./adapters/db/drizzle-label-repository";
import { DrizzlePersonRepository } from "./adapters/db/drizzle-person-repository";
import { DrizzleUserRepository } from "./adapters/db/drizzle-user-repository";
import { budgetAlertEmail } from "./adapters/email/budget-alert";
import { CloudflareEmailSender } from "./adapters/email/cloudflare-email-sender";
import { inviteEmail } from "./adapters/email/invite";
import { welcomeEmail } from "./adapters/email/welcome";
import { AnalyticsEngineMetrics } from "./adapters/metrics/analytics-engine-metrics";
import { CreateBook } from "./application/create-book";
import { DeleteBook } from "./application/delete-book";
import { EmailInvite } from "./application/email-invite";
import { GetBookDetails } from "./application/get-book-details";
import { GetInvite } from "./application/get-invite";
import { GetReport } from "./application/get-report";
import { ImportExpenses } from "./application/import-expenses";
import { ImportSettings } from "./application/import-settings";
import { JoinBook } from "./application/join-book";
import { ListExpenses } from "./application/list-expenses";
import { RemovePerson } from "./application/remove-person";
import { SaveExpense } from "./application/save-expense";
import { SendBudgetAlerts } from "./application/send-budget-alerts";
import { SetBudget } from "./application/set-budget";

/** Builds everything a request needs. `origin` is the address the user sees. */
export async function createContainer(env: Env, origin: string) {
  const [secret, clientId, clientSecret] = await Promise.all([
    env.BETTER_AUTH_SECRET.get(),
    env.GOOGLE_CLIENT_ID.get(),
    env.GOOGLE_CLIENT_SECRET.get(),
  ]);

  const db = createDb(env.DB);
  const books = new DrizzleBookRepository(db);
  const budgets = new DrizzleBudgetRepository(db);
  const emails = new CloudflareEmailSender(env.EMAIL, env.EMAIL_FROM);
  const expenses = new DrizzleExpenseRepository(db);
  const metrics = new AnalyticsEngineMetrics(env.EVENTS);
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
      signedUp: () => metrics.record("signup"),
      // Signing up must work even when the email does not.
      welcome: ({ name, email }, confirmUrl) =>
        welcomeEmail({ appUrl: origin, name, confirmUrl })
          .then((welcome) => emails.send(email, welcome))
          .catch(console.error),
    }),
    books,
    budgets,
    expenses,
    people,
    users: new DrizzleUserRepository(db),
    createBook: new CreateBook(books, budgets, metrics),
    deleteBook: new DeleteBook(books),
    emailInvite: new EmailInvite(people, emails, (content) =>
      inviteEmail({ appUrl: origin, ...content }),
    ),
    getBookDetails: new GetBookDetails(people, labels, budgets),
    getInvite,
    getReport: new GetReport(expenses),
    importExpenses: new ImportExpenses(people, expenses, labels, metrics),
    importSettings: new ImportSettings(books, people, labels, budgets),
    joinBook: new JoinBook(getInvite, people, books),
    listExpenses: new ListExpenses(expenses),
    removePerson: new RemovePerson(people, expenses, budgets),
    saveExpense: new SaveExpense(people, expenses, labels, metrics),
    sendBudgetAlerts: new SendBudgetAlerts(
      new DrizzleAlertRepository(db, budgets),
      expenses,
      emails,
      (content) => budgetAlertEmail({ appUrl: origin, ...content }),
    ),
    setBudget: new SetBudget(budgets, labels, people),
  };
}

export type Container = Awaited<ReturnType<typeof createContainer>>;
