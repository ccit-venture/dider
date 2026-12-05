# Dider

> Dider (Digital Reader) — platform baca dokumen & majalah digital ala
> [pubhtml5.com](https://pubhtml5.com/): **upload PDF**, baca dengan pengalaman
> **flipbook**.

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Stack](https://img.shields.io/badge/stack-Bun%20%7C%20Hono%20%7C%20Eta%20%7C%20SQLite-blue)
![License](https://img.shields.io/badge/license-MIT-lightgrey)

---

## Latar Belakang

Menyajikan majalah/dokumen digital biasanya butuh platform berbayar. Dider
memberikan cara sederhana: **upload PDF** dari area admin, lalu pembaca
membukanya dengan pengalaman **flipbook** (efek membalik halaman) seperti
majalah sungguhan — langsung dari browser.

## Arsitektur

Server-rendered MVC (gaya Laravel): Hono controller mengembalikan **view Eta**
(HTML), semua submit via **form POST** + redirect (PRG). Tidak ada JSON API
terpisah. PDF disimpan di `uploads/` dan dibaca via **pdf.js** + **StPageFlip**.

```mermaid
flowchart LR
    Browser["Browser<br/>form POST · Tailwind + vanilla JS"]
    Web["Hono Web Routes<br/>/ · /studio/* · /read/:slug"]
    Ctrl["Controllers<br/>auth · page · project"]
    Model["Models<br/>user · session · project"]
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

**Keamanan terpasang:** cookie session `httpOnly` + `sameSite=Lax`, password
di-hash argon2 (`Bun.password`), `hono/csrf` (origin) di semua request,
escape default Eta (`<%=`), validasi upload (hanya PDF, maks 50MB).

---

## Struktur Repository (MVC)

```
dider/
├── src/
│   ├── index.ts                # entry: server Bun (port 3000, hot reload)
│   ├── app.ts                  # build Hono app + middleware + static (/uploads, /vendor)
│   ├── db.ts                   # koneksi DB (sqlite | supabase) + migrasi
│   ├── view.ts                 # setup Eta + helper view()/redirect()/flash
│   ├── models/                 # MODEL — akses data / query SQL
│   │   ├── user.model.ts       #   users: register, verifyPassword (argon2)
│   │   ├── session.model.ts    #   sessions: create/find/delete session cookie
│   │   └── project.model.ts    #   projects: list/listShelf/listTrashed, create, incrementViews, softDelete, restore, delete
│   ├── controllers/            # CONTROLLER — form POST → model → view/redirect
│   │   ├── auth.controller.ts  #   /studio/login, /studio/register, /studio/logout
│   │   ├── page.controller.ts  #   GET / (homepage), GET /read/:slug (reader, +views)
│   │   └── project.controller.ts # /studio/documents* — upload, list, trash, restore, hapus
│   ├── middleware/
│   │   ├── auth.middleware.ts  # session helpers + requireAuth + guest
│   │   └── locals.middleware.ts # inject user login + flash ke context
│   └── routes/
│       └── web.ts              # router web: pasang controller + injectLocals
├── views/                      # VIEW — template Eta (Blade/EJS-like)
│   ├── layouts/                #   layout admin & homepage
│   ├── partials/               #   navbar + error list
│   ├── studio/                 #   tampilan studio (auth, documents, labels, accounts)
│   └── homepage/               #   tampilan publik (index, explore, read)
├── public/                     # aset statis (style.css Tailwind, page-flip.css)
├── uploads/                    # file PDF hasil upload (di-gitignore)
├── supabase/migrations/        # skema SQL versi Supabase (opsional)
├── test/                       # unit test (`bun test`, SQLite in-memory)
└── .github/                    # template issue/PR + CI
```

---

## Quickstart

```bash
bun install
bun run dev        # terminal 1: server di http://localhost:3000 (hot reload)
bun run dev:css    # terminal 2: compile Tailwind (watch)
```

Build CSS produksi: `bun run build:css` — hasilnya `public/style.css`.

---

## Rute

| Method | Path | View / Aksi | Auth |
|--------|------|-------------|------|
| GET | `/` | `homepage/index` — rak buku (`?rak=latest\|popular`) | - |
| GET | `/health` | health check | - |
| GET | `/explore` | `homepage/explore` — daftar publik (`?q=`, `?sort=`, `?label=`) | - |
| GET | `/read/:slug` | `homepage/read` — reader flipbook; menambah `views` | - |
| GET | `/old-read/:id` | 301 → `/read/:slug` (URL lama) | - |
| GET | `/studio/login` | `admin/auth/login` | guest |
| POST | `/studio/login` | login → `/studio/documents` | guest |
| GET | `/studio/register` | `admin/auth/register` | guest |
| POST | `/studio/register` | buat user → `/studio/documents` | guest |
| POST | `/studio/logout` | logout → `/` | ✓ |
| GET | `/studio/documents` | `studio/documents/index` — list + upload | ✓ |
| GET | `/studio/posts` | `studio/documents/index` — semua dokumen (admin) | ✓ |
| GET | `/studio/labels` | `studio/labels/index` — kelola label (admin) | ✓ |
| GET | `/studio/accounts` | `studio/accounts/index` — kelola akun (admin) | ✓ |
| POST | `/studio/documents` | upload PDF (multipart, field `title` + `pdf`) | ✓ |
| POST | `/studio/documents/:id/delete` | soft delete → trash (file tetap) | ✓ |
| POST | `/studio/documents/:id/archive` | arsipkan (sembunyi dari publik) | ✓ |
| POST | `/studio/documents/:id/publish` | terbitkan lagi dari arsip | ✓ |
| POST | `/studio/documents/:id/labels` | tempel/lepas label dokumen | ✓ |
| GET | `/studio/documents/trash` | `studio/documents/trash` — daftar di trash | ✓ |
| POST | `/studio/documents/:id/restore` | pulihkan dari trash | ✓ |
| POST | `/studio/documents/:id/hard-delete` | hapus permanen (hanya dari trash) | ✓ |
| POST | `/studio/documents/:id/trash-and-delete` | hapus permanen langsung dari daftar | ✓ |

Semua mutasi via form POST (PRG). Upload divalidasi: hanya `application/pdf`
(atau ekstensi `.pdf`), maksimal **50MB**, disimpan sebagai
`uploads/<uuid>.pdf`. Session berlaku 7 hari (`SESSION_TTL_DAYS`) dan session
kedaluwarsa dibersihkan saat login baru dibuat.

---

## Reader flipbook (`views/homepage/read.eta.html`)

Halaman baca tampil **layar penuh** (overlay gelap) dengan chrome sendiri,
mirip viewer majalah digital seperti pubhtml5. Semua logika di browser —
pdf.js meraster halaman, StPageFlip menjalankan animasi balik halaman.

- **Toolbar atas:** kembali ke rak, daftar halaman, zoom −/+/reset, mode
  satu/dua halaman, suara kertas, layar penuh, bagikan tautan, unduh PDF.
- **Drawer thumbnail:** grid semua halaman (raster 200px, dimuat malas lewat
  `IntersectionObserver`), klik untuk lompat, halaman aktif disorot emas.
- **Navigasi bawah:** tombol prev/next, input nomor halaman, slider, label
  rentang halaman (`4–5 / 12`).
- **Deep link:** nomor halaman disimpan di hash (`/read/<slug>#p=7`) dan
  dibaca saat halaman dibuka, jadi tautan bisa dibagikan per halaman.
- **Pemuatan bertahap:** halaman tidak lagi diraster semua di awal. Hanya
  jendela ±8 halaman di sekitar halaman aktif yang dimuat (`pumpWindow`),
  sisanya menampilkan spinner bawaan library; hasil raster disimpan sebagai
  cache LRU (`halaman@lebar`).
- **Resolusi & retina:** raster mengikuti ukuran layar (720–1700px), dan
  backing store kanvas diskalakan `devicePixelRatio` (`sharpenCanvas`).
- **Keyboard:** ←/→, PgUp/PgDn, Home/End, `+`/`-` zoom, `F` layar penuh,
  `S` suara, `T` daftar halaman, `Esc` tutup drawer.
- **Zoom** 100–250% memakai transform CSS (GPU) pada blok buku, bukan
  mengubah ukuran layout — jadi bisa dianimasikan dan tidak patah-patah saat
  pinch. Pan dilakukan dengan menggeser (drag) atau roda mouse, dan resolusi
  kanvas + raster halaman dipertajam otomatis ~150ms setelah gesture selesai
  (`scheduleResharpen`), sehingga hasil zoom tetap tajam.
- **Mobile / layar sentuh** (mayoritas pembaca):
  - tata letak satu halaman potret, tinggi pakai `100dvh` (tidak terpotong
    address bar browser HP), `overscroll-none` supaya tidak memicu
    pull-to-refresh saat menggeser halaman;
  - **tarik-tahan**: halaman mengikuti jari (lipatan sungguhan, sama seperti
    di desktop). Ambang jadi lebih ramah — tarikan **30% lebar halaman**
    sudah membalik (bawaan library: harus sampai punggung buku / selebar
    satu halaman penuh), dan tarikan lebih pendek otomatis kembali;
  - **swipe cepat** kiri/kanan juga membalik halaman (bawaan library, ambang
    40px di layar sentuh);
  - **tap** di sisi kiri/kanan (30%) = mundur/maju — semua tap di layar
    sentuh diurus lapisan kita, library tidak membalik halaman karena tap
    (kalau tidak, tap untuk zoom ikut membalik halaman);
  - **double-tap** = zoom masuk ke titik tap (200%); saat sedang zoom,
    double-tap = kembali 100% dan **tap tunggal diabaikan** supaya pan tidak
    tidak sengaja mengecilkan halaman; **pinch dua jari** juga zoom, satu
    jari = pan;
  - animasi flip dipersingkat (520ms) di layar sentuh;
  - target sentuh 44px, tombol sekunder (zoom, mode halaman, unduh) hanya
    tampil di desktop; unduh PDF tersedia di drawer thumbnail;
- **Geseran buku sinkron flip:** kanvas buku 2 halaman, sedangkan sampul &
  halaman terakhir hanya 1 halaman, jadi blok buku digeser setengah halaman.
  Geseran itu diikat ke progres lipatan halaman (`trackSlide` +
  `getFlippingProgress`) — buku meluncur perlahan saat halaman ditarik dan
  kembali sendiri kalau tarikan dibatalkan, bukan melompat di akhir flip.
- **Sisi kosong tanpa kotak putih:** library mengisi seluruh kanvas dengan
  putih; putih itu dipetakan ke warna latar (`matchCanvasBackground`) agar
  sisi kosong sampul/halaman akhir melebur dengan latar gelap.
- **Mobile:** otomatis mode satu halaman, drawer menimpa konten, buku
  menyesuaikan lebar/tinggi layar.

---

## Testing

```bash
bun test
```

Unit test pakai `bun test` (folder `test/`). DB test memakai SQLite **in-memory** —
tidak menyentuh `data/app.db`. Cakupan saat ini:

| File | Menguji |
|---|---|
| `test/session.model.test.ts` | create/find/delete session, TTL 7 hari |
| `test/user.model.test.ts` | register, verifyPassword, tanpa bocor hash |
| `test/project.model.test.ts` | CRUD dokumen, urutan latest/popular, views, soft delete, trash, restore |
| `test/web.test.ts` | render view, auth flow, upload PDF (valid/invalid), reader, rak buku, soft delete/trash/restore/hard delete, flash |

CI otomatis menjalankan `bun test` + `bun run build:css` di setiap push/PR ke
`master`.

---

## Ganti ke Supabase

1. `bun add @supabase/supabase-js`
2. Apply `supabase/migrations/001_init.sql` di Supabase (SQL Editor / `supabase db push`)
3. Copy `.env.example` → `.env`, set:
   ```
   DB_DRIVER=supabase
   SUPABASE_URL=...
   SUPABASE_ANON_KEY=...
   ```

Catatan: route saat ini **sqlite-first**. Saat pindah Supabase, tambahkan branch
`db.supabase` di tiap controller (pola `if (db.sqlite) { ... } else { ... }`).

---

## Roadmap

- **Thumbnail sampul tersimpan** — sampul kini dirender pdf.js di browser; simpan hasilnya agar rak tidak perlu mengunduh PDF.
- **Mode layar penuh** — pengalaman baca imersif ala pubhtml5.
- **Supabase driver** — implementasikan branch `db.supabase` di controller ([#4](https://github.com/ccit-venture/dider/issues/4)).
- **Duplikasi dokumen** — salin dokumen dengan id baru ([#6](https://github.com/ccit-venture/dider/issues/6)).

Lihat [issue-issue](https://github.com/ccit-venture/dider/issues) untuk daftar
pekerjaan yang sedang/akan dikerjakan.

---

## Kontribusi

Project ini **open source** — kontribusi sangat terbuka! Cara paling cepat:

1. **Fork** repository
2. Buat branch fitur: `git checkout -b feat/nama-fitur`
3. Jalankan test: `bun test`
4. Buat **Pull Request** dengan mengisi template yang sudah disediakan

Panduan lengkap (fork, sinkron upstream, gaya commit) →
[CONTRIBUTING.md](CONTRIBUTING.md). Sebelum mengubah kode, baca juga
[AGENTS.md](AGENTS.md) untuk konvensi struktur & hal yang sering salah.

Komunitas berpegang pada [Kode Etik](CODE_OF_CONDUCT.md). Untuk masalah
keamanan, jangan buka issue publik — lihat [SECURITY.md](SECURITY.md).

---

## Kontributor

| Nama | GitHub | Peran |
|------|--------|-------|
| Muhammad Hudya Ramadhana | [@perogeremmer](https://github.com/perogeremmer) | Maintainer, backend & API |
| Aqib Java Abdullah | [@aqib-java](https://github.com/aqib-java) | Rak buku & katalog ([#9](https://github.com/ccit-venture/dider/pull/9)), trash & soft delete ([#10](https://github.com/ccit-venture/dider/pull/10)) |

**Institusi:** CEP CCIT-FTUI

---

## Lisensi

MIT License — bebas digunakan dengan menyertakan atribusi.

---

<p align="center">
  <sub>Dider · Venture Studio CCIT-FTUI</sub>
</p>