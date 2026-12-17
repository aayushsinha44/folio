import type { UploadedPart } from "@cadence/shared";

/** Where the files are kept. Large files are sent in parts. */
export interface MediaStore {
  startUpload(key: string, contentType: string): Promise<string>;
  uploadPart(key: string, uploadId: string, partNumber: number, body: ArrayBuffer): Promise<UploadedPart>;
  /** Joins the parts, and returns the size of the whole file. */
  finishUpload(key: string, uploadId: string, parts: UploadedPart[]): Promise<number>;
  abortUpload(key: string, uploadId: string): Promise<void>;
  /** The file as a response, answering a range request with only that range. */
  serve(key: string, request: Request): Promise<Response | null>;
  delete(keys: string[]): Promise<void>;
  /** The whole file, to send on to a platform. */
  open(key: string): Promise<{ body: ReadableStream; size: number } | null>;
}
