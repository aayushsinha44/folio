import type { UploadLinks } from "../../application/ports/upload-links";
import { HmacSigner } from "./hmac-signer";

/** Six hours, for an agent to send a large file, one part after another. */
const LIFETIME_SECONDS = 6 * 60 * 60;

/** Addresses for sending one part of a file, signed under the secret for uploads, so they need no sign-in. */
export class HmacUploadLinks implements UploadLinks {
  private signer: HmacSigner;

  constructor(
    secret: Promise<string>,
    private appUrl: string,
  ) {
    this.signer = new HmacSigner(secret, "upload-links");
  }

  async sign(mediaId: string, partNumber: number) {
    const expires = String(Math.floor(Date.now() / 1000) + LIFETIME_SECONDS);
    const signature = await this.signer.sign(mediaId, String(partNumber), expires);
    return `${this.appUrl}/api/public/uploads/${mediaId}/parts/${partNumber}?${new URLSearchParams({ expires, signature })}`;
  }

  async verify(mediaId: string, partNumber: number, expires: string, signature: string) {
    if (!/^\d+$/.test(expires) || Number(expires) < Date.now() / 1000) return false;
    return this.signer.matches(signature, mediaId, String(partNumber), expires);
  }
}
