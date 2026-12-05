import { Database } from "bun:sqlite";
import { env } from "bun";
import { mkdirSync } from "fs";

export type Driver = "sqlite" | "supabase";

export interface Db {
  driver: Driver;
  sqlite: Database | null;
  supabase: any; // dari @supabase/supabase-js (opsional, null di mode sqlite)
}

/**
 * Init database berdasarkan env DB_DRIVER:
 * - "sqlite" (default)  → bun:sqlite, file di DB_FILE
 * - "supabase"          → @supabase/supabase-js (jalankan `bun add @supabase/supabase-js`)
 */
export async function initDb(): Promise<Db> {
  const driver = (env.DB_DRIVER || "sqlite") as Driver;

  if (driver === "supabase") {
    // Dependensi opsional: hanya dibutuhkan kalau DB_DRIVER=supabase.
    // `bun add @supabase/supabase-js` sebelum memakai mode ini.
    // @ts-expect-error — modul tidak terpasang pada setup sqlite-only
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(env.SUPABASE_URL!, env.SUPABASE_ANON_KEY!);
    return { driver, sqlite: null, supabase };
  }

  // default: SQLite
  mkdirSync("data", { recursive: true });
  mkdirSync("uploads", { recursive: true });
  const sqlite = new Database(env.DB_FILE || "data/app.db", { create: true });
  sqlite.exec("PRAGMA journal_mode = WAL;");
  sqlite.exec("PRAGMA foreign_keys = ON;");
  migrate(sqlite);
  return { driver, sqlite, supabase: null };
}

/**
 * Skema awal (fresh) — proyek ini belum dideploy, jadi tidak ada migrasi
 * inkremental (`ALTER TABLE`). Semua tabel ditulis lengkap di sini; kalau skema
 * berubah, ubah definisi di bawah lalu buat ulang database lokal.
 */
export function migrate(db: Database) {
  db.exec(`
    -- Akun: role 'admin' (internal CCIT) atau 'contributor' (pengunggah).
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      full_name TEXT,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'contributor'
        CHECK (role IN ('admin','contributor')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Sesi login (cookie 'sid').
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Dokumen PDF. status = sumber kebenaran tampil/tidaknya sebuah dokumen;
    -- archived_at & deleted_at hanya jejak waktu.
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      pdf_path TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'latest',
      status TEXT NOT NULL DEFAULT 'published'
        CHECK (status IN ('published','archived','trashed')),
      views INTEGER NOT NULL DEFAULT 0,
      uploader_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      archived_at TEXT,
      deleted_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Label terkurasi (didefinisikan admin) — mencegah label liar seperti
    -- "DM" vs "digital marketing".
    CREATE TABLE IF NOT EXISTS labels (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Relasi many-to-many dokumen ↔ label.
    CREATE TABLE IF NOT EXISTS project_labels (
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      label_id TEXT NOT NULL REFERENCES labels(id) ON DELETE CASCADE,
      PRIMARY KEY (project_id, label_id)
    );

    CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status, uploader_id);
    CREATE INDEX IF NOT EXISTS idx_projects_views ON projects(views DESC);
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_project_labels_label ON project_labels(label_id);
  `);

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
