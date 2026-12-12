/** A failure the user can be told about. */
export class AppError extends Error {
  constructor(
    readonly code: "invalid" | "forbidden" | "not_found" | "conflict" | "too_many" | "unavailable",
    message: string,
  ) {
    super(message);
  }
}
