import { ai } from "./ai";
import { engineering } from "./engineering";
import { tech } from "./tech";

/** Everything we follow. News sites come last, so an article belongs to the blog that wrote it. */
export const sources = [...engineering, ...ai, ...tech];
