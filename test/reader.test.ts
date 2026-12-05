import { describe, expect, test } from "bun:test";
import { readFileSync, unlinkSync } from "fs";
import vm from "vm";
import {
  createTestApp,
  formHeaders,
  registerUser,
} from "./helpers";

const PDF_BODY = "%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF";

/** Jalankan bundle browser dalam sandbox tanpa module (simulasi <script> biasa). */
function evalBrowserBundle(file: string): Record<string, unknown> {
  const code = readFileSync(file, "utf8");
  const sandbox: Record<string, unknown> = {};
  const ctx = vm.createContext(sandbox);
  vm.runInContext(code, ctx);
  return sandbox;
}

/** Upload PDF test → kembalikan id + HTML halaman baca. File ikut dibersihkan. */
async function uploadAndRead(): Promise<{ id: string; html: string }> {
  const app = createTestApp();
  const cookie = await registerUser(app);

  const form = new FormData();
  form.append("nama", "Majalah Tes");
  form.append("pdf", new File([PDF_BODY], "majalah.pdf", { type: "application/pdf" }));
  await app.request("/studio/dokumen", {
    method: "POST",
    headers: { cookie, ...formHeaders },
    body: form,
  });

  const list = await app.request("/studio/dokumen", { headers: { cookie } });
  const listHtml = await list.text();
  const id = listHtml.match(/data-doc-id="([0-9a-f-]+)"/)?.[1];
  const slug = listHtml.match(/\/majalah\/([a-z0-9-]+)/)?.[1];
  expect(id).toBeTruthy();
  expect(slug).toBeTruthy();

  const baca = await app.request(`/majalah/${slug}`);
  expect(baca.status).toBe(200);
  return { id: id!, html: await baca.text() };
}

/** Hapus file upload hasil test (jangan sampai mencemari uploads/). */
function cleanupUpload(id: string) {
  try {
    unlinkSync(`uploads/${id}.pdf`);
  } catch {
    // sudah tidak ada — abaikan
  }
}

