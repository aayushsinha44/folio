import { z } from "zod";
import { currencies } from "./currency";

export const newBookSchema = z.object({
  name: z.string().trim().min(1).max(80),
  currency: z.enum(currencies),
});

export type NewBook = z.infer<typeof newBookSchema>;

export type Book = NewBook & { id: string; createdAt: string };
