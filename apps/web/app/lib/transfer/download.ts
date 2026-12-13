/** Saves text as a file, such as "goa-trip-expenses-2026-12-12.csv". */
export function download(content: string, type: string, bookName: string, ending: string) {
  const name = bookName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "book";
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([content], { type: `${type}; charset=utf-8` }));
  link.download = `${name}-${ending}`;
  link.click();
  URL.revokeObjectURL(link.href);
}
