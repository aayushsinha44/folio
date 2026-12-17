import type { ChannelProvider } from "../../application/ports/channel-provider";
import { readJson } from "./read-json";

type Credentials = { appId: () => Promise<string>; appSecret: () => Promise<string> };

type Me = { user_id: string; username: string; name?: string; profile_picture_url?: string };

/**
 * Links a professional Instagram account with Instagram Login. The first token lasts an hour, so it is
 * traded at once for one that lasts 60 days, which is renewed while it is used.
 */
export class InstagramProvider implements ChannelProvider {
  constructor(private credentials: Credentials) {}

  async authorizeUrl(redirectUri: string, state: string) {
    const params = new URLSearchParams({
      client_id: await this.credentials.appId(),
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "instagram_business_basic,instagram_business_content_publish",
      state,
    });
    return `https://www.instagram.com/oauth/authorize?${params}`;
  }

  async link(code: string, redirectUri: string) {
    const [appId, appSecret] = await Promise.all([this.credentials.appId(), this.credentials.appSecret()]);
    const failure = "Instagram did not accept the sign-in. Check that the account is a professional one, then try again.";

    const body = new URLSearchParams({
      client_id: appId,
      client_secret: appSecret,
      grant_type: "authorization_code",
      redirect_uri: redirectUri,
      // Instagram adds "#_" to the code it returns.
      code: code.replace(/#_$/, ""),
    });
    const short = await readJson<{ access_token: string }>(
      await fetch("https://api.instagram.com/oauth/access_token", { method: "POST", body }),
      failure,
    );

    const exchange = new URLSearchParams({ grant_type: "ig_exchange_token", client_secret: appSecret, access_token: short.access_token });
    const long = await readJson<{ access_token: string; expires_in: number }>(
      await fetch(`https://graph.instagram.com/access_token?${exchange}`),
      failure,
    );

    const fields = new URLSearchParams({ fields: "user_id,username,name,profile_picture_url", access_token: long.access_token });
    const me = await readJson<Me>(await fetch(`https://graph.instagram.com/me?${fields}`), failure);

    return {
      externalId: me.user_id,
      name: me.name || me.username,
      handle: `@${me.username}`,
      avatarUrl: me.profile_picture_url ?? null,
      accessToken: long.access_token,
      refreshToken: null,
      expiresAt: new Date(Date.now() + long.expires_in * 1000),
    };
  }
}
