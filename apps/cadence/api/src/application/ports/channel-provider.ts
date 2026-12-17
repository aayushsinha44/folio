/** An account on a platform, after the user allowed Cadence to post to it. */
export type LinkedAccount = {
  externalId: string;
  name: string;
  handle: string | null;
  avatarUrl: string | null;
  accessToken: string;
  refreshToken: string | null;
  expiresAt: Date | null;
};

/** How Cadence links an account on one platform. Each platform is one adapter. */
export interface ChannelProvider {
  /** The platform's page that asks the user to allow Cadence, which then returns to `redirectUri`. */
  authorizeUrl(redirectUri: string, state: string): Promise<string>;
  /**
   * Trades the code the platform returned for the accounts the user allowed, with their tokens.
   * Several when one sign-in reaches more than one, such as an Instagram account on each of a
   * person's Facebook Pages.
   */
  link(code: string, redirectUri: string): Promise<LinkedAccount[]>;
  /**
   * Makes sure the tokens still work, renewing the access token when it is about to expire, or always
   * with `force`. Throws a `PublishError` of kind `revoked` when the platform refuses them.
   */
  renew(tokens: Tokens, force?: boolean): Promise<Pick<Tokens, "accessToken" | "expiresAt">>;
}

export type Tokens = { accessToken: string; refreshToken: string | null; expiresAt: Date | null };
