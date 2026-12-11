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
├── index.ts                # entry runtime Bun (server, port 3000)
├── worker.ts               # entry runtime Cloudflare Workers (D1 + R2 + assets)
├── app.ts                  # createApp({ db, storage, csrfOrigin, installStatic })
├── db.ts                   # initDb() Bun (sqlite) + migrate() dari migrations/0001_init.sql
├── static.bun.ts           # aset statis Bun: /vendor/* → node_modules, /public/*
├── db/
│   ├── types.ts            # DbAdapter / DbStatement / Db (netral runtime)
│   ├── bun.ts              # adapter bun:sqlite
│   └── d1.ts               # adapter Cloudflare D1
├── lib/
│   ├── password.ts         # argon2 (Bun) atau PBKDF2 WebCrypto (Workers)
│   ├── storage.ts          # interface Storage
│   ├── storage.local.ts    # fs uploads/ + serveStatic (Bun)
│   ├── storage.r2.ts       # R2 + route /uploads/:file dengan HTTP Range
│   ├── view-loader.fs.ts   # template Eta dari disk (Bun)
│   ├── view-loader.precompiled.ts # template Eta ter-precompile (Workers)
│   ├── cf-types.ts         # tipe minimal D1/R2 (tanpa @cloudflare/workers-types)
│   ├── pagination.ts, slug.ts, view-name.ts
├── view.ts                 # configureViews() + helper view()/redirect()/flash*
├── generated/views.ts      # AUTO-GENERATED: template Eta TERKOMPILASI (di-commit)
├── models/                 # MODEL — query SQL, SEMUA method async
│   ├── user.model.ts       #   users (auth admin, peran)
│   ├── session.model.ts    #   sessions
│   ├── project.model.ts    #   projects (dokumen PDF)
│   └── label.model.ts      #   labels & project_labels
├── controllers/            # CONTROLLER — parse form → model → view/redirect
│   ├── auth.controller.ts     # login, register, logout
│   ├── dashboard.controller.ts# /studio
│   ├── page.controller.ts     # /, /explore, /read/:slug
│   ├── project.controller.ts  # /studio/documents*, /studio/posts
│   ├── label.controller.ts    # /studio/labels + label dokumen
│   └── account.controller.ts  # /studio/accounts
├── middleware/
│   ├── auth.middleware.ts  # getUserId / createSession / destroySession / requireAuth / requireAdmin
│   └── locals.middleware.ts # inject user + flash ke context
└── routes/web.ts           # pasang controller + injectLocals(db)
views/                      # VIEW — template Eta (layouts, partials, studio, homepage)
public/                     # aset statis: style.css (build), page-flip.css, vendor/ (build)
migrations/                 # skema SQL untuk D1 (Cloudflare)
scripts/                    # build-views.ts (precompile template), build-vendor.ts (copy aset),
                            # smoke-worker.sh (uji runtime workerd + D1 + R2)
wrangler.jsonc              # konfigurasi Workers: D1, R2, assets
uploads/ · data/            # file PDF & SQLite lokal (gitignored)
test/                       # unit test (bun test)
```

### Dua target runtime (WAJIB dijaga)

Kode yang sama jalan di **Bun** (dev/Docker/VPS) dan **Cloudflare Workers**.
Batasnya:

| Kebutuhan | Bun | Workers |
|---|---|---|
| Database | `bun:sqlite` via `db/bun.ts` | D1 via `db/d1.ts` |
| File PDF | filesystem via `storage.local.ts` | R2 via `storage.r2.ts` |
| Template Eta | baca disk (`view-loader.fs.ts`) | fungsi ter-precompile (`view-loader.precompiled.ts`) |
| Aset statis | `serveStatic` (`static.bun.ts`) | binding `assets` di `wrangler.jsonc` |
| Password | argon2 (`Bun.password`) | PBKDF2 WebCrypto |

Aturan: **kode bersama (models, controllers, middleware, app.ts) tidak boleh
menyentuh `bun:*`, `fs`, atau `Bun.*`.** Tambahkan abstraksi di `src/lib/` bila
butuh perilaku beda. Verifikasi cepat: `bun run smoke:worker` (menjalankan worker
sungguhan: halaman, register, upload ke R2, Range) dan `bun test` tetap hijau.

**Template Eta wajib ter-precompile di Workers.** Eta mengompilasi template
dengan `new Function`, dan Workers melarang code generation — kalau yang ditanam
ke `src/generated/views.ts` hanya string sumber, semua halaman HTML jadi 500
(`EvalError`). `scripts/build-views.ts` memakai `eta.compileToString()` lalu
membungkus body jadi `function (it, options)`; `configureViews()` mendaftarkannya
ke `eta.templatesSync` dan menyalakan `cache` supaya `readFile` tidak pernah
dipanggil. Jangan kembalikan string mentah ke loader Workers.

**CSRF origin bisa lebih dari satu.** `createApp({ csrfOrigins })` menerima string
daftar dipisah koma (env `CSRF_ORIGIN`) — dibutuhkan karena satu aplikasi punya
origin lokal, `*.workers.dev`, dan preview deployment yang subdomainnya acak.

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

- Upload di `POST /studio/documents` (multipart, field `title` + `pdf`, wajib login).
  Validasi berlapis: MIME/ekstensi PDF, maks **50MB**, dan **magic bytes**
  (`%PDF-`). JANGAN pindahkan validasi ini tanpa tes (`test/pdf-upload.test.ts`).
- File disimpan lewat abstraksi `Storage` dengan key `uploads/<uuid>.pdf`:
  `LocalStorage` (fs, Bun/Docker) atau `R2Storage` (Cloudflare).
  Path tidak lagi dari env `UPLOAD_DIR` — konstanta `UPLOAD_DIR` di controller.
- Penyajian file: `storage.install(app)` di `src/app.ts` — Bun memakai
  `serveStatic`, Workers memakai route `/uploads/:file` yang **mendukung HTTP
  Range** (pdf.js meminta potongan byte; jangan hapus).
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
- Hapus dokumen = hapus baris DB **dan** file (`storage.delete(pdf_path)`).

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
- Session cookie `sid` (httpOnly, 7 hari, `Secure` otomatis saat HTTPS).
- Password lewat `src/lib/password.ts`: argon2 (`Bun.password`) di Bun, PBKDF2
  WebCrypto di Workers. JANGAN panggil `Bun.password` langsung dari model.
- **DB lewat adapter** (`src/db/types.ts`): `db.adapter` diisi `bunAdapter`
  (SQLite) atau `d1Adapter` (Workers). Driver `supabase` **belum
  diimplementasikan** — `adapter` null dan controller mengembalikan `501`.
  JANGAN hapus guard `if (!db.adapter)` ini.
- CSRF: `hono/csrf` origin-check via `CSRF_ORIGIN` env (default
  `http://localhost:3000`). Nilainya boleh **daftar dipisah koma** — biasanya
  butuh lokal + `*.workers.dev` + origin preview (lihat `parseCsrfOrigins` di
  `src/app.ts`). Form POST dari origin lain → 403.
