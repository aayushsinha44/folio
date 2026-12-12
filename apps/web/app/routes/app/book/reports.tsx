import { formatMoney, type Report } from "@expense/shared";
import { EmptyState } from "@expense/ui";
import { ChartColumn } from "lucide-react";
import { PeriodNav } from "../../../components/books/period-nav";
import { GroupReport } from "../../../components/reports/group-report";
import { PersonSummary } from "../../../components/reports/person-summary";
import { load } from "../../../lib/api.server";
import { bookContext, useBook } from "../../../lib/book";
import { partsFor } from "../../../lib/series";
import { viewPeriod } from "../../../lib/view-period";
import type { Route } from "./+types/reports";

export async function loader({ request, context }: Route.LoaderArgs) {
  const book = context.get(bookContext);
  const { view, query } = viewPeriod(request, context, book);
  return { view, report: await load<Report>(request, `/api/books/${book.id}/report?${query}`) };
}

export default function Reports({ loaderData: { view, report } }: Route.ComponentProps) {
  const { people, currency } = useBook();
  const format = (amount: number) => formatMoney(amount, currency);
  const shared = { people, format };

  return (
    <div className="space-y-4">
      <PeriodNav {...view} />
      {report.total === 0 ? (
        <EmptyState icon={<ChartColumn />} title="Nothing to report yet" text={`Nothing was spent in ${view.label}.`} />
      ) : (
        <>
          <PersonSummary
            total={format(report.total)}
            parts={partsFor(people, report.byPerson)}
            format={format}
          />
          <GroupReport title="By category" groups={report.categories} {...shared} />
          <GroupReport
            title="By tag"
            note="An expense with several tags counts under each one."
            groups={report.tags}
            {...shared}
          />
        </>
      )}
    </div>
  );
}
