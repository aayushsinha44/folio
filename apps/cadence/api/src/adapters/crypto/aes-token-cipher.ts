import type { TokenCipher } from "../../application/ports/token-cipher";

const bytes = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
const base64 = (data: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(data)));

/** AES-GCM, with a key made from the secret, so any long random secret works. Sealed as "iv.ciphertext". */
export class AesTokenCipher implements TokenCipher {
  private key: Promise<CryptoKey>;

  constructor(secret: Promise<string>) {
    this.key = secret
      .then((value) => crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)))
      .then((digest) => crypto.subtle.importKey("raw", digest, "AES-GCM", false, ["encrypt", "decrypt"]));
  }

  async encrypt(token: string) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const sealed = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await this.key, new TextEncoder().encode(token));
    return `${base64(iv)}.${base64(sealed)}`;
  }

  async decrypt(sealed: string) {
    const [iv = "", data = ""] = sealed.split(".");
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(iv) }, await this.key, bytes(data));
    return new TextDecoder().decode(plain);
  }
}
