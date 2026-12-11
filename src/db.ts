import { Database } from "bun:sqlite";
import { env } from "bun";
import { mkdirSync } from "fs";
import { bunAdapter } from "./db/bun";
import schemaSql from "../migrations/0001_init.sql" with { type: "text" };
import type { Db, Driver } from "./db/types";

export type { Db, Driver, DbAdapter, DbStatement } from "./db/types";

/**
 * Init database untuk runtime Bun (dev, Docker, test).
 *
 * Driver:
 * - "sqlite" (default) → bun:sqlite, file di `DB_FILE`
 * - "supabase"         → belum diimplementasikan (adapter null → controller 501)
 *
 * Untuk Cloudflare Workers, DB dibuat dari binding D1 di `src/worker.ts`
 * (`d1Adapter(env.DB)`), bukan lewat fungsi ini.
 */
export async function initDb(): Promise<Db> {
  const driver = (env.DB_DRIVER || "sqlite") as Driver;

  if (driver === "supabase") {
    // Belum ada implementasi. Guard `adapter === null` di controller membuat
    // semua aksi mengembalikan 501, bukan error 500.
    return { driver, adapter: null };
  }

  const sqlite = initSqlite(env.DB_FILE || "data/app.db");
  return { driver: "sqlite", adapter: bunAdapter(sqlite) };
}

/** Buka (dan siapkan) database SQLite file — dipakai server dan test. */
export function initSqlite(file: string): Database {
  const dir = dirname(file);
  if (dir) mkdirSync(dir, { recursive: true });
  mkdirSync("uploads", { recursive: true });

  const sqlite = new Database(file, { create: true });
  // WAL: baca & tulis tidak saling mengunci. busy_timeout menghindari
  // SQLITE_BUSY saat beberapa request menulis bersamaan.
  sqlite.exec("PRAGMA journal_mode = WAL;");
  sqlite.exec("PRAGMA busy_timeout = 5000;");
  sqlite.exec("PRAGMA foreign_keys = ON;");
  migrate(sqlite);
  return sqlite;
}

/** Ambil direktori dari path file DB ("data/app.db" → "data", "app.db" → ""). */
function dirname(file: string): string {
  if (file === ":memory:") return "";
  const i = file.lastIndexOf("/");
  return i === -1 ? "" : file.slice(0, i);
}

/**
 * Terapkan skema untuk SQLite lokal.
 *
 * Skema TIDAK ditulis di sini: sumber kebenarannya `migrations/0001_init.sql`
 * (file yang sama dipakai D1). Proyek ini belum punya migrasi inkremental —
 * kalau skema berubah, ubah file SQL itu lalu buat ulang database lokal
 * (atau tulis file migrasi baru + jalankan ke D1 saat deploy).
 */
export function migrate(db: Database) {
  // Satu sumber kebenaran skema: file SQL yang sama dipakai untuk D1
  // (`wrangler d1 execute --file=migrations/0001_init.sql`). Diimpor sebagai teks
  // supaya ikut ter-bundle (tidak bergantung pada cwd/isi image Docker).
  db.exec(schemaSql);

  // Jangan sampai tidak ada admin sama sekali: user terlama jadi admin.
  const adminCount = db.query("SELECT COUNT(*) AS c FROM users WHERE role = 'admin'").get() as {
    c: number;
  };
  if (adminCount.c === 0) {
    db.exec(
      "UPDATE users SET role = 'admin' WHERE id = (SELECT id FROM users ORDER BY created_at ASC, id ASC LIMIT 1);"
    );
  }
}
