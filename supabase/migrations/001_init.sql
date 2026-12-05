-- Jalankan di Supabase SQL Editor atau `supabase db push`
-- Skema ini versi Supabase (uuid). Untuk mode sqlite, skema otomatis dibuat di src/db.ts.
-- Skema masih fresh (belum dideploy) — tidak ada migrasi inkremental.

-- Akun: role 'admin' (internal CCIT) atau 'contributor' (pengunggah).
create table if not exists users (
  id uuid primary key,
  username text unique not null,
  full_name text,
  password_hash text not null,
  role text not null default 'contributor'
    check (role in ('admin','contributor')),
  created_at timestamptz not null default now()
);

-- Sesi login (cookie 'sid').
create table if not exists sessions (
  id text primary key,
  user_id uuid not null references users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Dokumen PDF. status = sumber kebenaran tampil/tidaknya sebuah dokumen;
-- archived_at & deleted_at hanya jejak waktu.
create table if not exists projects (
  id uuid primary key,
  title text not null,
  slug text not null unique,
  pdf_path text not null,
  category text not null default 'latest',
  status text not null default 'published'
    check (status in ('published','archived','trashed')),
  views integer not null default 0,
  uploader_id uuid references users(id) on delete set null,
  archived_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Label terkurasi (didefinisikan admin).
create table if not exists labels (
  id uuid primary key,
  title text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

-- Relasi many-to-many dokumen ↔ label.
create table if not exists project_labels (
  project_id uuid not null references projects(id) on delete cascade,
  label_id uuid not null references labels(id) on delete cascade,
  primary key (project_id, label_id)
);

create index if not exists idx_projects_status on projects(status, uploader_id);
create index if not exists idx_projects_views on projects(views desc);
create index if not exists idx_sessions_user on sessions(user_id);
create index if not exists idx_project_labels_label on project_labels(label_id);
