import type { Hono } from "hono";

/**
 * Tempat penyimpanan file PDF (dan aset biner lain).
 *
 * - Bun/Docker: filesystem `uploads/` (lihat `storage.local.ts`)
 * - Cloudflare Workers: R2 bucket (lihat `storage.r2.ts`)
 *
 * Key yang dipakai di DB (`projects.pdf_path`) adalah bentuk netral
 * `"uploads/<uuid>.pdf"`, jadi URL reader tetap `/uploads/<uuid>.pdf` di kedua
 * runtime.
 */
export interface Storage {
  put(key: string, data: ArrayBuffer): Promise<void>;
  delete(key: string): Promise<void>;
  exists(key: string): Promise<boolean>;
  /** Pasang route penyajian file pada app Hono (dipanggil sekali di app.ts). */
  install?(app: Hono): void;
}
