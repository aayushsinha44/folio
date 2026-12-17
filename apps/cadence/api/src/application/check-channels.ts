import type { AccessTokens } from "./access-tokens";
import type { ChannelRepository } from "./ports/channel-repository";

/**
 * Once a day, asks each platform whether the channel's tokens still work. A refusal marks the channel
 * revoked before a post fails, and renewing a YouTube token keeps Google from dropping one left unused.
 */
export class CheckChannels {
  constructor(
    private channels: ChannelRepository,
    private tokens: AccessTokens,
  ) {}

  async execute() {
    for (const id of await this.channels.allLinked()) {
      // A refusal is handled by AccessTokens. Anything else, such as the platform being down, waits for tomorrow.
      await this.tokens.for(id, { check: true }).catch(() => undefined);
    }
  }
}
