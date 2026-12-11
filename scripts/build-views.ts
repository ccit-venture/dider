/**
 * Bundel semua template Eta menjadi satu modul TypeScript.
 *
 * Kenapa: Cloudflare Workers tidak punya filesystem, jadi template Eta di folder
 * `views/` tidak bisa dibaca saat runtime. Skrip ini menanamkan isi template ke
 * `src/generated/views.ts` yang ikut ter-bundle.
 *
 * Jalankan: `bun run build:views`
 * (juga dipanggil sebelum `wrangler deploy` dan di CI)
 */
import { Glob } from "bun";

const OUT = "src/generated/views.ts";

const glob = new Glob("views/**/*.eta.html");
const files: string[] = [];
for await (const file of glob.scan({ cwd: "." })) files.push(file);
files.sort();

if (files.length === 0) {
  console.error("Tidak ada template views/**/*.eta.html — periksa cara menjalankan skrip.");
  process.exit(1);
}

const templates: Record<string, string> = {};
for (const file of files) {
  // key relatif terhadap views/, mis. "layouts/studio.eta.html"
  templates[file.replace(/^views\//, "")] = await Bun.file(file).text();
}

const banner = `// AUTO-GENERATED oleh scripts/build-views.ts — JANGAN diedit manual.
// Regenerasi: bun run build:views
// Dipakai src/worker.ts (Cloudflare Workers, tanpa filesystem).
`;

await Bun.write(
  OUT,
  `${banner}\nexport const views: Record<string, string> = ${JSON.stringify(templates, null, 0)};\n`
);

console.log(`build:views → ${OUT} (${files.length} template, ${Object.keys(templates).length} key)`);
