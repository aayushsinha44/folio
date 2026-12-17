import { authOptions } from "@foundry/auth";
import { betterAuth } from "better-auth";
import type { Db } from "../db/db";
import * as schema from "../db/schema";

type Options = {
  db: Db;
  baseURL: string;
  secret: string;
  google: { clientId: string; clientSecret: string };
  sessionDays: number;
};

/** Sign-in with Google only. */
export const createAuth = (options: Options) => betterAuth(authOptions({ ...options, schema }));
