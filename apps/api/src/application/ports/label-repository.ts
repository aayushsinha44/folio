export type LabelKind = "categories" | "tags";

/** Categories and tags: names that are created by using them. */
export interface LabelRepository {
  names(kind: LabelKind, bookId: string): Promise<string[]>;
  /** Returns one id per name, creating the ones that are new. Ignores upper and lower case. */
  findOrCreate(kind: LabelKind, bookId: string, names: string[]): Promise<string[]>;
}
