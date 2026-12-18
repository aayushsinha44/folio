const base64url = (data: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(data))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

/**
 * Signs the fields of a link with HMAC-SHA256. The key is made from the secret and a purpose, so a
 * link of one purpose never checks as another: a download link is no upload link.
 */
export class HmacSigner {
  private key: Promise<CryptoKey>;

  constructor(secret: Promise<string>, purpose: string) {
    this.key = secret.then((value) =>
      crypto.subtle.importKey("raw", new TextEncoder().encode(`${purpose}:${value}`), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]),
    );
  }

  async sign(...fields: string[]) {
    return base64url(await crypto.subtle.sign("HMAC", await this.key, new TextEncoder().encode(fields.join("."))));
  }

  async matches(signature: string, ...fields: string[]) {
    return (await this.sign(...fields)) === signature;
  }
}
