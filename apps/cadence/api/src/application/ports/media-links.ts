/** Short-lived public addresses for files, for platforms that download them, such as Instagram. */
export interface MediaLinks {
  sign(mediaId: string): Promise<string>;
  verify(mediaId: string, expires: string, signature: string): Promise<boolean>;
}
