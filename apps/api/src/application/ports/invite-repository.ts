import type { Invite } from "../../domain/invite";

export interface InviteRepository {
  add(invite: Invite): Promise<void>;
  findByToken(token: string): Promise<(Invite & { bookName: string }) | undefined>;
  changeLink(bookId: string, id: string, link: Pick<Invite, "token" | "expiresAt">): Promise<void>;
  remove(bookId: string, id: string): Promise<void>;
  /** Makes the user a member, gives them the invite's expenses, and deletes the invite. */
  accept(invite: Invite, userId: string): Promise<void>;
}
