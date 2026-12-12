export type LabelKind = "categories" | "tags";

/** Categories and tags: names that are created by using them. */
export interface LabelRepository {
  names(kind: LabelKind, bookId: string): Promise<string[]>;
  /** Returns ids by lower-case name, creating the ones that are new. */
  findOrCreate(kind: LabelKind, bookId: string, names: string[]): Promise<Map<string, string>>;
}
