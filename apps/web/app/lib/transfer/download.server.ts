/** A response the browser saves as a file, such as "goa-trip-expenses-2026-12-12.csv". */
export function download(content: string, type: string, bookName: string, ending: string) {
  const name = bookName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "book";
  const headers = {
    "Content-Type": `${type}; charset=utf-8`,
    "Content-Disposition": `attachment; filename="${name}-${ending}"`,
  };
  return new Response(content, { headers });
}
