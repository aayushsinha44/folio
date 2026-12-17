import { AppError } from "@foundry/api";
import type { ChannelProvider } from "../../application/ports/channel-provider";
import { readJson } from "./read-json";

type Credentials = { appId: () => Promise<string>; appSecret: () => Promise<string> };

const GRAPH = "https://graph.facebook.com/v27.0";

/** What Meta asks for to publish to Instagram through a Facebook Page. */
const SCOPES = ["instagram_basic", "instagram_content_publish", "pages_show_list", "pages_read_engagement"];

type Pages = {
  data: {
    access_token: string;
    instagram_business_account?: { id: string; username: string; name?: string; profile_picture_url?: string };
  }[];
};

/**
 * Links Instagram professional accounts with Facebook Login, through the Facebook Pages they are
 * connected to. The sign-in's token is traded for a 60-day one, whose Page tokens do not expire by
 * time. Each Page's token is what publishes to its Instagram account.
 */
export class InstagramProvider implements ChannelProvider {
  constructor(private credentials: Credentials) {}

  async authorizeUrl(redirectUri: string, state: string) {
    const params = new URLSearchParams({
      client_id: await this.credentials.appId(),
      redirect_uri: redirectUri,
      response_type: "code",
      scope: SCOPES.join(","),
      // Asks again for a permission that was turned down before.
      auth_type: "rerequest",
      state,
    });
    return `https://www.facebook.com/v27.0/dialog/oauth?${params}`;
  }

  async link(code: string, redirectUri: string) {
    const [appId, appSecret] = await Promise.all([this.credentials.appId(), this.credentials.appSecret()]);
    const failure = "Facebook did not accept the sign-in. Please try again.";

    const exchange = new URLSearchParams({ client_id: appId, client_secret: appSecret, redirect_uri: redirectUri, code });
    const short = await readJson<{ access_token: string }>(await fetch(`${GRAPH}/oauth/access_token?${exchange}`), failure);

    const extend = new URLSearchParams({ grant_type: "fb_exchange_token", client_id: appId, client_secret: appSecret, fb_exchange_token: short.access_token });
    const long = await readJson<{ access_token: string }>(await fetch(`${GRAPH}/oauth/access_token?${extend}`), failure);

    const fields = "access_token,instagram_business_account{id,username,name,profile_picture_url}";
    const pages = await readJson<Pages>(
      await fetch(`${GRAPH}/me/accounts?${new URLSearchParams({ fields, access_token: long.access_token })}`),
      "Facebook did not list your Pages. Please try again.",
    );

    const accounts = pages.data.flatMap(({ access_token, instagram_business_account: instagram }) =>
      instagram
        ? [
            {
              externalId: instagram.id,
              name: instagram.name || instagram.username,
              handle: `@${instagram.username}`,
              avatarUrl: instagram.profile_picture_url ?? null,
              accessToken: access_token,
              refreshToken: null,
              expiresAt: null,
            },
          ]
        : [],
    );
    if (accounts.length === 0) {
      throw new AppError(
        "invalid",
        "None of the Facebook Pages you allowed has an Instagram professional account connected. Connect one to a Page, then link again, and allow that Page.",
      );
    }
    return accounts;
  }
}
