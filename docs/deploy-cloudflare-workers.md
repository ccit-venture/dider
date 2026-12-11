# Deploy Dider ke Cloudflare Workers (D1 + R2)

Dider sudah disiapkan untuk dua target runtime dari satu basis kode:

| | Bun (dev/Docker/VPS) | Cloudflare Workers |
|---|---|---|
| Database | SQLite (`bun:sqlite`) | **D1** |
| File PDF | `uploads/` di disk | **R2** |
| Template Eta | dibaca dari disk | di-precompile jadi fungsi (`src/generated/views.ts`) |
| Aset statis | `serveStatic` | binding `assets` |
| Password | argon2 (`Bun.password`) | PBKDF2 (WebCrypto) |

Entry point Workers: **`src/worker.ts`**. Konfigurasi: **`wrangler.jsonc`**.

> Mau versi paling sederhana (Docker + Cloudflare sebagai proxy/CDN, tanpa D1)?
> Lihat §0 di bawah — nol perubahan kode.

---

## 0. Alternatif tanpa D1: Docker + Cloudflare proxy

```bash
# di server
DOMAIN=dider.example.com CSRF_ORIGIN=https://dider.example.com \
  docker compose -f docker-compose.prod.yml up -d --build
```

Lalu nyalakan proxy oranye di dashboard Cloudflare untuk record A domain itu dan
set SSL/TLS mode **Full (strict)**. Dapat HTTPS + CDN + WAF tanpa D1/R2.

Kalau memang mau serverless, lanjut ke langkah berikut.

---

## 1. Prasyarat

```bash
bun install
bunx wrangler login
```

Yang dibutuhkan di akun Cloudflare: **Workers** (paket Free cukup untuk mulai),
**D1**, dan **R2** (R2 perlu mengaktifkan billing sekali, ada kuota gratis).

## 2. Buat resource

```bash
# Database
bunx wrangler d1 create dider-db
#   → salin "database_id" ke wrangler.jsonc (bagian d1_databases[0].database_id)

# Bucket PDF
bunx wrangler r2 bucket create dider-items
```

## 3. Terapkan skema D1

```bash
bun run db:migrate:local     # untuk `wrangler dev`
bun run db:migrate:remote    # untuk produksi
```

Isi skema ada di `migrations/0001_init.sql` — **satu-satunya** sumber kebenaran:
`src/db.ts` mengimpor file yang sama sebagai teks untuk SQLite lokal, jadi
skema Bun dan D1 tidak bisa berbeda. (Belum ada migrasi inkremental: perubahan
skema = ubah file ini lalu terapkan ulang.) Catatan D1:

- Tidak ada `PRAGMA` (WAL/foreign_keys) — jangan bergantung pada `ON DELETE
  CASCADE`; hapus relasi secara eksplisit di kode.
- "User pertama jadi admin" diurus aplikasi (`UserModel.create`), bukan SQL.

## 4. Atur `wrangler.jsonc`

```jsonc
{
  "name": "dider",
  "main": "src/worker.ts",
  "compatibility_date": "2025-01-01",
  "compatibility_flags": ["nodejs_compat"],
  "assets": { "directory": "./public", "binding": "ASSETS" },
  "d1_databases": [
    { "binding": "DB", "database_name": "dider-db", "database_id": "<uuid>" }
  ],
  "r2_buckets": [{ "binding": "PDFS", "bucket_name": "dider-items" }],
  "vars": { "CSRF_ORIGIN": "http://localhost:8787,https://dider.<subdomain>.workers.dev" },
  "observability": { "enabled": true }
}
```

**`CSRF_ORIGIN` wajib** memuat origin yang dipakai browser (tanpa slash di
akhir). Boleh **daftar dipisah koma** — biasanya kamu butuh lebih dari satu:
`http://localhost:8787` (dev), `https://dider.<subdomain>.workers.dev`
(produksi), dan origin preview/version deployment (subdomain-nya acak). Kalau
beda, form POST ditolak **403** — ini penyebab gagal deploy paling sering.

> Catatan: browser modern mengirim `Sec-Fetch-Site: same-origin`, jadi form dari
> halaman sendiri tetap lolos. `CSRF_ORIGIN` yang menentukan apakah request
> lintas-situs ditolak — tetap isi dengan benar, jangan diandalkan kosong.

## 5. Build aset lalu deploy

