/**
 * Salin aset vendor ke `public/vendor/` supaya bisa disajikan sebagai aset
 * statis (Cloudflare Workers) tanpa mengubah path di `views/homepage/read.eta.html`:
 *
 *   /vendor/pdfjs-dist/build/pdf.min.mjs
 *   /vendor/pdfjs-dist/build/pdf.worker.min.mjs
 *   /vendor/page-flip/dist/js/page-flip.browser.js
 *
 * Di Bun/Docker aset ini tetap disajikan langsung dari node_modules
 * (`src/static.bun.ts`), jadi folder hasil salin hanya dipakai Workers.
 *
 * Jalankan: `bun run build:vendor`
 */
import { cp, mkdir, rm } from "fs/promises";
import { existsSync } from "fs";

const DEST = "public/vendor";

const sources = [
  { from: "node_modules/pdfjs-dist/build", to: `${DEST}/pdfjs-dist/build` },
  { from: "node_modules/page-flip/dist", to: `${DEST}/page-flip/dist` },
];

await rm(DEST, { recursive: true, force: true });
await mkdir(DEST, { recursive: true });

for (const { from, to } of sources) {
  if (!existsSync(from)) {
    console.error(`build:vendor — sumber tidak ada: ${from} (jalankan bun install)`);
    process.exit(1);
  }
  await cp(from, to, { recursive: true });
}

console.log(`build:vendor → ${DEST} (pdfjs-dist + page-flip)`);
