import { describe, expect, test } from "bun:test";
import { Hono } from "hono";
import { R2Storage } from "../src/lib/storage.r2";
import type { R2Bucket, R2Object, R2ObjectBody } from "../src/lib/cf-types";

/** Bucket R2 palsu: cukup untuk menguji kontrak route /uploads/*. */
class FakeBucket implements R2Bucket {
  constructor(private readonly files: Record<string, Uint8Array>) {}

  async put(): Promise<R2Object> {
    throw new Error("tidak dipakai di test ini");
  }

  async delete(): Promise<void> {}

  async head(key: string): Promise<R2Object | null> {
    const body = this.files[key];
    return body ? { key, size: body.length, httpEtag: '"etag"', writeHttpMetadata() {} } : null;
  }

  async get(
    key: string,
    options?: { range?: Headers | Record<string, string> }
  ): Promise<R2ObjectBody | null> {
    const body = this.files[key];
    if (!body) return null;

    const headers = options?.range instanceof Headers ? options.range : undefined;
    const rangeHeader = headers?.get("range") ?? null;
    let slice = body;
    let range: { offset: number; length: number } | undefined;

    if (rangeHeader) {
      const match = /^bytes=(\d+)-(\d*)$/.exec(rangeHeader.trim());
      if (match) {
        const offset = Number(match[1]);
        const end = match[2] ? Number(match[2]) : body.length - 1;
        const length = Math.min(end - offset + 1, body.length - offset);
        slice = body.subarray(offset, offset + length);
        range = { offset, length };
      }
    }

    return {
      key,
      size: body.length,
      httpEtag: '"etag"',
      range,
      body: new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(slice);
          controller.close();
        },
      }),
      writeHttpMetadata(target: Headers) {
        target.set("content-type", "application/pdf");
      },
    };
  }
}

function appWith(bucket: R2Bucket) {
  const app = new Hono();
  new R2Storage(bucket).install(app);
  return app;
}

const PDF = new TextEncoder().encode("%PDF-1.4\nkonten uji\n%%EOF\n");
const KEY = "uploads/abc-123.pdf";

describe("R2Storage /uploads/*", () => {
  test("permintaan tanpa Range → 200 + seluruh isi", async () => {
    const app = appWith(new FakeBucket({ [KEY]: PDF }));

    const res = await app.request(`/${KEY}`);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("application/pdf");
    expect(res.headers.get("content-length")).toBe(String(PDF.length));
    expect(res.headers.get("accept-ranges")).toBe("bytes");
    expect(res.headers.get("content-range")).toBeNull();
    expect(new Uint8Array(await res.arrayBuffer())).toEqual(PDF);
  });

  test("permintaan dengan Range → 206 + content-range", async () => {
    const app = appWith(new FakeBucket({ [KEY]: PDF }));

    const res = await app.request(`/${KEY}`, { headers: { range: "bytes=0-9" } });
    expect(res.status).toBe(206);
    expect(res.headers.get("content-range")).toBe(`bytes 0-9/${PDF.length}`);
    expect(res.headers.get("content-length")).toBe("10");
    expect(new Uint8Array(await res.arrayBuffer())).toEqual(PDF.subarray(0, 10));
  });

  test("file tidak ada → 404", async () => {
    const app = appWith(new FakeBucket({}));
    expect((await app.request("/uploads/tidak-ada.pdf")).status).toBe(404);
  });

  test("nama file aneh ditolak (path traversal) → 404", async () => {
    const app = appWith(new FakeBucket({ [KEY]: PDF }));
    expect((await app.request("/uploads/..%2F..%2Fdata%2Fapp.db")).status).toBe(404);
  });
});
