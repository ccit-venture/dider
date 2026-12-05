# AGENTS.md — Panduan untuk AI & Developer

Panduan kerja pada repositori **Dider**. Baca ini sebelum mengubah kode agar
tidak merusak struktur, path import, atau konvensi yang sudah ada.

## Ringkasan Proyek

Platform baca dokumen & majalah digital ala pubhtml5.com: **upload PDF** dari
area admin, pembaca membukanya dengan pengalaman **flipbook** (efek membalik
halaman) via **pdf.js** + **StPageFlip** di browser.

Stack: **Bun + Hono + Eta (template engine) + SQLite + Tailwind + vanilla JS** —
server-rendered MVC (gaya Laravel).

Arsitektur alur:
**Browser (form POST)** → **Routes** (`src/routes/web.ts`) → **Controller**
(`src/controllers/`) → **Model** (`src/models/`) → SQLite, lalu Controller
mengembalikan **View Eta** (`views/`) → HTML. File PDF disimpan di `uploads/`
dan di-serve statis.

**TIDAK ada JSON API** — semua submit via form POST + redirect (PRG).
Jangan menambahkan route `/api/*` atau `fetch()` ke endpoint JSON.

## Standar Kontribusi & Open Source

Repositori ini publik (open source) di `ccit-venture/dider`. Perhatikan:

- **Template issue/PR** ada di `.github/` — saat membuat PR wajib melengkapi
  checklist yang ada di `PULL_REQUEST_TEMPLATE.md`.
- **CONTRIBUTING.md** berisi panduan fork, clone, sinkron upstream, dan gaya
  commit. AJAK kontributor baru membaca file ini dan `AGENTS.md`.
- **Kode Etik** di `CODE_OF_CONDUCT.md` (Contributor Covenant v2.1 — Bahasa
  Indonesia). Kontak penegakan: mhudyaramadhana@gmail.com (Hudya).
- **Keamanan**: laporkan via SECURITY.md (jangan buka issue publik).
- **CI (`.github/workflows/ci.yml`)**: `bun install` + `bun test` +
  `bun run build:css` di setiap push/PR ke `master`. Pastikan semua hijau
  sebelum merge.

## Struktur Penting

```
src/
├── index.ts                # entry: server Bun (port 3000). JANGAN taruh logika bisnis di sini
├── app.ts                  # createApp(db): middleware (logger, secureHeaders, csrf) + static
│                           #   /uploads/* → ./uploads (PDF), /vendor/* → ./node_modules (pdfjs/page-flip)
├── db.ts                   # initDb() (sqlite | supabase) + migrate() (skema: users, sessions, projects)
├── view.ts                 # setup Eta + helper view()/redirect()/flash*. Analog view() Laravel
├── models/                 # MODEL — query SQL. Satu class per tabel/domain
│   ├── user.model.ts       #   users (auth admin)
│   ├── session.model.ts    #   sessions
│   └── project.model.ts    #   projects (dokumen PDF: id, title, slug, pdf_path)
├── controllers/            # CONTROLLER — parse form → model → view/redirect
│   ├── auth.controller.ts  #   /studio/login, /studio/register, /studio/logout
│   ├── page.controller.ts  #   GET / (homepage), GET /explore, GET /read/:slug (reader)
│   └── project.controller.ts # /studio/documents* — upload PDF, list, hapus
├── middleware/
│   ├── auth.middleware.ts  # getUserId / createSession / destroySession / requireAuth / redirectIfAuthenticated
│   └── locals.middleware.ts # inject user + flash ke context untuk semua halaman
└── routes/
    └── web.ts              # pasang controller + injectLocals(db)
views/                      # VIEW — template Eta
├── layouts/                # admin.eta.html & homepage.eta.html (pakai it.body)
├── partials/               # navbar + errors.eta.html
├── studio/                 # auth/, documents/ (index+trash), labels/, accounts/
└── homepage/               # index.eta.html, explore.eta.html, read.eta.html (flipbook)
public/                     # aset statis: style.css (hasil Tailwind), page-flip.css
uploads/                    # file PDF hasil upload (di-gitignore)
test/                       # unit test
```

## Konvensi Penamaan (identifier & URL = Bahasa Inggris)

Semua **identifier kode, kolom DB, nama tabel, dan URL memakai Bahasa Inggris**.
Yang tetap Bahasa Indonesia hanya **teks yang dilihat pengguna** (label UI, pesan
flash, judul halaman) dan komentar/dokumentasi.

