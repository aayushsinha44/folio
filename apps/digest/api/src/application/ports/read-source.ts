import type { Post } from "../../domain/post";
import type { Source } from "../../domain/source";

/** Gets the newest posts of a source. */
export type ReadSource = (source: Source, limit: number) => Promise<Post[]>;
