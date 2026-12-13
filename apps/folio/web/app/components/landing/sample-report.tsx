import { BarList, Card } from "@foundry/ui";
import { partsFor } from "../../lib/series";
import { PersonSummary } from "../reports/person-summary";
import { byPerson, categories, format, people, total } from "./sample";

const bars = categories.map((category) => ({ ...category, parts: partsFor(people, category.byPerson) }));

export function SampleReport() {
  return (
    <div className="space-y-4">
      <PersonSummary total={total} parts={partsFor(people, byPerson)} format={format} />
      <Card>
        <h3 className="mb-5 font-semibold">By category</h3>
        <BarList bars={bars} format={format} />
      </Card>
    </div>
  );
}
