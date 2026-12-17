import type { UploadedPart } from "@cadence/shared";
import type { MediaStore } from "../../application/ports/media-store";

export class R2MediaStore implements MediaStore {
  constructor(private bucket: R2Bucket) {}

  async startUpload(key: string, contentType: string) {
    const upload = await this.bucket.createMultipartUpload(key, { httpMetadata: { contentType } });
    return upload.uploadId;
  }

  async uploadPart(key: string, uploadId: string, partNumber: number, body: ArrayBuffer) {
    const { etag } = await this.bucket.resumeMultipartUpload(key, uploadId).uploadPart(partNumber, body);
    return { partNumber, etag };
  }

  async finishUpload(key: string, uploadId: string, parts: UploadedPart[]) {
    const object = await this.bucket.resumeMultipartUpload(key, uploadId).complete(parts);
    return object.size;
  }

  async abortUpload(key: string, uploadId: string) {
    await this.bucket.resumeMultipartUpload(key, uploadId).abort();
  }

  async serve(key: string, request: Request) {
    const object = await this.bucket.get(key, { range: request.headers, onlyIf: request.headers });
    if (!object) return null;

    const headers = new Headers({ etag: object.httpEtag, "accept-ranges": "bytes", "cache-control": "private" });
    object.writeHttpMetadata(headers);
    // Nothing changed since the browser's copy.
    if (!("body" in object)) return new Response(null, { status: 304, headers });

    const range = object.range as { offset: number; length: number } | undefined;
    if (!range || !request.headers.has("range")) return new Response(object.body, { headers });

    const end = range.offset + range.length - 1;
    headers.set("content-range", `bytes ${range.offset}-${end}/${object.size}`);
    return new Response(object.body, { status: 206, headers });
  }

  async open(key: string) {
    const object = await this.bucket.get(key);
    return object && { body: object.body, size: object.size };
  }

  async delete(keys: string[]) {
    if (keys.length > 0) await this.bucket.delete(keys);
  }
}
