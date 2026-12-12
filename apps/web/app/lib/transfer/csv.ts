import type { Row } from "@expense/shared";

const columns = ["Date", "Name", "Amount", "Category", "Tags", "Paid by"];

/** A quote in front stops spreadsheets from running text such as "=1+1" as a formula. */
const unescape = (value: string) => value.replace(/^'(?=[=+\-@\t\r])/, "");

export async function toCsv(rows: Row[]) {
  const { unparse } = await import("papaparse").then((module) => module.default);
  const data = rows.map((row) => columns.map((column) => row[column]));
  // The mark at the start tells Excel that the file is in UTF-8.
  return `﻿${unparse({ fields: columns, data }, { escapeFormulae: true })}`;
}

export async function fromCsv(file: File): Promise<Row[]> {
  const { parse } = await import("papaparse").then((module) => module.default);
  const options = { header: true, skipEmptyLines: "greedy", transform: unescape } as const;
  return parse<Row>(await file.text(), options).data;
}
