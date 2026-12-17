import type { Channel, PlatformId } from "@cadence/shared";
import type { LinkedAccount } from "./channel-provider";

export interface ChannelRepository {
  list(userId: string): Promise<Channel[]>;
  /** Only the user's own. */
  findMany(userId: string, ids: string[]): Promise<Channel[]>;
  /** Links the account, or refreshes it if the user linked it before. Tokens are already encrypted. */
  save(userId: string, platform: PlatformId, account: LinkedAccount): Promise<Channel>;
  /** Also takes the channel off every post. */
  delete(userId: string, id: string): Promise<boolean>;
}
