import type { Channel, PlatformId } from "@cadence/shared";
import type { LinkedAccount, Tokens } from "./channel-provider";

/** A channel with its tokens, still encrypted, and who owns it. For the scheduler only. */
export type ChannelWithTokens = Channel & Tokens & { userId: string; externalId: string; ownerEmail: string };

export interface ChannelRepository {
  list(userId: string): Promise<Channel[]>;
  /** Only the user's own. */
  findMany(userId: string, ids: string[]): Promise<Channel[]>;
  /** Links the account, or refreshes it if the user linked it before. Tokens are already encrypted. */
  save(userId: string, platform: PlatformId, account: LinkedAccount): Promise<Channel>;
  /** Also takes the channel off every post. */
  delete(userId: string, id: string): Promise<boolean>;
  withTokens(id: string): Promise<ChannelWithTokens | undefined>;
  /** Every linked channel, for the daily check. */
  allLinked(): Promise<string[]>;
  saveTokens(id: string, tokens: Pick<Tokens, "accessToken" | "expiresAt">): Promise<void>;
  /** Marks it revoked. True if it was linked until now, so the user is told once. */
  revoke(id: string): Promise<boolean>;
}