describe("Reader — bundle page-flip (flipbook)", () => {
  test("page-flip.browser.js expose global St.PageFlip sebagai constructor", () => {
    const sandbox = evalBrowserBundle(
      "node_modules/page-flip/dist/js/page-flip.browser.js"
    );
    const St = sandbox.St as Record<string, unknown>;
    expect(St).toBeDefined();
    expect(typeof St.PageFlip).toBe("function");
  });

  test("halaman /majalah/:slug memakai nama global yang benar (St.PageFlip)", async () => {
    const { id, html } = await uploadAndRead();
    try {
      expect(html).toContain("St.PageFlip");
      expect(html).not.toContain("St.StPageFlip");
    } finally {
      cleanupUpload(id);
    }
  });

  test("halaman /majalah/:slug memuat semua aset vendor yang dibutuhkan", async () => {
    const { id, html } = await uploadAndRead();
    try {
      expect(html).toContain("/vendor/page-flip/dist/js/page-flip.browser.js");
      expect(html).toContain("/vendor/pdfjs-dist/build/pdf.min.mjs");
      expect(html).toContain("pdf.worker.min.mjs");
      expect(html).toContain("/page-flip.css");
      expect(html).toContain('getDocument({ url: "/uploads/');
      expect(html).not.toContain("/uploads/uploads/");
      // Mode gambar: loadFromImages TANPA updateFromHtml (updateFromHtml butuh
      // array elemen HTML — tanpa argumen memicu "pagesElement is not iterable")
      expect(html).toContain("loadFromImages(images)");
      expect(html).not.toContain("updateFromHtml");
      // Buku dipusatkan: blok dibuat selebar buku (2 x pageWidth) + mx-auto,
      // sampul/halaman terakhir digeser setengah halaman.
      expect(html).toContain("layoutBook");
      expect(html).toContain("mx-auto");
      expect(html).toContain("translateX(");
      expect(html).toContain("flip.getBoundsRect().pageWidth");
      expect(html).not.toContain("flipbookEl.clientWidth");
      // Area di luar buku ter-clip (overflow-hidden) agar tidak ada area putih besar
      expect(html).toContain('id="flipbook-clip"');
      expect(html).toContain("overflow-hidden");
      expect(html).toContain("drawBookShadow = function");
      // Scroll mouse: maju/mundur halaman (wheel + cooldown)
      expect(html).toContain('"wheel"');
      expect(html).toContain("wheelCooldown");
      expect(html).toContain("e.deltaY");
      // Suara kertas saat flip (Web Audio API sintesis)
      expect(html).toContain("AudioContext");
      expect(html).toContain("playFlipSound");
      // Suara dipicu event "flip" (berlaku untuk drag/scroll/tombol). Event
      // "changeState" dipakai untuk menggeser buku lebih awal saat halaman
      // mulai dibalik — bukan untuk suara.
      expect(html).toContain("playFlipSound()");
      // Geseran buku (sampul/halaman akhir ↔ spread ganda) mengikuti progres
      // lipatan halaman tiap frame → meluncur, bukan melompat di akhir flip
      expect(html).toContain("bookOffset");
      expect(html).toContain("applyOffset");
      expect(html).toContain("trackSlide");
      expect(html).toContain("predictedSpread");
      expect(html).toContain("getFlippingProgress");
      expect(html).toContain("requestAnimationFrame(trackSlide)");
      // Nomor halaman ikut berubah saat ditarik (event flip)
      expect(html).toContain('flip.on("flip"');
      expect(html).toContain('flip.on("init"');
      // Tidak ada hook debug tersisa
      expect(html).not.toContain("__flip");
    } finally {
      cleanupUpload(id);
    }
  });

  test("halaman /majalah/:slug memuat kontrol reader layar penuh (toolbar, thumbnail, zoom)", async () => {
    const { id, html } = await uploadAndRead();
    try {
      // Toolbar atas: kembali, daftar halaman, zoom, mode halaman, suara, layar penuh, bagikan, unduh
      for (const btn of [
        'id="btn-thumbs"',
        'id="btn-zoom-in"',
        'id="btn-zoom-out"',
        'id="btn-zoom-reset"',
        'id="btn-spread"',
        'id="btn-sound"',
        'id="btn-fullscreen"',
        'id="btn-share"',
        'id="btn-download"',
      ]) {
        expect(html).toContain(btn);
      }
      // Drawer thumbnail + navigasi bawah (input halaman, slider, prev/next)
      expect(html).toContain('id="thumbs"');
      expect(html).toContain('id="thumbs-list"');
      expect(html).toContain('id="page-input"');
      expect(html).toContain('id="page-total"');
      expect(html).toContain('id="slider"');
      expect(html).toContain('id="prev"');
      expect(html).toContain('id="next"');
      expect(html).toContain('id="toast"');

      // Deep link per halaman (#p=N seperti pubhtml5): dibaca saat init & ditulis
      // setiap kali halaman berganti.
      expect(html).toContain("location.hash");
      expect(html).toContain("history.replaceState");
      expect(html).toContain('"#p=" + page');

      // Pemuat bertahap: halaman di-raster sesuai jendela, sisanya spinner library
      expect(html).toContain("LOAD_WINDOW");
      expect(html).toContain("pumpWindow");
      expect(html).toContain("rasterize");
      expect(html).toContain("getPage(");

      // Navigasi keyboard & zoom
      expect(html).toContain("ArrowRight");
      expect(html).toContain("PageDown");
      expect(html).toContain("ZOOM_STEP");

      // Kanvas retina (backing store dpr) dan pemuatan thumbnail lewat observer
      expect(html).toContain("sharpenCanvas");
      expect(html).toContain("setTransform");

      // Zoom/pan berbasis transform CSS (mulus, tanpa re-layout kanvas) +
      // pertajaman resolusi yang ditunda sampai gesture selesai.
      expect(html).toContain("applyZoom");
      expect(html).toContain("panX");
      expect(html).toContain("clampPan");
      expect(html).toContain("scheduleResharpen");
      expect(html).toContain("targetRasterWidth");
      expect(html).not.toContain("syncZoomScroll");
      expect(html).toContain("IntersectionObserver");

      // Kanvas selebar 2 halaman diisi putih oleh library → sampul/halaman
      // terakhir menyisakan separuh putih. Putih itu dipetakan ke warna
      // panggung supaya sisi kosong melebur dengan latar gelap.
      expect(html).toContain("matchCanvasBackground");
      expect(html).toContain('"fillStyle"');
      expect(html).toContain("getOwnPropertyDescriptor");

      // Reader tetap murni sisi browser: tanpa API JSON / fetch
      expect(html).not.toContain("fetch(");
      expect(html).not.toContain("/api/");
    } finally {
      cleanupUpload(id);
    }
  });

  test("reader mobile: gestur sentuh, target sentuh besar, dan tinggi dvh", async () => {
    const { id, html } = await uploadAndRead();
    try {
      // Deteksi perangkat sentuh + animasi lebih pendek (responsif)
      expect(html).toContain("isTouch");
      expect(html).toContain('matchMedia("(pointer: coarse)")');
      expect(html).toContain("isTouch ? 520 : 800");
      // Satu jari ditangani library (tarik-tahan mengikuti jari + swipe cepat)
      expect(html).toContain("useMouseEvents: true");
      expect(html).toContain("showPageCorners: !isTouch");
      expect(html).toContain("swipeDistance: isTouch ? 40 : 30");
      // disableFlipByClick harus false, kalau true flip programatik ditolak
      expect(html).toContain("disableFlipByClick: false");
      // Gestur: swipe kiri/kanan, tap zona, pinch zoom, pan saat di-zoom
      expect(html).toContain('"touchstart"');
      expect(html).toContain('"touchmove"');
      expect(html).toContain('"touchend"');
      expect(html).toContain("changedTouches");
      expect(html).toContain('mode: "pinch"');
      expect(html).toContain('"pan"');
      expect(html).toContain("touchDistance");
      // Double-tap zoom + zoom ke titik tap
      expect(html).toContain("registerTap");
      expect(html).toContain("zoomToPoint");
      expect(html).toContain("DOUBLE_TAP_MS");
      // Saat pinch/pan, event sentuh dihentikan agar library tidak ikut melipat
      expect(html).toContain("stopPropagation");
      // Tap di layar sentuh tidak boleh membalik halaman lewat library
      // (tap dipakai untuk double-tap zoom) — lihat patch userStop.
      expect(html).toContain("originalUserStop");
      expect(html).toContain("tapOnTouch");
      // Tap beruntun setelah zoom diabaikan (cooldown)
      expect(html).toContain("tapCooldownUntil");
      // Ambang balik halaman lebih ramah di HP (30% lebar halaman) via stopMove
      expect(html).toContain("stopMove");
      expect(html).toContain("dragDistance");
      expect(html).toContain("animateFlippingTo");
      // Tinggi viewport dinamis + tanpa overscroll/gestur bawaan browser
      expect(html).toContain("h-[100dvh]");
      expect(html).toContain("overscroll-none");
      expect(html).toContain("touch-none");
      // Tombol penting tetap ada di toolbar mobile (sisanya desktop-only)
      expect(html).toContain('id="btn-fullscreen"');
      expect(html).toContain('id="btn-share"');
      expect(html).toContain('hidden sm:inline-flex');
    } finally {
      cleanupUpload(id);
    }
  });
});