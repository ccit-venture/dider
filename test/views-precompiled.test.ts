import { describe, expect, test } from "bun:test";
import { Glob } from "bun";
import { createApp } from "../src/app";
import { bunAdapter } from "../src/db/bun";
import { createTestDb } from "./helpers";
import { LocalStorage } from "../src/lib/storage.local";
import { configureViews } from "../src/view";
import { precompiledViewLoader } from "../src/lib/view-loader.precompiled";
import { views } from "../src/generated/views";

/**
 * Regresi EvalError di Cloudflare Workers.
 *
 * Workers melarang code generation (`new Function`), dan Eta mengompilasi
 * template dengan cara itu saat runtime. Karena itu template WAJIB sudah
 * berbentuk fungsi ter-precompile. Test ini memastikan:
 *   1. `src/generated/views.ts` berisi fungsi, bukan string sumber;
 *   2. halaman bisa dirender lewat loader ter-precompile (bukan loader disk);
 *   3. hasil generate sinkron dengan isi `views/`.
 */

// Test file ini memakai loader ter-precompile, meniru runtime Workers.
configureViews(precompiledViewLoader(views));

function app() {
  const sqlite = createTestDb();
  return createApp({
    db: { driver: "sqlite", adapter: bunAdapter(sqlite) },
    storage: new LocalStorage("."),
    csrfOrigins: "http://localhost:3000",
  });
}

describe("Template ter-precompile (Cloudflare Workers)", () => {
  test("semua nilai registry berupa fungsi", () => {
    const entries = Object.entries(views);
    expect(entries.length).toBeGreaterThan(0);
    for (const [name, template] of entries) {
      expect(name.endsWith(".eta.html")).toBe(true);
      expect(typeof template).toBe("function");
    }
  });

  test("registry sinkron dengan folder views/", async () => {
    const files: string[] = [];
    for await (const file of new Glob("views/**/*.eta.html").scan({ cwd: "." })) {
      files.push(file.replace(/^views\//, ""));
    }
    expect(Object.keys(views).sort()).toEqual(files.sort());
  });

  test("hasil generate tidak memuat code generation (dilarang Workers)", async () => {
    const source = await Bun.file("src/generated/views.ts").text();
    // Pola yang memicu EvalError di Workers.
    expect(source).not.toMatch(/new Function\s*\(/);
    expect(source).not.toMatch(/\beval\s*\(/);
    expect(source).not.toMatch(/AsyncFunction/);
  });

  test("halaman publik & auth ter-render dengan loader ter-precompile", async () => {
    const appT = app();
    for (const path of ["/", "/explore", "/studio/login", "/studio/register"]) {
      const res = await appT.request(path);
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html).toContain("<!doctype html>");
    }
  });

  test("layout & partial ikut ter-render (navbar + footer)", async () => {
    const html = await (await app().request("/")).text();
    expect(html).toContain("Dider");
    expect(html).toContain("CCIT FTUI");
  });
});