```bash
bun run build:assets      # CSS + salin pdfjs/page-flip ke public/vendor + bundle views
bunx wrangler deploy
```

`bun run build:assets` = `build:css` + `build:vendor` + `build:views`:

- `build:vendor` menyalin `pdfjs-dist` dan `page-flip` ke `public/vendor/`
  supaya path di `views/homepage/read.eta.html` tetap sama
  (`/vendor/pdfjs-dist/build/pdf.min.mjs`, dst).
- `build:views` **mengompilasi** semua template Eta menjadi fungsi murni di
  `src/generated/views.ts`. Ini wajib, bukan optimasi: Workers melarang
  `new Function`, dan Eta mengompilasi template dengan cara itu saat runtime —
  kalau yang ditanam hanya string sumber, **semua halaman HTML jadi 500**
  (`EvalError: Code generation from strings disallowed`). File itu **di-commit**;
  CI gagal kalau tidak sinkron.

Atau satu perintah: `bun run deploy:worker`.

## 6. Domain (opsional — tapi baca peringatan ISP di bawah)

**Tidak punya domain? Tidak masalah.** `*.workers.dev` sudah HTTPS dan stabil:

```bash
bunx wrangler deploy        # cetak https://dider.<subdomain-akun>.workers.dev
```

Isi `CSRF_ORIGIN` dengan origin itu, deploy ulang, selesai. Tidak ada perbedaan
kode — semua tautan di aplikasi relatif, jadi pindah domain nanti cukup mengubah
`CSRF_ORIGIN`.

Custom domain: Dashboard Cloudflare → Workers & Pages → `dider` → **Settings →
Domains & Routes** → tambahkan `dider.example.com`. Syaratnya zona domain itu
sudah aktif di Cloudflare. (CNAME polos dari DNS non-Cloudflare ke
`*.workers.dev` **tidak** bekerja — Cloudflare memetakan worker lewat Host.)

Kalau memakai versi/preview (`wrangler versions upload`), alamat preview-nya
berbeda dan acak: tambahkan origin preview tersebut ke `CSRF_ORIGIN`, kalau tidak
semua form POST di preview akan 403.

> **Peringatan ISP:** sebagian ISP di Indonesia (mis. XL Axiata) memblokir
> **seluruh** `*.workers.dev` di level DNS — domain resolve ke
> `blockpage.<isp>.id` sehingga worker tidak bisa dibuka sama sekali, padahal
> deployment-nya sehat. Kalau pembaca memakai ISP seperti itu, custom domain jadi
> **wajib**, bukan opsional. Cek cepat dari jaringan target:
>
> ```bash
> getent hosts dider.<subdomain>.workers.dev    # normal: IP Cloudflare
> # kalau muncul blockpage.* → ISP memblokir workers.dev
> ```
>
> Tautan `/read/:slug` yang sudah disebar akan mengikuti domain saat itu. Kalau
> berencana pindah domain, siapkan redirect 301 dari domain lama.

**Deployment yang dipakai repo ini:** `https://dider.ccitventure.my.id` (custom
domain, zona `ccitventure.my.id` ada di akun yang sama dengan worker) dengan
`https://dider.pub5.workers.dev` tetap aktif sebagai cadangan — karena sebagian
ISP Indonesia memblokir `*.workers.dev` lewat DNS. Kedua origin itu ada di
`CSRF_ORIGIN`.

## 7. Verifikasi

Sebelum deploy, jalankan smoke test runtime — ini menjalankan worker sungguhan
(workerd + D1 + R2 lokal) dan menelusuri jalur pengguna: register → upload PDF →
buka reader → unduh file (200) → Range (206).

```bash
bun run smoke:worker
```

Setelah deploy:

```bash
curl -s  https://dider.workers.dev/health          # {"ok":true,"driver":"d1"}
curl -sI https://dider.workers.dev/                # 200 text/html (BUKAN 500)
curl -sI https://dider.workers.dev/style.css       # 200 text/css
curl -sI https://dider.workers.dev/vendor/pdfjs-dist/build/pdf.min.mjs   # 200
```

Checklist manual setelah deploy:

1. Buka `/studio/register` → daftar akun pertama (**otomatis admin**).
2. Upload PDF kecil (1–2 halaman).
3. Buka `/read/<slug>`; pindah halaman berkali-kali (uji HTTP Range), zoom,
   unduh PDF.
