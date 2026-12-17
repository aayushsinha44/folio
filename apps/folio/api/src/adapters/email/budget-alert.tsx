import { type BudgetUse, budgetName, toPercent } from "@folio/shared";
import { EmailLayout, Paragraph, renderEmail } from "@foundry/email";
import { Link } from "react-email";
import type { BudgetAlertContent } from "../../application/ports/email-content";
import { BudgetRow } from "./budget-row";
import { folio } from "./folio";

type Props = BudgetAlertContent & { appUrl: string };

/** "Grocery is at 113%, and 2 more budgets", with the budget closest to its limit first. */
function headlineOf(uses: BudgetUse[]) {
  const [first, ...others] = uses.toSorted((a, b) => b.ratio - a.ratio) as [BudgetUse, ...BudgetUse[]];
  const more = others.length > 0 ? `, and ${others.length} more ${others.length > 1 ? "budgets" : "budget"}` : "";
  return `${budgetName(first)} is at ${toPercent(first.ratio)}${more}`;
}

export default function BudgetAlert({ appUrl, book, name, period, uses }: Props) {
  const bookUrl = `${appUrl}/books/${book.id}`;

  return (
    <EmailLayout
      app={folio(appUrl)}
      title={headlineOf(uses)}
      preview={`Your budgets in ${book.name} for ${period}`}
      action={{ label: "See your budgets", url: `${bookUrl}/budgets` }}
      footer={
        <>
          You get this because budget alerts are on for {book.name}.{" "}
          <Link href={`${bookUrl}/settings`} className="text-brand-ink underline dark:text-night-brand-ink">
            Change your emails
          </Link>
        </>
      }
    >
      <Paragraph>
        Hi {name.split(" ")[0]}, here is where your budgets stand in {book.name} for {period}.
      </Paragraph>
      {uses
        .toSorted((a, b) => b.ratio - a.ratio)
        .map((use) => (
          <BudgetRow key={use.targetId} use={use} currency={book.currency} />
        ))}
    </EmailLayout>
  );
}

export const budgetAlertEmail = (props: Props) =>
  renderEmail(`${props.book.name}: ${headlineOf(props.uses)}`, <BudgetAlert {...props} />);

/** For `moon run folio-api:email-preview`. */
BudgetAlert.PreviewProps = {
  appUrl: "https://folio.aayushsinha.me",
  name: "Asha Sharma",
  period: "December 2026",
  book: { id: "book", name: "Home", currency: "INR", period: "monthly" },
  uses: [
    { targetId: "1", kind: "overall", name: null, amount: 5000000, alertAt: [80], spent: 4120000, ratio: 0.824 },
    { targetId: "2", kind: "category", name: "Grocery", amount: 1000000, alertAt: [100], spent: 1130000, ratio: 1.13 },
    { targetId: "3", kind: "tag", name: "online", amount: 500000, alertAt: [50], spent: 260000, ratio: 0.52 },
  ],
} satisfies Props;
