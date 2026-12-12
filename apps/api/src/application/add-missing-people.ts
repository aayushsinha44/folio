import type { PersonRepository } from "./ports/person-repository";

/** Finds people by name, adding those who are not in the book. Returns ids by lower-case name. */
export async function addMissingPeople(people: PersonRepository, bookId: string, names: string[]) {
  const idsByName = async () => {
    const entries = (await people.list(bookId)).map(({ id, name }) => [name.toLowerCase(), id] as const);
    // When two people share a name, the one who was added first is used.
    return new Map(entries.toReversed());
  };

  const known = await idsByName();
  const missing = new Map(
    names.filter((name) => !known.has(name.toLowerCase())).map((name) => [name.toLowerCase(), name]),
  );
  if (missing.size === 0) return known;

  await people.add(bookId, [...missing.values()]);
  return idsByName();
}
