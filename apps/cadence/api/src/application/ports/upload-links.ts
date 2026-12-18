/** Addresses an agent sends one part of a file to, which need no sign-in. */
export interface UploadLinks {
  sign(mediaId: string, partNumber: number): Promise<string>;
  verify(mediaId: string, partNumber: number, expires: string, signature: string): Promise<boolean>;
}
