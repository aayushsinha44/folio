import { type PlatformId, platforms } from "@cadence/shared";
import type { ChannelProvider } from "./ports/channel-provider";
import type { ChannelRepository, ChannelWithTokens } from "./ports/channel-repository";
import { PublishError } from "./ports/publisher";
import type { TokenCipher } from "./ports/token-cipher";

/**
 * A channel's working access token: decrypted, and renewed first when it is about to expire. When the
 * platform refuses the channel's tokens, the channel is marked revoked and its owner told once.
 */
export class AccessTokens {
  constructor(
    private providers: Record<PlatformId, ChannelProvider>,
    private channels: ChannelRepository,
    private cipher: TokenCipher,
    private onRevoked: (channel: ChannelWithTokens) => Promise<void>,
  ) {}

  /** `check` asks the platform even when the token has not expired, for the daily check. */
  async for(channelId: string, { check = false } = {}) {
    const channel = await this.channels.withTokens(channelId);
    if (!channel) throw new PublishError("failed", "This channel is no longer linked.");
    if (channel.status === "revoked") throw revokedError(channel);

    const tokens = {
      accessToken: await this.cipher.decrypt(channel.accessToken),
      refreshToken: channel.refreshToken && (await this.cipher.decrypt(channel.refreshToken)),
      expiresAt: channel.expiresAt,
    };
    const expiring = tokens.expiresAt !== null && tokens.expiresAt.getTime() < Date.now() + 5 * 60 * 1000;
    if (!check && !expiring) return { channel, accessToken: tokens.accessToken };

    try {
      const fresh = await this.providers[channel.platform].renew(tokens, check);
      if (fresh.accessToken !== tokens.accessToken) {
        await this.channels.saveTokens(channel.id, { accessToken: await this.cipher.encrypt(fresh.accessToken), expiresAt: fresh.expiresAt });
      }
      return { channel, accessToken: fresh.accessToken };
    } catch (failure) {
      if (failure instanceof PublishError && failure.kind === "revoked") await this.revoke(channel.id);
      throw failure;
    }
  }

  /** For a refusal while posting. */
  async revoke(channelId: string) {
    const channel = await this.channels.withTokens(channelId);
    if (channel && (await this.channels.revoke(channelId))) await this.onRevoked(channel);
  }
}

const revokedError = (channel: ChannelWithTokens) =>
  new PublishError("revoked", `${platforms[channel.platform].name} no longer lets Cadence post to ${channel.name}. Link it again on the Channels page.`);
