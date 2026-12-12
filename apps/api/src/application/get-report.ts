import type { DateRange } from "@expense/shared";
import { createReport } from "../domain/report";
import type { ExpenseRepository } from "./ports/expense-repository";

export class GetReport {
  constructor(private expenses: ExpenseRepository) {}

  async execute(bookId: string, range: DateRange) {
    return createReport(await this.expenses.list(bookId, range));
  }
}
