import { AppError } from "./app-error";

const DAYS_VALID = 30;

export type Invite = {
  id: string;
  bookId: string;
  name: string;
  token: string;
  createdBy: string;
  expiresAt: Date;
};

/** A new secret for the link, and how long it works. */
export const createLink = () => ({
  token: crypto.randomUUID(),
  expiresAt: new Date(Date.now() + DAYS_VALID * 24 * 60 * 60 * 1000),
});

export function assertUsable<T extends Invite>(invite: T | undefined): T {
  if (!invite) throw new AppError("not_found", "This invite was already used or cancelled.");
  if (invite.expiresAt < new Date()) throw new AppError("conflict", "This invite has expired.");
  return invite;
}
