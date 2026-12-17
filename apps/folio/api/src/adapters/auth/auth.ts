import { authOptions } from "@foundry/auth";
import { betterAuth } from "better-auth";
import type { Db } from "../db/db";
import * as schema from "../db/schema";

type Options = Omit<Parameters<typeof authOptions>[0], "db" | "schema"> & { db: Db };

export const createAuth = (options: Options) =>
  betterAuth({
    ...authOptions({ ...options, schema }),
    user: { additionalFields: { currency: { type: "string", required: false, input: false } } },
  });
