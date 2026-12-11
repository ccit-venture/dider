import type { Hono } from "hono";
import type { R2Bucket } from "./cf-types";
import type { Storage } from "./storage";

/** Nama file yang diterima: `<uuid>.pdf` (tanpa `/`, tanpa `..`). */
const SAFE_FILE = /^[A-Za-z0-9._-]+$/;

/**
 * Storage R2 untuk Cloudflare Workers. key = `"uploads/<uuid>.pdf"`.
 *
 * `install()` mendaftarkan route `/uploads/:file` yang mendukung **HTTP Range**
 * — wajib, karena pdf.js meminta potongan byte, bukan seluruh PDF (kalau tidak,
 * dokumen besar akan diunduh ulang setiap pindah halaman).
 */
export class R2Storage implements Storage {
  constructor(private readonly bucket: R2Bucket) {}

  async put(key: string, data: ArrayBuffer): Promise<void> {
    await this.bucket.put(key, data, {
      httpMetadata: { contentType: contentTypeOf(key) },
    });
  }

  async delete(key: string): Promise<void> {
    await this.bucket.delete(key);
  }

  async exists(key: string): Promise<boolean> {
    return (await this.bucket.head(key)) !== null;
  }

  install(app: Hono): void {
    app.get("/uploads/:file", async (c) => {
      const file = c.req.param("file");
      if (!SAFE_FILE.test(file)) return c.notFound();

      const key = `uploads/${file}`;
      // Range HANYA diteruskan kalau klien memang memintanya. Kalau header
      // Range selalu dikirim, R2 membalas potongan dan respons jadi 206 untuk
      // permintaan biasa (melanggar HTTP: 206 hanya untuk permintaan ber-Range,
      // dan mengacaukan cache/HEAD).
      const rangeHeader = c.req.header("range");
      const obj = await this.bucket.get(
        key,
        rangeHeader ? { range: c.req.raw.headers } : undefined
      );
      if (!obj) return c.notFound();

      const headers = new Headers();
      obj.writeHttpMetadata(headers);
      headers.set("etag", obj.httpEtag);
      headers.set("accept-ranges", "bytes");
      headers.set("cache-control", "public, max-age=3600");

      if (rangeHeader && obj.range) {
        const { offset, length } = obj.range;
        headers.set("content-range", `bytes ${offset}-${offset + length - 1}/${obj.size}`);
        headers.set("content-length", String(length));
        return new Response(obj.body, { status: 206, headers });
      }

      headers.set("content-length", String(obj.size));
      return new Response(obj.body, { status: 200, headers });
    });
  }
}

function contentTypeOf(key: string): string {
  if (key.endsWith(".pdf")) return "application/pdf";
  if (key.endsWith(".png")) return "image/png";
  if (key.endsWith(".jpg") || key.endsWith(".jpeg")) return "image/jpeg";
  return "application/octet-stream";
}
