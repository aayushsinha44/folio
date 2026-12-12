import { type BookDetails, readRows, type Row } from "@expense/shared";
import { FileField, SelectField } from "@expense/ui";
import { CalendarDays, FileSpreadsheet } from "lucide-react";
import { type FormEvent, useState } from "react";
import { useSubmit } from "react-router";
import { countExpenses } from "../../lib/count-expenses";
import { useUser } from "../../lib/user-context";
import { fromCsv } from "../../lib/transfer/csv";
import { SubmitButton } from "../submit-button";
import { ImportErrors } from "./import-errors";
import { ImportPreview } from "./import-preview";

const dateStyles = [
  { value: "day", label: "Day first: 31/12/2026" },
  { value: "month", label: "Month first: 12/31/2026" },
];

/** Shows what is in the file before anything is added to the book. */
export function ExpenseImportForm({ book }: { book: BookDetails }) {
  const submit = useSubmit();
  const defaultPayer = useUser().name;
  const [rows, setRows] = useState<Row[]>();
  const [dateStyle, setDateStyle] = useState(book.currency === "USD" ? "month" : "day");

  const { expenses, errors } = readRows(rows ?? [], { dayFirst: dateStyle === "day", defaultPayer });
  const ready = expenses.length > 0 && errors.length === 0;

  const send = (event: FormEvent) => {
    event.preventDefault();
    submit({ expenses }, { method: "post", encType: "application/json" });
  };

  return (
    <form onSubmit={send} className="grid gap-5">
      <FileField
        label="CSV file"
        icon={<FileSpreadsheet />}
        hint="It needs the columns Date, Name, Amount and Category. Tags and Paid by are optional. In Google Sheets, use File, Download, CSV."
        accept=".csv,text/csv"
        onFile={async (file) => setRows(await fromCsv(file))}
      />
      <SelectField
        label="Dates in the file"
        icon={<CalendarDays />}
        hint="Only matters for dates written like 1/2/2026."
        options={dateStyles}
        value={dateStyle}
        onChange={(event) => setDateStyle(event.target.value)}
      />
      {rows && <ImportErrors errors={errors} isEmpty={rows.length === 0} />}
      {ready && <ImportPreview expenses={expenses} book={book} />}
      {ready && <SubmitButton>Import {countExpenses(expenses.length)}</SubmitButton>}
    </form>
  );
}
