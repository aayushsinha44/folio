import type { MediaLinks } from "../../application/ports/media-links";

/** How long a platform has to download a file from its link. */
const LIFETIME_SECONDS = 2 * 60 * 60;

const base64url = (data: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(data))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

/** Links signed with HMAC-SHA256, under a key made from the secret, that stop working after two hours. */
export class HmacMediaLinks implements MediaLinks {
  private key: Promise<CryptoKey>;

  constructor(
    secret: Promise<string>,
    private appUrl: string,
  ) {
    this.key = secret.then((value) =>
      crypto.subtle.importKey("raw", new TextEncoder().encode(`media-links:${value}`), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]),
    );
  }

  private async signatureOf(mediaId: string, expires: string) {
    return base64url(await crypto.subtle.sign("HMAC", await this.key, new TextEncoder().encode(`${mediaId}.${expires}`)));
  }

  async sign(mediaId: string) {
    const expires = String(Math.floor(Date.now() / 1000) + LIFETIME_SECONDS);
    const signature = await this.signatureOf(mediaId, expires);
    return `${this.appUrl}/api/public/media/${mediaId}?${new URLSearchParams({ expires, signature })}`;
  }

  async verify(mediaId: string, expires: string, signature: string) {
    if (!/^\d+$/.test(expires) || Number(expires) < Date.now() / 1000) return false;
    return (await this.signatureOf(mediaId, expires)) === signature;
  }
}
