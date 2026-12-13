import type { ErrorHandler } from "hono";
import { HTTPException } from "hono/http-exception";
import { AppError } from "../../domain/app-error";

const status = {
  invalid: 400,
  forbidden: 403,
  not_found: 404,
  conflict: 409,
  too_many: 429,
  unavailable: 503,
} as const;

export const handleError: ErrorHandler = (error, c) => {
  if (error instanceof AppError) return c.json({ message: error.message }, status[error.code]);

  // Thrown by Hono's own middleware, such as the cross-site check.
  if (error instanceof HTTPException) return error.getResponse();

  console.error(error);
  return c.json({ message: "Something went wrong. Please try again." }, 500);
};
