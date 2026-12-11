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
  /** Origin yang diizinkan untuk form POST (CSRF). Default localhost:3000. */
  csrfOrigin?: string;
  /**
   * Pasang route aset statis dari disk (hanya Bun: /vendor/* dan public/).
   * Di Workers, aset statis dilayani binding `assets` sebelum worker dipanggil.
   */
  installStatic?: (app: Hono) => void;
};

/**
 * Bangun aplikasi Hono lengkap — dipakai server Bun, worker Cloudflare, dan test.
 * Tidak ada API yang khusus satu runtime di sini.
 */
export function createApp({ db, storage, csrfOrigin, installStatic }: AppDeps) {
  const app = new Hono();

  // --- middleware ---
  app.use("*", logger());
  app.use("*", secureHeaders());
  const origin = csrfOrigin || "http://localhost:3000";
  app.use("*", csrf({ origin: [origin] }));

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
