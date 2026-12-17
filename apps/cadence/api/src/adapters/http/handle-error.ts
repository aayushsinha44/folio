import type { ErrorHandler } from "hono";
import { HTTPException } from "hono/http-exception";

export const handleError: ErrorHandler = (error, c) => {
  // Thrown by Hono's own middleware, such as the cross-site check.
  if (error instanceof HTTPException) return error.getResponse();

  console.error(error);
  return c.json({ message: "Something went wrong. Please try again." }, 500);
};
