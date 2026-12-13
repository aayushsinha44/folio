import { sign } from "hono/jwt";

type Session = { userId: string; expiresAt: Date };

/** The JWT that identifies one session. `jti` keeps every token unique. */
export const createSessionToken = ({ userId, expiresAt }: Session, secret: string) =>
  sign(
    { sub: userId, jti: crypto.randomUUID(), exp: Math.floor(expiresAt.getTime() / 1000) },
    secret,
    "HS256",
  );
