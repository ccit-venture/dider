# Dider

> Platform baca dokumen & majalah digital: unggah PDF dari studio, pembaca
> membukanya sebagai **flipbook** (halaman bisa ditarik & dibalik) langsung di
> browser — tanpa aplikasi tambahan, tanpa konversi manual.

[![CI](https://github.com/ccit-venture/dider/actions/workflows/ci.yml/badge.svg)](https://github.com/ccit-venture/dider/actions/workflows/ci.yml)
![Stack](https://img.shields.io/badge/stack-Bun%20%7C%20Hono%20%7C%20Eta%20%7C%20SQLite-blue)
![License](https://img.shields.io/badge/license-MIT-lightgrey)

Dider dipakai untuk publikasi **CCIT FTUI**, tapi tidak terikat satu
institusi — siapa pun bisa menjalankan instance sendiri.

---

## Fitur

**Untuk pembaca**

- Reader flipbook layar penuh: swipe/tarik halaman, thumbnail, zoom 100–250%,
  fullscreen, deep link per halaman (`/read/<slug>#p=7`), unduh PDF asli.
- Rak buku & jelajah dengan pencarian, urutan (terbaru/terpopuler), filter label.
- Responsif: satu halaman di HP, dua halaman di desktop; navigasi keyboard.
- Pemuatan bertahap + cache LRU, jadi PDF besar tetap ringan.

**Untuk pengelola (Studio)**

- Peran `admin` dan `contributor`; pengguna pertama yang mendaftar jadi admin.
- Upload PDF (maks 50MB), judul otomatis jadi slug.
- Siklus hidup dokumen: **Terbit** → **Arsip** → **Trash** → hapus permanen.
- Label terkurasi (admin mendefinisikan, kontributor memilih).
- Kelola akun: ubah peran, reset password. Pagination + pencarian di semua daftar.

**Teknis**

- Server-rendered MVC (gaya Laravel) — semua mutasi lewat **form POST + redirect
  (PRG)**, tanpa JSON API. Interaksi berat murni di browser (`pdf.js` + StPageFlip).
- SQLite-first: satu file database, tanpa server DB terpisah.
- Keamanan: session `httpOnly`, argon2 (`Bun.password`), CSRF origin-check,
  escape HTML default Eta, validasi upload, guard peran di server.

## Stack

**Bun** · **Hono** · **Eta** (template) · **SQLite** · **Tailwind** · vanilla JS

---

## Mulai Cepat

Butuh [Bun](https://bun.sh) **≥ 1.2**.

```bash
git clone https://github.com/ccit-venture/dider.git
cd dider
bun install
cp .env.example .env
bun run build:css          # public/style.css di-gitignore, wajib dibangun
bun run dev                # http://localhost:3000
```

Buka <http://localhost:3000>, lalu daftar di `/studio/register` — **akun pertama
otomatis jadi admin**.

`data/app.db` dan `uploads/` dibuat otomatis saat pertama dijalankan.

Saat mengembangkan, jalankan `bun run dev:css` di terminal kedua (watch
Tailwind).

## Docker

Untuk mencoba di mesin lokal:

```bash
docker compose up -d --build
docker compose ps                 # harus "healthy"
curl localhost:3000/health        # {"ok":true,"driver":"sqlite"}
```

Untuk **produksi** (HTTPS otomatis, port aplikasi tidak terbuka ke host):

```bash
DOMAIN=dider.example.com \
CSRF_ORIGIN=https://dider.example.com \
  docker compose -f docker-compose.prod.yml up -d --build
```

Stack produksi menjalankan `app` + `caddy` (Let's Encrypt via
[`deploy/Caddyfile`](deploy/Caddyfile)). Butuh DNS `DOMAIN` mengarah ke server dan
port 80/443 terbuka. Kalau sudah ada Nginx/Traefik sendiri, pakai
`docker-compose.yml` biasa lalu proxy ke `127.0.0.1:3000`.

Data persisten di volume `dider-data` (SQLite) dan `dider-uploads` (PDF) —
backup keduanya, database tanpa file PDF tidak berguna.

> **Penting:** set `CSRF_ORIGIN` ke origin yang benar-benar dipakai browser
> (termasuk port). Kalau beda, semua form POST ditolak **403**.

## Cloudflare Workers (D1 + R2)

Dider juga bisa jalan serverless: **D1** untuk database, **R2** untuk PDF,
**assets** untuk CSS/vendor. Entry point-nya `src/worker.ts`.

```bash
bunx wrangler login
bunx wrangler d1 create dider-db        # salin database_id ke wrangler.jsonc
bunx wrangler r2 bucket create dider-items   # R2 harus di-enable dulu di dashboard
bun run db:migrate:remote
bun run deploy:worker
```

> Punya lebih dari satu organization di akun Cloudflare? Kunci targetnya dulu
> dengan `export CLOUDFLARE_ACCOUNT_ID=<uuid-org>`, kalau tidak wrangler akan
> bertanya interaktif (dan bisa salah org).

Set `CSRF_ORIGIN` di `wrangler.jsonc` ke origin publik (boleh daftar dipisah
koma, mis. `http://localhost:8787,https://dider.<subdomain>.workers.dev`) — kalau
beda, form POST ditolak 403. **Domain belum perlu**: `*.workers.dev` sudah HTTPS
dan stabil. Panduan lengkap (termasuk migrasi data dari SQLite dan batas
platform): **[docs/deploy-cloudflare-workers.md](docs/deploy-cloudflare-workers.md)**.

Sebelum deploy, jalankan `bun run smoke:worker` — skrip itu menjalankan worker
sungguhan (workerd + D1 + R2 lokal) dan menelusuri register → upload → reader →
file, sehingga bug runtime seperti `EvalError` (template Eta dikompilasi dengan
`new Function`, dilarang Workers) tertangkap lebih awal.

Kalau hanya ingin CDN/HTTPS Cloudflare tanpa D1, cukup nyalakan proxy oranye +
SSL mode *Full (strict)* di depan instance Docker — nol perubahan kode.

## Konfigurasi

Lihat `.env.example`. `.env` tidak pernah di-commit.

| Variabel | Default | Keterangan |
|---|---|---|
| `PORT` | `3000` | Port HTTP server |
| `DB_DRIVER` | `sqlite` | `sqlite` (aktif) atau `supabase` (belum diimplementasikan) |
| `DB_FILE` | `data/app.db` | Lokasi file SQLite |
| `CSRF_ORIGIN` | `http://localhost:3000` | Origin yang diizinkan untuk form POST (boleh daftar dipisah koma) |
| `SUPABASE_URL` / `SUPABASE_ANON_KEY` | – | Hanya untuk `DB_DRIVER=supabase` |

## Perintah

| Perintah | Fungsi |
|---|---|
| `bun run dev` | Server + hot reload |
| `bun run dev:css` | Tailwind watch (terminal terpisah) |
| `bun run build:css` | Build CSS sekali (dipakai CI & Docker) |
| `bun run build:assets` | CSS + vendor pdfjs/page-flip + precompile template (untuk Workers) |
| `bun run dev:worker` | `wrangler dev` — Worker lokal dengan D1 + R2 |
| `bun run smoke:worker` | Smoke test worker sungguhan: halaman, register, upload, R2 Range |
| `bun run deploy:worker` | Build aset lalu `wrangler deploy` |
| `bun run db:migrate:local` / `:remote` | Terapkan skema D1 |
| `bun run start` | Jalankan tanpa hot reload |
| `bun test` | Semua unit test (SQLite in-memory) |

## Struktur Singkat

```
src/
├── index.ts · app.ts · db.ts · view.ts
├── routes/web.ts              # semua rute halaman
├── controllers/               # form POST → model → view/redirect
├── models/                    # query SQL
├── middleware/                # auth, locals (user + flash)
└── lib/                       # pagination, slug, dsb.
views/                         # template Eta (layouts, partials, homepage, studio)
public/                        # style.css hasil build + aset statis
test/                          # unit test
uploads/ · data/               # PDF & SQLite (gitignored)
```

**Mau mengubah apa?**

| Kebutuhan | File |
|---|---|
| Rute/URL | `src/routes/web.ts` + controller terkait |
| Query SQL | `src/models/*.model.ts` |
| Alur form | `src/controllers/*.controller.ts` |
| Tampilan | `views/**/*.eta.html` |
| Gaya Tailwind | `src/styles/input.css` lalu `bun run build:css` |
| Reader flipbook | `views/homepage/read.eta.html` |

Baca **[AGENTS.md](AGENTS.md)** sebelum menulis kode — berisi konvensi Eta,
aturan form POST (tanpa JSON API), dan hal-hal yang sering salah.

## Testing & CI

```bash
bun test
```

Test memakai SQLite **in-memory**, tidak menyentuh `data/app.db`. Request POST di
test wajib menyertakan header `origin` (CSRF) — lihat `test/helpers.ts`.

CI (`.github/workflows/ci.yml`) jalan di setiap PR dan push ke `master`, dengan
dua job yang **wajib hijau**: `verify` (`bun install --frozen-lockfile`,
`bun test`, `bun run build:css`, `tsc --noEmit`, `bun build`) dan `docker`
(build image + cek `/health`).

## Kontribusi

Kontribusi terbuka untuk kode, dokumentasi, desain, maupun laporan bug.

1. **Fork** repo, clone, lalu `git remote add upstream https://github.com/ccit-venture/dider.git`.
2. Sinkronkan `master`: `git pull upstream master`.
3. Buat branch deskriptif: `git checkout -b feat/nama-fitur`.
4. Pastikan hijau sebelum push: `bun test && bun run build:css`.
5. Buka **Pull Request** ke `ccit-venture/dider:master` dan lengkapi checklist
   template PR.

Detail fork/sinkronisasi dan gaya commit ada di **[CONTRIBUTING.md](CONTRIBUTING.md)**.
Bug & usulan fitur lewat [issue](https://github.com/ccit-venture/dider/issues).

**Kerentanan keamanan: jangan** buka issue publik — ikuti [SECURITY.md](SECURITY.md).

Semua partisipan terikat [Kode Etik](CODE_OF_CONDUCT.md) (Contributor Covenant
v2.1). Kontak: mhudyaramadhana@gmail.com.

## Kontributor

| Nama | GitHub | Peran |
|---|---|---|
| Muhammad Hudya Ramadhana | [@perogeremmer](https://github.com/perogeremmer) | Maintainer, backend & API |
| Aqib Java Abdullah | [@aqib-java](https://github.com/aqib-java) | Rak buku & katalog ([#9](https://github.com/ccit-venture/dider/pull/9)), trash & soft delete ([#10](https://github.com/ccit-venture/dider/pull/10)) |

**Institusi:** CEP CCIT-FTUI

## Lisensi

[MIT](LICENSE) — bebas digunakan, dimodifikasi, dan didistribusikan dengan
menyertakan atribusi.
