-- Skema Dider untuk Cloudflare D1.
--
-- Jalankan:
--   bunx wrangler d1 execute dider-db --local  --file=migrations/0001_init.sql
--   bunx wrangler d1 execute dider-db --remote --file=migrations/0001_init.sql
--
-- Bentuk tabel sama dengan `migrate()` di `src/db.ts` (SQLite lokal).
-- Catatan D1:
--   * tidak ada PRAGMA journal_mode / foreign_keys
--   * jangan bergantung pada ON DELETE CASCADE untuk konsistensi — hapus
--     relasi secara eksplisit lewat kode
--   * "user pertama jadi admin" diurus aplikasi (UserModel.create)

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  full_name TEXT,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'contributor'
    CHECK (role IN ('admin','contributor')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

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

CREATE TABLE IF NOT EXISTS labels (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS project_labels (
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  label_id TEXT NOT NULL REFERENCES labels(id) ON DELETE CASCADE,
  PRIMARY KEY (project_id, label_id)
);

CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status, uploader_id);
CREATE INDEX IF NOT EXISTS idx_projects_views ON projects(views DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_project_labels_label ON project_labels(label_id);
