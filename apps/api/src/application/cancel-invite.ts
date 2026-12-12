import { AppError } from "../domain/app-error";
import type { ExpenseRepository } from "./ports/expense-repository";
import type { InviteRepository } from "./ports/invite-repository";

export class CancelInvite {
  constructor(
    private invites: InviteRepository,
    private expenses: ExpenseRepository,
  ) {}

  async execute(bookId: string, inviteId: string) {
    if (await this.expenses.isPayer(inviteId)) {
      throw new AppError("conflict", "This person has expenses. Change who paid for those first.");
    }

    await this.invites.remove(bookId, inviteId);
  }
}