| Dulu (ID) | Sekarang (EN) |
|---|---|
| `projects.nama` | `projects.title` |
| `projects.kategori` | `projects.category` |
| `labels.nama`, `labels.jumlah` | `labels.title`, `labels.total` |
| `users.role = 'kontributor'` | `users.role = 'contributor'` |
| `jumlah_dokumen` | `document_count` |
| `/jelajah`, `/majalah/:slug`, `/baca/:id` | `/explore`, `/read/:slug`, `/old-read/:id` |
| `/studio/dokumen`, `/studio/postingan` | `/studio/documents`, `/studio/posts` |
| `/studio/akun`, `/studio/label` | `/studio/accounts`, `/studio/labels` |
| `?urut=`, `?peran=` | `?sort=`, `?role=` |
| field form `nama` | field form `title` |

Jangan kembalikan penamaan Indonesia untuk hal-hal di atas.

## Konvensi Penting

### View Eta (kritis!)

- File template bernama `*.eta.html` — jangan ubah ekstensi (konfigurasi
  `defaultExtension` di `src/view.ts`).
- Setiap halaman diawali `<% layout("/layouts/studio") %>` (atau homepage).
  **Path layout/include WAJIB diawali `/`** agar relatif ke root `views/`
  (misal `include("/partials/errors", {...})`) — tanpa `/`, Eta resolve relatif
  ke folder template dan gagal.
- **Konten halaman masuk ke layout via `it.body`** (bukan `it.content`).
- Escape otomatis default (`<%=`). Gunakan `<%~` HANYA untuk HTML mentah
  (contoh: flash/navbar via include).
- Judul halaman: `<% it.title = "..." %>` di baris atas halaman.
- Render di controller via `view(c, "studio/documents/index", { documents })` dari
  `src/view.ts`.

### Upload PDF & Reader

- Upload di `POST /studio/documents` (multipart, field `title` + `pdf`, wajib login). Validasi:
  `file.type === "application/pdf"` ATAU ekstensi `.pdf`, maks **50MB**.
  JANGAN pindahkan validasi ini tanpa tes.
- File disimpan `uploads/<uuid>.pdf` (folder di-gitignore; path dari env
  `UPLOAD_DIR`, default `uploads`). Metadata (title, slug, path) di tabel `projects`.
- File di-serve via `serveStatic` `/uploads/*` (lihat `src/app.ts`).
- Reader publik di `GET /read/:slug` → view `homepage/read` memakai:
  - `/vendor/pdfjs-dist/build/pdf.min.mjs` (ESM) + worker `pdf.worker.min.mjs`
  - `/vendor/page-flip/dist/js/page-flip.browser.js` (global `St.PageFlip`)
  - `/page-flip.css`
  Ketiga path vendor ini TIDAK boleh diubah — route `/vendor/*` menunjuk
  `./node_modules`.
- Reader tampil **layar penuh** (`fixed inset-0`) dengan toolbar atas, drawer
  thumbnail, dan navigasi bawah. Interaksi kuncinya:
  - halaman diraster **bertahap** (`rasterize` + `pumpWindow`, jendela ±8
    halaman, cache LRU `halaman@lebar`). JANGAN kembali meraster semua halaman
    di awal — lambat dan boros memori untuk PDF besar.
  - `layoutBook()` mengatur ukuran buku (fit lebar **dan** tinggi, × `zoom`)
    dengan memutasi `flip.getSettings().maxWidth/minWidth`, lalu memusatkan
    buku (sampul/halaman terakhir digeser `translateX` setengah halaman).
  - nomor halaman disimpan di hash `#p=N` (`history.replaceState`) dan dibaca
    saat init → tautan bisa dibagikan per halaman.
  - `sharpenCanvas()` menskalakan backing store kanvas dengan
    `devicePixelRatio` × zoom (library hanya memakai piksel CSS → buram di
    retina).
  - Zoom/pan TIDAK boleh mengubah layout (`maxWidth`/lebar blok): semuanya
    lewat `applyZoom()` → `transform` pada `#flipbook-stage` (`panX/panY` +
    `scale`), supaya mulus dan tidak re-flow kanvas. Resolusi kanvas & raster
    halaman dipertajam tertunda (`scheduleResharpen`, ~150ms).
  - `trackSlide()` menggeser buku mengikuti progres lipatan halaman
    (`getFlippingProgress`) — sampul/halaman akhir tetap di tengah tanpa
    melompat di akhir flip.
  - `matchCanvasBackground()` memetakan putih latar kanvas ke warna panggung
    agar sisi kosong sampul/halaman akhir tidak jadi kotak putih.
