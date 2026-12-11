import type { Eta, TemplateFunction } from "eta";
import type { ViewLoader } from "../view";
import { normalizeViewName } from "./view-name";

/**
 * Loader template untuk Cloudflare Workers.
 *
 * Template **sudah dikompilasi** menjadi fungsi murni oleh `bun run build:views`
 * (`src/generated/views.ts`), jadi tidak ada `new Function` saat runtime —
 * Workers melarang code generation (`EvalError`).
 *
 * Cara kerjanya: semua fungsi didaftarkan ke `eta.templatesSync` dengan key
 * relatif terhadap `views/` (mis. `"layouts/studio.eta.html"`), lalu
 * `resolvePath` menormalkan nama template (`"/layouts/studio"` → key tadi).
 * Karena `configureViews` menyalakan `cache`, Eta mengambil fungsi yang sudah
 * terdaftar dan **tidak pernah** memanggil `readFile`.
 */
export function precompiledViewLoader(templates: Record<string, TemplateFunction>): ViewLoader {
  return {
    resolvePath: (template) => normalizeViewName(template),
    readFile: (path) => {
      // Jangan pernah kembali ke string sumber: itu memicu `new Function` dan
      // membuat semua halaman 500 di Workers.
      throw new Error(
        `Template "${path}" tidak ter-precompile. Jalankan \`bun run build:views\` lalu deploy ulang.`
      );
    },
    register: (eta: Eta) => {
      for (const [name, template] of Object.entries(templates)) {
        eta.loadTemplate(name, template);
      }
    },
  };
}

/** Fungsi template hasil kompilasi Eta (lihat `scripts/build-views.ts`). */
export type EtaTemplate = TemplateFunction;
