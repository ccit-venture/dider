# Dider

> Dider (Digital Reader) — platform baca dokumen & majalah digital ala
> [pubhtml5.com](https://pubhtml5.com/): **upload PDF dari studio**, pembaca
> membukanya dengan pengalaman **flipbook** (halaman bisa ditarik & dibalik
> seperti majalah sungguhan), langsung di browser.

[![CI](https://github.com/ccit-venture/dider/actions/workflows/ci.yml/badge.svg)](https://github.com/ccit-venture/dider/actions/workflows/ci.yml)
![Status](https://img.shields.io/badge/status-active-brightgreen)
![Stack](https://img.shields.io/badge/stack-Bun%20%7C%20Hono%20%7C%20Eta%20%7C%20SQLite-blue)
![License](https://img.shields.io/badge/license-MIT-lightgrey)

---

## Daftar Isi

- [Apa itu Dider](#apa-itu-dider)
- [Fitur](#fitur)
- [Persyaratan](#persyaratan)
- [Instalasi](#instalasi)
- [Menjalankan dengan Docker](#menjalankan-dengan-docker)
- [Pengembangan](#pengembangan)
- [Konfigurasi](#konfigurasi)
- [Rute](#rute)
- [Struktur Proyek](#struktur-proyek)
- [Testing](#testing)
- [Kontribusi](#kontribusi)
- [Kontributor](#kontributor)
- [Lisensi](#lisensi)

---

## Apa itu Dider

Menyajikan majalah atau dokumen digital (katalog, buletin, laporan tahunan)
biasanya butuh langganan platform berbayar. Dider menawarkan jalan sederhana:

1. **Pengelola** mengunggah file PDF lewat Studio (area admin).
2. **Pembaca** membuka dokumen di halaman publik dan membacanya seperti
   majalah: halaman bisa ditarik dengan jari/mouse, dibalik dengan animasi,
   di-zoom, dan dilompati lewat daftar thumbnail.

Tanpa aplikasi tambahan, tanpa konversi manual ke gambar — PDF asli di-render
di browser memakai **pdf.js**, animasi halaman memakai **StPageFlip**.

Dider dipakai untuk publikasi kampus **CCIT FTUI**, tapi tidak terikat pada
satu institusi: siapa pun bisa menjalankan instance sendiri.

**Karakter teknisnya:**

- **Server-rendered MVC** (gaya Laravel) — Hono controller mengembalikan view
  Eta (HTML). Semua submit lewat **form POST + redirect (PRG)**, **tanpa JSON
  API**. Interaksi berat (reader) murni di sisi browser.
- **SQLite-first** — cukup satu file database, tanpa server DB terpisah.
- **Mobile-first reader** — mayoritas pembaca membuka dari HP, jadi gestur
  sentuh, ukuran tombol, dan performa pemuatan dioptimalkan untuk layar kecil.

```mermaid
flowchart LR
    Browser["Browser<br/>form POST · Tailwind + vanilla JS"]
    Web["Hono Web Routes<br/>/ · /studio/* · /read/:slug"]
    Ctrl["Controllers<br/>auth · page · project · label · account"]
    Model["Models<br/>user · session · project · label"]
    View["Eta Views<br/>views/ · layouts + partials"]
    DB[("SQLite<br/>data/app.db")]
    PDF[("uploads/*.pdf")]

    Browser -->|POST form| Web
    Web --> Ctrl
    Ctrl --> Model
    Model --> DB
    Ctrl --> View
    View --> Browser
    Browser -->|"pdf.js + StPageFlip"| PDF
```

**Keamanan yang sudah terpasang:** cookie session `httpOnly` + `sameSite=Lax`,
password di-hash argon2 (`Bun.password`), CSRF origin-check (`hono/csrf`) di
semua request, escape HTML default Eta (`<%=`), validasi upload (hanya PDF, maks
50MB), dan guard peran di server (bukan sekadar menyembunyikan menu).

---

## Fitur

### Untuk pembaca (publik)

- **Rak buku / beranda** — etalase edisi terbaru, penanda `BARU` dan `POPULER`.
- **Jelajah** (`/explore`) — daftar semua terbitan dengan pencarian judul/nama
  pengunggah, urutan (terbaru / terpopuler / terlama), dan filter label.
- **Reader flipbook layar penuh** (`/read/:slug`):
  - tarik-tahan halaman mengikuti jari/mouse, swipe cepat, atau tap sisi
    kiri/kanan untuk pindah halaman;
  - drawer **thumbnail** semua halaman, input nomor halaman, slider, dan label
    rentang (`4–5 / 12`);
  - **zoom** 100–250% yang mulus (pinch, double-tap, tombol, roda mouse) dengan
    pan;
  - **layar penuh**, **suara kertas**, **bagikan** tautan halaman;
  - **deep link** per halaman: `/read/<slug>#p=7`;
  - **unduh PDF** asli;
  - responsif: satu halaman di HP (tinggi `100dvh`, tidak terpotong address
    bar), dua halaman di desktop;
  - navigasi keyboard (←/→, PgUp/PgDn, Home/End, `+`/`-`, `F`, `S`, `T`).
- **Pemuatan bertahap** — hanya halaman di sekitar halaman aktif yang
  di-render (cache LRU), jadi PDF besar tidak "menggantung" di awal.

### Untuk pengelola (Studio)

- **Peran akun**: `admin` (internal) dan `contributor` (pengunggah). Pengguna
  pertama yang mendaftar otomatis menjadi admin.
- **Upload PDF** (maks 50MB, hanya PDF) dengan judul otomatis jadi slug URL.
- **Konten saya** — daftar dokumen milik sendiri, dengan tab **Terbit**,
  **Arsip**, dan **Trash**.
- **Semua postingan** (khusus admin) — dokumen dari semua akun.
- **Siklus hidup dokumen**:
  - **Terbit** → tampil di publik;
  - **Arsip** → disembunyikan dari publik, data & file tetap aman;
  - **Trash** → soft delete, masih bisa dipulihkan;
  - **Hapus permanen** → baris DB + file PDF dihapus.
- **Label terkurasi** (khusus admin) — admin mendefinisikan label, kontributor
  memilih dari daftar itu. Mencegah duplikasi liar seperti "DM" vs
  "digital marketing".
- **Kelola akun** (khusus admin) — ubah peran dan reset password; admin
  terakhir tidak bisa diturunkan.
- **Pagination + pencarian** di daftar dokumen, label, dan akun.

---

## Persyaratan

| Kebutuhan | Versi | Catatan |
|---|---|---|
| [Bun](https://bun.sh) | **≥ 1.2** | Runtime, package manager, test runner |
| Node.js | tidak perlu | Semua script memakai Bun |
| OS | Linux / macOS / Windows (WSL) | Pengembangan di Linux/macOS paling mulus |
| Browser | Chrome/Edge/Firefox/Safari modern | Reader butuh PDF.js + Canvas |

Untuk Docker:

| Kebutuhan | Versi |
|---|---|
| Docker Engine | ≥ 24 |
| Docker Compose | v2 (plugin `docker compose`) |

Tidak ada database server terpisah — **SQLite** sudah cukup (file
`data/app.db`). Supabase opsional, lihat [Konfigurasi](#konfigurasi).

---

## Instalasi

### 1. Clone & install

```bash
git clone https://github.com/ccit-venture/dider.git
cd dider
bun install
```

### 2. Siapkan environment

```bash
cp .env.example .env
```

Nilai default sudah jalan untuk lokal. Yang perlu diperhatikan:

```ini
DB_DRIVER=sqlite
DB_FILE=data/app.db
CSRF_ORIGIN=http://localhost:3000
```

> `.env` **tidak pernah** di-commit (sudah di `.gitignore`).

### 3. Build CSS

Tailwind dikompilasi ke `public/style.css` (file ini juga di-gitignore, jadi
harus dibangun):

```bash
bun run build:css
```

### 4. Jalankan

```bash
bun run start      # mode normal
# atau
bun run dev        # server + hot reload
```

Buka <http://localhost:3000>.

Database dan folder upload dibuat otomatis saat pertama kali dijalankan:

```
data/app.db      # SQLite (gitignored)
uploads/*.pdf    # file PDF (gitignored)
```

### 5. Buat akun admin pertama

Buka `/studio/register`. **Pengguna pertama otomatis menjadi admin** — setelah
itu pendaftar berikutnya menjadi `contributor`.

Untuk mengelola peran akun lain: **Studio → Akun** (khusus admin).

---

## Menjalankan dengan Docker

Repo ini sudah menyertakan `Dockerfile` dan `docker-compose.yml`.

### Docker Compose (disarankan)

```bash
docker compose up -d --build        # build + jalankan
docker compose ps                   # cek status (harus "healthy")
docker compose logs -f              # log server
docker compose down                 # hentikan container (data tetap)
docker compose down -v              # hentikan + hapus volume (data hilang)
```

Buka <http://localhost:3000>.

Port, origin CSRF, dan data persisten bisa diatur lewat environment:

```bash
# jalankan di port lain
DIDER_PORT=8080 CSRF_ORIGIN=http://localhost:8080 docker compose up -d
```

> **Penting:** `CSRF_ORIGIN` harus sama dengan origin yang dipakai di browser
> (termasuk port). Kalau beda, semua form POST akan ditolak dengan **403**.

Data disimpan di dua named volume, jadi aman saat container dibuat ulang:

| Volume | Isi |
|---|---|
| `dider-data` | `data/app.db` (database SQLite) |
| `dider-uploads` | PDF hasil upload |

### Docker biasa (tanpa Compose)

```bash
docker build -t dider .

docker run -d --name dider \
  -p 3000:3000 \
  -e CSRF_ORIGIN=http://localhost:3000 \
  -v dider-data:/app/data \
  -v dider-uploads:/app/uploads \
  dider
```

### Cek kesehatan

Image punya `HEALTHCHECK` yang memanggil endpoint `/health`:

```bash
curl http://localhost:3000/health
# {"ok":true,"driver":"sqlite"}
```

### Catatan produksi

- Taruh di belakang reverse proxy (Nginx/Caddy) untuk HTTPS, lalu set
  `CSRF_ORIGIN` ke URL publik (`https://dider.example.com`).
- Backup cukup dengan menyalin volume `dider-data` **dan** `dider-uploads`
  (database tanpa file PDF tidak berguna).
- Supabase belum dipakai oleh route mana pun (masih sqlite-first), jadi jangan
  set `DB_DRIVER=supabase` pada image ini.

---

## Pengembangan

### Perintah harian

```bash
bun run dev        # server http://localhost:3000 dengan hot reload
bun run dev:css    # compile Tailwind dalam mode watch (terminal terpisah)
bun test           # jalankan semua unit test
bun run build:css  # build CSS sekali (dipakai CI & Docker)
bun run start      # jalankan tanpa hot reload
```

Alur yang disarankan: **dua terminal** — satu `bun run dev`, satu
`bun run dev:css`.

### Di mana mengubah apa

| Ingin mengubah | Sentuh file |
|---|---|
| Rute/URL | `src/routes/web.ts` + controller terkait |
| Query SQL | `src/models/*.model.ts` |
| Alur form (POST → redirect) | `src/controllers/*.controller.ts` |
| Tampilan HTML | `views/**/*.eta.html` |
| Kelas Tailwind / komponen | `src/styles/input.css` lalu `bun run build:css` |
| Skema DB | `src/db.ts` (+ `supabase/migrations/001_init.sql`) |
| Reader flipbook | `views/homepage/read.eta.html` |

### Konvensi penting

- Template bernama `*.eta.html`. `layout`/`include` **wajib** diawali `/`
  (relatif ke root `views/`).
- Konten halaman masuk ke layout lewat **`it.body`** (bukan `it.content`).
- Semua mutasi via **form POST** lalu redirect (PRG) — **jangan** menambah
  `/api/*` atau `fetch()` ke endpoint JSON.
- Identifier kode, kolom DB, dan URL memakai **Bahasa Inggris**; teks untuk
  pengguna tetap **Bahasa Indonesia**. Detail pemetaan ada di
  [AGENTS.md](AGENTS.md#konvensi-penamaan-identifier--url--bahasa-inggris).
- Jangan mengedit `public/style.css` langsung — itu hasil kompilasi.

### Reset database lokal

Skema ditulis **fresh** (belum ada migrasi bertahap), jadi kalau skema berubah:

```bash
rm -f data/app.db*    # atau docker compose down -v untuk Docker
```

### Ganti ke Supabase (opsional)

1. `bun add @supabase/supabase-js`
2. Jalankan `supabase/migrations/001_init.sql` di SQL Editor Supabase.
3. Set di `.env`:
   ```ini
   DB_DRIVER=supabase
   SUPABASE_URL=...
   SUPABASE_ANON_KEY=...
   ```

Catatan: route masih **sqlite-first**. Mode Supabase belum diimplementasikan —
controller mengembalikan `501` dan ada guard `if (!db.sqlite)`. Jangan hapus
guard itu sebelum branch Supabase benar-benar dibuat.

---

## Konfigurasi

Semua lewat environment variable (lihat `.env.example`):

| Variabel | Default | Keterangan |
|---|---|---|
| `PORT` | `3000` | Port HTTP server |
| `DB_DRIVER` | `sqlite` | `sqlite` (aktif) atau `supabase` (belum aktif) |
| `DB_FILE` | `data/app.db` | Lokasi file SQLite |
| `CSRF_ORIGIN` | `http://localhost:3000` | Origin yang diizinkan untuk form POST |
| `SUPABASE_URL` | – | Hanya untuk `DB_DRIVER=supabase` |
| `SUPABASE_ANON_KEY` | – | Hanya untuk `DB_DRIVER=supabase` |

---

## Rute

| Method | Path | Aksi | Auth |
|--------|------|------|------|
| GET | `/` | Rak buku / beranda (`?sort=latest\|popular`) | - |
| GET | `/health` | Health check (`{"ok":true}`) | - |
| GET | `/explore` | Daftar publik (`?q=`, `?sort=`, `?label=`) | - |
| GET | `/read/:slug` | Reader flipbook; menambah `views` | - |
| GET | `/old-read/:id` | 301 → `/read/:slug` (kompatibilitas tautan lama) | - |
| GET/POST | `/studio/login` | Login | guest |
| GET | `/studio/register` | Form pendaftaran | guest |
| POST | `/studio/register` | Buat akun (pertama = admin) | guest |
| POST | `/studio/logout` | Logout | ✓ |
| GET | `/studio` | Dashboard ringkasan | ✓ |
| GET | `/studio/documents` | Dokumen milik sendiri + tab status | ✓ |
| POST | `/studio/documents` | Upload PDF (multipart: `title` + `pdf`) | ✓ |
| GET | `/studio/documents/trash` | Daftar dokumen di trash | ✓ |
| POST | `/studio/documents/:id/archive` | Arsipkan | ✓ |
| POST | `/studio/documents/:id/publish` | Terbitkan dari arsip | ✓ |
| POST | `/studio/documents/:id/delete` | Soft delete → trash | ✓ |
| POST | `/studio/documents/:id/restore` | Pulihkan dari trash | ✓ |
| POST | `/studio/documents/:id/hard-delete` | Hapus permanen (dari trash) | ✓ |
| POST | `/studio/documents/:id/trash-and-delete` | Trash + hapus permanen | ✓ |
| POST | `/studio/documents/:id/labels` | Tempel/lepas label | ✓ |
| GET | `/studio/posts` | Semua dokumen dari semua akun | admin |
| GET | `/studio/labels` | Kelola label | admin |
| POST | `/studio/labels` | Tambah label | admin |
| POST | `/studio/labels/:id/delete` | Hapus label | admin |
| GET | `/studio/accounts` | Kelola akun | admin |
| POST | `/studio/accounts/:id/role` | Ubah peran | admin |
| POST | `/studio/accounts/:id/password` | Reset password | admin |

Aturan upload: hanya PDF (`application/pdf` atau ekstensi `.pdf`), maksimal
**50MB**, disimpan sebagai `uploads/<uuid>.pdf`. Session berlaku **7 hari**.

---

## Struktur Proyek

```
dider/
├── src/
│   ├── index.ts               # entry: server Bun (PORT dari env)
│   ├── app.ts                 # Hono app + middleware (logger, secureHeaders, csrf) + static
│   ├── db.ts                  # init DB (sqlite|supabase) + skema fresh
│   ├── view.ts                # setup Eta + helper view()/redirect()/flash*
│   ├── models/                # MODEL — query SQL
│   │   ├── user.model.ts      #   users: register, verifyPassword (argon2), role
│   │   ├── session.model.ts   #   sessions: create/find/delete
│   │   ├── project.model.ts   #   projects: search, stats, arsip, trash, restore
│   │   └── label.model.ts     #   labels & project_labels
│   ├── controllers/           # CONTROLLER — form POST → model → view/redirect
│   │   ├── auth.controller.ts     # login, register, logout
│   │   ├── dashboard.controller.ts# /studio
│   │   ├── page.controller.ts     # /, /explore, /read/:slug
│   │   ├── project.controller.ts  # /studio/documents*, /studio/posts
│   │   ├── label.controller.ts    # /studio/labels + label dokumen
│   │   └── account.controller.ts  # /studio/accounts
│   ├── middleware/
│   │   ├── auth.middleware.ts     # session helpers, requireAuth, requireAdmin
│   │   └── locals.middleware.ts   # inject user + flash ke context
│   ├── lib/
│   │   ├── pagination.ts      # metadata pagination + URL builder
│   │   └── slug.ts            # slugify judul → slug URL
│   ├── styles/input.css       # sumber Tailwind (palet navy + gold)
│   └── routes/web.ts          # pasang controller + injectLocals
├── views/                     # VIEW — template Eta
│   ├── layouts/               #   homepage & studio
│   ├── partials/              #   navbar, sidebar, book-card, pagination, dialog
│   ├── homepage/              #   index, explore, read (reader flipbook)
│   └── studio/                #   auth, documents, labels, accounts, dashboard
├── public/                    # aset statis (style.css hasil build, page-flip.css)
├── uploads/                   # PDF hasil upload (gitignored)
├── data/                      # SQLite (gitignored)
├── supabase/migrations/       # skema SQL versi Supabase (opsional)
├── test/                      # unit test (`bun test`, SQLite in-memory)
├── Dockerfile                 # image produksi
├── docker-compose.yml         # app + volume data/uploads
└── .github/                   # template issue/PR + CI
```

---

## Testing

```bash
bun test
```

Test memakai SQLite **in-memory**, jadi tidak menyentuh `data/app.db`. Request
POST di test wajib menyertakan header `origin` (CSRF) — lihat `formHeaders` di
`test/helpers.ts`.

| File | Menguji |
|---|---|
| `test/user.model.test.ts` | register, verifyPassword, hash tidak bocor |
| `test/session.model.test.ts` | create/find/delete session, TTL 7 hari |
| `test/project.model.test.ts` | CRUD dokumen, urutan latest/popular, views, arsip, trash, restore |
| `test/pagination.test.ts` | pagination dokumen, akun, label + pencarian |
| `test/status-role.test.ts` | peran, kepemilikan dokumen, status arsip/trash |
| `test/label.test.ts` | kelola label, tempel label, filter label |
| `test/akun.test.ts` | manajemen akun, ubah peran, reset password |
| `test/reader.test.ts` | aset vendor reader, deep link, gestur mobile, zoom |
| `test/web.test.ts` | render view, auth, upload valid/invalid, alur dokumen, flash |

### CI (GitHub Actions)

Workflow `.github/workflows/ci.yml` berjalan pada **setiap Pull Request ke
`master`** dan setiap push ke `master`. Terdiri dari dua job, keduanya **wajib
hijau** sebelum PR bisa di-merge (lihat *Branch protection* di bawah):

| Job | Yang diperiksa |
|---|---|
| **`verify`** | `bun install --frozen-lockfile` (lockfile harus sinkron), `bun test`, `bun run build:css`, CSS hasil build tidak kosong, `bun build` (semua import resolve), dan penjaga artefak (`.env`, `data/`, `uploads/`, `*.db`, `public/style.css` tidak boleh ter-track) |
| **`docker`** | `docker build` image produksi, lalu container dijalankan dan `/health` harus merespons |

Type check (`tsc --noEmit`) **wajib hijau** — repo bersih dari error tipe.

### Branch protection

`master` dilindungi dengan aturan berikut (dikelola lewat GitHub Settings →
Branches, atau API):

- **Status check wajib:** `verify` dan `docker` — PR tidak bisa merge kalau
  salah satu merah atau belum selesai.
- **Wajib branch up-to-date** sebelum merge (`strict`), jadi PR harus di-rebase
  atau merge `master` terbaru dulu.
- **Diskusi harus resolved** sebelum merge.
- **Force push & hapus branch dilarang.**
- **Tidak ada kewajiban approval** — supaya PR solo (maintainer tunggal) tetap
  bisa di-merge sendiri. Mutu tetap dijaga oleh CI wajib di atas.

Karena tidak ada review wajib, **CI adalah satu-satunya gerbang**: jangan merge
PR yang check-nya merah, dan jangan pakai `--admin` untuk melewatinya kecuali
keadaan darurat.

Menjalankan pemeriksaan CI secara lokal sebelum push:

```bash
bun install --frozen-lockfile
bun test
bun run build:css
bun build src/index.ts --target=bun --external "@supabase/supabase-js" --outfile=/tmp/check.js
docker build -t dider:test .        # opsional, butuh Docker
```

---

## Kontribusi

Proyek ini **open source** dan kontribusi sangat terbuka — baik kode,
dokumentasi, desain, maupun laporan bug.

### Alur singkat

1. **Fork** repository, lalu clone fork-mu:
   ```bash
   git clone https://github.com/<username>/dider.git
   cd dider
   git remote add upstream https://github.com/ccit-venture/dider.git
   ```
2. Sinkronkan `master` sebelum mulai:
   ```bash
   git checkout master
   git pull upstream master
   ```
3. Buat branch baru dengan nama deskriptif:
   ```bash
   git checkout -b feat/nama-fitur
   ```
4. Kerjakan perubahan, lalu pastikan hijau:
   ```bash
   bun test
   bun run build:css
   ```
5. Commit dengan pesan yang jelas (lihat [CONTRIBUTING.md](CONTRIBUTING.md)
   untuk gaya commit: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`).
6. Push ke fork dan buka **Pull Request** ke `ccit-venture/dider:master`,
   lengkapi checklist di template PR.

### Sebelum menulis kode

- Baca **[AGENTS.md](AGENTS.md)** — berisi struktur, konvensi Eta, aturan
  form POST (tanpa JSON API), hal-hal yang sering salah, dan konvensi
  penamaan.
- Baca **[CONTRIBUTING.md](CONTRIBUTING.md)** — panduan fork, sinkron upstream,
  dan gaya commit.
- Tambahkan/ sesuaikan **test** untuk perilaku baru (setiap halaman atau aksi
  sebaiknya punya cakupan di `test/`).

### Melaporkan masalah

- Bug & usulan fitur: buka [issue](https://github.com/ccit-venture/dider/issues)
  dengan template yang tersedia.
- **Kerentanan keamanan: jangan** buka issue publik — ikuti
  [SECURITY.md](SECURITY.md).

Semua partisipan terikat pada [Kode Etik](CODE_OF_CONDUCT.md) (Contributor
Covenant v2.1). Kontak penegakan: mhudyaramadhana@gmail.com.

---

## Kontributor

| Nama | GitHub | Peran |
|------|--------|-------|
| Muhammad Hudya Ramadhana | [@perogeremmer](https://github.com/perogeremmer) | Maintainer, backend & API |
| Aqib Java Abdullah | [@aqib-java](https://github.com/aqib-java) | Rak buku & katalog ([#9](https://github.com/ccit-venture/dider/pull/9)), trash & soft delete ([#10](https://github.com/ccit-venture/dider/pull/10)) |

**Institusi:** CEP CCIT-FTUI

---

## Lisensi

MIT License — bebas digunakan, dimodifikasi, dan didistribusikan dengan
menyertakan atribusi. Lihat [LICENSE](LICENSE).

---

<p align="center">
  <sub>Dider · Venture Studio CCIT-FTUI</sub>
</p>