- **Mobile (mayoritas pembaca)**: satu jari ditangani library (`useMouseEvents:
  true`) → halaman bisa **ditarik-tahan mengikuti jari** dan swipe cepat
  otomatis membalik. Lapisan kita hanya menambah: tap cepat (<240ms) untuk
  navigasi zona, double-tap & pinch untuk zoom, pan satu jari saat di-zoom
  (event sentuh di-`stopPropagation` di fase capture supaya library tidak
  ikut melipat saat zoom).
  - `userStop` di-patch: tap tanpa geser di layar sentuh TIDAK diteruskan ke
    library (library membalik halaman untuk setiap tap, sehingga tap untuk
    double-tap zoom ikut membalik). Tarik & swipe tetap ke library.
  - `stopMove` di-patch agar ambang balik memakai jarak tarikan **30%** lebar
    halaman (`dragDistance`); aturan bawaan menuntut tarikan selebar satu
    halaman — tidak realistis di HP.
  - JANGAN set `disableFlipByClick: true`: library akan menolak flip
    programatik (tombol/swipe) yang titik asalnya bukan pojok buku.
  - Jangan hapus `touch-none` / `overscroll-none` (memicu scroll &
    pull-to-refresh browser saat menggeser halaman).
- Hapus dokumen = hapus baris DB **dan** file (`unlinkSync(pdf_path)`).

### Form & Request

- Semua mutasi pakai `<form method="post">` → controller → `redirect(c, ...)`
  (PRG). Jangan buat JSON API / fetch.
- `c.req.parseBody()` untuk baca form (urlencoded/multipart; field file
  kembali sebagai `File`).
- Flash message: `flashSuccess` / `flashError` sebelum redirect; tampilkan di
  layout via `it.flash`.

### Auth & Middleware

- `requireAuth(db)` redirect ke `/studio/login` (bukan 401 JSON).
- `redirectIfAuthenticated(db)` untuk halaman guest (login/register).
- `injectLocals(db)` dipasang sekali di `web.ts` — resolve `it.user` + `it.flash`.
- Session cookie `sid` (httpOnly, 7 hari). Password wajib `Bun.password`
  (argon2).
- **DB driver env-driven** (`src/db.ts`): `DB_DRIVER=sqlite` (default) atau
  `supabase`. Mode supabase **belum diimplementasikan** — controller mengecek
  `if (!db.sqlite)` lalu return `501`. JANGAN hapus guard ini.
- CSRF: `hono/csrf` origin-check via `CSRF_ORIGIN` env (default
  `http://localhost:3000`). Form POST dari origin lain → 403.
- **`.env`** TIDAK pernah di-commit (sudah di `.gitignore`). Cukup ikuti
  `.env.example`.

## Cara Menjalankan

```bash
bun install
bun run dev        # terminal 1: server http://localhost:3000 (hot reload)
bun run dev:css    # terminal 2: compile Tailwind (watch)
```

## Menjalankan Test

```bash
bun test
```

DB test memakai SQLite **in-memory** (`:memory:` di `test/helpers.ts`) — tidak
menyentuh `data/app.db`. Request test form POST wajib menyertakan header
`origin: http://localhost:3000` (csrf) — lihat `formHeaders` di
`test/helpers.ts`. Upload test memakai `FormData` + `File`.

## Hal yang Sering Salah

- **Menambahkan JSON API / fetch** — project ini murni form POST (PRG).
- **`layout`/`include` tanpa prefix `/`** — template gagal ditemukan.
- **Pakai `it.content` di layout** — Eta v4 mengirim body sebagai `it.body`.
- **Menghidupkan kembali editor blok** — konsep Dider = upload PDF + reader
  flipbook. Tabel `projects` hanya `id, title, slug, pdf_path, category, status` (skema lama dengan
  `ukuran`/`halaman` otomatis di-drop oleh migrasi).
- **Mengubah path vendor pdfjs/page-flip** — reader akan rusak.
- **Upload tanpa validasi PDF/ukuran** — wajib lewat `parseProject`-style
  validasi di `project.controller.ts` (hanya PDF, ≤ 50MB).
- **Mengedit `public/style.css` langsung** — itu hasil compile Tailwind. Ubah
  `src/styles/input.css` lalu `bun run build:css`.
- **Menghapus guard `if (!db.sqlite)`** di controller — memecah mode
  sqlite-first.
- **POST tanpa Origin header di test** — kena 403 csrf.
- **Commit file `.env` / `data/` / `uploads/`** — sudah di-ignore, jangan
  di-add paksa (`git add -f`).
- **Menambah route tanpa tes** — setiap halaman/aksi baru sebaiknya punya
  coverage di `test/web.test.ts`.