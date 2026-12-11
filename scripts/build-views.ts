/**
 * Kompilasi semua template Eta menjadi **fungsi JS murni** di build time.
 *
 * Kenapa precompile (bukan sekadar menanam string template)?
 * Eta mengompilasi template saat runtime dengan `new Function(...)`, dan
 * Cloudflare Workers **melarang code generation**
 * (`EvalError: Code generation from strings disallowed`). Jadi kalau yang
 * ditanam hanya string sumber, setiap halaman HTML akan 500 di Workers.
 *
 * Skrip ini memakai `eta.compileToString()` (aman, tanpa `new Function`) lalu
 * membungkus body hasilnya menjadi `function (it, options) { ... }`. Hasilnya
 * `src/generated/views.ts` yang di-commit dan dibaca `view-loader.precompiled.ts`.
 *
 * Jalankan: `bun run build:views`
 * (juga dipanggil sebelum `wrangler deploy` lewat `build:assets`, dan di CI)
 */
import { Eta } from "eta";
import { Glob } from "bun";

const OUT = "src/generated/views.ts";

/**
 * Konfigurasi Eta saat kompilasi HARUS sama dengan konfigurasi saat render
 * (lihat `configureViews` di `src/view.ts`), kalau tidak output berbeda.
 */
const eta = new Eta({ autoEscape: true, useWith: false, cache: false });

const glob = new Glob("views/**/*.eta.html");
const files: string[] = [];
for await (const file of glob.scan({ cwd: "." })) files.push(file);
files.sort();

if (files.length === 0) {
  console.error("Tidak ada template views/**/*.eta.html — periksa cara menjalankan skrip.");
  process.exit(1);
}

const entries: { key: string; id: string; body: string }[] = [];

for (const [index, file] of files.entries()) {
  // key relatif terhadap views/, mis. "layouts/studio.eta.html"
  const key = file.replace(/^views\//, "");
  const source = await Bun.file(file).text();
  // Body fungsi (bukan fungsi) — aman dari `new Function`.
  const body = eta.compileToString(source, { async: false });
  entries.push({ key, id: `t${index}`, body });
}

const header = `// AUTO-GENERATED oleh scripts/build-views.ts — JANGAN diedit manual.
// Regenerasi: bun run build:views
//
// Template Eta sudah DIKOMPILASI menjadi fungsi murni di build time. Ini wajib
// untuk Cloudflare Workers, yang melarang \`new Function\` (Eta mengompilasi
// template dengan cara itu saat runtime).
// @ts-nocheck — kode hasil generate, bukan ditulis tangan.

import type { TemplateFunction } from "eta";
`;

const definitions = entries
  .map(({ id, body }) => `const ${id} = function (it, options) {${body}\n};`)
  .join("\n\n");

const registry = `\nexport const views: Record<string, TemplateFunction> = {\n${entries
  .map(({ key, id }) => `  ${JSON.stringify(key)}: ${id},`)
  .join("\n")}\n};\n`;

await Bun.write(OUT, `${header}\n${definitions}\n${registry}`);

console.log(`build:views → ${OUT} (${entries.length} template ter-precompile)`);
