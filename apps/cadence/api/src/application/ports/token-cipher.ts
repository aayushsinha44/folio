/** Keeps tokens unreadable in the database. */
export interface TokenCipher {
  encrypt(token: string): Promise<string>;
  decrypt(sealed: string): Promise<string>;
}
