import { Hono } from "hono";
import { logger } from "hono/logger";
import { secureHeaders } from "hono/secure-headers";
import { csrf } from "hono/csrf";
import type { Db } from "./db";
import type { Storage } from "./lib/storage";
import { web } from "./routes/web";

export type AppDeps = {
  db: Db;
  /** Penyimpanan file: filesystem (Bun) atau R2 (Workers). */
  storage: Storage;
  /**
   * Origin yang diizinkan untuk form POST (CSRF). Boleh satu string berisi
   * daftar dipisah koma, atau array — mis.
   * `"http://localhost:3000,https://dider.akun.workers.dev"`.
   */
  csrfOrigins?: string | string[];
  /**
   * Alias lama (`csrfOrigin`). Masih diterima supaya kode/pemanggil lama tidak
   * pecah, tetapi `csrfOrigins` yang dipakai internal.
   */
  csrfOrigin?: string | string[];
  /**
   * Pasang route aset statis dari disk (hanya Bun: /vendor/* dan public/).
   * Di Workers, aset statis dilayani binding `assets` sebelum worker dipanggil.
   */
  installStatic?: (app: Hono) => void;
};

/** Origin cadangan untuk development lokal (Bun: `http://localhost:3000`). */
export const DEFAULT_CSRF_ORIGIN = "http://localhost:3000";

/**
 * Normalisasi daftar origin CSRF: buang spasi, garis miring di akhir, dan entri
 * kosong (`Origin` header tidak pernah membawa garis miring).
 *
 * Kalau hasilnya kosong, pakai `DEFAULT_CSRF_ORIGIN` supaya server lokal tetap
 * bisa POST form tanpa konfigurasi.
 */
export function parseCsrfOrigins(value?: string | string[]): string[] {
  const raw = Array.isArray(value) ? value : String(value ?? "").split(",");
  const origins = raw
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter((origin) => origin.length > 0);
  return origins.length > 0 ? origins : [DEFAULT_CSRF_ORIGIN];
}

/**
 * Bangun aplikasi Hono lengkap — dipakai server Bun, worker Cloudflare, dan test.
 * Tidak ada API yang khusus satu runtime di sini.
 */
export function createApp({
  db,
  storage,
  csrfOrigins,
  csrfOrigin,
  installStatic,
}: AppDeps) {
  const app = new Hono();

  // --- middleware ---
  app.use("*", logger());
  app.use("*", secureHeaders());
  // Beberapa origin sekaligus: lokal (dev), workers.dev (produksi), dan
  // preview/version deployment yang subdomain-nya acak.
  app.use("*", csrf({ origin: parseCsrfOrigins(csrfOrigins ?? csrfOrigin) }));

  // --- health check ---
  app.get("/health", (c) => c.json({ ok: true, driver: db.driver }));

  // --- routes web (server-rendered, form POST) ---
  app.route("/", web(db, storage));

  // --- file PDF (/uploads/*) — implementasi tergantung runtime ---
  storage.install?.(app);

  // --- aset statis dari disk (vendor pdfjs/page-flip + public/) ---
  installStatic?.(app);

  return app;
}
