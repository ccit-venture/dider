// AUTO-GENERATED oleh scripts/build-views.ts — JANGAN diedit manual.
// Regenerasi: bun run build:views
//
// Template Eta sudah DIKOMPILASI menjadi fungsi murni di build time. Ini wajib
// untuk Cloudflare Workers, yang melarang `new Function` (Eta mengompilasi
// template dengan cara itu saat runtime).
// @ts-nocheck — kode hasil generate, bukan ditulis tangan.

import type { TemplateFunction } from "eta";

const t0 = function (it, options) {
let include = (__eta_t, __eta_d) => this.render(__eta_t, {...it, ...(__eta_d ?? {})}, options);
let includeAsync = (__eta_t, __eta_d) => this.renderAsync(__eta_t, {...it, ...(__eta_d ?? {})}, options);

let __eta = {res: "", e: this.config.escapeFunction, f: this.config.filterFunction, blocks: {}};

function layout(path, data) {
  __eta.layout = path;
  __eta.layoutData = data;
}

function output(s){__eta.res+=s;}
function capture(fn){const s=__eta.res;__eta.res='';try{fn();return __eta.res}finally{__eta.res=s;}}
async function captureAsync(fn){const s=__eta.res;__eta.res='';try{await fn();return __eta.res}finally{__eta.res=s;}}
function block(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=capture(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?capture(fn):'';}
async function blockAsync(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=await captureAsync(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?await captureAsync(fn):'';}

layout("/layouts/homepage")
it.title = "Jelajah — Dider"
it.popular = it.popular ?? []
__eta.res+='\n';
const sortOptions = [
    { key: "latest", label: "Terbaru", ikon: "bx-time" },
    { key: "popular", label: "Terpopuler", ikon: "bx-flame" },
    { key: "oldest", label: "Terlama", ikon: "bx-history" },
  ];
  const chipClass = (key) => {
    const active = it.sort === key;
    return active
      ? "inline-flex items-center gap-1.5 bg-navy-900 text-white px-4 py-2 rounded-lg shadow-sm"
      : "inline-flex items-center gap-1.5 text-slate-600 hover:text-navy-900 hover:bg-white px-4 py-2 rounded-lg";
  };
__eta.res+='\n<section class="bg-gradient-to-b from-navy-50 to-white border-b border-slate-100">\n  <div class="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-8">\n    <a href="/" class="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-navy-900 mb-3">\n      <i class="bx bx-arrow-back"></i> Kembali ke beranda\n    </a>\n    <h1 class="text-3xl font-extrabold text-navy-900">Jelajahi Perpustakaan</h1>\n    <p class="text-sm text-slate-500 mt-1.5">';
__eta.res+=__eta.e(it.total);
__eta.res+=' terbitan dari CCIT FTUI</p>\n\n    <form method="get" action="/explore" class="mt-6 flex flex-col sm:flex-row gap-2 max-w-2xl">\n      ';
if (it.activeLabel) {
__eta.res+='<input type="hidden" name="label" value="';
__eta.res+=__eta.e(it.activeLabel);
__eta.res+='" />';
}
__eta.res+='      <div class="relative flex-1">\n        <i class="bx bx-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>\n        <input type="search" name="q" value="';
__eta.res+=__eta.e(it.q);
__eta.res+='" placeholder="Cari judul atau nama pengunggah…"\n          class="w-full border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500" />\n      </div>\n      <input type="hidden" name="sort" value="';
__eta.res+=__eta.e(it.sort);
__eta.res+='" />\n      <button type="submit" class="bg-navy-900 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-navy-800">\n        <i class="bx bx-search"></i> Cari\n      </button>\n    </form>\n  </div>\n</section>\n\n<section class="max-w-6xl mx-auto px-4 sm:px-6 py-8">\n  <!-- Filter urutan -->\n  <div class="flex flex-wrap items-center justify-between gap-3 mb-6">\n    <div class="inline-flex bg-slate-100 p-1 rounded-xl text-sm font-semibold">\n      ';
sortOptions.forEach(function (o) {
__eta.res+='        <a href="/explore?sort=';
__eta.res+=__eta.e(o.key);
__eta.res+=__eta.e(it.q ? '&q=' + encodeURIComponent(it.q) : '');
__eta.res+=__eta.e(it.activeLabel ? '&label=' + it.activeLabel : '');
__eta.res+='" class="';
__eta.res+=__eta.e(chipClass(o.key));
__eta.res+='">\n          <i class="bx ';
__eta.res+=__eta.e(o.ikon);
__eta.res+='"></i> ';
__eta.res+=__eta.e(o.label);
__eta.res+='        </a>\n      ';
})
__eta.res+='    </div>\n    ';
if (it.q) {
__eta.res+='      <a href="/explore?sort=';
__eta.res+=__eta.e(it.sort);
__eta.res+='" class="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-red-600">\n        <i class="bx bx-x-circle"></i> Hapus pencarian "';
__eta.res+=__eta.e(it.q);
__eta.res+='"\n      </a>\n    ';
}
__eta.res+='  </div>\n\n  ';
if (it.usedLabels.length > 0) {
__eta.res+='    <div class="flex flex-wrap items-center gap-2 mb-6">\n      <span class="text-xs font-semibold text-slate-400 uppercase tracking-wide mr-1">Label</span>\n      ';
const baseHref = "/explore?sort=" + it.sort + (it.q ? "&q=" + encodeURIComponent(it.q) : "");
__eta.res+='      <a href="';
__eta.res+=__eta.e(baseHref);
__eta.res+='"\n        class="text-xs font-semibold px-3 py-1.5 rounded-full ';
__eta.res+=__eta.e(it.activeLabel === "" ? "bg-navy-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200");
__eta.res+='">Semua</a>\n      ';
it.usedLabels.forEach(function (l) {
__eta.res+='        <a href="';
__eta.res+=__eta.e(baseHref);
__eta.res+='&label=';
__eta.res+=__eta.e(l.slug);
__eta.res+='"\n          class="text-xs font-semibold px-3 py-1.5 rounded-full ';
__eta.res+=__eta.e(it.activeLabel === l.slug ? "bg-navy-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200");
__eta.res+='">\n          ';
__eta.res+=__eta.e(l.title);
__eta.res+=' <span class="opacity-60">';
__eta.res+=__eta.e(l.total);
__eta.res+='</span>\n        </a>\n      ';
})
__eta.res+='    </div>\n  ';
}
__eta.res+='\n  ';
if (it.documents.length === 0) {
__eta.res+='    <div class="bg-white border border-dashed border-slate-300 rounded-2xl px-6 py-16 text-center">\n      <i class="bx bx-search-alt-2 text-5xl text-slate-300"></i>\n      <p class="font-semibold text-navy-900 mt-3 mb-1">\n        ';
__eta.res+=__eta.e(it.q ? 'Tidak ada hasil untuk "' + it.q + '"' : "Belum ada terbitan");
__eta.res+='      </p>\n      <p class="text-sm text-slate-500 mb-5">\n        ';
__eta.res+=__eta.e(it.q ? "Coba kata kunci lain atau lihat semua terbitan." : "Masuk ke Studio untuk mengunggah edisi pertama.");
__eta.res+='      </p>\n      <a href="/explore" class="bg-navy-900 text-white text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-navy-800 inline-flex items-center gap-2">\n        <i class="bx bx-reset"></i> Lihat semua\n      </a>\n    </div>\n  ';
} else {
__eta.res+='    <p class="text-sm text-slate-500 mb-4">\n      ';
__eta.res+=__eta.e(it.documents.length);
__eta.res+=' hasil';
__eta.res+=__eta.e(it.q ? ' untuk "' + it.q + '"' : "");
__eta.res+='    </p>\n    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">\n      ';
it.documents.forEach(function (d) {
__eta.res+='        ';
__eta.res+=include("/partials/book-card", { card: d, popular: it.popular });
__eta.res+='      ';
})
__eta.res+='    </div>\n  ';
}
__eta.res+='</section>\n\n<script type="module">\n  import * as pdfjsLib from "/vendor/pdfjs-dist/build/pdf.min.mjs";\n  pdfjsLib.GlobalWorkerOptions.workerSrc = "/vendor/pdfjs-dist/build/pdf.worker.min.mjs";\n\n  document.querySelectorAll("canvas.book-cover").forEach(async (canvas) => {\n    const url = canvas.dataset.src;\n    if (!url) return;\n    canvas.parentElement.classList.add("animate-pulse", "bg-slate-200");\n    try {\n      const pdf = await pdfjsLib.getDocument({ url }).promise;\n      const page = await pdf.getPage(1);\n      const base = page.getViewport({ scale: 1 });\n      const targetW = canvas.clientWidth || 240;\n      const scale = targetW / base.width;\n      const viewport = page.getViewport({ scale });\n      canvas.width = viewport.width;\n      canvas.height = viewport.height;\n      await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;\n    } catch {\n      // PDF gagal dimuat — biarkan kotak kosong, tidak menghalangi grid.\n    } finally {\n      canvas.parentElement.classList.remove("animate-pulse", "bg-slate-200");\n    }\n  });\n</script>\n';

if (__eta.layout) {
  __eta.res = include (__eta.layout, {...it, body: __eta.res, ...__eta.layoutData, __blocks: __eta.blocks});
}

return __eta.res;

};

const t1 = function (it, options) {
let include = (__eta_t, __eta_d) => this.render(__eta_t, {...it, ...(__eta_d ?? {})}, options);
let includeAsync = (__eta_t, __eta_d) => this.renderAsync(__eta_t, {...it, ...(__eta_d ?? {})}, options);

let __eta = {res: "", e: this.config.escapeFunction, f: this.config.filterFunction, blocks: {}};

function layout(path, data) {
  __eta.layout = path;
  __eta.layoutData = data;
}

function output(s){__eta.res+=s;}
function capture(fn){const s=__eta.res;__eta.res='';try{fn();return __eta.res}finally{__eta.res=s;}}
async function captureAsync(fn){const s=__eta.res;__eta.res='';try{await fn();return __eta.res}finally{__eta.res=s;}}
function block(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=capture(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?capture(fn):'';}
async function blockAsync(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=await captureAsync(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?await captureAsync(fn):'';}

layout("/layouts/homepage")
it.title = "Dider — Baca dokumen & majalah digital CCIT FTUI"
__eta.res+='\n';
const featured = it.documents.length > 0 ? it.documents[0] : null;
  const rest = it.documents.slice(1);
  const isRecent = (iso) => {
    const t = new Date(String(iso).replace(" ", "T") + "Z").getTime();
    return !isNaN(t) && Date.now() - t < 7 * 24 * 60 * 60 * 1000;
  };
__eta.res+='\n<!-- HERO -->\n<section class="relative overflow-hidden bg-gradient-to-b from-navy-50 via-white to-white border-b border-slate-100">\n  <div class="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 grid lg:grid-cols-2 gap-10 items-center">\n    <div>\n      <span class="inline-flex items-center gap-2 bg-gold-500/15 text-navy-900 text-xs font-semibold px-3 py-1.5 rounded-full">\n        <i class="bx bx-bookmark text-gold-600"></i> Media Kampus CCIT FTUI\n      </span>\n      <h1 class="mt-4 text-4xl sm:text-5xl font-extrabold tracking-tight text-navy-900 leading-[1.1]">\n        Baca <span class="text-navy-700 decoration-gold-500 decoration-4 underline-offset-4">dokumen ';
__eta.res+="&";
__eta.res+=' majalah</span> digital\n      </h1>\n      <p class="mt-4 text-slate-600 max-w-lg leading-relaxed">\n        Publikasi CCIT FTUI dibuka dengan pengalaman flipbook — halaman bisa dibalik seperti majalah sungguhan, langsung di browser.\n      </p>\n      <div class="mt-7 flex flex-wrap items-center gap-3">\n        <a href="/explore" class="bg-gold-500 text-navy-950 font-semibold px-5 py-3 rounded-xl hover:bg-gold-600 inline-flex items-center gap-2">\n          <i class="bx bx-collection text-lg"></i> Jelajahi Semua\n        </a>\n        ';
if (featured) {
__eta.res+='          <a href="/read/';
__eta.res+=__eta.e(featured.slug);
__eta.res+='" class="border-2 border-navy-900 text-navy-900 font-semibold px-5 py-3 rounded-xl hover:bg-navy-900 hover:text-white inline-flex items-center gap-2">\n            <i class="bx bx-book-open text-lg"></i> Baca Edisi Terbaru\n          </a>\n        ';
}
__eta.res+='      </div>\n      ';
if (it.documents.length > 0) {
__eta.res+='        <form method="get" action="/explore" class="mt-6 flex max-w-md items-center gap-2">\n          <div class="relative flex-1">\n            <i class="bx bx-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>\n            <input type="search" name="q" placeholder="Cari judul majalah…"\n              class="w-full border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500" />\n          </div>\n          <button type="submit" class="bg-navy-900 text-white text-sm font-semibold px-4 py-2.5 rounded-xl hover:bg-navy-800">Cari</button>\n        </form>\n      ';
}
__eta.res+='    </div>\n\n    <div class="relative h-64 sm:h-80 hidden sm:block">\n      ';
if (it.documents.length === 0) {
__eta.res+='        <div class="absolute inset-0 rounded-2xl bg-gradient-to-br from-navy-100 to-slate-100 border border-slate-200 grid place-items-center">\n          <div class="text-center">\n            <i class="bx bx-book-add text-6xl text-navy-300"></i>\n            <p class="text-sm text-slate-500 mt-2">Rak masih kosong</p>\n          </div>\n        </div>\n      ';
} else {
__eta.res+='        ';
const preview = it.documents.slice(0, 3).reverse();
__eta.res+='        ';
preview.forEach(function (d, i) {
__eta.res+='          <a href="/read/';
__eta.res+=__eta.e(d.slug);
__eta.res+='"\n            class="absolute rounded-xl overflow-hidden bg-white border border-slate-200 shadow-xl transition-transform hover:-translate-y-2\n                   ';
__eta.res+=__eta.e(i === 0 ? 'left-0 top-6 w-36 sm:w-44 -rotate-6' : (i === 1 ? 'left-24 sm:left-32 top-0 w-40 sm:w-48 rotate-2 z-10' : 'right-0 top-8 w-36 sm:w-44 rotate-6'));
__eta.res+='">\n            <div class="aspect-[3/4] bg-slate-100">\n              <canvas class="book-cover w-full h-full block" data-src="/uploads/';
__eta.res+=__eta.e(d.pdf_path.replace(/^uploads\//, ''));
__eta.res+='"></canvas>\n            </div>\n          </a>\n        ';
})
__eta.res+='      ';
}
__eta.res+='    </div>\n  </div>\n</section>\n\n<!-- RAK: etalase terbaru, tanpa filter -->\n<section id="rak" class="max-w-6xl mx-auto px-4 sm:px-6 py-12 scroll-mt-20">\n  <div class="flex flex-wrap items-end justify-between gap-4 mb-7">\n    <div>\n      <h2 class="text-2xl font-extrabold text-navy-900">Rak Buku</h2>\n      <p class="text-sm text-slate-500 mt-1">Terbitan terbaru dari CCIT FTUI</p>\n    </div>\n    ';
if (it.total > it.documents.length) {
__eta.res+='      <a href="/explore" class="inline-flex items-center gap-2 text-sm font-semibold text-navy-900 hover:text-gold-600">\n        Lihat semua ';
__eta.res+=__eta.e(it.total);
__eta.res+=' terbitan <i class="bx bx-right-arrow-alt text-lg"></i>\n      </a>\n    ';
}
__eta.res+='  </div>\n\n  ';
if (it.documents.length === 0) {
__eta.res+='    <div class="bg-white border border-dashed border-slate-300 rounded-2xl px-6 py-16 text-center">\n      <i class="bx bx-book-add text-5xl text-slate-300"></i>\n      <p class="font-semibold text-navy-900 mt-3 mb-1">Rak masih kosong</p>\n      <p class="text-sm text-slate-500 mb-5">Masuk ke Studio untuk mengunggah edisi pertama.</p>\n      <a href="/studio" class="bg-navy-900 text-white text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-navy-800 inline-flex items-center gap-2">\n        <i class="bx bx-upload"></i> Buka Studio\n      </a>\n    </div>\n  ';
} else {
__eta.res+='\n    <!-- Kartu unggulan -->\n    <div class="bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden mb-10 grid sm:grid-cols-[220px_1fr]">\n      <a href="/read/';
__eta.res+=__eta.e(featured.slug);
__eta.res+='" class="block bg-slate-100 aspect-[3/4] sm:aspect-auto">\n        <canvas class="book-cover w-full h-full block" data-src="/uploads/';
__eta.res+=__eta.e(featured.pdf_path.replace(/^uploads\//, ''));
__eta.res+='"></canvas>\n      </a>\n      <div class="p-6 sm:p-8 flex flex-col justify-center">\n        <div class="flex items-center gap-2 mb-3">\n          <span class="text-[11px] font-bold tracking-widest uppercase text-navy-700">Terbaru</span>\n          ';
if (isRecent(featured.created_at)) {
__eta.res+='            <span class="bg-gold-500 text-navy-950 text-[11px] font-bold px-2 py-0.5 rounded-full">BARU</span>\n          ';
}
__eta.res+='          ';
if (it.popular.indexOf(featured.id) !== -1) {
__eta.res+='            <span class="bg-navy-900 text-white text-[11px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1">\n              <i class="bx bxs-flame text-gold-400"></i> POPULER\n            </span>\n          ';
}
__eta.res+='        </div>\n        <h3 class="text-2xl font-extrabold text-navy-900 leading-tight">';
__eta.res+=__eta.e(featured.title);
__eta.res+='</h3>\n        <p class="text-sm text-slate-500 mt-2">\n          oleh ';
__eta.res+=__eta.e(featured.uploader ?? "Anonim");
__eta.res+=' · ';
__eta.res+=__eta.e(it.formatDate(featured.created_at));
__eta.res+=' · ';
__eta.res+=__eta.e(featured.views);
__eta.res+='× dibaca\n        </p>\n        ';
const featuredLabels = (featured.labels || "").split("||").filter(Boolean);
__eta.res+='        ';
if (featuredLabels.length > 0) {
__eta.res+='          <div class="flex flex-wrap gap-1.5 mt-2">\n            ';
featuredLabels.forEach(function (nama) {
__eta.res+='              <span class="bg-white border border-slate-200 text-navy-800 text-[11px] font-semibold px-2 py-0.5 rounded-full">';
__eta.res+=__eta.e(nama);
__eta.res+='</span>\n            ';
})
__eta.res+='          </div>\n        ';
}
__eta.res+='        <div class="mt-5">\n          <a href="/read/';
__eta.res+=__eta.e(featured.slug);
__eta.res+='"\n            class="inline-flex items-center gap-2 bg-gold-500 text-navy-950 font-semibold px-5 py-2.5 rounded-xl hover:bg-gold-600">\n            <i class="bx bx-book-open text-lg"></i> Baca Sekarang\n          </a>\n        </div>\n      </div>\n    </div>\n\n    ';
if (rest.length > 0) {
__eta.res+='      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">\n        ';
rest.forEach(function (d) {
__eta.res+='          ';
__eta.res+=include("/partials/book-card", { card: d, popular: it.popular });
__eta.res+='        ';
})
__eta.res+='      </div>\n    ';
}
__eta.res+='  ';
}
__eta.res+='</section>\n\n<script type="module">\n  import * as pdfjsLib from "/vendor/pdfjs-dist/build/pdf.min.mjs";\n  pdfjsLib.GlobalWorkerOptions.workerSrc = "/vendor/pdfjs-dist/build/pdf.worker.min.mjs";\n\n  document.querySelectorAll("canvas.book-cover").forEach(async (canvas) => {\n    const url = canvas.dataset.src;\n    if (!url) return;\n    canvas.parentElement.classList.add("animate-pulse", "bg-slate-200");\n    try {\n      const pdf = await pdfjsLib.getDocument({ url }).promise;\n      const page = await pdf.getPage(1);\n      const base = page.getViewport({ scale: 1 });\n      const targetW = canvas.clientWidth || 240;\n      const scale = targetW / base.width;\n      const viewport = page.getViewport({ scale });\n      canvas.width = viewport.width;\n      canvas.height = viewport.height;\n      await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;\n    } catch {\n      // PDF gagal dimuat — biarkan kotak kosong, tidak menghalangi rak.\n    } finally {\n      canvas.parentElement.classList.remove("animate-pulse", "bg-slate-200");\n    }\n  });\n</script>\n';

if (__eta.layout) {
  __eta.res = include (__eta.layout, {...it, body: __eta.res, ...__eta.layoutData, __blocks: __eta.blocks});
}

return __eta.res;

};

const t2 = function (it, options) {
let include = (__eta_t, __eta_d) => this.render(__eta_t, {...it, ...(__eta_d ?? {})}, options);
let includeAsync = (__eta_t, __eta_d) => this.renderAsync(__eta_t, {...it, ...(__eta_d ?? {})}, options);

let __eta = {res: "", e: this.config.escapeFunction, f: this.config.filterFunction, blocks: {}};

function layout(path, data) {
  __eta.layout = path;
  __eta.layoutData = data;
}

function output(s){__eta.res+=s;}
function capture(fn){const s=__eta.res;__eta.res='';try{fn();return __eta.res}finally{__eta.res=s;}}
async function captureAsync(fn){const s=__eta.res;__eta.res='';try{await fn();return __eta.res}finally{__eta.res=s;}}
function block(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=capture(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?capture(fn):'';}
async function blockAsync(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=await captureAsync(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?await captureAsync(fn):'';}

layout("/layouts/homepage")
it.title = it.document.title + " — Dider"
__eta.res+='\n';
/* Reader flipbook layar penuh (gaya pubhtml5): toolbar atas + drawer
   thumbnail + navigasi bawah. Semua interaksi di browser (tanpa JSON API). */
__eta.res+='<div id="reader" data-title="';
__eta.res+=__eta.e(it.document.title);
__eta.res+='"\n  class="fixed inset-x-0 top-0 z-40 flex h-[100dvh] select-none flex-col overscroll-none bg-slate-900 text-slate-100">\n\n  <header class="flex h-12 shrink-0 items-center gap-0.5 border-b border-white/10 bg-slate-900/95 px-1 backdrop-blur sm:h-14 sm:gap-1 sm:px-3">\n    <a href="/" class="rdr-btn" title="Kembali ke rak" aria-label="Kembali ke rak">\n      <i class="bx bx-arrow-back text-xl"></i>\n    </a>\n    <button id="btn-thumbs" type="button" class="rdr-btn" title="Daftar halaman (T)"\n      aria-label="Daftar halaman" aria-pressed="false">\n      <i class="bx bx-grid-alt text-xl"></i>\n    </button>\n\n    <div class="min-w-0 flex-1 px-1 sm:px-2">\n      <p class="truncate text-sm font-semibold text-white">';
__eta.res+=__eta.e(it.document.title);
__eta.res+='</p>\n      <p class="truncate text-[11px] text-slate-400">\n        oleh ';
__eta.res+=__eta.e(it.document.uploader ?? "Anonim");
__eta.res+=' · ';
__eta.res+=__eta.e(it.formatDate(it.document.created_at));
__eta.res+='      </p>\n    </div>\n\n    <div class="hidden items-center gap-0.5 sm:flex">\n      <button id="btn-zoom-out" type="button" class="rdr-btn" title="Perkecil (−)" aria-label="Perkecil">\n        <i class="bx bx-minus text-lg"></i>\n      </button>\n      <button id="btn-zoom-reset" type="button" class="rdr-btn w-auto px-2 text-[11px] font-bold tabular-nums"\n        title="Kembalikan ke 100%" aria-label="Kembalikan zoom">\n        <span id="zoom-label">100%</span>\n      </button>\n      <button id="btn-zoom-in" type="button" class="rdr-btn" title="Perbesar (+)" aria-label="Perbesar">\n        <i class="bx bx-plus text-lg"></i>\n      </button>\n    </div>\n\n    <button id="btn-spread" type="button" class="rdr-btn hidden sm:inline-flex" title="Satu / dua halaman"\n      aria-pressed="false" aria-label="Mode satu atau dua halaman">\n      <i class="bx bx-book-open text-lg"></i>\n    </button>\n    <button id="btn-sound" type="button" class="rdr-btn rdr-btn--on" title="Suara kertas (S)" aria-pressed="true"\n      aria-label="Suara kertas">\n      <i id="sound-icon" class="bx bx-volume-full text-lg"></i>\n    </button>\n    <button id="btn-fullscreen" type="button" class="rdr-btn" title="Layar penuh (F)" aria-label="Layar penuh">\n      <i id="fullscreen-icon" class="bx bx-fullscreen text-lg"></i>\n    </button>\n    <button id="btn-share" type="button" class="rdr-btn" title="Bagikan tautan halaman" aria-label="Bagikan">\n      <i class="bx bx-share-alt text-lg"></i>\n    </button>\n    <a id="btn-download" href="/uploads/';
__eta.res+=__eta.e(it.document.pdf_path);
__eta.res+='" download class="rdr-btn hidden sm:inline-flex"\n      title="Unduh PDF" aria-label="Unduh PDF">\n      <i class="bx bx-download text-lg"></i>\n    </a>\n  </header>\n\n  <main class="relative min-h-0 flex-1">\n    <aside id="thumbs"\n      class="absolute inset-y-0 left-0 z-30 w-36 -translate-x-full overflow-y-auto border-r border-white/10 bg-slate-950/95 p-2 transition-transform duration-300 sm:w-44"\n      aria-label="Daftar halaman">\n      <p class="px-1 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Halaman</p>\n      <div id="thumbs-list" class="space-y-2"></div>\n      <a href="/uploads/';
__eta.res+=__eta.e(it.document.pdf_path);
__eta.res+='" download\n        class="mt-3 flex items-center justify-center gap-1.5 rounded-lg border border-white/15 px-2 py-2 text-[11px] font-semibold text-slate-300 sm:hidden">\n        <i class="bx bx-download"></i> Unduh PDF\n      </a>\n    </aside>\n\n    <div id="flipbook-clip" class="flex h-full w-full touch-none items-center justify-center overflow-hidden">\n      <p id="reader-status" class="px-6 py-16 text-center text-sm text-slate-400">Memuat dokumen…</p>\n      <div id="flipbook-stage" class="h-max w-max">\n        <div id="flipbook" class="mx-auto"></div>\n      </div>\n    </div>\n  </main>\n\n  <footer class="flex h-12 shrink-0 items-center gap-1 border-t border-white/10 bg-slate-900/95 px-1 sm:h-14 sm:gap-2 sm:px-4">\n    <button id="prev" type="button" class="rdr-btn" title="Sebelumnya" aria-label="Halaman sebelumnya">\n      <i class="bx bx-chevron-left text-2xl"></i>\n    </button>\n    <div class="flex items-center gap-1 text-xs">\n      <input id="page-input" type="number" min="1" value="1" inputmode="numeric" aria-label="Nomor halaman"\n        class="w-11 rounded-md border border-white/15 bg-slate-800 px-1 py-1 text-center text-xs font-bold tabular-nums text-white outline-none focus:border-gold-500" />\n      <span class="text-slate-500">/</span>\n      <span id="page-total" class="tabular-nums text-slate-400">–</span>\n    </div>\n    <button id="next" type="button" class="rdr-btn" title="Berikutnya" aria-label="Halaman berikutnya">\n      <i class="bx bx-chevron-right text-2xl"></i>\n    </button>\n    <input id="slider" type="range" min="1" max="1" value="1" aria-label="Geser halaman"\n      class="mx-1 h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/15 accent-gold-500" />\n    <span id="page-info" class="hidden shrink-0 text-xs font-medium tabular-nums text-slate-400 sm:block">–</span>\n  </footer>\n</div>\n\n<div id="toast"\n  class="pointer-events-none fixed bottom-20 left-1/2 z-50 -translate-x-1/2 translate-y-2 rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-navy-900 opacity-0 shadow-xl transition duration-200">\n</div>\n\n<link rel="stylesheet" href="/page-flip.css" />\n<script src="/vendor/page-flip/dist/js/page-flip.browser.js"></script>\n<script type="module">\n  import * as pdfjsLib from "/vendor/pdfjs-dist/build/pdf.min.mjs";\n  pdfjsLib.GlobalWorkerOptions.workerSrc = "/vendor/pdfjs-dist/build/pdf.worker.min.mjs";\n\n  const readerEl = document.getElementById("reader");\n  const clipEl = document.getElementById("flipbook-clip");\n  const stageEl = document.getElementById("flipbook-stage");\n  const statusEl = document.getElementById("reader-status");\n  const prevBtn = document.getElementById("prev");\n  const nextBtn = document.getElementById("next");\n  const pageInfo = document.getElementById("page-info");\n  const pageInput = document.getElementById("page-input");\n  const pageTotal = document.getElementById("page-total");\n  const slider = document.getElementById("slider");\n  const thumbsEl = document.getElementById("thumbs");\n  const thumbsList = document.getElementById("thumbs-list");\n  const btnThumbs = document.getElementById("btn-thumbs");\n  const btnZoomIn = document.getElementById("btn-zoom-in");\n  const btnZoomOut = document.getElementById("btn-zoom-out");\n  const btnZoomReset = document.getElementById("btn-zoom-reset");\n  const zoomLabel = document.getElementById("zoom-label");\n  const btnSpread = document.getElementById("btn-spread");\n  const btnSound = document.getElementById("btn-sound");\n  const soundIcon = document.getElementById("sound-icon");\n  const btnFullscreen = document.getElementById("btn-fullscreen");\n  const fullscreenIcon = document.getElementById("fullscreen-icon");\n  const btnShare = document.getElementById("btn-share");\n  const toastEl = document.getElementById("toast");\n  const docTitle = readerEl.dataset.title || document.title;\n\n  // ---------------------------------------------------------------- state\n  let flipbookEl = document.getElementById("flipbook");\n  let flip = null;\n  let pdf = null;\n  let total = 0;\n  let ratio = 0.707; // lebar/tinggi halaman (dari halaman 1)\n  let zoom = 1;\n  let panX = 0; // geser tampilan saat zoom (px, transform CSS)\n  let panY = 0;\n  let resharpenTimer = 0;\n  let rasterTimer = 0;\n  let pendingSharpRaster = false;\n  let renderWidth = 900; // lebar raster awal per halaman (px)\n  let forceSingle = false; // paksa mode satu halaman\n  let soundOn = localStorage.getItem("dider:sound") !== "off";\n  let loadToken = 0;\n  let activeThumb = -1;\n  let statusHidden = false;\n\n  const ZOOM_MIN = 1;\n  const ZOOM_MAX = 2.5;\n  const ZOOM_STEP = 0.25;\n  // Layar sentuh pakai animasi lebih pendek supaya terasa responsif.\n  const isTouch = window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;\n  const FLIP_MS = isTouch ? 520 : 800;\n  const LOAD_WINDOW = isTouch ? 5 : 8; // halaman di kiri/kanan yang di-raster\n  const THUMB_WIDTH = isTouch ? 150 : 200;\n\n  // Halaman yang belum siap di-raster: src-nya sebuah blob kosong yang gagal\n  // dimuat, sehingga library menampilkan spinner (ImagePage.draw → drawLoader).\n  const PENDING = URL.createObjectURL(new Blob([], { type: "image/png" }));\n\n  /** Cache dataURL per "halaman@lebar" + eviksi sederhana (LRU) agar hemat memori. */\n  const rasterCache = new Map();\n  const CACHE_LIMIT = 40;\n\n  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));\n\n  // ------------------------------------------------------- raster PDF → JPEG\n  // pdf.js tidak suka render paralel pada satu dokumen; serialkan lewat antrean.\n  let queue = Promise.resolve();\n  const serial = (fn) => {\n    const run = queue.then(fn, fn);\n    queue = run.catch(() => {});\n    return run;\n  };\n\n  function rasterize(index, width) {\n    const key = index + "@" + width;\n    const cached = rasterCache.get(key);\n    if (cached) return Promise.resolve(cached);\n\n    return serial(async () => {\n      const hit = rasterCache.get(key);\n      if (hit) return hit;\n      const page = await pdf.getPage(index + 1);\n      const base = page.getViewport({ scale: 1 });\n      const viewport = page.getViewport({ scale: width / base.width });\n      const canvas = document.createElement("canvas");\n      canvas.width = Math.round(viewport.width);\n      canvas.height = Math.round(viewport.height);\n      await page.render({ canvas, viewport }).promise;\n      const url = canvas.toDataURL("image/jpeg", 0.9);\n      // kanvas besar tidak lagi dipakai → lepas agar GC cepat jalan\n      canvas.width = canvas.height = 0;\n      if (rasterCache.size >= CACHE_LIMIT) {\n        const oldest = rasterCache.keys().next().value;\n        if (oldest !== undefined) rasterCache.delete(oldest);\n      }\n      rasterCache.set(key, url);\n      return url;\n    });\n  }\n\n  // -------------------------------------------------------- ukuran & layout\n  function availSize() {\n    return {\n      w: Math.max(240, clipEl.clientWidth - 16),\n      h: Math.max(240, clipEl.clientHeight - 16),\n    };\n  }\n\n  /** Jumlah halaman yang ditampilkan berdampingan (1 = portrait, 2 = spread). */\n  function decideSpread() {\n    if (forceSingle) return 1;\n    const { w } = availSize();\n    return w / 2 >= 260 ? 2 : 1;\n  }\n\n  /** Lebar satu halaman agar pas di layar (tanpa zoom). */\n  function fitPageWidth() {\n    const { w, h } = availSize();\n    const pages = decideSpread();\n    return Math.max(150, Math.min(w / pages, h * ratio));\n  }\n\n  /**\n   * Lebar blok buku = jumlah halaman × lebar halaman, lalu hitung ulang bounds\n   * library. `maxWidth`/`minWidth` di setting dipakai untuk memaksa orientation.\n   */\n  const layoutBook = () => {\n    if (!flip) return;\n    const { h } = availSize();\n    const spread = decideSpread();\n    // Ukuran buku selalu ukuran "pas layar". Zoom TIDAK mengubah layout —\n    // dilakukan lewat transform CSS (GPU) supaya mulus tanpa re-flow kanvas.\n    const pageW = Math.round(fitPageWidth());\n    const setting = flip.getSettings();\n    setting.maxWidth = pageW;\n    setting.minWidth = spread === 1 ? pageW : Math.min(pageW, 200);\n    setting.maxHeight = h;\n    setting.minHeight = 120;\n\n    // Library memasang minWidth/maxWidth inline saat konstruksi — netralkan\n    // supaya ukuran buku sepenuhnya diatur di sini (mobile tidak overflow).\n    flipbookEl.style.minWidth = "0px";\n    flipbookEl.style.maxWidth = "none";\n    flipbookEl.style.width = spread * pageW + "px";\n    flip.getUI().update();\n    sharpenCanvas();\n\n    // Sampul & halaman terakhir hanya 1 halaman → geser setengah halaman agar\n    // halaman itu yang berada di tengah layar.\n    const boundsPageW = flip.getBoundsRect().pageWidth;\n    const isPortrait = flip.getOrientation() === "portrait";\n    flipbookEl.style.width = (isPortrait ? boundsPageW : 2 * boundsPageW) + "px";\n    applyOffset(bookOffset(currentSpread(), boundsPageW, isPortrait));\n    applyZoom(false);\n  };\n\n  /**\n   * Pergeseran blok buku: 0 untuk spread dua halaman, ±setengah halaman untuk\n   * spread tunggal (sampul di sisi kanan, halaman terakhir di sisi kiri).\n   */\n  function bookOffset(spreadPages, pageW, isPortrait) {\n    if (isPortrait || !spreadPages || spreadPages.length !== 2) {\n      if (isPortrait) return 0;\n      if (!spreadPages || spreadPages.length !== 1) return 0;\n    }\n    if (spreadPages[0] === 0) return -pageW / 2;\n    if (spreadPages[0] === flip.getPageCount() - 1) return pageW / 2;\n    return 0;\n  }\n\n  /** Terapkan posisi geseran buku secara langsung (tanpa animasi CSS). */\n  function applyOffset(x) {\n    const value = Math.abs(x) < 0.5 ? 0 : x;\n    flipbookEl.style.transition = "none";\n    flipbookEl.style.transform = value === 0 ? "none" : "translateX(" + value + "px)";\n  }\n\n  /**\n   * Pertajam kanvas di layar HiDPI: backing store kanvas = ukuran CSS × dpr.\n   * Library menghitung kanvas dalam piksel CSS, sehingga di layar retina hasilnya\n   * buram. Transform di-skala agar semua koordinat tetap dalam satuan CSS.\n   */\n  function sharpenCanvas() {\n    const canvas = flipbookEl.querySelector("canvas");\n    if (!canvas) return;\n    // Saat di-zoom, kanvas diperbesar (dpr × zoom) agar tetap tajam walau\n    // elemennya hanya di-scale oleh CSS.\n    const dpr = Math.min(window.devicePixelRatio || 1, 2) * Math.max(1, zoom);\n    const cssW = canvas.clientWidth;\n    const cssH = canvas.clientHeight;\n    if (!cssW || !cssH) return;\n    const deviceW = Math.round(cssW * dpr);\n    const deviceH = Math.round(cssH * dpr);\n    if (canvas.width === deviceW && canvas.height === deviceH) return;\n    canvas.width = deviceW;\n    canvas.height = deviceH;\n    canvas.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);\n  }\n\n  /**\n   * Zoom + pan memakai transform CSS (GPU) pada blok panggung, bukan mengubah\n   * ukuran layout: hasilnya mulus (bisa di-transition) dan tidak memicu\n   * hitung ulang kanvas tiap langkah pinch.\n   */\n  function visiblePageSize() {\n    if (!flip) return { w: 1, h: 1 };\n    const rect = flip.getBoundsRect();\n    const portrait = flip.getOrientation() === "portrait";\n    return { w: portrait ? rect.pageWidth : rect.width, h: rect.height };\n  }\n\n  function clampPan() {\n    const { w, h } = visiblePageSize();\n    const maxX = Math.max(0, (w * zoom - clipEl.clientWidth) / 2);\n    const maxY = Math.max(0, (h * zoom - clipEl.clientHeight) / 2);\n    panX = clamp(panX, -maxX, maxX);\n    panY = clamp(panY, -maxY, maxY);\n  }\n\n  function applyZoom(animate) {\n    if (!flip) return;\n    clampPan();\n    const active = zoom > 1.001 || Math.abs(panX) > 0.5 || Math.abs(panY) > 0.5;\n    stageEl.style.transition = animate\n      ? "transform 240ms cubic-bezier(0.22, 0.61, 0.36, 1)"\n      : "none";\n    stageEl.style.transform = active\n      ? "translate(" + panX + "px, " + panY + "px) scale(" + zoom + ")"\n      : "none";\n    scheduleResharpen();\n  }\n\n  /** Resolusi kanvas & raster halaman dipertajam setelah gesture zoom selesai. */\n  function scheduleResharpen() {\n    clearTimeout(resharpenTimer);\n    resharpenTimer = setTimeout(() => {\n      sharpenCanvas();\n      pendingSharpRaster = true;\n      scheduleSharpRaster();\n    }, 150);\n  }\n\n  function scheduleSharpRaster() {\n    clearTimeout(rasterTimer);\n    rasterTimer = setTimeout(async () => {\n      if (!flip || !pendingSharpRaster) return;\n      pendingSharpRaster = false;\n      const width = targetRasterWidth();\n      for (const index of currentSpread()) {\n        const page = flip.getPage(index);\n        const img = page && page.image;\n        if (!img) continue;\n        try {\n          img.src = await rasterize(index, width);\n          img.dataset.dider = "loaded";\n        } catch {\n          // biarkan resolusi lama\n        }\n      }\n    }, 200);\n  }\n\n  /** Lebar raster yang dibutuhkan untuk tampilan saat ini (ikut zoom). */\n  function targetRasterWidth() {\n    const { w } = visiblePageSize();\n    const dpr = Math.min(window.devicePixelRatio || 1, 2);\n    return Math.round(clamp(w * dpr * Math.max(1, zoom), 720, 2000));\n  }\n\n  // ------------------------------------------------------------ spread aktif\n  const currentSpread = () => {\n    if (!flip) return [];\n    try {\n      const pages = flip.getPageCollection();\n      const spreads = pages.getSpread();\n      return spreads[pages.getCurrentSpreadIndex()] || [];\n    } catch {\n      return [];\n    }\n  };\n\n  /**\n   * Spread tujuan saat halaman sedang dibalik (dipakai untuk menggeser buku\n   * selagi flip berjalan, seperti viewer majalah komersial).\n   */\n  function predictedSpread() {\n    try {\n      const calc = flip.getFlipController().getCalculation();\n      if (!calc) return null;\n      const direction = calc.getDirection();\n      const forward = direction === 0 || direction === "forward";\n      const backward = direction === 1 || direction === "back";\n      if (!forward && !backward) return null;\n      const pages = flip.getPageCollection();\n      const spreads = pages.getSpread();\n      return spreads[pages.getCurrentSpreadIndex() + (forward ? 1 : -1)] || null;\n    } catch {\n      return null;\n    }\n  }\n\n  /**\n   * Geseran buku mengikuti progres lipatan halaman, frame demi frame.\n   * Jadi sampul (1 halaman) → spread ganda tidak "melompat" saat halaman\n   * selesai dibalik: buku meluncur perlahan bersamaan dengan halaman ditarik,\n   * dan otomatis kembali kalau tarikan dibatalkan.\n   */\n  let slide = null;\n  function trackSlide() {\n    requestAnimationFrame(trackSlide);\n    if (!flip) {\n      slide = null;\n      return;\n    }\n    const state = flip.getState();\n    if (state !== "user_fold" && state !== "flipping") {\n      // Interaksi selesai (halaman berbalik atau tarikan dibatalkan) → kunci\n      // posisi buku ke offset yang seharusnya.\n      if (slide) {\n        slide = null;\n        applyOffset(\n          bookOffset(currentSpread(), flip.getBoundsRect().pageWidth, flip.getOrientation() === "portrait")\n        );\n      }\n      return;\n    }\n    const calc = flip.getFlipController().getCalculation();\n    if (!calc) return;\n    const pageW = flip.getBoundsRect().pageWidth;\n    const isPortrait = flip.getOrientation() === "portrait";\n    if (!slide) {\n      const target = predictedSpread();\n      if (!target) return;\n      slide = {\n        from: bookOffset(currentSpread(), pageW, isPortrait),\n        to: bookOffset(target, pageW, isPortrait),\n      };\n    }\n    const progress = clamp(calc.getFlippingProgress(), 0, 100) / 100;\n    const x = slide.from + (slide.to - slide.from) * progress;\n    flipbookEl.style.transition = "none";\n    flipbookEl.style.transform = Math.abs(x) < 0.5 ? "none" : "translateX(" + x + "px)";\n  }\n\n  // ------------------------------------------------- pemuat halaman bertahap\n  /** Muat halaman ke-i (kalau belum) lalu pasang hasil raster ke ImagePage. */\n  async function ensurePage(index) {\n    const instance = flip;\n    if (!instance || index < 0 || index >= total) return;\n    const page = instance.getPage(index);\n    const img = page && page.image;\n    if (!img || img.dataset.dider === "loaded" || img.dataset.dider === "loading") return;\n    img.dataset.dider = "loading";\n    try {\n      const url = await rasterize(index, renderWidth);\n      if (flip !== instance) return; // flipbook dibangun ulang → biarkan instance baru\n      img.src = url; // onload milik library menandai halaman siap digambar\n      img.dataset.dider = "loaded";\n    } catch {\n      img.dataset.dider = "";\n      return;\n    }\n    if (!statusHidden && index === instance.getCurrentPageIndex()) hideStatus();\n  }\n\n  function unloadPage(index) {\n    if (!flip) return;\n    const page = flip.getPage(index);\n    const img = page && page.image;\n    if (!img || img.dataset.dider !== "loaded") return;\n    page.isLoad = false; // kembali ke mode spinner\n    img.dataset.dider = "pending";\n    img.src = PENDING;\n  }\n\n  /** Jendela raster: halaman di sekitar halaman aktif didahulukan, yang jauh dilepas. */\n  async function pumpWindow() {\n    if (!flip) return;\n    const current = flip.getCurrentPageIndex();\n    const token = ++loadToken;\n\n    for (let i = 0; i < total; i++) {\n      if (Math.abs(i - current) > LOAD_WINDOW + 2) unloadPage(i);\n    }\n\n    const order = [];\n    for (let d = 0; d <= LOAD_WINDOW; d++) {\n      if (current + d < total) order.push(current + d);\n      if (current - d >= 0 && d > 0) order.push(current - d);\n    }\n    for (const index of order) {\n      if (token !== loadToken) return;\n      await ensurePage(index);\n    }\n  }\n\n  function hideStatus() {\n    statusHidden = true;\n    statusEl.style.display = "none";\n  }\n\n  // --------------------------------------------------------------- UI sync\n  function syncUi() {\n    if (!flip) return;\n    const index = flip.getCurrentPageIndex();\n    const spread = currentSpread();\n    const label =\n      spread.length === 2 ? spread[0] + 1 + "–" + (spread[1] + 1) : String(index + 1);\n\n    pageInfo.textContent = label + " / " + total;\n    pageInput.value = String(index + 1);\n    slider.value = String(index + 1);\n\n    if (activeThumb !== index) {\n      const prevThumb = thumbsList.querySelector(\'[data-active="true"]\');\n      if (prevThumb) {\n        prevThumb.dataset.active = "false";\n        prevThumb.classList.remove("border-gold-500");\n        prevThumb.classList.add("border-transparent");\n      }\n      const nextThumb = thumbsList.querySelector(\'[data-page="\' + index + \'"]\');\n      if (nextThumb) {\n        nextThumb.dataset.active = "true";\n        nextThumb.classList.remove("border-transparent");\n        nextThumb.classList.add("border-gold-500");\n        nextThumb.scrollIntoView({ block: "nearest" });\n      }\n      activeThumb = index;\n    }\n  }\n\n  function toast(message) {\n    toastEl.textContent = message;\n    toastEl.classList.remove("opacity-0", "translate-y-2");\n    toastEl.classList.add("opacity-100", "translate-y-0");\n    clearTimeout(toast.timer);\n    toast.timer = setTimeout(() => {\n      toastEl.classList.add("opacity-0", "translate-y-2");\n      toastEl.classList.remove("opacity-100", "translate-y-0");\n    }, 2200);\n  }\n\n  /** Nomor halaman disimpan di hash (#p=N) seperti pubhtml5 → bisa dibagikan. */\n  function syncHash() {\n    if (!flip) return;\n    const page = flip.getCurrentPageIndex() + 1;\n    if (location.hash !== "#p=" + page) {\n      history.replaceState(null, "", "#p=" + page);\n    }\n  }\n\n  function initialPage() {\n    const hash = /p=(\\d+)/.exec(location.hash);\n    const query = new URLSearchParams(location.search).get("page");\n    const number = Number(hash ? hash[1] : query || 1);\n    if (!Number.isFinite(number) || number < 1) return 0;\n    return clamp(Math.round(number), 1, Math.max(1, total)) - 1;\n  }\n\n  function gotoPage(index) {\n    if (!flip || total === 0) return;\n    flip.turnToPage(clamp(index, 0, total - 1));\n    syncUi();\n    syncHash();\n    pumpWindow();\n  }\n\n  // -------------------------------------------------------------- suara kertas\n  let audioCtx = null;\n  const playFlipSound = () => {\n    if (!soundOn) return;\n    try {\n      if (!audioCtx) {\n        audioCtx = new (window.AudioContext || window.webkitAudioContext)();\n      }\n      if (audioCtx.state === "suspended") audioCtx.resume();\n      const dur = 0.18;\n      const buffer = audioCtx.createBuffer(\n        1,\n        Math.ceil(audioCtx.sampleRate * dur),\n        audioCtx.sampleRate\n      );\n      const data = buffer.getChannelData(0);\n      for (let i = 0; i < data.length; i++) {\n        const t = i / data.length;\n        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2) * (0.5 + 0.5 * Math.sin(Math.PI * t));\n      }\n      const src = audioCtx.createBufferSource();\n      src.buffer = buffer;\n      const filter = audioCtx.createBiquadFilter();\n      filter.type = "bandpass";\n      filter.frequency.setValueAtTime(1400, audioCtx.currentTime);\n      filter.frequency.exponentialRampToValueAtTime(350, audioCtx.currentTime + dur);\n      filter.Q.value = 0.8;\n      const gain = audioCtx.createGain();\n      gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);\n      gain.gain.exponentialRampToValueAtTime(0.4, audioCtx.currentTime + 0.04);\n      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);\n      src.connect(filter);\n      filter.connect(gain);\n      gain.connect(audioCtx.destination);\n      src.start();\n    } catch {\n      // audio tidak didukung — abaikan\n    }\n  };\n\n  // --------------------------------------------------------- bangun flipbook\n\n  function destroyFlip() {\n    slide = null;\n    if (!flip) return;\n    try {\n      flip.destroy(); // melepas listener + menghapus elemen blok dari DOM\n    } catch {\n      // sudah dibersihkan\n    }\n    flip = null;\n  }\n\n  /**\n   * Library mengisi seluruh kanvas dengan putih sebelum menggambar halaman.\n   * Kanvas selalu selebar 2 halaman, sedangkan sampul & halaman terakhir hanya\n   * memakai satu sisi → separuhnya jadi kotak putih besar yang ikut terlihat.\n   * Perbaikan: warna putih murni untuk latar kanvas diganti warna panggung,\n   * sehingga sisi kosong melebur dengan latar gelap (halaman tetap di tengah,\n   * dan saat animasi balik pun tidak ada kilatan putih).\n   */\n  function matchCanvasBackground() {\n    const canvas = flipbookEl.querySelector("canvas");\n    if (!canvas || canvas.dataset.diderBg === "1") return;\n    const stage = getComputedStyle(readerEl).backgroundColor || "#0f172a";\n    const ctx = canvas.getContext("2d");\n    const descriptor = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(ctx), "fillStyle");\n    if (!descriptor || !descriptor.set || !descriptor.get) return;\n    Object.defineProperty(ctx, "fillStyle", {\n      configurable: true,\n      get() {\n        return descriptor.get.call(this);\n      },\n      set(value) {\n        const empty = value === "white" || value === "#ffffff" || value === "#fff";\n        descriptor.set.call(this, empty ? stage : value);\n      },\n    });\n    canvas.dataset.diderBg = "1";\n  }\n\n  /** Buat (atau buat ulang) instance PageFlip pada halaman awal tertentu. */\n  function buildFlip(startPage) {\n    destroyFlip();\n\n    if (!flipbookEl.isConnected) {\n      flipbookEl = document.createElement("div");\n      flipbookEl.id = "flipbook";\n      flipbookEl.className = "mx-auto";\n      stageEl.appendChild(flipbookEl);\n    }\n\n    // Semua halaman masuk sebagai "belum siap" lalu diisi bertahap oleh\n    // pumpWindow() — halaman yang belum siap menampilkan spinner dari library.\n    const images = new Array(total).fill(PENDING);\n\n    const FlipBook = St.PageFlip;\n    flip = new FlipBook(flipbookEl, {\n      width: Math.round(1000 * ratio),\n      height: 1000,\n      minWidth: 200,\n      maxWidth: 1200,\n      minHeight: 120,\n      maxHeight: 1600,\n      size: "stretch",\n      showCover: true,\n      // Satu jari ditangani library di semua perangkat: halaman bisa\n      // ditarik-tahan (mengikuti jari) dan swipe cepat otomatis membalik.\n      // showPageCorners tetap hanya untuk mouse (hover pojok).\n      useMouseEvents: true,\n      showPageCorners: !isTouch,\n      // WAJIB false: kalau true, library menolak flip programatik (tombol /\n      // swipe) yang titik asalnya tidak persis di pojok buku.\n      disableFlipByClick: false,\n      mobileScrollSupport: false,\n      clickEventForward: true,\n      usePortrait: true,\n      startPage,\n      flippingTime: FLIP_MS,\n      maxShadowOpacity: 0.7,\n      // Swipe pendek di HP lebih aman ambangnya lebih besar.\n      swipeDistance: isTouch ? 40 : 30,\n    });\n\n    flip.loadFromImages(images);\n    const instance = flip;\n\n    // Library menentukan arah lipatan dengan aturan yang salah di mode portrait\n    // (selalu BACK, karena rect.width == pageWidth), sehingga halaman tidak bisa\n    // ditarik MAJU di HP. Ganti dengan aturan titik tengah — sama seperti yang\n    // sudah dipakai library sendiri di mode landscape.\n    // Ambang balik bawaan library: halaman harus ditarik melewati punggung buku\n    // (selebar satu halaman penuh) — terlalu jauh di layar HP. Untuk sentuhan,\n    // pakai jarak tarikan yang kita ukur sendiri (30% lebar halaman). Mouse di\n    // desktop tetap memakai aturan bawaan.\n    // Tap di layar sentuh JANGAN membalik halaman lewat library: semua tap\n    // diurus lapisan kita (navigasi zona / double-tap zoom). Kalau tidak,\n    // tap yang dipakai untuk zoom ikut membalik halaman (bug di HP).\n    // Tarik (isUserMove) dan swipe tetap ditangani library.\n    const originalUserStop = instance.userStop.bind(instance);\n    instance.userStop = function (pos, isSwipe) {\n      const tapOnTouch = isTouch && !isSwipe && !this.isUserMove;\n      if (tapOnTouch) {\n        this.isUserTouch = false; // tap → bukan urusan library\n        return;\n      }\n      return originalUserStop(pos, isSwipe);\n    };\n\n    const controller = instance.getFlipController();\n    controller.stopMove = function () {\n      if (this.calc === null) return;\n      const pos = this.calc.getPosition();\n      const rect = this.render.getRect();\n      const y = this.calc.getCorner() === 1 ? rect.height : 0; // 1 = FlipCorner.BOTTOM\n      const turn =\n        dragDistance !== null ? dragDistance >= rect.pageWidth * 0.3 : pos.x <= 0;\n      dragDistance = null;\n      this.animateFlippingTo(pos, { x: turn ? -rect.pageWidth : rect.pageWidth, y }, turn);\n    };\n\n\n    // Bayangan punggung buku bawaan terlalu tebal → ganti versi tipis & halus\n    instance.getRender().drawBookShadow = function () {\n      const t = this.getRect();\n      this.ctx.save();\n      this.ctx.beginPath();\n      const e = Math.max(10, t.width / 60);\n      this.ctx.rect(t.left, t.top, t.width, t.height);\n      const center = { x: t.left + t.width / 2 - e / 2, y: 0 };\n      this.ctx.translate(center.x, center.y);\n      const gradient = this.ctx.createLinearGradient(0, 0, e, 0);\n      gradient.addColorStop(0, "rgba(0, 0, 0, 0)");\n      gradient.addColorStop(0.5, "rgba(0, 0, 0, 0.28)");\n      gradient.addColorStop(1, "rgba(0, 0, 0, 0)");\n      this.ctx.clip();\n      this.ctx.fillStyle = gradient;\n      this.ctx.fillRect(0, 0, e, 2 * t.height);\n      this.ctx.restore();\n    };\n\n    flip.on("init", () => {\n      if (flip !== instance) return;\n      matchCanvasBackground();\n      layoutBook();\n      syncUi();\n      syncHash();\n      pumpWindow();\n    });\n\n    // Event "flip" terpicu untuk drag, scroll, maupun tombol — dan tidak\n    // terpicu saat tarikan halaman batal (snap-back).\n    flip.on("flip", () => {\n      if (flip !== instance) return;\n      syncUi();\n      syncHash();\n      // Cukup betulkan geseran buku — jangan hitung ulang ukuran penuh\n      // (getUI().update() meresize kanvas) supaya balik halaman tetap mulus.\n      applyOffset(bookOffset(currentSpread(), flip.getBoundsRect().pageWidth, flip.getOrientation() === "portrait"));\n      applyZoom(false);\n      playFlipSound();\n      pumpWindow();\n    });\n\n    layoutBook();\n  }\n\n  // ------------------------------------------------------------- thumbnails\n  function buildThumbs() {\n    const observer = new IntersectionObserver(\n      (entries) => {\n        for (const entry of entries) {\n          if (!entry.isIntersecting) continue;\n          observer.unobserve(entry.target);\n          const index = Number(entry.target.dataset.page);\n          rasterize(index, THUMB_WIDTH)\n            .then((url) => {\n              const img = entry.target.querySelector("img");\n              if (img) img.src = url;\n            })\n            .catch(() => {});\n        }\n      },\n      { root: thumbsEl, rootMargin: "300px" }\n    );\n\n    const fragment = document.createDocumentFragment();\n    for (let i = 0; i < total; i++) {\n      const button = document.createElement("button");\n      button.type = "button";\n      button.dataset.page = String(i);\n      button.dataset.active = "false";\n      button.className =\n        "rdr-thumb border-transparent";\n      button.innerHTML =\n        \'<img alt="" class="block w-full bg-slate-800 object-cover" />\' +\n        \'<span class="mt-1 block text-center text-[11px] font-semibold tabular-nums text-slate-400">\' +\n        (i + 1) +\n        "</span>";\n      button.addEventListener("click", () => {\n        gotoPage(i);\n        if (window.innerWidth < 640) toggleThumbs(false);\n      });\n      observer.observe(button);\n      fragment.appendChild(button);\n    }\n    thumbsList.appendChild(fragment);\n  }\n\n  function toggleThumbs(force) {\n    const open = force !== undefined ? force : thumbsEl.classList.contains("-translate-x-full");\n    thumbsEl.classList.toggle("-translate-x-full", !open);\n    btnThumbs.classList.toggle("rdr-btn--on", open);\n    btnThumbs.setAttribute("aria-pressed", String(open));\n    if (open) syncUi();\n  }\n\n  // ------------------------------------------------------------------- zoom\n  /** Zoom ke sebuah titik layar (default: tengah area baca). */\n  function zoomToPoint(clientX, clientY, target, animate = true) {\n    const value = clamp(Math.round(target / ZOOM_STEP) * ZOOM_STEP, ZOOM_MIN, ZOOM_MAX);\n    if (Math.abs(value - zoom) < 0.0001) {\n      if (!animate) return;\n      // sudah di level itu → tetap rapikan posisi\n    }\n    const rect = clipEl.getBoundingClientRect();\n    const centerX = rect.left + rect.width / 2;\n    const centerY = rect.top + rect.height / 2;\n    // koordinat titik tap relatif pusat halaman (satuan tanpa zoom)\n    const localX = (clientX - centerX - panX) / zoom;\n    const localY = (clientY - centerY - panY) / zoom;\n\n    zoom = value;\n    zoomLabel.textContent = Math.round(zoom * 100) + "%";\n    btnZoomOut.disabled = zoom <= ZOOM_MIN + 0.001;\n    btnZoomIn.disabled = zoom >= ZOOM_MAX - 0.001;\n\n    if (zoom <= 1.001) {\n      panX = 0;\n      panY = 0;\n    } else {\n      panX = -localX * zoom;\n      panY = -localY * zoom;\n    }\n    applyZoom(animate);\n  }\n\n  /** Zoom di sekitar tengah area baca (tombol / keyboard). */\n  function setZoom(next, animate = true) {\n    const rect = clipEl.getBoundingClientRect();\n    zoomToPoint(rect.left + rect.width / 2, rect.top + rect.height / 2, next, animate);\n  }\n\n  // ------------------------------------------------------------- kontrol lain\n  function toggleSound() {\n    soundOn = !soundOn;\n    localStorage.setItem("dider:sound", soundOn ? "on" : "off");\n    soundIcon.className = "bx text-lg " + (soundOn ? "bx-volume-full" : "bx-volume-mute");\n    btnSound.classList.toggle("rdr-btn--on", soundOn);\n    btnSound.setAttribute("aria-pressed", String(soundOn));\n    if (soundOn) playFlipSound();\n  }\n\n  function toggleSpread() {\n    const current = flip ? flip.getCurrentPageIndex() : 0;\n    forceSingle = !forceSingle;\n    btnSpread.classList.toggle("rdr-btn--on", forceSingle);\n    btnSpread.setAttribute("aria-pressed", String(forceSingle));\n    btnSpread.title = forceSingle ? "Mode dua halaman" : "Mode satu halaman";\n    buildFlip(current);\n    syncUi();\n    pumpWindow();\n  }\n\n  async function toggleFullscreen() {\n    try {\n      if (document.fullscreenElement) {\n        await document.exitFullscreen();\n      } else {\n        await readerEl.requestFullscreen();\n      }\n    } catch {\n      toast("Layar penuh tidak didukung browser ini");\n    }\n  }\n\n  async function sharePage() {\n    syncHash();\n    const url = location.href;\n    try {\n      if (navigator.share) {\n        await navigator.share({ title: docTitle, url });\n        return;\n      }\n      await navigator.clipboard.writeText(url);\n      toast("Tautan halaman disalin");\n    } catch {\n      toast("Salin manual: " + url);\n    }\n  }\n\n  // ------------------------------------------------------------------ events\n  const prevAction = () => {\n    if (!flip) return;\n    flip.flipPrev();\n    syncUi();\n  };\n  const nextAction = () => {\n    if (!flip) return;\n    flip.flipNext();\n    syncUi();\n  };\n\n  prevBtn.addEventListener("click", prevAction);\n  nextBtn.addEventListener("click", nextAction);\n  btnZoomIn.addEventListener("click", () => setZoom(zoom + ZOOM_STEP));\n  btnZoomOut.addEventListener("click", () => setZoom(zoom - ZOOM_STEP));\n  btnZoomReset.addEventListener("click", () => setZoom(1));\n  btnSpread.addEventListener("click", toggleSpread);\n  btnSound.addEventListener("click", toggleSound);\n  btnFullscreen.addEventListener("click", toggleFullscreen);\n  btnShare.addEventListener("click", sharePage);\n  btnThumbs.addEventListener("click", () => toggleThumbs());\n\n  document.addEventListener("fullscreenchange", () => {\n    fullscreenIcon.className =\n      "bx text-lg " + (document.fullscreenElement ? "bx-exit-fullscreen" : "bx-fullscreen");\n    requestAnimationFrame(() => {\n      layoutBook();\n      syncUi();\n    });\n  });\n\n  pageInput.addEventListener("change", () => {\n    const number = Number(pageInput.value);\n    if (!Number.isFinite(number)) return;\n    gotoPage(number - 1);\n  });\n  pageInput.addEventListener("keydown", (e) => {\n    if (e.key === "Enter") {\n      e.preventDefault();\n      pageInput.blur();\n      gotoPage(Number(pageInput.value) - 1);\n    }\n  });\n\n  slider.addEventListener("input", () => {\n    if (!flip) return;\n    flip.turnToPage(Number(slider.value) - 1);\n    syncUi();\n    syncHash();\n    pumpWindow();\n  });\n\n  // ------------------------------------------------- gestur layar sentuh\n  // Satu jari DIBIARKAN ke library: halaman bisa ditarik-tahan (mengikuti jari)\n  // dan swipe cepat otomatis pindah halaman. Lapisan kita hanya menambahkan:\n  //  • double-tap → zoom masuk (di titik tap) / zoom keluar, ala viewer dokumen HP\n  //  • pinch dua jari → zoom\n  //  • geser satu jari → pan saat sedang di-zoom\n  // Saat zoom/pinch, event sentuh dihentikan (capture) supaya library tidak ikut\n  // melipat halaman.\n  const TAP_MAX_MS = 800; // tap (tanpa geser) dianggap tap sampai 800ms\n  const DOUBLE_TAP_MS = 300; // jeda maksimum antar tap untuk double-tap zoom\n  let gesture = null;\n  let dragDistance = null; // jarak tarikan (px) untuk ambang balik halaman\n  let lastTapAt = 0;\n  let tapTimer = 0;\n  let tapCooldownUntil = 0;\n\n  const touchDistance = (touches) =>\n    Math.hypot(\n      touches[0].clientX - touches[1].clientX,\n      touches[0].clientY - touches[1].clientY\n    );\n\n  /**\n   * Tap di layar sentuh:\n   *  • dua tap dalam 300ms → zoom masuk (200% di titik tap) / keluar (100%)\n   *  • satu tap → navigasi zona kiri/kanan (ditunda supaya tap kedua sempat\n   *    terdeteksi sebagai double-tap)\n   *  • saat sedang zoom, tap tunggal tidak melakukan apa-apa supaya pan\n   *    tidak tidak sengaja mengecilkan halaman\n   */\n  function registerTap(clientX, clientY) {\n    const now = Date.now();\n    if (now < tapCooldownUntil) return; // abaikan tap beruntun setelah zoom\n\n    const isDouble = now - lastTapAt < DOUBLE_TAP_MS;\n    lastTapAt = now;\n    clearTimeout(tapTimer);\n\n    if (isDouble) {\n      tapCooldownUntil = now + 450;\n      if (zoom > 1.001) setZoom(1);\n      else zoomToPoint(clientX, clientY, 2);\n      return;\n    }\n\n    if (zoom > 1.001) return; // sedang zoom: tap tunggal diabaikan\n\n    tapTimer = setTimeout(() => {\n      if (!thumbsEl.classList.contains("-translate-x-full")) {\n        toggleThumbs(false);\n        return;\n      }\n      const ratio = clientX / Math.max(1, window.innerWidth);\n      if (ratio < 0.3) prevAction();\n      else if (ratio > 0.7) nextAction();\n    }, DOUBLE_TAP_MS);\n  }\n\n  // Pan dengan mouse saat di-zoom (sekaligus mencegah library melipat halaman).\n  clipEl.addEventListener(\n    "mousedown",\n    (e) => {\n      if (zoom <= 1.001) return;\n      e.stopPropagation();\n      e.preventDefault();\n      const start = { x: e.clientX, y: e.clientY, panX, panY };\n      const move = (ev) => {\n        panX = start.panX + (ev.clientX - start.x);\n        panY = start.panY + (ev.clientY - start.y);\n        applyZoom(false);\n      };\n      const up = () => {\n        window.removeEventListener("mousemove", move);\n        window.removeEventListener("mouseup", up);\n      };\n      window.addEventListener("mousemove", move);\n      window.addEventListener("mouseup", up);\n    },\n    { capture: true }\n  );\n\n  clipEl.addEventListener(\n    "touchstart",\n    (e) => {\n      if (e.touches.length >= 2) {\n        e.stopPropagation();\n        gesture = { mode: "pinch", distance: touchDistance(e.touches), zoom };\n        return;\n      }\n      const touch = e.touches[0];\n      if (zoom > 1.001) {\n        // Sedang zoom: satu jari untuk pan, library tidak boleh melipat halaman.\n        e.stopPropagation();\n        gesture = {\n          mode: "pan",\n          x: touch.clientX,\n          y: touch.clientY,\n          time: Date.now(),\n          panX,\n          panY,\n        };\n        return;\n      }\n      dragDistance = null;\n      gesture = { mode: "tap", x: touch.clientX, y: touch.clientY, time: Date.now(), moved: false };\n    },\n    { passive: true, capture: true }\n  );\n\n  clipEl.addEventListener(\n    "touchmove",\n    (e) => {\n      if (!gesture) return;\n\n      if (gesture.mode === "tap") {\n        const touch = e.touches[0];\n        if (\n          touch &&\n          (Math.abs(touch.clientX - gesture.x) > 12 || Math.abs(touch.clientY - gesture.y) > 12)\n        ) {\n          gesture.moved = true; // ditarik → biarkan library yang melipat halaman\n        }\n        return;\n      }\n\n      e.preventDefault();\n      e.stopPropagation();\n\n      if (gesture.mode === "pinch") {\n        if (e.touches.length < 2) return;\n        setZoom((gesture.zoom * touchDistance(e.touches)) / gesture.distance, false);\n        return;\n      }\n\n      const touch = e.touches[0];\n      if (!touch) return;\n      panX = gesture.panX + (touch.clientX - gesture.x);\n      panY = gesture.panY + (touch.clientY - gesture.y);\n      applyZoom(false);\n    },\n    { passive: false, capture: true }\n  );\n\n  clipEl.addEventListener(\n    "touchend",\n    (e) => {\n      const current = gesture;\n      gesture = null;\n      if (!current) return;\n      const touch = e.changedTouches[0];\n      if (!touch) return;\n      const elapsed = Date.now() - current.time;\n\n      const isTap =\n        elapsed < TAP_MAX_MS &&\n        Math.abs(touch.clientX - current.x) < 10 &&\n        Math.abs(touch.clientY - current.y) < 10;\n\n      if (current.mode === "pan") {\n        // Saat zoom: tap dua kali → kembali 100%. Tap tunggal diabaikan.\n        if (isTap) registerTap(touch.clientX, touch.clientY);\n        return;\n      }\n      if (current.mode !== "tap") return;\n      // Tarikan (bukan tap): simpan jaraknya untuk ambang balik halaman.\n      if (current.moved) {\n        dragDistance = Math.abs(touch.clientX - current.x);\n        return;\n      }\n      if (!isTap) return;\n      registerTap(touch.clientX, touch.clientY);\n    },\n    { passive: true, capture: true }\n  );\n\n  // Scroll mouse: maju (scroll bawah) / mundur (scroll atas). Saat di-zoom,\n  // scroll dibiarkan native agar halaman bisa di-pan.\n  let wheelCooldown = false;\n  clipEl.addEventListener(\n    "wheel",\n    (e) => {\n      if (zoom > 1.001) {\n        // Saat zoom: roda mouse dipakai untuk pan.\n        e.preventDefault();\n        panX -= e.deltaX;\n        panY -= e.deltaY;\n        applyZoom(false);\n        return;\n      }\n      e.preventDefault();\n      if (wheelCooldown) return;\n      if (!flip || flip.getState() !== "read") return;\n      if (Math.abs(e.deltaY) < 10) return;\n      if (e.deltaY > 0) flip.flipNext();\n      else flip.flipPrev();\n      wheelCooldown = true;\n      setTimeout(() => (wheelCooldown = false), 350);\n    },\n    { passive: false }\n  );\n\n  // Keyboard: panah/PgUp/PgDn, Home/End, +/- zoom, F layar penuh, S suara, T daftar.\n  document.addEventListener("keydown", (e) => {\n    const tag = (e.target && e.target.tagName) || "";\n    if (tag === "INPUT" || tag === "TEXTAREA") return;\n    switch (e.key) {\n      case "ArrowRight":\n      case "PageDown":\n        e.preventDefault();\n        nextAction();\n        break;\n      case "ArrowLeft":\n      case "PageUp":\n        e.preventDefault();\n        prevAction();\n        break;\n      case "Home":\n        e.preventDefault();\n        gotoPage(0);\n        break;\n      case "End":\n        e.preventDefault();\n        gotoPage(total - 1);\n        break;\n      case "+":\n      case "=":\n        setZoom(zoom + ZOOM_STEP);\n        break;\n      case "-":\n        setZoom(zoom - ZOOM_STEP);\n        break;\n      case "f":\n      case "F":\n        toggleFullscreen();\n        break;\n      case "s":\n      case "S":\n        toggleSound();\n        break;\n      case "t":\n      case "T":\n        toggleThumbs();\n        break;\n      case "Escape":\n        toggleThumbs(false);\n        break;\n      default:\n        break;\n    }\n  });\n\n  // Resize / rotasi layar: hitung ulang ukuran buku (debounce ~120ms).\n  let resizeTimer = 0;\n  window.addEventListener("resize", () => {\n    clearTimeout(resizeTimer);\n    resizeTimer = setTimeout(() => {\n      layoutBook();\n      syncUi();\n    }, 120);\n  });\n\n  // --------------------------------------------------------------- start up\n  (async () => {\n    try {\n      pdf = await pdfjsLib.getDocument({ url: "/uploads/';
__eta.res+=__eta.e(it.document.pdf_path);
__eta.res+='" }).promise;\n      total = pdf.numPages;\n\n      const first = await pdf.getPage(1);\n      const viewport = first.getViewport({ scale: 1 });\n      ratio = viewport.width / viewport.height;\n\n      const dpr = Math.min(window.devicePixelRatio || 1, 2);\n      renderWidth = Math.round(clamp(fitPageWidth() * Math.max(dpr, 1.5), 720, 1700));\n\n      pageTotal.textContent = String(total);\n      pageInput.max = String(total);\n      slider.max = String(total);\n      btnZoomOut.disabled = true;\n      btnSpread.title = "Mode satu halaman";\n\n      if (total === 0) {\n        statusEl.textContent = "Dokumen tidak memiliki halaman.";\n        return;\n      }\n      if (!soundOn) {\n        soundIcon.className = "bx bx-volume-mute text-lg";\n        btnSound.classList.remove("rdr-btn--on");\n        btnSound.setAttribute("aria-pressed", "false");\n      }\n\n      buildThumbs();\n      buildFlip(initialPage());\n      pumpWindow();\n      requestAnimationFrame(trackSlide);\n    } catch (err) {\n      statusEl.textContent = "Gagal memuat dokumen: " + (err && err.message ? err.message : err);\n    }\n  })();\n</script>\n';

if (__eta.layout) {
  __eta.res = include (__eta.layout, {...it, body: __eta.res, ...__eta.layoutData, __blocks: __eta.blocks});
}

return __eta.res;

};

const t3 = function (it, options) {
let include = (__eta_t, __eta_d) => this.render(__eta_t, {...it, ...(__eta_d ?? {})}, options);
let includeAsync = (__eta_t, __eta_d) => this.renderAsync(__eta_t, {...it, ...(__eta_d ?? {})}, options);

let __eta = {res: "", e: this.config.escapeFunction, f: this.config.filterFunction, blocks: {}};

function layout(path, data) {
  __eta.layout = path;
  __eta.layoutData = data;
}

function output(s){__eta.res+=s;}
function capture(fn){const s=__eta.res;__eta.res='';try{fn();return __eta.res}finally{__eta.res=s;}}
async function captureAsync(fn){const s=__eta.res;__eta.res='';try{await fn();return __eta.res}finally{__eta.res=s;}}
function block(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=capture(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?capture(fn):'';}
async function blockAsync(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=await captureAsync(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?await captureAsync(fn):'';}

__eta.res+='<!doctype html>\n<html lang="id">\n  <head>\n    <meta charset="UTF-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>';
__eta.res+=__eta.e(it.title ?? "Dider");
__eta.res+='</title>\n    <link rel="stylesheet" href="/style.css" />\n    <link rel="stylesheet" href="https://unpkg.com/boxicons@2.1.4/css/boxicons.min.css" />\n  </head>\n  <body class="bg-white text-slate-900 min-h-screen flex flex-col">\n    ';
__eta.res+=include("/partials/homepage-navbar");
__eta.res+='    <main class="w-full flex-1 overflow-x-hidden">\n      ';
if (it.flash) {
__eta.res+='        <div class="max-w-6xl mx-auto px-4 sm:px-6 pt-5">\n          <div class="';
__eta.res+=__eta.e(it.flash.type === 'success' ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-red-50 border-red-300 text-red-800');
__eta.res+=' border px-4 py-3 rounded-xl text-sm">\n            ';
__eta.res+=__eta.e(it.flash.message);
__eta.res+='          </div>\n        </div>\n      ';
}
__eta.res+='      ';
__eta.res+=it.body;
__eta.res+='    </main>\n    <footer class="bg-navy-900 text-slate-300 mt-16">\n      <div class="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid gap-8 sm:grid-cols-3 text-sm">\n        <div>\n          <div class="flex items-center gap-2.5 mb-3">\n            <span class="bg-gold-500 text-navy-950 font-black rounded-lg w-8 h-8 grid place-items-center">D</span>\n            <span class="font-bold text-base text-white">Dider<span class="text-gold-500">.</span></span>\n          </div>\n          <p class="text-slate-400 leading-relaxed">Perpustakaan digital CCIT FTUI — majalah dan publikasi kampus, dibaca seperti majalah sungguhan.</p>\n        </div>\n        <div>\n          <p class="font-semibold text-white mb-2">Jelajahi</p>\n          <ul class="space-y-1.5 text-slate-400">\n            <li><a href="/" class="hover:text-gold-400">Beranda</a></li>\n            <li><a href="/explore" class="hover:text-gold-400">Jelajah Semua</a></li>\n            <li><a href="/explore?sort=popular" class="hover:text-gold-400">Terpopuler</a></li>\n          </ul>\n        </div>\n        <div>\n          <p class="font-semibold text-white mb-2">Pengelola</p>\n          <ul class="space-y-1.5 text-slate-400">\n            <li><a href="/studio" class="hover:text-gold-400">Studio</a></li>\n            <li><a href="/studio/login" class="hover:text-gold-400">Masuk</a></li>\n          </ul>\n        </div>\n      </div>\n      <div class="border-t border-white/10 py-4 text-center text-xs text-slate-500">\n        Dider · Venture Studio CCIT-FTUI\n      </div>\n    </footer>\n  </body>\n</html>\n';

if (__eta.layout) {
  __eta.res = include (__eta.layout, {...it, body: __eta.res, ...__eta.layoutData, __blocks: __eta.blocks});
}

return __eta.res;

};

const t4 = function (it, options) {
let include = (__eta_t, __eta_d) => this.render(__eta_t, {...it, ...(__eta_d ?? {})}, options);
let includeAsync = (__eta_t, __eta_d) => this.renderAsync(__eta_t, {...it, ...(__eta_d ?? {})}, options);

let __eta = {res: "", e: this.config.escapeFunction, f: this.config.filterFunction, blocks: {}};

function layout(path, data) {
  __eta.layout = path;
  __eta.layoutData = data;
}

function output(s){__eta.res+=s;}
function capture(fn){const s=__eta.res;__eta.res='';try{fn();return __eta.res}finally{__eta.res=s;}}
async function captureAsync(fn){const s=__eta.res;__eta.res='';try{await fn();return __eta.res}finally{__eta.res=s;}}
function block(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=capture(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?capture(fn):'';}
async function blockAsync(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=await captureAsync(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?await captureAsync(fn):'';}

__eta.res+='<!doctype html>\n<html lang="id">\n  <head>\n    <meta charset="UTF-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>';
__eta.res+=__eta.e(it.title ?? "Dider Studio");
__eta.res+='</title>\n    <link rel="stylesheet" href="/style.css" />\n    <link rel="stylesheet" href="https://unpkg.com/boxicons@2.1.4/css/boxicons.min.css" />\n  </head>\n  ';
if (it.user) {
__eta.res+='  <body class="bg-slate-100 text-slate-900 min-h-screen text-sm">\n    <div class="min-h-screen lg:flex">\n      <div id="sidebar-backdrop" class="fixed inset-0 z-30 bg-navy-950/60 hidden lg:hidden"></div>\n      ';
__eta.res+=include("/partials/studio-sidebar");
__eta.res+='      <div class="flex-1 min-w-0 flex flex-col min-h-screen">\n        <header class="bg-white border-b border-slate-200 sticky top-0 z-20">\n          ';
const onDashboard = (it.path || "") === "/studio" || (it.path || "") === "/studio/";
__eta.res+='          <div class="px-5 sm:px-8 py-3 flex items-center gap-3">\n            <button id="sidebar-open" type="button" aria-label="Buka menu"\n              class="lg:hidden text-xl text-slate-600 hover:text-navy-900 leading-none"><i class="bx bx-menu"></i></button>\n            <nav aria-label="Breadcrumb" class="flex items-center gap-1.5 min-w-0">\n              ';
if (!onDashboard) {
__eta.res+='                <a href="/studio" class="text-sm text-slate-400 hover:text-navy-800 shrink-0">Studio</a>\n                <i class="bx bx-chevron-right text-slate-300 shrink-0"></i>\n              ';
}
__eta.res+='              <h1 class="font-bold text-lg truncate">';
__eta.res+=__eta.e(it.pageTitle ?? it.title ?? "Dider Studio");
__eta.res+='</h1>\n            </nav>\n          </div>\n        </header>\n        <main class="flex-1 w-full px-5 sm:px-8 py-7">\n          ';
if (it.flash) {
__eta.res+='            <div class="';
__eta.res+=__eta.e(it.flash.type === 'success' ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-red-50 border-red-300 text-red-800');
__eta.res+=' border px-4 py-3 rounded-xl mb-6 text-sm">\n              ';
__eta.res+=__eta.e(it.flash.message);
__eta.res+='            </div>\n          ';
}
__eta.res+='          ';
__eta.res+=it.body;
__eta.res+='        </main>\n        <footer class="text-center text-xs text-slate-400 py-5">Dider · Venture Studio CCIT-FTUI</footer>\n      </div>\n    </div>\n    ';
__eta.res+=include("/partials/upload-modal");
__eta.res+='    <script>\n      (function () {\n        var sidebar = document.getElementById("studio-sidebar");\n        var backdrop = document.getElementById("sidebar-backdrop");\n        function setSidebar(open) {\n          sidebar.classList.toggle("-translate-x-full", !open);\n          backdrop.classList.toggle("hidden", !open);\n        }\n        document.getElementById("sidebar-open").addEventListener("click", function () { setSidebar(true); });\n        document.getElementById("sidebar-close").addEventListener("click", function () { setSidebar(false); });\n        backdrop.addEventListener("click", function () { setSidebar(false); });\n      })();\n    </script>\n  </body>\n  ';
} else {
__eta.res+='  <body class="bg-slate-100 text-slate-900 min-h-screen flex flex-col text-sm">\n    <main class="flex-1 w-full flex items-center justify-center px-4 py-10">\n      <div class="w-full max-w-md">\n        <div class="flex items-center justify-center gap-2 mb-6">\n          <span class="bg-navy-900 text-gold-500 font-black rounded-lg w-9 h-9 grid place-items-center">D</span>\n          <span class="font-bold text-lg text-navy-900">Dider<span class="text-gold-500">.</span></span>\n        </div>\n        ';
if (it.flash) {
__eta.res+='          <div class="';
__eta.res+=__eta.e(it.flash.type === 'success' ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-red-50 border-red-300 text-red-800');
__eta.res+=' border px-3 py-2 rounded-xl text-[13px] mb-4">\n            ';
__eta.res+=__eta.e(it.flash.message);
__eta.res+='          </div>\n        ';
}
__eta.res+='        ';
__eta.res+=it.body;
__eta.res+='      </div>\n    </main>\n    <footer class="text-center text-[11px] text-slate-400 py-4">Dider · Venture Studio CCIT-FTUI</footer>\n  </body>\n  ';
}
__eta.res+='</html>\n';

if (__eta.layout) {
  __eta.res = include (__eta.layout, {...it, body: __eta.res, ...__eta.layoutData, __blocks: __eta.blocks});
}

return __eta.res;

};

const t5 = function (it, options) {
let include = (__eta_t, __eta_d) => this.render(__eta_t, {...it, ...(__eta_d ?? {})}, options);
let includeAsync = (__eta_t, __eta_d) => this.renderAsync(__eta_t, {...it, ...(__eta_d ?? {})}, options);

let __eta = {res: "", e: this.config.escapeFunction, f: this.config.filterFunction, blocks: {}};

function layout(path, data) {
  __eta.layout = path;
  __eta.layoutData = data;
}

function output(s){__eta.res+=s;}
function capture(fn){const s=__eta.res;__eta.res='';try{fn();return __eta.res}finally{__eta.res=s;}}
async function captureAsync(fn){const s=__eta.res;__eta.res='';try{await fn();return __eta.res}finally{__eta.res=s;}}
function block(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=capture(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?capture(fn):'';}
async function blockAsync(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=await captureAsync(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?await captureAsync(fn):'';}

// Partial kartu sampul untuk homepage & halaman jelajah.
  // Dipanggil: include("/partials/book-card", { card: document, popular: [id,...] })
  const isPopular = Array.isArray(it.popular) && it.popular.indexOf(it.card.id) !== -1;
  const isNew = (function () {
    const t = new Date(String(it.card.created_at).replace(" ", "T") + "Z").getTime();
    return !isNaN(t) && Date.now() - t < 7 * 24 * 60 * 60 * 1000;
  })();
__eta.res+='<a href="/read/';
__eta.res+=__eta.e(it.card.slug);
__eta.res+='"\n  class="book group block rounded-xl overflow-hidden bg-white border border-slate-200 shadow-sm\n         transition-transform duration-200 ease-out\n         hover:-translate-y-2 hover:shadow-xl hover:border-gold-500 hover:ring-2 hover:ring-gold-500/30">\n  <div class="relative aspect-[3/4] bg-slate-100 overflow-hidden">\n    <canvas class="book-cover w-full h-full block" data-src="/uploads/';
__eta.res+=__eta.e(it.card.pdf_path.replace(/^uploads\//, ''));
__eta.res+='"></canvas>\n    <div class="absolute top-2 left-2 flex flex-col items-start gap-1">\n      ';
if (isNew) {
__eta.res+='        <span class="bg-gold-500 text-navy-950 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">BARU</span>\n      ';
}
__eta.res+='      ';
if (isPopular) {
__eta.res+='        <span class="bg-navy-900 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm inline-flex items-center gap-1">\n          <i class="bx bxs-flame text-gold-400"></i> POPULER\n        </span>\n      ';
}
__eta.res+='    </div>\n  </div>\n  <div class="p-3">\n    <p class="text-sm font-semibold leading-tight line-clamp-2 text-navy-900 group-hover:text-navy-700">';
__eta.res+=__eta.e(it.card.title);
__eta.res+='</p>\n    <p class="text-[11px] text-slate-400 mt-1.5">';
__eta.res+=__eta.e(it.card.views);
__eta.res+='× dibaca</p>\n    <p class="text-[11px] text-slate-400 mt-0.5">\n      oleh ';
__eta.res+=__eta.e(it.card.uploader ?? "Anonim");
__eta.res+=' · ';
__eta.res+=__eta.e(it.formatDate(it.card.created_at));
__eta.res+='    </p>\n    ';
const cardLabels = (it.card.labels || "").split("||").filter(Boolean);
__eta.res+='    ';
if (cardLabels.length > 0) {
__eta.res+='      <div class="flex flex-wrap gap-1 mt-1.5">\n        ';
cardLabels.slice(0, 2).forEach(function (nama) {
__eta.res+='          <span class="bg-navy-50 text-navy-800 text-[10px] font-semibold px-1.5 py-0.5 rounded-full">';
__eta.res+=__eta.e(nama);
__eta.res+='</span>\n        ';
})
__eta.res+='      </div>\n    ';
}
__eta.res+='  </div>\n</a>\n';

if (__eta.layout) {
  __eta.res = include (__eta.layout, {...it, body: __eta.res, ...__eta.layoutData, __blocks: __eta.blocks});
}

return __eta.res;

};

const t6 = function (it, options) {
let include = (__eta_t, __eta_d) => this.render(__eta_t, {...it, ...(__eta_d ?? {})}, options);
let includeAsync = (__eta_t, __eta_d) => this.renderAsync(__eta_t, {...it, ...(__eta_d ?? {})}, options);

let __eta = {res: "", e: this.config.escapeFunction, f: this.config.filterFunction, blocks: {}};

function layout(path, data) {
  __eta.layout = path;
  __eta.layoutData = data;
}

function output(s){__eta.res+=s;}
function capture(fn){const s=__eta.res;__eta.res='';try{fn();return __eta.res}finally{__eta.res=s;}}
async function captureAsync(fn){const s=__eta.res;__eta.res='';try{await fn();return __eta.res}finally{__eta.res=s;}}
function block(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=capture(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?capture(fn):'';}
async function blockAsync(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=await captureAsync(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?await captureAsync(fn):'';}

// Dialog konfirmasi hapus — gaya seragam dengan dialog di halaman dokumen.
  // Pakai: include("/partials/confirm-dialog", {
  //   id, heading, message, action, label = "Hapus Permanen"
  // })
__eta.res+='<dialog id="';
__eta.res+=__eta.e(it.id);
__eta.res+='" class="m-auto rounded-2xl p-0 backdrop:bg-navy-950/60 w-[calc(100vw-2rem)] max-w-xs shadow-2xl">\n  <form method="post" action="';
__eta.res+=__eta.e(it.action);
__eta.res+='" class="w-80 p-6 space-y-4">\n    <h2 class="font-bold text-navy-900">';
__eta.res+=__eta.e(it.heading);
__eta.res+='</h2>\n    <p class="text-sm text-slate-500">';
__eta.res+=__eta.e(it.message);
__eta.res+='</p>\n    <div class="space-y-2">\n      <button type="submit"\n        class="w-full bg-red-600 text-white text-sm font-semibold py-2 rounded-lg hover:bg-red-700 cursor-pointer">';
__eta.res+=__eta.e(it.label ?? "Hapus Permanen");
__eta.res+='</button>\n      <button type="button" onclick="this.closest(\'dialog\').close()"\n        class="w-full border border-slate-300 text-sm font-semibold py-2 rounded-lg hover:bg-slate-100 cursor-pointer">Batal</button>\n    </div>\n  </form>\n</dialog>\n';

if (__eta.layout) {
  __eta.res = include (__eta.layout, {...it, body: __eta.res, ...__eta.layoutData, __blocks: __eta.blocks});
}

return __eta.res;

};

const t7 = function (it, options) {
let include = (__eta_t, __eta_d) => this.render(__eta_t, {...it, ...(__eta_d ?? {})}, options);
let includeAsync = (__eta_t, __eta_d) => this.renderAsync(__eta_t, {...it, ...(__eta_d ?? {})}, options);

let __eta = {res: "", e: this.config.escapeFunction, f: this.config.filterFunction, blocks: {}};

function layout(path, data) {
  __eta.layout = path;
  __eta.layoutData = data;
}

function output(s){__eta.res+=s;}
function capture(fn){const s=__eta.res;__eta.res='';try{fn();return __eta.res}finally{__eta.res=s;}}
async function captureAsync(fn){const s=__eta.res;__eta.res='';try{await fn();return __eta.res}finally{__eta.res=s;}}
function block(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=capture(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?capture(fn):'';}
async function blockAsync(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=await captureAsync(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?await captureAsync(fn):'';}

if (it.errors && it.errors.length) {
__eta.res+='  <div class="bg-red-50 border border-red-300 text-red-800 px-4 py-3 rounded-lg mb-6">\n    <ul class="list-disc list-inside space-y-1">\n      ';
it.errors.forEach(function (e) {
__eta.res+='        <li>';
__eta.res+=__eta.e(e);
__eta.res+='</li>\n      ';
})
__eta.res+='    </ul>\n  </div>\n';
}

if (__eta.layout) {
  __eta.res = include (__eta.layout, {...it, body: __eta.res, ...__eta.layoutData, __blocks: __eta.blocks});
}

return __eta.res;

};

const t8 = function (it, options) {
let include = (__eta_t, __eta_d) => this.render(__eta_t, {...it, ...(__eta_d ?? {})}, options);
let includeAsync = (__eta_t, __eta_d) => this.renderAsync(__eta_t, {...it, ...(__eta_d ?? {})}, options);

let __eta = {res: "", e: this.config.escapeFunction, f: this.config.filterFunction, blocks: {}};

function layout(path, data) {
  __eta.layout = path;
  __eta.layoutData = data;
}

function output(s){__eta.res+=s;}
function capture(fn){const s=__eta.res;__eta.res='';try{fn();return __eta.res}finally{__eta.res=s;}}
async function captureAsync(fn){const s=__eta.res;__eta.res='';try{await fn();return __eta.res}finally{__eta.res=s;}}
function block(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=capture(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?capture(fn):'';}
async function blockAsync(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=await captureAsync(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?await captureAsync(fn):'';}

__eta.res+='<nav class="bg-white/95 backdrop-blur border-b border-slate-200 sticky top-0 z-30">\n  <div class="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-6">\n    <a href="/" class="flex items-center gap-2.5 shrink-0">\n      <span class="bg-navy-900 text-gold-500 font-black rounded-lg w-9 h-9 grid place-items-center">D</span>\n      <span class="leading-tight">\n        <span class="font-bold text-lg text-navy-900 block">Dider<span class="text-gold-500">.</span></span>\n        <span class="text-[10px] tracking-widest text-slate-400 uppercase block -mt-0.5">CCIT FTUI</span>\n      </span>\n    </a>\n\n    <div class="ml-auto flex items-center gap-3 text-sm">\n      ';
if (it.user) {
__eta.res+='        <span class="hidden sm:inline text-slate-500">Halo, ';
__eta.res+=__eta.e(it.user.username);
__eta.res+='</span>\n        <a href="/studio" class="bg-navy-900 text-white font-semibold px-4 py-2 rounded-lg hover:bg-navy-800"><i class="bx bx-grid-alt"></i> Studio</a>\n        <form method="post" action="/studio/logout" class="inline">\n          <button type="submit" class="text-slate-500 hover:text-red-600">Logout</button>\n        </form>\n      ';
} else {
__eta.res+='        <a href="/studio/login" class="text-slate-600 hover:text-navy-900 px-2 py-2">Masuk</a>\n        <a href="/studio/register" class="bg-navy-900 text-white font-semibold px-4 py-2 rounded-lg hover:bg-navy-800">Register</a>\n      ';
}
__eta.res+='    </div>\n  </div>\n</nav>\n';

if (__eta.layout) {
  __eta.res = include (__eta.layout, {...it, body: __eta.res, ...__eta.layoutData, __blocks: __eta.blocks});
}

return __eta.res;

};

const t9 = function (it, options) {
let include = (__eta_t, __eta_d) => this.render(__eta_t, {...it, ...(__eta_d ?? {})}, options);
let includeAsync = (__eta_t, __eta_d) => this.renderAsync(__eta_t, {...it, ...(__eta_d ?? {})}, options);

let __eta = {res: "", e: this.config.escapeFunction, f: this.config.filterFunction, blocks: {}};

function layout(path, data) {
  __eta.layout = path;
  __eta.layoutData = data;
}

function output(s){__eta.res+=s;}
function capture(fn){const s=__eta.res;__eta.res='';try{fn();return __eta.res}finally{__eta.res=s;}}
async function captureAsync(fn){const s=__eta.res;__eta.res='';try{await fn();return __eta.res}finally{__eta.res=s;}}
function block(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=capture(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?capture(fn):'';}
async function blockAsync(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=await captureAsync(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?await captureAsync(fn):'';}

// Partial pagination. Data: it.pagination (lihat src/lib/pagination.ts)
  //                it.baseUrl  — path halaman (mis. "/studio/accounts")
  //                it.params   — filter aktif yang harus dipertahankan
  const pg = it.pagination;
  const params = it.params || {};
  const baseUrl = it.baseUrl;
  const qsPer = (per) => {
    const u = new URLSearchParams();
    Object.keys(params).forEach(function (k) {
      if (params[k] !== undefined && params[k] !== null && params[k] !== "") u.set(k, String(params[k]));
    });
    if (per && per !== 10) u.set("per", String(per));
    const s = u.toString();
    return s ? baseUrl + "?" + s : baseUrl;
  };
__eta.res+='<div class="mt-4 flex flex-wrap items-center justify-between gap-3">\n  <p class="text-sm text-slate-500">\n    ';
if (pg.total === 0) {
__eta.res+='      Tidak ada data\n    ';
} else {
__eta.res+='      Menampilkan <span class="font-semibold text-navy-900">';
__eta.res+=__eta.e(pg.from);
__eta.res+='–';
__eta.res+=__eta.e(pg.to);
__eta.res+='</span>\n      dari <span class="font-semibold text-navy-900">';
__eta.res+=__eta.e(pg.total);
__eta.res+='</span>\n    ';
}
__eta.res+='  </p>\n\n  <div class="flex items-center gap-3">\n    <form method="get" action="';
__eta.res+=__eta.e(baseUrl);
__eta.res+='" class="flex items-center gap-1.5 text-sm text-slate-500">\n      ';
Object.keys(params).forEach(function (k) {
__eta.res+='        ';
if (params[k] !== undefined && params[k] !== null && params[k] !== "" && k !== "per" && k !== "page") {
__eta.res+='          <input type="hidden" name="';
__eta.res+=__eta.e(k);
__eta.res+='" value="';
__eta.res+=__eta.e(params[k]);
__eta.res+='" />\n        ';
}
__eta.res+='      ';
})
__eta.res+='      <label for="per" class="whitespace-nowrap">Per halaman</label>\n      <select id="per" name="per" onchange="this.form.submit()"\n        class="border border-slate-300 rounded-lg px-2 py-1 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gold-500">\n        ';
(pg.offsets || [10, 15]).forEach(function (n) {
__eta.res+='          <option value="';
__eta.res+=__eta.e(n);
__eta.res+='" ';
__eta.res+=__eta.e(pg.per === n ? "selected" : "");
__eta.res+='>';
__eta.res+=__eta.e(n);
__eta.res+='</option>\n        ';
})
__eta.res+='      </select>\n      <noscript>\n        <button type="submit" class="text-navy-700 hover:text-navy-900 cursor-pointer">Terapkan</button>\n      </noscript>\n    </form>\n\n    ';
if (pg.pages > 1) {
__eta.res+='      <nav class="flex items-center gap-1" aria-label="Navigasi halaman">\n        ';
if (pg.hasPrev) {
__eta.res+='          <a href="';
__eta.res+=__eta.e(pg.prevUrl);
__eta.res+='" class="px-2.5 py-1.5 rounded-lg border border-slate-300 text-sm text-slate-600 hover:bg-slate-100" aria-label="Halaman sebelumnya">\n            <i class="bx bx-chevron-left"></i>\n          </a>\n        ';
} else {
__eta.res+='          <span class="px-2.5 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-300" aria-disabled="true">\n            <i class="bx bx-chevron-left"></i>\n          </span>\n        ';
}
__eta.res+='\n        ';
pg.items.forEach(function (it2) {
__eta.res+='          ';
if (it2.active) {
__eta.res+='            <span aria-current="page" class="px-3 py-1.5 rounded-lg bg-navy-900 text-white text-sm font-semibold">';
__eta.res+=__eta.e(it2.n);
__eta.res+='</span>\n          ';
} else {
__eta.res+='            <a href="';
__eta.res+=__eta.e(it2.url);
__eta.res+='" class="px-3 py-1.5 rounded-lg border border-slate-300 text-sm text-slate-600 hover:bg-slate-100">';
__eta.res+=__eta.e(it2.n);
__eta.res+='</a>\n          ';
}
__eta.res+='        ';
})
__eta.res+='\n        ';
if (pg.hasNext) {
__eta.res+='          <a href="';
__eta.res+=__eta.e(pg.nextUrl);
__eta.res+='" class="px-2.5 py-1.5 rounded-lg border border-slate-300 text-sm text-slate-600 hover:bg-slate-100" aria-label="Halaman berikutnya">\n            <i class="bx bx-chevron-right"></i>\n          </a>\n        ';
} else {
__eta.res+='          <span class="px-2.5 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-300" aria-disabled="true">\n            <i class="bx bx-chevron-right"></i>\n          </span>\n        ';
}
__eta.res+='      </nav>\n    ';
}
__eta.res+='  </div>\n</div>\n';

if (__eta.layout) {
  __eta.res = include (__eta.layout, {...it, body: __eta.res, ...__eta.layoutData, __blocks: __eta.blocks});
}

return __eta.res;

};

const t10 = function (it, options) {
let include = (__eta_t, __eta_d) => this.render(__eta_t, {...it, ...(__eta_d ?? {})}, options);
let includeAsync = (__eta_t, __eta_d) => this.renderAsync(__eta_t, {...it, ...(__eta_d ?? {})}, options);

let __eta = {res: "", e: this.config.escapeFunction, f: this.config.filterFunction, blocks: {}};

function layout(path, data) {
  __eta.layout = path;
  __eta.layoutData = data;
}

function output(s){__eta.res+=s;}
function capture(fn){const s=__eta.res;__eta.res='';try{fn();return __eta.res}finally{__eta.res=s;}}
async function captureAsync(fn){const s=__eta.res;__eta.res='';try{await fn();return __eta.res}finally{__eta.res=s;}}
function block(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=capture(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?capture(fn):'';}
async function blockAsync(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=await captureAsync(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?await captureAsync(fn):'';}

const p = it.path || "";
  const isDashboard = p === "/studio" || p === "/studio/";
  const isDocuments = p.indexOf("/studio/documents") === 0;
  const isPosts = p.indexOf("/studio/posts") === 0;
  const isAccounts = p.indexOf("/studio/accounts") === 0;
  const isLabels = p.indexOf("/studio/labels") === 0;
  const admin = it.user && it.user.role === "admin";
  const base = "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium";
  const idle = "text-slate-300 hover:bg-white/5 hover:text-white";
  const on = "bg-navy-800 text-white shadow-[inset_3px_0_0_0_var(--color-gold-500)]";
__eta.res+='<aside id="studio-sidebar"\n  class="fixed inset-y-0 left-0 z-40 w-64 shrink-0 -translate-x-full transition-transform lg:static lg:translate-x-0 bg-navy-900 text-slate-300 flex flex-col">\n  <div class="px-5 pt-5 pb-4 flex items-center gap-2.5">\n    <span class="bg-gold-500 text-navy-950 font-black rounded-lg w-9 h-9 grid place-items-center shrink-0">D</span>\n    <div class="min-w-0">\n      <p class="font-bold text-lg leading-tight text-white">Dider<span class="text-gold-500">.</span></p>\n      <p class="text-[11px] tracking-wide text-slate-400 leading-tight">CCIT FTUI</p>\n    </div>\n    <button id="sidebar-close" type="button" aria-label="Tutup menu"\n      class="lg:hidden ml-auto text-2xl text-slate-400 hover:text-white leading-none"><i class="bx bx-x"></i></button>\n  </div>\n  <nav class="flex-1 px-3 space-y-1 overflow-y-auto">\n    <p class="px-3 pt-2 pb-1 text-[11px] font-semibold tracking-wider text-slate-500">KONTEN SAYA</p>\n    <a href="/studio" class="';
__eta.res+=__eta.e(base);
__eta.res+=' ';
__eta.res+=__eta.e(isDashboard ? on : idle);
__eta.res+='" ';
__eta.res+=__eta.e(isDashboard ? 'aria-current="page"' : '');
__eta.res+='>\n      <i class="bx bx-grid-alt text-lg leading-none"></i> Dashboard\n    </a>\n    <a href="/studio/documents" class="';
__eta.res+=__eta.e(base);
__eta.res+=' ';
__eta.res+=__eta.e(isDocuments ? on : idle);
__eta.res+='" ';
__eta.res+=__eta.e(isDocuments ? 'aria-current="page"' : '');
__eta.res+='>\n      <i class="bx bx-file text-lg leading-none"></i> Dokumen Saya\n    </a>\n\n    ';
if (admin) {
__eta.res+='      <p class="px-3 pt-4 pb-1 text-[11px] font-semibold tracking-wider text-gold-500/80">ADMIN</p>\n      <a href="/studio/posts" class="';
__eta.res+=__eta.e(base);
__eta.res+=' ';
__eta.res+=__eta.e(isPosts ? on : idle);
__eta.res+='" ';
__eta.res+=__eta.e(isPosts ? 'aria-current="page"' : '');
__eta.res+='>\n        <i class="bx bx-collection text-lg leading-none"></i> Semua Postingan\n      </a>\n      <a href="/studio/accounts" class="';
__eta.res+=__eta.e(base);
__eta.res+=' ';
__eta.res+=__eta.e(isAccounts ? on : idle);
__eta.res+='" ';
__eta.res+=__eta.e(isAccounts ? 'aria-current="page"' : '');
__eta.res+='>\n        <i class="bx bx-group text-lg leading-none"></i> Akun\n      </a>\n      <a href="/studio/labels" class="';
__eta.res+=__eta.e(base);
__eta.res+=' ';
__eta.res+=__eta.e(isLabels ? on : idle);
__eta.res+='" ';
__eta.res+=__eta.e(isLabels ? 'aria-current="page"' : '');
__eta.res+='>\n        <i class="bx bx-purchase-tag text-lg leading-none"></i> Label\n      </a>\n    ';
}
__eta.res+='\n    <p class="px-3 pt-4 pb-1 text-[11px] font-semibold tracking-wider text-slate-500">LAINNYA</p>\n    <a href="/" class="';
__eta.res+=__eta.e(base);
__eta.res+=' ';
__eta.res+=__eta.e(idle);
__eta.res+='">\n      <i class="bx bx-link-external text-lg leading-none"></i> Lihat Situs\n    </a>\n  </nav>\n  <div class="p-3 border-t border-white/10">\n    <div class="flex items-center gap-3 px-1">\n      <span class="bg-gold-500/15 text-gold-400 font-bold rounded-full w-9 h-9 grid place-items-center shrink-0 text-sm">\n        ';
__eta.res+=__eta.e(it.user ? it.user.username.charAt(0).toUpperCase() : "?");
__eta.res+='      </span>\n      <div class="min-w-0 flex-1">\n        <p class="text-sm font-medium text-white truncate">';
__eta.res+=__eta.e(it.user ? it.user.username : "-");
__eta.res+='</p>\n        <p class="text-[11px] text-slate-400 leading-tight">\n          ';
__eta.res+=__eta.e(it.user && it.user.role === "admin" ? "Admin CCIT" : "Kontributor");
__eta.res+='        </p>\n      </div>\n    </div>\n    <form method="post" action="/studio/logout" class="mt-3">\n      <button type="submit"\n        class="w-full inline-flex items-center justify-center gap-1.5 border border-white/20 text-slate-300 text-xs font-semibold px-3 py-2 rounded-lg hover:bg-red-500/15 hover:border-red-400/50 hover:text-red-300 transition-colors">\n        <i class="bx bx-log-out text-base"></i> Keluar\n      </button>\n    </form>\n  </div>\n</aside>\n';

if (__eta.layout) {
  __eta.res = include (__eta.layout, {...it, body: __eta.res, ...__eta.layoutData, __blocks: __eta.blocks});
}

return __eta.res;

};

const t11 = function (it, options) {
let include = (__eta_t, __eta_d) => this.render(__eta_t, {...it, ...(__eta_d ?? {})}, options);
let includeAsync = (__eta_t, __eta_d) => this.renderAsync(__eta_t, {...it, ...(__eta_d ?? {})}, options);

let __eta = {res: "", e: this.config.escapeFunction, f: this.config.filterFunction, blocks: {}};

function layout(path, data) {
  __eta.layout = path;
  __eta.layoutData = data;
}

function output(s){__eta.res+=s;}
function capture(fn){const s=__eta.res;__eta.res='';try{fn();return __eta.res}finally{__eta.res=s;}}
async function captureAsync(fn){const s=__eta.res;__eta.res='';try{await fn();return __eta.res}finally{__eta.res=s;}}
function block(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=capture(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?capture(fn):'';}
async function blockAsync(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=await captureAsync(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?await captureAsync(fn):'';}

__eta.res+='<dialog id="upload-modal" class="m-auto rounded-2xl p-0 backdrop:bg-navy-950/60 w-[calc(100vw-2rem)] max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">\n  <form method="post" action="/studio/documents" enctype="multipart/form-data" class="p-6 space-y-4">\n    <div class="flex items-start justify-between gap-4">\n      <div>\n        <h2 class="font-bold text-lg text-navy-900">Upload Dokumen</h2>\n        <p class="text-sm text-slate-500">Format PDF, maksimal 50MB.</p>\n      </div>\n      <button type="button" onclick="this.closest(\'dialog\').close()" aria-label="Tutup"\n        class="text-2xl text-slate-400 hover:text-slate-700 leading-none"><i class="bx bx-x"></i></button>\n    </div>\n    <div>\n      <label for="nama" class="block text-sm font-medium mb-1.5">Nama Dokumen</label>\n      <input id="nama" name="title" required placeholder="Majalah Angkatan 2026"\n        class="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500" />\n    </div>\n    <div>\n      <label for="pdf" class="block text-sm font-medium mb-1.5">File PDF</label>\n      <input id="pdf" name="pdf" type="file" accept="application/pdf,.pdf" required\n        class="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-sm file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-navy-900 file:text-white file:text-sm hover:file:bg-navy-800" />\n    </div>\n    <button type="submit"\n      class="w-full bg-gold-500 text-navy-950 text-sm font-semibold py-2.5 rounded-lg hover:bg-gold-600"><i class="bx bx-upload"></i> Upload PDF</button>\n  </form>\n</dialog>\n';

if (__eta.layout) {
  __eta.res = include (__eta.layout, {...it, body: __eta.res, ...__eta.layoutData, __blocks: __eta.blocks});
}

return __eta.res;

};

const t12 = function (it, options) {
let include = (__eta_t, __eta_d) => this.render(__eta_t, {...it, ...(__eta_d ?? {})}, options);
let includeAsync = (__eta_t, __eta_d) => this.renderAsync(__eta_t, {...it, ...(__eta_d ?? {})}, options);

let __eta = {res: "", e: this.config.escapeFunction, f: this.config.filterFunction, blocks: {}};

function layout(path, data) {
  __eta.layout = path;
  __eta.layoutData = data;
}

function output(s){__eta.res+=s;}
function capture(fn){const s=__eta.res;__eta.res='';try{fn();return __eta.res}finally{__eta.res=s;}}
async function captureAsync(fn){const s=__eta.res;__eta.res='';try{await fn();return __eta.res}finally{__eta.res=s;}}
function block(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=capture(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?capture(fn):'';}
async function blockAsync(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=await captureAsync(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?await captureAsync(fn):'';}

layout("/layouts/studio")
it.title = "Akun — Dider Studio"
it.pageTitle = "Akun"
__eta.res+='\n<form method="get" action="/studio/accounts" class="flex flex-wrap items-center gap-2 mb-5">\n  <div class="relative">\n    <i class="bx bx-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>\n    <input type="search" name="q" value="';
__eta.res+=__eta.e(it.q);
__eta.res+='" placeholder="Cari nama atau username…"\n      class="w-64 max-w-full border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500" />\n  </div>\n\n  <div class="inline-flex bg-slate-100 p-1 rounded-xl text-sm font-semibold">\n    ';
const roleOptions = [
        { key: "all", label: "Semua" },
        { key: "admin", label: "Admin" },
        { key: "contributor", label: "Contributor" },
      ];
__eta.res+='    ';
roleOptions.forEach(function (o) {
__eta.res+='      <a href="/studio/accounts?';
__eta.res+=__eta.e(o.key === "all" ? "" : "role=" + o.key);
__eta.res+=__eta.e(it.q ? (o.key === "all" ? "q=" : "&q=") + encodeURIComponent(it.q) : "");
__eta.res+='"\n        class="px-3 py-1.5 rounded-lg ';
__eta.res+=__eta.e(it.role === o.key ? "bg-navy-900 text-white shadow-sm" : "text-slate-600 hover:text-navy-900");
__eta.res+='">\n        ';
__eta.res+=__eta.e(o.label);
__eta.res+='      </a>\n    ';
})
__eta.res+='  </div>\n\n  <button type="submit" class="bg-navy-900 text-white text-sm font-semibold px-3 py-2 rounded-lg hover:bg-navy-800">Cari</button>\n  ';
if (it.q) {
__eta.res+='    <a href="/studio/accounts';
__eta.res+=__eta.e(it.role === "all" ? "" : "?role=" + it.role);
__eta.res+='" class="text-sm text-slate-500 hover:text-red-600 cursor-pointer"><i class="bx bx-x-circle"></i> Hapus</a>\n  ';
}
__eta.res+='\n  <p class="text-sm text-slate-500 ml-auto">\n    <i class="bx bx-group"></i> ';
__eta.res+=__eta.e(it.pagination.total);
__eta.res+=' akun ·\n    ';
__eta.res+=__eta.e(it.summary.admin);
__eta.res+=' admin · ';
__eta.res+=__eta.e(it.summary.contributor);
__eta.res+=' contributor\n  </p>\n</form>\n\n<div class="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">\n  ';
it.accounts.forEach(function (u) {
__eta.res+='    <div data-user-id="';
__eta.res+=__eta.e(u.id);
__eta.res+='" class="px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50/70">\n      <div class="flex items-center gap-3 min-w-0">\n        <span class="';
__eta.res+=__eta.e(u.role === 'admin' ? 'bg-gold-500/20 text-navy-900' : 'bg-slate-100 text-slate-600');
__eta.res+=' font-bold rounded-full w-10 h-10 grid place-items-center shrink-0">\n          ';
__eta.res+=__eta.e(u.username.charAt(0).toUpperCase());
__eta.res+='        </span>\n        <div class="min-w-0">\n          <div class="flex items-center gap-2 min-w-0">\n            <p class="font-semibold truncate">';
__eta.res+=__eta.e(u.full_name || u.username);
__eta.res+='</p>\n            ';
if (u.id === it.currentUserId) {
__eta.res+='              <span class="text-[11px] font-normal text-slate-400 shrink-0">(kamu)</span>\n            ';
}
__eta.res+='            <span class="shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded-full ';
__eta.res+=__eta.e(u.role === 'admin' ? 'bg-navy-900 text-white' : 'bg-slate-100 text-slate-600');
__eta.res+='">\n              ';
__eta.res+=__eta.e(u.role === "admin" ? "Admin CCIT" : "Kontributor");
__eta.res+='            </span>\n          </div>\n          <p class="text-xs text-slate-400 mt-0.5 truncate">\n            @';
__eta.res+=__eta.e(u.username);
__eta.res+=' · ';
__eta.res+=__eta.e(u.document_count);
__eta.res+=' dokumen · gabung ';
__eta.res+=__eta.e(it.formatDate(u.created_at));
__eta.res+='          </p>\n        </div>\n      </div>\n\n      <div class="flex flex-wrap items-center gap-3 shrink-0">\n        <form method="post" action="/studio/accounts/';
__eta.res+=__eta.e(u.id);
__eta.res+='/role" class="inline">\n          <input type="hidden" name="role" value="';
__eta.res+=__eta.e(u.role === 'admin' ? 'contributor' : 'admin');
__eta.res+='" />\n          <button type="submit" class="text-sm text-navy-700 hover:text-navy-900 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"\n            ';
if (u.id === it.currentUserId && u.role === "admin") {
__eta.res+='disabled title="Tidak bisa menurunkan diri sendiri"';
}
__eta.res+='>\n            <i class="bx bx-transfer"></i>\n            ';
__eta.res+=__eta.e(u.role === "admin" ? "Jadikan contributor" : "Jadikan admin");
__eta.res+='          </button>\n        </form>\n\n        <button type="button" onclick="document.getElementById(\'pw-';
__eta.res+=__eta.e(u.id);
__eta.res+='\').showModal()"\n          class="text-sm text-slate-600 hover:text-navy-900 cursor-pointer"><i class="bx bx-key"></i> Reset password</button>\n\n        <dialog id="pw-';
__eta.res+=__eta.e(u.id);
__eta.res+='" class="m-auto rounded-2xl p-0 backdrop:bg-navy-950/60 w-[calc(100vw-2rem)] max-w-xs shadow-2xl">\n          <form method="post" action="/studio/accounts/';
__eta.res+=__eta.e(u.id);
__eta.res+='/password" class="p-6 space-y-4">\n            <div class="flex items-start justify-between gap-4">\n              <div>\n                <h2 class="font-bold text-navy-900">Reset password</h2>\n                <p class="text-sm text-slate-500">@';
__eta.res+=__eta.e(u.username);
__eta.res+='</p>\n              </div>\n              <button type="button" onclick="this.closest(\'dialog\').close()" aria-label="Tutup"\n                class="text-2xl text-slate-400 hover:text-slate-700 leading-none"><i class="bx bx-x"></i></button>\n            </div>\n            <div>\n              <label for="pw-input-';
__eta.res+=__eta.e(u.id);
__eta.res+='" class="block text-sm font-medium mb-1.5">Password baru</label>\n              <input id="pw-input-';
__eta.res+=__eta.e(u.id);
__eta.res+='" name="password" type="password" required minlength="6" placeholder="Minimal 6 karakter"\n                data-pw-utama\n                class="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500" />\n            </div>\n            <div>\n              <label for="pw-confirm-';
__eta.res+=__eta.e(u.id);
__eta.res+='" class="block text-sm font-medium mb-1.5">Konfirmasi password baru</label>\n              <input id="pw-confirm-';
__eta.res+=__eta.e(u.id);
__eta.res+='" name="password_confirm" type="password" required minlength="6" placeholder="Ulangi password baru"\n                data-pw-konfirmasi\n                class="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500" />\n            </div>\n            <p data-pw-error class="hidden text-xs text-red-600"></p>\n            <p class="text-xs text-slate-400">Minimal 6 karakter dan harus sama di kedua kolom. Sampaikan password baru ke pemilik akun.</p>\n            <button type="submit"\n              class="w-full bg-navy-900 text-white text-sm font-semibold py-2.5 rounded-lg hover:bg-navy-800 cursor-pointer">Simpan Password</button>\n          </form>\n        </dialog>\n      </div>\n    </div>\n  ';
})
__eta.res+='</div>\n\n<div class="mt-4 flex flex-wrap items-center justify-between gap-3">\n  <p class="text-sm text-slate-400">\n    <i class="bx bx-info-circle"></i> Kontributor hanya bisa mengelola dokumennya sendiri.\n  </p>\n</div>\n\n';
__eta.res+=include("/partials/pagination", { pagination: it.pagination, baseUrl: "/studio/accounts", params: { q: it.q, role: it.role === "all" ? "" : it.role } });
__eta.res+='\n<script>\n  // Validasi reset password: minimal 6 karakter dan konfirmasi harus sama.\n  document.querySelectorAll("form[action*=\'/password\']").forEach(function (form) {\n    const utama = form.querySelector("[data-pw-utama]");\n    const konfirmasi = form.querySelector("[data-pw-konfirmasi]");\n    const error = form.querySelector("[data-pw-error]");\n\n    function cek() {\n      if (utama.value.length > 0 && utama.value.length < 6) {\n        return "Password baru minimal 6 karakter.";\n      }\n      if (konfirmasi.value.length > 0 && utama.value !== konfirmasi.value) {\n        return "Konfirmasi password tidak sama.";\n      }\n      return "";\n    }\n\n    function tampilkanPesan() {\n      const pesan = cek();\n      error.textContent = pesan;\n      error.classList.toggle("hidden", !pesan);\n    }\n\n    form.addEventListener("submit", function (e) {\n      const pesan = cek();\n      if (!pesan) return;\n      e.preventDefault();\n      error.textContent = pesan;\n      error.classList.remove("hidden");\n      (pesan.indexOf("sama") !== -1 ? konfirmasi : utama).focus();\n    });\n\n    utama.addEventListener("input", tampilkanPesan);\n    konfirmasi.addEventListener("input", tampilkanPesan);\n  });\n</script>\n';

if (__eta.layout) {
  __eta.res = include (__eta.layout, {...it, body: __eta.res, ...__eta.layoutData, __blocks: __eta.blocks});
}

return __eta.res;

};

const t13 = function (it, options) {
let include = (__eta_t, __eta_d) => this.render(__eta_t, {...it, ...(__eta_d ?? {})}, options);
let includeAsync = (__eta_t, __eta_d) => this.renderAsync(__eta_t, {...it, ...(__eta_d ?? {})}, options);

let __eta = {res: "", e: this.config.escapeFunction, f: this.config.filterFunction, blocks: {}};

function layout(path, data) {
  __eta.layout = path;
  __eta.layoutData = data;
}

function output(s){__eta.res+=s;}
function capture(fn){const s=__eta.res;__eta.res='';try{fn();return __eta.res}finally{__eta.res=s;}}
async function captureAsync(fn){const s=__eta.res;__eta.res='';try{await fn();return __eta.res}finally{__eta.res=s;}}
function block(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=capture(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?capture(fn):'';}
async function blockAsync(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=await captureAsync(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?await captureAsync(fn):'';}

layout("/layouts/studio")
it.title = "Login — Dider Studio"
__eta.res+='\n<div>\n  <h1 class="text-2xl font-bold mb-1 text-center text-navy-900">Masuk ke Dider</h1>\n  <p class="text-center text-sm text-slate-500 mb-6">Kelola publikasi CCIT FTUI</p>\n  ';
__eta.res+=include("/partials/errors", { errors: it.errors });
__eta.res+='  <form method="post" action="/studio/login" class="bg-white border border-slate-200 rounded-xl p-6 space-y-4">\n    <div>\n      <label for="username" class="block text-sm font-medium mb-1">Username</label>\n      <input id="username" name="username" required placeholder="cth. hudya" value="';
__eta.res+=__eta.e(it.old.username ?? '');
__eta.res+='"\n        class="w-full border border-slate-300 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500" />\n    </div>\n    <div>\n      <label for="password" class="block text-sm font-medium mb-1">Password</label>\n      <input id="password" name="password" type="password" required placeholder="Masukkan password kamu"\n        class="w-full border border-slate-300 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500" />\n    </div>\n    <button type="submit" class="w-full bg-navy-900 text-white font-semibold py-2.5 rounded-lg hover:bg-navy-800">Login</button>\n  </form>\n  <p class="text-center text-sm text-slate-500 mt-4">\n    Belum punya akun? <a href="/studio/register" class="text-navy-700 hover:underline">Daftar</a>\n  </p>\n</div>\n';

if (__eta.layout) {
  __eta.res = include (__eta.layout, {...it, body: __eta.res, ...__eta.layoutData, __blocks: __eta.blocks});
}

return __eta.res;

};

const t14 = function (it, options) {
let include = (__eta_t, __eta_d) => this.render(__eta_t, {...it, ...(__eta_d ?? {})}, options);
let includeAsync = (__eta_t, __eta_d) => this.renderAsync(__eta_t, {...it, ...(__eta_d ?? {})}, options);

let __eta = {res: "", e: this.config.escapeFunction, f: this.config.filterFunction, blocks: {}};

function layout(path, data) {
  __eta.layout = path;
  __eta.layoutData = data;
}

function output(s){__eta.res+=s;}
function capture(fn){const s=__eta.res;__eta.res='';try{fn();return __eta.res}finally{__eta.res=s;}}
async function captureAsync(fn){const s=__eta.res;__eta.res='';try{await fn();return __eta.res}finally{__eta.res=s;}}
function block(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=capture(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?capture(fn):'';}
async function blockAsync(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=await captureAsync(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?await captureAsync(fn):'';}

layout("/layouts/studio")
it.title = "Register — Dider Studio"
__eta.res+='\n<div>\n  <h1 class="text-2xl font-bold mb-1 text-center text-navy-900">Buat Akun Dider</h1>\n  <p class="text-center text-sm text-slate-500 mb-6">Daftar untuk mulai mengunggah publikasi</p>\n  ';
__eta.res+=include("/partials/errors", { errors: it.errors });
__eta.res+='  <form method="post" action="/studio/register" class="bg-white border border-slate-200 rounded-xl p-6 space-y-4">\n    <div>\n      <label for="full_name" class="block text-sm font-medium mb-1">Nama Lengkap (opsional)</label>\n      <input id="full_name" name="full_name" placeholder="cth. Hudya Ramadhana" value="';
__eta.res+=__eta.e(it.old.full_name ?? '');
__eta.res+='"\n        class="w-full border border-slate-300 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500" />\n    </div>\n    <div>\n      <label for="username" class="block text-sm font-medium mb-1">Username</label>\n      <input id="username" name="username" required placeholder="cth. hudya" value="';
__eta.res+=__eta.e(it.old.username ?? '');
__eta.res+='"\n        class="w-full border border-slate-300 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500" />\n    </div>\n    <div>\n      <label for="password" class="block text-sm font-medium mb-1">Password</label>\n      <input id="password" name="password" type="password" required placeholder="Minimal 6 karakter"\n        class="w-full border border-slate-300 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500" />\n    </div>\n    <button type="submit" class="w-full bg-navy-900 text-white font-semibold py-2.5 rounded-lg hover:bg-navy-800">Daftar</button>\n  </form>\n  <p class="text-center text-sm text-slate-500 mt-4">\n    Sudah punya akun? <a href="/studio/login" class="text-navy-700 hover:underline">Login</a>\n  </p>\n</div>\n';

if (__eta.layout) {
  __eta.res = include (__eta.layout, {...it, body: __eta.res, ...__eta.layoutData, __blocks: __eta.blocks});
}

return __eta.res;

};

const t15 = function (it, options) {
let include = (__eta_t, __eta_d) => this.render(__eta_t, {...it, ...(__eta_d ?? {})}, options);
let includeAsync = (__eta_t, __eta_d) => this.renderAsync(__eta_t, {...it, ...(__eta_d ?? {})}, options);

let __eta = {res: "", e: this.config.escapeFunction, f: this.config.filterFunction, blocks: {}};

function layout(path, data) {
  __eta.layout = path;
  __eta.layoutData = data;
}

function output(s){__eta.res+=s;}
function capture(fn){const s=__eta.res;__eta.res='';try{fn();return __eta.res}finally{__eta.res=s;}}
async function captureAsync(fn){const s=__eta.res;__eta.res='';try{await fn();return __eta.res}finally{__eta.res=s;}}
function block(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=capture(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?capture(fn):'';}
async function blockAsync(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=await captureAsync(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?await captureAsync(fn):'';}

layout("/layouts/studio")
it.title = "Dashboard — Dider"
it.pageTitle = "Dashboard"
__eta.res+='\n<div class="grid sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-7">\n  <div class="bg-white border border-slate-200 rounded-xl p-5 border-t-4 border-t-navy-900">\n    <p class="text-sm text-slate-500 flex items-center gap-2"><i class="bx bx-file-blank text-lg text-navy-700"></i>Terbit</p>\n    <p class="text-4xl font-extrabold text-navy-900 leading-tight mt-1.5">';
__eta.res+=__eta.e(it.stats.published);
__eta.res+='</p>\n    <a href="/studio/documents" class="text-sm text-navy-700 hover:text-navy-900">Kelola dokumen →</a>\n  </div>\n  <div class="bg-white border border-slate-200 rounded-xl p-5 border-t-4 border-t-gold-500">\n    <p class="text-sm text-slate-500 flex items-center gap-2"><i class="bx bx-show text-lg text-navy-700"></i>Total Dibaca</p>\n    <p class="text-4xl font-extrabold text-navy-900 leading-tight mt-1.5">';
__eta.res+=__eta.e(it.stats.views);
__eta.res+='</p>\n    <p class="text-sm text-slate-400">kali dibuka di reader</p>\n  </div>\n  <div class="bg-white border border-slate-200 rounded-xl p-5 border-t-4 border-t-slate-400">\n    <p class="text-sm text-slate-500 flex items-center gap-2"><i class="bx bx-archive text-lg text-navy-700"></i>Arsip</p>\n    <p class="text-4xl font-extrabold text-navy-900 leading-tight mt-1.5">';
__eta.res+=__eta.e(it.stats.archived);
__eta.res+='</p>\n    <a href="/studio/documents?status=archived" class="text-sm text-navy-700 hover:text-navy-900">Lihat arsip →</a>\n  </div>\n  <div class="bg-white border border-slate-200 rounded-xl p-5 border-t-4 border-t-slate-300">\n    <p class="text-sm text-slate-500 flex items-center gap-2"><i class="bx bx-trash text-lg text-navy-700"></i>Trash</p>\n    <p class="text-4xl font-extrabold text-navy-900 leading-tight mt-1.5">';
__eta.res+=__eta.e(it.stats.trashed);
__eta.res+='</p>\n    <a href="/studio/documents/trash" class="text-sm text-navy-700 hover:text-navy-900">Lihat trash →</a>\n  </div>\n</div>\n\n<div class="grid lg:grid-cols-[1fr_340px] gap-5 items-start">\n  <!-- Terakhir di-upload -->\n  <div class="bg-white border border-slate-200 rounded-xl overflow-hidden">\n    <div class="px-6 py-4 flex items-center justify-between border-b border-slate-100">\n      <h2 class="font-bold text-lg text-navy-900">Terakhir Di-upload</h2>\n      <button type="button" onclick="document.getElementById(\'upload-modal\').showModal()"\n        class="bg-gold-500 text-navy-950 text-sm font-semibold px-4 py-2 rounded-lg hover:bg-gold-600"><i class="bx bx-plus"></i> Upload</button>\n    </div>\n    ';
if (it.recent.length === 0) {
__eta.res+='      <p class="px-6 py-14 text-center text-slate-500 text-sm">Belum ada dokumen. Upload PDF pertama kamu lewat tombol di atas!</p>\n    ';
} else {
__eta.res+='      <ul class="divide-y divide-slate-100">\n        ';
it.recent.forEach(function (d) {
__eta.res+='          <li class="px-6 py-4 flex items-center gap-4 hover:bg-slate-50/70">\n            <span class="bg-navy-50 text-navy-700 rounded-lg w-10 h-10 grid place-items-center shrink-0">\n              <i class="bx bx-file text-xl"></i>\n            </span>\n            <div class="min-w-0 flex-1">\n              <p class="font-semibold truncate">';
__eta.res+=__eta.e(d.title);
__eta.res+='                ';
if (d.missing) {
__eta.res+='                  <span class="ml-2 text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">File hilang — upload ulang</span>\n                ';
}
__eta.res+='              </p>\n              <p class="text-xs text-slate-400 mt-0.5">';
__eta.res+=__eta.e(d.views);
__eta.res+='× dibaca · Diperbarui ';
__eta.res+=__eta.e(it.formatDate(d.updated_at));
__eta.res+='</p>\n            </div>\n            <a href="/read/';
__eta.res+=__eta.e(d.slug);
__eta.res+='" target="_blank" rel="noopener"\n              class="shrink-0 text-sm text-navy-700 hover:text-navy-900"><i class="bx bx-book-open"></i> Baca</a>\n          </li>\n        ';
})
__eta.res+='      </ul>\n    ';
}
__eta.res+='  </div>\n\n  <!-- Panel samping -->\n  <div class="space-y-5">\n    <div class="bg-white border border-slate-200 rounded-xl p-5">\n      <p class="font-semibold text-navy-900 mb-3">Ringkasan</p>\n      <dl class="space-y-2.5 text-sm">\n        <div class="flex items-center justify-between gap-3">\n          <dt class="text-slate-500">Dokumen terbit</dt>\n          <dd class="font-semibold text-navy-900">';
__eta.res+=__eta.e(it.stats.published);
__eta.res+='</dd>\n        </div>\n        <div class="flex items-center justify-between gap-3">\n          <dt class="text-slate-500">Diarsipkan</dt>\n          <dd class="font-semibold text-navy-900">';
__eta.res+=__eta.e(it.stats.archived);
__eta.res+='</dd>\n        </div>\n        <div class="flex items-center justify-between gap-3">\n          <dt class="text-slate-500">Di trash</dt>\n          <dd class="font-semibold text-navy-900">';
__eta.res+=__eta.e(it.stats.trashed);
__eta.res+='</dd>\n        </div>\n        <div class="flex items-center justify-between gap-3">\n          <dt class="text-slate-500">Rata-rata dibaca</dt>\n          <dd class="font-semibold text-navy-900">\n            ';
__eta.res+=__eta.e(it.stats.published > 0 ? Math.round(it.stats.views / it.stats.published) : 0);
__eta.res+='×\n          </dd>\n        </div>\n      </dl>\n    </div>\n  </div>\n</div>\n';

if (__eta.layout) {
  __eta.res = include (__eta.layout, {...it, body: __eta.res, ...__eta.layoutData, __blocks: __eta.blocks});
}

return __eta.res;

};

const t16 = function (it, options) {
let include = (__eta_t, __eta_d) => this.render(__eta_t, {...it, ...(__eta_d ?? {})}, options);
let includeAsync = (__eta_t, __eta_d) => this.renderAsync(__eta_t, {...it, ...(__eta_d ?? {})}, options);

let __eta = {res: "", e: this.config.escapeFunction, f: this.config.filterFunction, blocks: {}};

function layout(path, data) {
  __eta.layout = path;
  __eta.layoutData = data;
}

function output(s){__eta.res+=s;}
function capture(fn){const s=__eta.res;__eta.res='';try{fn();return __eta.res}finally{__eta.res=s;}}
async function captureAsync(fn){const s=__eta.res;__eta.res='';try{await fn();return __eta.res}finally{__eta.res=s;}}
function block(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=capture(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?capture(fn):'';}
async function blockAsync(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=await captureAsync(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?await captureAsync(fn):'';}

layout("/layouts/studio")
const isAll = it.mode === "all";
  const pageHeading = isAll ? "Semua Postingan" : "Dokumen Saya";
  it.title = pageHeading + " — Dider Studio";
  it.pageTitle = pageHeading;
__eta.res+='\n';
const tabItem = (key, label, count, href) => {
    const aktif = key === it.status;
    const cls = aktif
      ? "px-4 py-2 rounded-lg bg-navy-900 text-white shadow-sm"
      : "px-4 py-2 rounded-lg text-slate-600 hover:text-navy-900";
    return { label, count, href, cls };
  };
  const tabs = [
    tabItem("published", "Terbit", it.stats.published, it.basePath),
    tabItem("archived", "Arsip", it.stats.archived, it.basePath + "?status=archived"),
    tabItem("trashed", "Trash", it.stats.trashed, it.basePath + "?status=trashed"),
  ];
__eta.res+='\n<div class="flex flex-wrap items-center justify-between gap-4 mb-5">\n  <div class="inline-flex bg-slate-100 p-1 rounded-xl text-sm font-semibold">\n    ';
tabs.forEach(function (t) {
__eta.res+='      <a href="';
__eta.res+=__eta.e(t.href);
__eta.res+='" class="';
__eta.res+=__eta.e(t.cls);
__eta.res+='">\n        ';
__eta.res+=__eta.e(t.label);
__eta.res+=' <span class="opacity-70">(';
__eta.res+=__eta.e(t.count);
__eta.res+=')</span>\n      </a>\n    ';
})
__eta.res+='  </div>\n  ';
/* Upload hanya relevan di tab Terbit — di Arsip & Trash dokumen tidak dipublikasikan. */
__eta.res+='  ';
if (it.status === "published") {
__eta.res+='    <button type="button" onclick="document.getElementById(\'upload-modal\').showModal()"\n      class="bg-gold-500 text-navy-950 text-sm font-semibold px-4 py-2 rounded-lg hover:bg-gold-600 cursor-pointer"><i class="bx bx-plus"></i> Upload</button>\n  ';
}
__eta.res+='</div>\n\n<div class="flex flex-wrap items-center gap-2 mb-4">\n  <form method="get" action="';
__eta.res+=__eta.e(it.basePath);
__eta.res+='" class="flex items-center gap-2 min-w-0">\n    ';
if (it.status !== "published") {
__eta.res+='      <input type="hidden" name="status" value="';
__eta.res+=__eta.e(it.status);
__eta.res+='" />\n    ';
}
__eta.res+='    ';
if (it.activeLabel) {
__eta.res+='      <input type="hidden" name="label" value="';
__eta.res+=__eta.e(it.activeLabel);
__eta.res+='" />\n    ';
}
__eta.res+='    <div class="relative">\n      <i class="bx bx-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>\n      <input type="search" name="q" value="';
__eta.res+=__eta.e(it.q);
__eta.res+='"\n        placeholder="';
__eta.res+=__eta.e(isAll ? 'Cari judul atau pengunggah…' : 'Cari judul dokumen…');
__eta.res+='"\n        class="w-64 max-w-full border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500" />\n    </div>\n    <button type="submit" class="bg-navy-900 text-white text-sm font-semibold px-3 py-2 rounded-lg hover:bg-navy-800">Cari</button>\n    ';
if (it.q) {
__eta.res+='      <a href="';
__eta.res+=__eta.e(it.status === "published" ? it.basePath : it.basePath + "?status=" + it.status);
__eta.res+=__eta.e(it.activeLabel ? (it.status === "published" ? "?" : "&") + "label=" + it.activeLabel : "");
__eta.res+='"\n        class="text-sm text-slate-500 hover:text-red-600"><i class="bx bx-x-circle"></i> Hapus</a>\n    ';
}
__eta.res+='  </form>\n  <p class="text-sm text-slate-500 ml-auto">\n    ';
if (isAll) {
__eta.res+='Semua akun';
} else {
__eta.res+='Milik saya';
}
__eta.res+=' ·\n    ';
__eta.res+=__eta.e(it.pagination.total);
__eta.res+='    ';
__eta.res+=__eta.e(it.status === "archived" ? "diarsipkan" : it.status === "trashed" ? "di trash" : "terbit");
__eta.res+='  </p>\n  ';
if (it.allLabels.length > 0) {
__eta.res+='    <div class="flex flex-wrap items-center gap-1.5 ml-auto">\n      ';
const baseHref = (it.status === "published" ? it.basePath : it.basePath + "?status=" + it.status) + (it.q ? (it.status === "published" ? "?" : "&") + "q=" + encodeURIComponent(it.q) : "");
__eta.res+='      <a href="';
__eta.res+=__eta.e(baseHref);
__eta.res+='"\n        class="text-xs font-semibold px-2.5 py-1 rounded-full ';
__eta.res+=__eta.e(it.activeLabel === "" ? "bg-navy-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200");
__eta.res+='">Semua label</a>\n      ';
it.allLabels.forEach(function (l) {
__eta.res+='        <a href="';
__eta.res+=__eta.e(baseHref);
__eta.res+=__eta.e(baseHref.indexOf("?") === -1 ? "?" : "&");
__eta.res+='label=';
__eta.res+=__eta.e(l.slug);
__eta.res+='"\n          class="text-xs font-semibold px-2.5 py-1 rounded-full ';
__eta.res+=__eta.e(it.activeLabel === l.slug ? "bg-navy-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200");
__eta.res+='">';
__eta.res+=__eta.e(l.title);
__eta.res+='</a>\n      ';
})
__eta.res+='    </div>\n  ';
}
__eta.res+='</div>\n\n';
if (it.documents.length === 0) {
__eta.res+='  <div class="bg-white border border-dashed border-slate-300 rounded-xl px-6 py-16 text-center">\n    <i class="bx ';
__eta.res+=__eta.e(it.status === 'archived' ? 'bx-archive' : it.status === 'trashed' ? 'bx-trash' : 'bx-file-blank');
__eta.res+=' text-5xl text-slate-300"></i>\n    <p class="font-semibold text-navy-900 mt-3 mb-1">\n      ';
__eta.res+=__eta.e(it.status === "archived"
        ? "Belum ada dokumen diarsipkan"
        : it.status === "trashed"
          ? "Trash kosong"
          : isAll ? "Belum ada dokumen terbit" : "Belum ada dokumen terbit");
__eta.res+='    </p>\n    <p class="text-sm text-slate-500 mb-5">\n      ';
__eta.res+=__eta.e(it.status === "archived"
        ? "Dokumen yang diarsipkan disembunyikan dari publik, tapi file & datanya tetap tersimpan. Unggah dari tab Terbit."
        : it.status === "trashed"
          ? "Dokumen yang dihapus akan muncul di sini dan masih bisa dipulihkan."
          : isAll ? "Belum ada akun yang mengunggah dokumen." : "Upload PDF pertama kamu!");
__eta.res+='    </p>\n    ';
if (it.status === "published") {
__eta.res+='      <button type="button" onclick="document.getElementById(\'upload-modal\').showModal()"\n        class="bg-navy-900 text-white text-sm font-semibold px-5 py-2 rounded-lg hover:bg-navy-800"><i class="bx bx-upload"></i> Upload PDF</button>\n    ';
}
__eta.res+='  </div>\n';
} else {
__eta.res+='  <div class="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">\n    ';
it.documents.forEach(function (d) {
__eta.res+='      <div data-doc-id="';
__eta.res+=__eta.e(d.id);
__eta.res+='" data-doc-slug="';
__eta.res+=__eta.e(d.slug);
__eta.res+='"\n        class="px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50/70">\n        <div class="min-w-0">\n          <p class="font-semibold truncate">';
__eta.res+=__eta.e(d.title);
__eta.res+='            ';
if (d.missing) {
__eta.res+='              <span class="ml-2 text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">File hilang — upload ulang</span>\n            ';
}
__eta.res+='          </p>\n          <p class="text-xs text-slate-400 mt-0.5">\n            ';
__eta.res+=__eta.e(d.views);
__eta.res+='× dibaca · Diperbarui ';
__eta.res+=__eta.e(it.formatDate(d.updated_at));
__eta.res+='            ';
if (isAll && d.uploader) {
__eta.res+=' · oleh <span class="font-semibold text-navy-700">';
__eta.res+=__eta.e(d.uploader);
__eta.res+='</span>';
}
__eta.res+='            ';
if (d.status === "archived") {
__eta.res+=' · Diarsipkan ';
__eta.res+=__eta.e(it.formatDate(d.archived_at));
}
__eta.res+='          </p>\n          ';
const documentLabels = (d.labels || "").split("||").filter(Boolean);
__eta.res+='          ';
if (documentLabels.length > 0) {
__eta.res+='            <div class="flex flex-wrap gap-1.5 mt-1.5">\n              ';
documentLabels.forEach(function (nama) {
__eta.res+='                <span class="bg-navy-50 text-navy-800 text-[11px] font-semibold px-2 py-0.5 rounded-full">';
__eta.res+=__eta.e(nama);
__eta.res+='</span>\n              ';
})
__eta.res+='            </div>\n          ';
}
__eta.res+='        </div>\n        <div class="flex items-center gap-4 shrink-0">\n          ';
if (d.status === "trashed") {
__eta.res+='            <form method="post" action="/studio/documents/';
__eta.res+=__eta.e(d.id);
__eta.res+='/restore" class="inline">\n              <button type="submit" class="text-emerald-600 hover:text-emerald-700 text-sm cursor-pointer"><i class="bx bx-undo"></i> Pulihkan</button>\n            </form>\n            <button type="button" onclick="document.getElementById(\'hard-';
__eta.res+=__eta.e(d.id);
__eta.res+='\').showModal()"\n              class="text-red-600 hover:text-red-700 text-sm cursor-pointer"><i class="bx bx-trash-alt"></i> Hapus Permanen</button>\n            ';
__eta.res+=include("/partials/confirm-dialog", {
              id: "hard-" + d.id,
              heading: "Hapus permanen?",
              message: "\"" + d.title + "\" akan dihapus beserta file PDF-nya. Tindakan ini tidak bisa dibatalkan.",
              action: "/studio/documents/" + d.id + "/hard-delete"
            });
__eta.res+='          ';
} else if (d.status === "published") {
__eta.res+='            <a href="/read/';
__eta.res+=__eta.e(d.slug);
__eta.res+='" target="_blank" rel="noopener"\n              class="text-navy-700 hover:text-navy-900 text-sm"><i class="bx bx-book-open"></i> Baca</a>\n            <form method="post" action="/studio/documents/';
__eta.res+=__eta.e(d.id);
__eta.res+='/archive" class="inline">\n              <button type="submit" class="text-slate-600 hover:text-navy-900 text-sm cursor-pointer"><i class="bx bx-archive"></i> Arsipkan</button>\n            </form>\n          ';
} else {
__eta.res+='            <form method="post" action="/studio/documents/';
__eta.res+=__eta.e(d.id);
__eta.res+='/publish" class="inline">\n              <button type="submit" class="text-emerald-600 hover:text-emerald-700 text-sm cursor-pointer"><i class="bx bx-upload"></i> Terbitkan</button>\n            </form>\n          ';
}
__eta.res+='          <button type="button" onclick="document.getElementById(\'label-';
__eta.res+=__eta.e(d.id);
__eta.res+='\').showModal()"\n            class="text-slate-600 hover:text-navy-900 text-sm cursor-pointer"><i class="bx bx-purchase-tag"></i> Label</button>\n          <button type="button" onclick="document.getElementById(\'delete-';
__eta.res+=__eta.e(d.id);
__eta.res+='\').showModal()"\n            class="text-red-600 hover:text-red-700 text-sm cursor-pointer"><i class="bx bx-trash-alt"></i> Hapus</button>\n          <dialog id="label-';
__eta.res+=__eta.e(d.id);
__eta.res+='" class="m-auto rounded-2xl p-0 backdrop:bg-navy-950/60 w-[calc(100vw-2rem)] max-w-sm shadow-2xl">\n            <form method="post" action="/studio/documents/';
__eta.res+=__eta.e(d.id);
__eta.res+='/labels" class="p-6 space-y-4">\n              <div class="flex items-start justify-between gap-4">\n                <div>\n                  <h2 class="font-bold text-navy-900">Label dokumen</h2>\n                  <p class="text-sm text-slate-500 truncate">';
__eta.res+=__eta.e(d.title);
__eta.res+='</p>\n                </div>\n                <button type="button" onclick="this.closest(\'dialog\').close()" aria-label="Tutup"\n                  class="text-2xl text-slate-400 hover:text-slate-700 leading-none"><i class="bx bx-x"></i></button>\n              </div>\n              ';
if (it.allLabels.length === 0) {
__eta.res+='                <p class="text-sm text-slate-500">\n                  Belum ada label. ';
if (it.isAdmin) {
__eta.res+='<a href="/studio/labels" class="text-navy-700 hover:text-navy-900">Buat label dulu</a>.';
} else {
__eta.res+='Minta admin CCIT membuat label.';
}
__eta.res+='                </p>\n              ';
} else {
__eta.res+='                ';
const checked = it.labelMap.get(d.id) || new Set();
__eta.res+='                <!-- Multi-pilih label: bisa dicari, label terpilih tampil sebagai chip. -->\n                <div data-label-picker>\n                  <div class="relative">\n                    <i class="bx bx-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>\n                    <input type="search" data-label-search placeholder="Cari label…" autocomplete="off"\n                      class="w-full border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500" />\n                  </div>\n\n                  <div data-label-chips class="flex flex-wrap gap-1.5 mt-2 empty:hidden"></div>\n\n                  <div data-label-list class="space-y-1 mt-2 max-h-52 overflow-y-auto pr-1">\n                    ';
it.allLabels.forEach(function (l) {
__eta.res+='                      <label data-label-item data-title="';
__eta.res+=__eta.e(l.title.toLowerCase());
__eta.res+='"\n                        class="flex items-center gap-2.5 text-sm cursor-pointer rounded-lg px-2 py-1.5 hover:bg-slate-50">\n                        <input type="checkbox" name="label" value="';
__eta.res+=__eta.e(l.id);
__eta.res+='" ';
__eta.res+=__eta.e(checked.has(l.id) ? "checked" : "");
__eta.res+='                          class="peer sr-only" />\n                        <span class="w-4 h-4 shrink-0 rounded border border-slate-300 grid place-items-center text-transparent peer-checked:bg-navy-900 peer-checked:border-navy-900 peer-checked:text-white">\n                          <i class="bx bx-check text-[13px]"></i>\n                        </span>\n                        <span class="peer-checked:font-semibold peer-checked:text-navy-900">';
__eta.res+=__eta.e(l.title);
__eta.res+='</span>\n                      </label>\n                    ';
})
__eta.res+='                  </div>\n\n                  <p data-label-empty class="hidden text-sm text-slate-500 mt-2">Label tidak ditemukan.</p>\n                </div>\n                <button type="submit"\n                  class="w-full bg-navy-900 text-white text-sm font-semibold py-2.5 rounded-lg hover:bg-navy-800">Simpan Label</button>\n              ';
}
__eta.res+='            </form>\n          </dialog>\n          <dialog id="delete-';
__eta.res+=__eta.e(d.id);
__eta.res+='" class="m-auto rounded-2xl p-0 backdrop:bg-navy-950/60 w-[calc(100vw-2rem)] max-w-xs shadow-2xl">\n            <form method="post" action="/studio/documents/';
__eta.res+=__eta.e(d.id);
__eta.res+='/delete" class="w-80 p-6 space-y-4">\n              <h2 class="font-bold text-navy-900">Hapus dokumen?</h2>\n              <p class="text-sm text-slate-500">';
__eta.res+=__eta.e(d.title);
__eta.res+='</p>\n              <p class="text-xs text-slate-400">Pindahkan ke Trash kalau masih mungkin dipakai lagi.</p>\n              <div class="space-y-2">\n                <button name="mode" value="soft"\n                  class="w-full bg-amber-500 text-white text-sm font-semibold py-2 rounded-lg hover:bg-amber-600">Pindahkan ke Trash</button>\n                <button type="submit" formaction="/studio/documents/';
__eta.res+=__eta.e(d.id);
__eta.res+='/trash-and-delete"\n                  class="w-full bg-red-600 text-white text-sm font-semibold py-2 rounded-lg hover:bg-red-700">Hapus Permanen</button>\n                <button type="button" onclick="this.closest(\'dialog\').close()"\n                  class="w-full border border-slate-300 text-sm font-semibold py-2 rounded-lg hover:bg-slate-100">Batal</button>\n              </div>\n            </form>\n          </dialog>\n        </div>\n      </div>\n    ';
})
__eta.res+='  </div>\n';
}
__eta.res+='\n';
__eta.res+=include("/partials/pagination", { pagination: it.pagination, baseUrl: it.basePath, params: it.params });
__eta.res+='\n<script>\n  // Pencarian & chip label di dialog "Label dokumen".\n  // Checkbox tetap jadi sumber data (name="label"), jadi server tidak berubah.\n  document.querySelectorAll("[data-label-picker]").forEach(function (picker) {\n    const search = picker.querySelector("[data-label-search]");\n    const chips = picker.querySelector("[data-label-chips]");\n    const empty = picker.querySelector("[data-label-empty]");\n    const items = Array.prototype.slice.call(picker.querySelectorAll("[data-label-item]"));\n\n    function renderChips() {\n      chips.innerHTML = "";\n      items.forEach(function (item) {\n        const cb = item.querySelector("input[type=checkbox]");\n        if (!cb.checked) return;\n        const chip = document.createElement("button");\n        chip.type = "button";\n        chip.className = "inline-flex items-center gap-1 bg-navy-900 text-white text-[11px] font-semibold pl-2.5 pr-1 py-1 rounded-full";\n        chip.title = "Lepas label " + item.dataset.title;\n        chip.innerHTML = \'<span>\' + item.dataset.title + "</span><i class=\\"bx bx-x text-sm leading-none\\"></i>";\n        chip.addEventListener("click", function () {\n          cb.checked = false;\n          renderChips();\n        });\n        chips.appendChild(chip);\n      });\n    }\n\n    function applyFilter() {\n      const q = (search.value || "").trim().toLowerCase();\n      let tampil = 0;\n      items.forEach(function (item) {\n        const cocok = !q || item.dataset.title.indexOf(q) !== -1;\n        item.classList.toggle("hidden", !cocok);\n        if (cocok) tampil++;\n      });\n      empty.classList.toggle("hidden", tampil > 0);\n    }\n\n    search.addEventListener("input", applyFilter);\n    search.addEventListener("keydown", function (e) {\n      // Enter di kolom cari jangan men-submit form label.\n      if (e.key === "Enter") e.preventDefault();\n    });\n\n    picker.addEventListener("change", function (e) {\n      if (e.target && e.target.matches("input[type=checkbox]")) renderChips();\n    });\n\n    renderChips();\n    applyFilter();\n  });\n</script>\n';

if (__eta.layout) {
  __eta.res = include (__eta.layout, {...it, body: __eta.res, ...__eta.layoutData, __blocks: __eta.blocks});
}

return __eta.res;

};

const t17 = function (it, options) {
let include = (__eta_t, __eta_d) => this.render(__eta_t, {...it, ...(__eta_d ?? {})}, options);
let includeAsync = (__eta_t, __eta_d) => this.renderAsync(__eta_t, {...it, ...(__eta_d ?? {})}, options);

let __eta = {res: "", e: this.config.escapeFunction, f: this.config.filterFunction, blocks: {}};

function layout(path, data) {
  __eta.layout = path;
  __eta.layoutData = data;
}

function output(s){__eta.res+=s;}
function capture(fn){const s=__eta.res;__eta.res='';try{fn();return __eta.res}finally{__eta.res=s;}}
async function captureAsync(fn){const s=__eta.res;__eta.res='';try{await fn();return __eta.res}finally{__eta.res=s;}}
function block(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=capture(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?capture(fn):'';}
async function blockAsync(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=await captureAsync(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?await captureAsync(fn):'';}

layout("/layouts/studio")
it.title = "Trash — Dider Studio"
it.pageTitle = "Trash"
__eta.res+='\n<div class="flex items-center justify-between gap-4 mb-5">\n  <p class="text-sm text-slate-500">';
__eta.res+=__eta.e(it.documents.length);
__eta.res+=' dokumen di trash</p>\n  <a href="/studio/documents" class="text-sm text-navy-700 hover:text-navy-900">← Kembali ke dokumen</a>\n</div>\n\n';
if (it.documents.length === 0) {
__eta.res+='  <div class="bg-white border border-dashed border-slate-300 rounded-xl px-6 py-16 text-center">\n    <i class="bx bx-trash text-4xl text-slate-300"></i>\n    <p class="font-semibold text-navy-900 mt-3">Trash kosong.</p>\n  </div>\n';
} else {
__eta.res+='  <div class="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">\n    ';
it.documents.forEach(function (d) {
__eta.res+='      <div class="px-5 sm:px-6 py-4 flex items-center justify-between gap-6 hover:bg-slate-50/70">\n        <div class="min-w-0">\n          <p class="font-semibold truncate">';
__eta.res+=__eta.e(d.title);
__eta.res+='            ';
if (d.missing) {
__eta.res+='              <span class="ml-2 text-[11px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">File hilang — upload ulang</span>\n            ';
}
__eta.res+='          </p>\n          <p class="text-xs text-slate-400 mt-0.5">Dihapus ';
__eta.res+=__eta.e(it.formatDate(d.deleted_at));
__eta.res+='</p>\n        </div>\n        <div class="flex items-center gap-5 shrink-0">\n          <form method="post" action="/studio/documents/';
__eta.res+=__eta.e(d.id);
__eta.res+='/restore" class="inline">\n            <button type="submit" class="text-emerald-600 hover:text-emerald-700 text-sm cursor-pointer"><i class="bx bx-undo"></i> Pulihkan</button>\n          </form>\n          <button type="button" onclick="document.getElementById(\'hard-';
__eta.res+=__eta.e(d.id);
__eta.res+='\').showModal()"\n            class="text-red-600 hover:text-red-700 text-sm cursor-pointer"><i class="bx bx-trash-alt"></i> Hapus Permanen</button>\n          ';
__eta.res+=include("/partials/confirm-dialog", {
            id: "hard-" + d.id,
            heading: "Hapus permanen?",
            message: "\"" + d.title + "\" akan dihapus beserta file PDF-nya. Tindakan ini tidak bisa dibatalkan.",
            action: "/studio/documents/" + d.id + "/hard-delete"
          });
__eta.res+='        </div>\n      </div>\n    ';
})
__eta.res+='  </div>\n';
}

if (__eta.layout) {
  __eta.res = include (__eta.layout, {...it, body: __eta.res, ...__eta.layoutData, __blocks: __eta.blocks});
}

return __eta.res;

};

const t18 = function (it, options) {
let include = (__eta_t, __eta_d) => this.render(__eta_t, {...it, ...(__eta_d ?? {})}, options);
let includeAsync = (__eta_t, __eta_d) => this.renderAsync(__eta_t, {...it, ...(__eta_d ?? {})}, options);

let __eta = {res: "", e: this.config.escapeFunction, f: this.config.filterFunction, blocks: {}};

function layout(path, data) {
  __eta.layout = path;
  __eta.layoutData = data;
}

function output(s){__eta.res+=s;}
function capture(fn){const s=__eta.res;__eta.res='';try{fn();return __eta.res}finally{__eta.res=s;}}
async function captureAsync(fn){const s=__eta.res;__eta.res='';try{await fn();return __eta.res}finally{__eta.res=s;}}
function block(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=capture(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?capture(fn):'';}
async function blockAsync(name,fn){if(__eta.layout){if(fn){__eta.blocks[name]=await captureAsync(fn);}return '';}const b=it.__blocks||{};if(name in b){return b[name];}return fn?await captureAsync(fn):'';}

layout("/layouts/studio")
it.title = "Label — Dider Studio"
it.pageTitle = "Label"
__eta.res+='\n<div class="grid lg:grid-cols-[1fr_340px] gap-5 items-start">\n  <div class="bg-white border border-slate-200 rounded-xl overflow-hidden">\n    <div class="px-6 py-4 border-b border-slate-100">\n      <div class="flex flex-wrap items-center justify-between gap-3">\n        <div>\n          <h2 class="font-bold text-lg text-navy-900">Daftar Label</h2>\n          <p class="text-sm text-slate-500 mt-0.5">\n            Label dipakai untuk mengelompokkan dokumen dan jadi filter di halaman publik.\n          </p>\n        </div>\n        <form method="get" action="/studio/labels" class="flex items-center gap-2">\n          <div class="relative">\n            <i class="bx bx-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>\n            <input type="search" name="q" value="';
__eta.res+=__eta.e(it.q);
__eta.res+='" placeholder="Cari label…"\n              class="w-48 border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500" />\n          </div>\n          <button type="submit" class="bg-navy-900 text-white text-sm font-semibold px-3 py-2 rounded-lg hover:bg-navy-800">Cari</button>\n          ';
if (it.q) {
__eta.res+='            <a href="/studio/labels" class="text-sm text-slate-500 hover:text-red-600 cursor-pointer"><i class="bx bx-x-circle"></i></a>\n          ';
}
__eta.res+='        </form>\n      </div>\n    </div>\n    ';
if (it.labels.length === 0) {
__eta.res+='      <div class="px-6 py-14 text-center">\n        <i class="bx bx-purchase-tag text-4xl text-slate-300"></i>\n        <p class="font-semibold text-navy-900 mt-3 mb-1">Belum ada label</p>\n        <p class="text-sm text-slate-500">Tambahkan label pertama lewat form di samping.</p>\n      </div>\n    ';
} else {
__eta.res+='      <ul class="divide-y divide-slate-100">\n        ';
it.labels.forEach(function (l) {
__eta.res+='          <li data-label-id="';
__eta.res+=__eta.e(l.id);
__eta.res+='" data-label-title="';
__eta.res+=__eta.e(l.title);
__eta.res+='"\n            class="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70">\n            <div class="min-w-0">\n              <p class="font-semibold truncate"><i class="bx bx-purchase-tag text-navy-600"></i> ';
__eta.res+=__eta.e(l.title);
__eta.res+='</p>\n              <p class="text-xs text-slate-400 mt-0.5">\n                ';
__eta.res+=__eta.e(l.total);
__eta.res+=' dokumen terbit · /explore?label=';
__eta.res+=__eta.e(l.slug);
__eta.res+='              </p>\n            </div>\n            <button type="button" onclick="document.getElementById(\'hapus-label-';
__eta.res+=__eta.e(l.id);
__eta.res+='\').showModal()"\n              class="shrink-0 text-red-600 hover:text-red-700 text-sm cursor-pointer"><i class="bx bx-trash-alt"></i> Hapus</button>\n            ';
__eta.res+=include("/partials/confirm-dialog", {
              id: "hapus-label-" + l.id,
              heading: "Hapus label?",
              message: "Label \"" + l.title + "\" akan dilepas dari semua dokumen. Dokumennya sendiri tetap utuh.",
              action: "/studio/labels/" + l.id + "/delete",
              label: "Hapus Label"
            });
__eta.res+='          </li>\n        ';
})
__eta.res+='      </ul>\n    ';
}
__eta.res+='  </div>\n\n  <div class="bg-white border border-slate-200 rounded-xl p-5">\n    <h2 class="font-bold text-navy-900 mb-1">Tambah Label</h2>\n    <p class="text-sm text-slate-500 mb-4">Hanya admin CCIT yang bisa menambah label.</p>\n    <form method="post" action="/studio/labels" class="space-y-3">\n      <div>\n        <label for="nama" class="block text-sm font-medium mb-1.5">Nama Label</label>\n        <input id="nama" name="title" required maxlength="30" placeholder="Digital Marketing"\n          class="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500" />\n      </div>\n      <button type="submit"\n        class="w-full bg-gold-500 text-navy-950 text-sm font-semibold py-2.5 rounded-lg hover:bg-gold-600">\n        <i class="bx bx-plus"></i> Tambah Label\n      </button>\n    </form>\n    <div class="mt-5 pt-4 border-t border-slate-100 text-xs text-slate-500 leading-relaxed">\n      Label dikurasi supaya pengelompokan tetap konsisten. Kontributor hanya bisa memilih\n      dari daftar ini saat memberi label pada dokumen.\n    </div>\n  </div>\n</div>\n\n';
__eta.res+=include("/partials/pagination", { pagination: it.pagination, baseUrl: "/studio/labels", params: { q: it.q } });

if (__eta.layout) {
  __eta.res = include (__eta.layout, {...it, body: __eta.res, ...__eta.layoutData, __blocks: __eta.blocks});
}

return __eta.res;

};

export const views: Record<string, TemplateFunction> = {
  "homepage/explore.eta.html": t0,
  "homepage/index.eta.html": t1,
  "homepage/read.eta.html": t2,
  "layouts/homepage.eta.html": t3,
  "layouts/studio.eta.html": t4,
  "partials/book-card.eta.html": t5,
  "partials/confirm-dialog.eta.html": t6,
  "partials/errors.eta.html": t7,
  "partials/homepage-navbar.eta.html": t8,
  "partials/pagination.eta.html": t9,
  "partials/studio-sidebar.eta.html": t10,
  "partials/upload-modal.eta.html": t11,
  "studio/accounts/index.eta.html": t12,
  "studio/auth/login.eta.html": t13,
  "studio/auth/register.eta.html": t14,
  "studio/dashboard.eta.html": t15,
  "studio/documents/index.eta.html": t16,
  "studio/documents/trash.eta.html": t17,
  "studio/labels/index.eta.html": t18,
};
