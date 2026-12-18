import type { MediaLinks } from "../../application/ports/media-links";
import { HmacSigner } from "./hmac-signer";

/** How long a platform has to download a file from its link. */
const LIFETIME_SECONDS = 2 * 60 * 60;

/** Links that stop working after two hours, signed under the secret, for platforms to download files from. */
export class HmacMediaLinks implements MediaLinks {
  private signer: HmacSigner;

  constructor(
    secret: Promise<string>,
    private appUrl: string,
  ) {
    this.signer = new HmacSigner(secret, "media-links");
  }

  async sign(mediaId: string) {
    const expires = String(Math.floor(Date.now() / 1000) + LIFETIME_SECONDS);
    const signature = await this.signer.sign(mediaId, expires);
    return `${this.appUrl}/api/public/media/${mediaId}?${new URLSearchParams({ expires, signature })}`;
  }

  async verify(mediaId: string, expires: string, signature: string) {
    if (!/^\d+$/.test(expires) || Number(expires) < Date.now() / 1000) return false;
    return this.signer.matches(signature, mediaId, expires);
  }
}
