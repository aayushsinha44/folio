import type { PlatformId } from "@cadence/shared";
import type { ChannelProvider } from "./ports/channel-provider";
import type { ChannelRepository } from "./ports/channel-repository";
import type { TokenCipher } from "./ports/token-cipher";

/** Saves the account a platform returned the user with, its tokens encrypted. Linking it again refreshes it. */
export class LinkChannel {
  constructor(
    private providers: Record<PlatformId, ChannelProvider>,
    private channels: ChannelRepository,
    private cipher: TokenCipher,
  ) {}

  async execute(userId: string, platform: PlatformId, code: string, redirectUri: string) {
    const account = await this.providers[platform].link(code, redirectUri);
    const [accessToken, refreshToken] = await Promise.all([
      this.cipher.encrypt(account.accessToken),
      account.refreshToken ? this.cipher.encrypt(account.refreshToken) : null,
    ]);
    return this.channels.save(userId, platform, { ...account, accessToken, refreshToken });
  }
}