- **`.env`** TIDAK pernah di-commit (sudah di `.gitignore`). Cukup ikuti
  `.env.example`.

## Cara Menjalankan

```bash
bun install
bun run dev        # terminal 1: server http://localhost:3000 (hot reload)
bun run dev:css    # terminal 2: compile Tailwind (watch)
```

Cloudflare Workers (D1 + R2):

```bash
bun run build:views     # precompile template Eta → src/generated/views.ts
bun run build:vendor    # copy pdfjs & page-flip → public/vendor
bun run dev:worker      # wrangler dev di :8787 (D1/R2 lokal)
bun run smoke:worker    # uji runtime workerd: halaman, register, upload, Range
bun run deploy:worker   # build aset + wrangler deploy
```

## Menjalankan Test

```bash
bun test
```

DB test memakai SQLite **in-memory** (`:memory:` di `test/helpers.ts`) — tidak
menyentuh `data/app.db`. Model dibuat dengan `testAdapter(db)` (adapter Bun),
dan `test/d1-adapter.test.ts` memverifikasi adapter D1 memetakan API dengan
benar. Request test form POST wajib menyertakan header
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
- **Menghapus guard `if (!db.adapter)`** di controller — memecah dua runtime.
- **Memakai `bun:sqlite` langsung di model/controller** — pakai `this.db`
  (`DbAdapter`) yang sudah async; kalau tidak, Worker gagal build.
- **Lupa `await` pada method model** — semua method model async sekarang;
  tanpa await, hasilnya `Promise` dan halaman menampilkan kosong.
- **Import `fs`/`path`/`Bun` di kode yang ikut worker** — jalur Workers tidak
  punya filesystem. Yang Bun-only: `src/index.ts`, `src/db.ts`, `src/db/bun.ts`,
  `src/static.bun.ts`, `src/lib/storage.local.ts`, `src/lib/view-loader.fs.ts`.
- **Menanam string template ke `src/generated/views.ts`** — Eta akan mengompilasi
  dengan `new Function` dan Workers menolak (`EvalError`), semua halaman 500.
  Pakai `eta.compileToString()` (lihat `scripts/build-views.ts`) dan
  `view-loader.precompiled.ts`. Jangan lupa `bun run build:views` setiap kali
  `views/` berubah — CI & `bun run smoke:worker` akan menangkap kalau lupa.
- **Mengira `wrangler deploy --dry-run` cukup** — itu hanya cek bundling. Bug
  runtime (EvalError, binding D1/R2, 500) hanya tertangkap `bun run smoke:worker`.
- **Lupa `bun run build:views` setelah mengubah `views/`** — Worker memakai
  `src/generated/views.ts`. CI gagal kalau file itu tidak sinkron.
- **POST tanpa Origin header di test** — kena 403 csrf (kalau Origin ada tapi
  beda); lihat `formHeaders`.
- **Commit file `.env` / `data/` / `uploads/`** — sudah di-ignore, jangan
  di-add paksa (`git add -f`).
- **Menambah route tanpa tes** — setiap halaman/aksi baru sebaiknya punya
  coverage di `test/web.test.ts`.