import type { z } from "zod";

/** Checks form values. Returns either the data, or the first problem to show the user. */
export function check<T>(schema: z.ZodType<T>, values: unknown) {
  const result = schema.safeParse(values);
  return result.success
    ? { data: result.data, error: undefined }
    : { data: undefined, error: result.error.issues[0]?.message };
}
