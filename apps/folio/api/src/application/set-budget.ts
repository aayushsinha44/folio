import type { BudgetInput } from "@folio/shared";
import { AppError } from "../domain/app-error";
import type { BudgetRepository } from "./ports/budget-repository";
import type { LabelRepository } from "./ports/label-repository";
import type { PersonRepository } from "./ports/person-repository";

const labelKinds = { category: "categories", tag: "tags" } as const;

export class SetBudget {
  constructor(
    private budgets: BudgetRepository,
    private labels: LabelRepository,
    private people: PersonRepository,
  ) {}

  async execute(bookId: string, input: BudgetInput) {
    const targetId = await this.findTarget(bookId, input);
    await this.budgets.save([{ targetId, kind: input.kind, bookId, amount: input.amount, alertAt: input.alertAt }]);
  }

  private async findTarget(bookId: string, input: BudgetInput) {
    if (input.kind === "overall") return bookId;

    if (input.kind === "person") {
      const people = await this.people.list(bookId);
      if (people.some(({ id }) => id === input.personId)) return input.personId;
      throw new AppError("invalid", "Choose someone from this book.");
    }

    const ids = await this.labels.findOrCreate(labelKinds[input.kind], bookId, [input.name]);
    return ids.get(input.name.toLowerCase())!;
  }
}
