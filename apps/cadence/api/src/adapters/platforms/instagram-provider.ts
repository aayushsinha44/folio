import { AppError } from "@foundry/api";
import type { ChannelProvider, Tokens } from "../../application/ports/channel-provider";
import { answerOf } from "./platform-error";
import { readJson } from "./read-json";

type Credentials = { appId: () => Promise<string>; appSecret: () => Promise<string>; configId: string };

const GRAPH = "https://graph.facebook.com/v27.0";

type Accounts = { data: { id: string; username: string; name?: string; profile_picture_url?: string }[] };

/**
 * Links Instagram professional accounts with the Instagram API with Unified Login, which Meta gives
 * new apps in place of Instagram Login. Sign-in is Facebook Login for Business, with a configuration
 * that holds the permissions and the redirect URL. It returns a system-user token for the accounts
 * the user shared, which publishes to them, and which does not expire with that configuration.
 */
export class InstagramProvider implements ChannelProvider {
  constructor(private credentials: Credentials) {}

  async authorizeUrl(redirectUri: string, state: string) {
    const params = new URLSearchParams({
      client_id: await this.credentials.appId(),
      config_id: this.credentials.configId,
      redirect_uri: redirectUri,
      response_type: "code",
      state,
    });
    return `https://www.facebook.com/dialog/oauth?${params}`;
  }

  /** The system-user token does not expire by time, so renewing only checks that Meta still accepts it. */
  async renew({ accessToken, expiresAt }: Tokens) {
    const params = new URLSearchParams({ fields: "id", access_token: accessToken });
    await answerOf(await fetch(`${GRAPH}/me/assigned_instagram_accounts?${params}`), "Instagram");
    return { accessToken, expiresAt };
  }

  async link(code: string, redirectUri: string) {
    const [appId, appSecret] = await Promise.all([this.credentials.appId(), this.credentials.appSecret()]);

    const exchange = new URLSearchParams({ client_id: appId, client_secret: appSecret, redirect_uri: redirectUri, code });
    const token = await readJson<{ access_token: string; expires_in?: number }>(
      await fetch(`${GRAPH}/oauth/access_token?${exchange}`),
      "Meta did not accept the sign-in. Please try again.",
    );

    const fields = new URLSearchParams({ fields: "id,username,name,profile_picture_url", access_token: token.access_token });
    const { data } = await readJson<Accounts>(
      await fetch(`${GRAPH}/me/assigned_instagram_accounts?${fields}`),
      "Meta did not list your Instagram accounts. Please try again.",
    );
    if (data.length === 0) {
      throw new AppError("invalid", "No Instagram account was shared. Link again, and choose your Instagram professional account.");
    }

    const expiresAt = token.expires_in ? new Date(Date.now() + token.expires_in * 1000) : null;
    return data.map((account) => ({
      externalId: account.id,
      name: account.name || account.username,
      handle: `@${account.username}`,
      avatarUrl: account.profile_picture_url ?? null,
      accessToken: token.access_token,
      refreshToken: null,
      expiresAt,
    }));
  }
}
