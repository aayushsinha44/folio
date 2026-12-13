import { measureBudgets, periodAt } from "@folio/shared";
import { dueAlerts } from "../domain/budget-alerts";
import type { AlertBook, AlertRepository, SentAlert } from "./ports/alert-repository";
import type { Email, EmailSender } from "./ports/email-sender";
import type { ExpenseRepository } from "./ports/expense-repository";
import type { BudgetAlertContent } from "./ports/email-content";

/** Emails the people of each book whose budgets reached a new level. */
export class SendBudgetAlerts {
  constructor(
    private alerts: AlertRepository,
    private expenses: ExpenseRepository,
    private emails: EmailSender,
    private write: (content: BudgetAlertContent) => Promise<Email>,
  ) {}

  /** `date` decides the period. Use the day before, so the last day of a period still counts. */
  async execute(date: string) {
    const books = await this.alerts.books();
    if (books.length === 0) return;

    const sent = await this.alerts.sent();
    for (const book of books) await this.check(book, date, sent);
  }

  private async check(book: AlertBook, date: string, sent: SentAlert[]) {
    const { label, range } = periodAt(book.period, date);
    const { from = "" } = range;
    const { totals } = await this.expenses.spending(book.id, range);
    const due = dueAlerts(measureBudgets(book.budgets, totals), from, sent);
    if (due.length === 0) return;

    const uses = due.map(({ use }) => use);
    const results = await Promise.allSettled(
      book.recipients.map(async ({ name, email }) =>
        this.emails.send(email, await this.write({ book, name, period: label, uses })),
      ),
    );
    for (const result of results) if (result.status === "rejected") console.error(result.reason);

    // If nobody got it, it is tried again the next day.
    if (results.every(({ status }) => status === "rejected")) return;
    await this.alerts.markSent(
      due.map(({ use, level }) => ({
        targetId: use.targetId,
        periodStart: from,
        amount: use.amount,
        level,
      })),
    );
  }
}
