import type { Person, ReportGroup } from "@expense/shared";
import { BarList, Card } from "@expense/ui";
import { partsFor } from "../../lib/series";
import { GroupTable } from "./group-table";

type Props = {
  title: string;
  note?: string;
  groups: ReportGroup[];
  people: Person[];
  format: (value: number) => string;
};

/** A bar chart and the exact numbers behind it. Used for categories and for tags. */
export function GroupReport({ title, note, groups, people, format }: Props) {
  if (groups.length === 0) return null;

  const bars = groups.map(({ name, total, byPerson }) => ({
    name,
    total,
    parts: partsFor(people, byPerson),
  }));

  return (
    <Card>
      <div className="space-y-6">
        <div>
          <h2 className="font-medium">{title}</h2>
          {note && <p className="text-sm text-stone-600">{note}</p>}
        </div>
        <BarList bars={bars} format={format} />
        {people.length > 1 && <GroupTable groups={groups} people={people} format={format} />}
      </div>
    </Card>
  );
}
