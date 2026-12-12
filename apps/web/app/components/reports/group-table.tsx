import type { Person, ReportGroup } from "@expense/shared";

type Props = { groups: ReportGroup[]; people: Person[]; format: (value: number) => string };

/** One row per category or tag, one column per person. */
export function GroupTable({ groups, people, format }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-stone-200 text-stone-600">
            <th className="py-2 pr-4 text-left font-medium">Name</th>
            {people.map(({ id, name }) => (
              <th key={id} className="py-2 pr-4 text-right font-medium whitespace-nowrap">
                {name}
              </th>
            ))}
            <th className="py-2 text-right font-medium">Total</th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {groups.map(({ name, total, byPerson }) => (
            <tr key={name} className="border-b border-stone-100 last:border-0">
              <th className="py-2 pr-4 text-left font-normal">{name}</th>
              {people.map(({ id }) => (
                <td key={id} className="py-2 pr-4 text-right">
                  {byPerson[id] ? format(byPerson[id]) : "–"}
                </td>
              ))}
              <td className="py-2 text-right font-medium">{format(total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