4. Arsipkan dokumen → hilang dari `/` dan `/explore`; pulihkan.
5. Hapus permanen → baris D1 **dan** objek R2 hilang.
6. Login/logout di dua tab (session cookie).

## 8. Dev lokal Worker

```bash
bun run build:views          # sekali, atau setiap kali views/ berubah
bun run dev:worker           # wrangler dev di :8787; D1 & R2 lokal otomatis
```

Data lokal D1 disimpan wrangler di `.wrangler/` (gitignored). Jalankan
`bun run db:migrate:local` untuk membuat tabelnya, dan pastikan `CSRF_ORIGIN` di
`wrangler.jsonc` memuat `http://localhost:8787` agar form POST lokal tidak 403.

---

## Yang berubah dari versi Bun

| Area | File | Catatan |
|---|---|---|
| Adapter DB | `src/db/{types,bun,d1}.ts` | model memakai `DbAdapter`, semua method async |
| Storage | `src/lib/storage{,.local,.r2}.ts` | key `uploads/<uuid>.pdf`, R2 dengan Range |
| Password | `src/lib/password.ts` | PBKDF2 di Workers |
| Template | `src/lib/view-loader.{fs,precompiled}.ts` | Workers memakai template ter-precompile (tanpa `new Function`) |
| CSRF | `src/app.ts` (`parseCsrfOrigins`) | `CSRF_ORIGIN` boleh daftar dipisah koma |
| Entry | `src/worker.ts` | `createApp({ db, storage, csrfOrigins })` |
| Aset | `src/static.bun.ts` vs binding `assets` | |
| Skema | `migrations/0001_init.sql` | satu file untuk SQLite lokal & D1 |

## Migrasi data dari instance Bun (SQLite) ke D1

Data lama (SQLite) tidak otomatis pindah. Langkah manual:

1. **Password:** hash argon2 tidak bisa diverifikasi di Workers (PBKDF2).
   Setelah pindah, setiap user perlu **reset password** — admin bisa
   melakukannya di `/studio/accounts`, atau user mendaftar ulang.
2. **Metadata + PDF:** ekspor tabel `users` (tanpa `password_hash` lama),
   `projects`, `labels`, `project_labels` menjadi `INSERT` untuk D1, lalu unggah
   ulang PDF ke R2 dengan key yang sama seperti kolom `projects.pdf_path`.
   ```bash
   # contoh ekspor baris projects dari SQLite lokal
   bun -e 'import {Database} from "bun:sqlite"; const d=new Database("data/app.db");
     console.log(JSON.stringify(d.query("SELECT * FROM projects").all(), null, 2))' > projects.json
   ```
3. Unggah PDF:
   ```bash
   bunx wrangler r2 object put dider-items/uploads/<uuid>.pdf --file=uploads/<uuid>.pdf
   ```
4. Verifikasi `/read/<slug>` untuk beberapa dokumen.

## Batas platform yang perlu dipantau

Angka bisa berubah — cek dokumentasi Cloudflare sebelum mengandalkannya:

| Hal | Dampak ke Dider |
|---|---|
| CPU time per request | PBKDF2 100k iterasi cukup berat; uji dulu di paket Free |
| Ukuran body request (~100MB) | PDF dibatasi 50MB di aplikasi — aman, tapi lindungi dari upload paralel |
| Memori per isolate (128MB) | Upload 50MB berarti body + `File` + `ArrayBuffer` hidup bersamaan. **Jangan naikkan** batas 50MB; kalau perlu PDF jauh lebih besar, unggah langsung ke R2 (presigned URL) di luar aplikasi |
| Ukuran & write throughput D1 | metadata kecil; **jangan** simpan PDF di D1 |
| `views` di-increment tiap buka reader | satu write per request; kalau traffic naik, pertimbangkan batching |
| Egress R2 | gratis ke internet; storage & operasi dihitung |
| Retensi log | `hono/logger` → stdout; atur sampling bila perlu |

## Rollback

- Kode: `bunx wrangler rollback` (pilih versi sebelumnya).
- Data: D1 punya *time travel* (`wrangler d1 time-travel restore`), R2 punya
  versioning bila diaktifkan.
- Paling aman: **jangan** hapus stack Docker yang lama sampai versi Workers
  terbukti stabil beberapa hari.
