import { type BudgetUse, budgetName, type Currency, formatMoney, isOver, marginOf, toPercent } from "@folio/shared";
import { Column, Row, Section } from "react-email";

/** The same steps as in the app, in colours that every email app understands. */
function colorOf(ratio: number) {
  if (ratio >= 1) return "#d32f2f";
  return ratio >= 0.75 ? "#d97706" : "#3f9d4d";
}

/** One budget: its name, a bar, and what is left or over. */
export function BudgetRow({ use, currency }: { use: BudgetUse; currency: Currency }) {
  return (
    <Section className="mb-5">
      <Row className="text-[15px] leading-[22px] font-semibold">
        <Column className="text-ink dark:text-night-ink">{budgetName(use)}</Column>
        <Column align="right" className={`whitespace-nowrap ${isOver(use) ? "text-danger-ink dark:text-night-danger-ink" : "text-ink dark:text-night-ink"}`}>
          {marginOf(use, currency).amount}
        </Column>
      </Row>
      <div className="my-1.5 h-2 rounded bg-subtle dark:bg-night-subtle">
        <div
          className="h-2 rounded"
          style={{ width: toPercent(Math.min(use.ratio, 1)), backgroundColor: colorOf(use.ratio) }}
        />
      </div>
      <Row className="text-[13px] leading-5 text-muted dark:text-night-muted">
        <Column>
          {formatMoney(use.spent, currency)} of {formatMoney(use.amount, currency)}
        </Column>
        <Column align="right">{toPercent(use.ratio)} used</Column>
      </Row>
    </Section>
  );
}
