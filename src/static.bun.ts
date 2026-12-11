import type { Hono } from "hono";
import { serveStatic } from "hono/bun";

/**
 * Aset statis dari disk — hanya untuk runtime Bun.
 *
 * - `/vendor/*` → node_modules (pdf.js & page-flip, path TIDAK boleh berubah)
 * - `*`         → public/ (style.css hasil build, page-flip.css)
 *
 * Di Cloudflare Workers, keduanya dilayani binding `assets` (lihat
 * `wrangler.jsonc`), jadi fungsi ini tidak dipakai.
 */
export function installStatic(app: Hono): void {
  app.use(
    "/vendor/*",
    serveStatic({
      root: "./node_modules",
      rewriteRequestPath: (p) => p.replace(/^\/vendor/, ""),
    })
  );
  app.use("*", serveStatic({ root: "./public" }));
}
