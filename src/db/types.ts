/**
 * Lapisan database netral-runtime.
 *
 * Model tidak lagi bergantung pada `bun:sqlite` (yang tidak ada di Cloudflare
 * Workers). Semua query lewat `DbAdapter` yang implementasinya:
 * - `src/db/bun.ts`  → `bun:sqlite` (server Bun / Docker / test)
 * - `src/db/d1.ts`   → Cloudflare D1 (Workers)
 *
 * API-nya sengaja **async semua** supaya satu kode model bisa dipakai di dua
 * runtime. Di Bun panggilan tetap sinkron di dalam fungsi async, jadi tidak ada
 * penalti nyata.
 */
export interface DbStatement {
  /** Ikat parameter (posisional, `?`). Mengembalikan statement baru. */
  bind(...values: unknown[]): DbStatement;
  /** Satu baris atau null. */
  first<T = unknown>(): Promise<T | null>;
  /** Semua baris. */
  all<T = unknown>(): Promise<T[]>;
  /** Eksekusi tulis; `changes` = jumlah baris terpengaruh. */
  run(): Promise<{ changes: number }>;
}

export interface DbAdapter {
  prepare(sql: string): DbStatement;
}

/** Driver database yang dikenal. `supabase` belum diimplementasikan. */
export type Driver = "sqlite" | "d1" | "supabase";

/**
 * Objek DB yang dipegang controller/middleware.
 * `adapter` null berarti driver belum didukung (mis. `supabase`) → controller
 * mengembalikan 501.
 */
export interface Db {
  driver: Driver;
  adapter: DbAdapter | null;
}
