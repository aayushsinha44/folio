/** The ways to narrow down the expense list, as named in the address. */
export const filterNames = ["paidBy", "category", "tag"] as const;

/** The same address with some values changed, or removed if they are empty. Starts at the first page. */
export function withParams(params: URLSearchParams, changes: Record<string, string | null | undefined>) {
  const search = new URLSearchParams(params);
  search.delete("after");
  for (const [name, value] of Object.entries(changes)) {
    if (value) search.set(name, value);
    else search.delete(name);
  }
  return { search: search.toString() };
}
