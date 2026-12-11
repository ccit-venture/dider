import { describe, expect, test } from "bun:test";
import { createApp, DEFAULT_CSRF_ORIGIN, parseCsrfOrigins } from "../src/app";
import { bunAdapter } from "../src/db/bun";
import { createTestDb } from "./helpers";
import { LocalStorage } from "../src/lib/storage.local";

/**
 * CSRF: origin yang diizinkan bisa lebih dari satu.
 *
 * Satu deployment Cloudflare butuh beberapa origin sekaligus: `workers.dev`
 * (produksi), `localhost` (dev), dan subdomain preview/version yang acak.
 */
function app(csrfOrigins?: string | string[]) {
  const sqlite = createTestDb();
  return createApp({
    db: { driver: "sqlite", adapter: bunAdapter(sqlite) },
    storage: new LocalStorage("."),
    csrfOrigins,
  });
}

function register(origin: string | null) {
  const headers: Record<string, string> = {
    "content-type": "application/x-www-form-urlencoded",
  };
  if (origin) headers.origin = origin;
  return {
    method: "POST" as const,
    headers,
    body: new URLSearchParams({ username: "user" + Math.random(), password: "rahasia123" }).toString(),
  };
}

const WORKERS = "https://dider.akun.workers.dev";

describe("parseCsrfOrigins", () => {
  test("daftar dipisah koma, spasi & garis miring akhir dibuang", () => {
    expect(parseCsrfOrigins(" http://localhost:3000 , https://dider.akun.workers.dev/ ")).toEqual([
      "http://localhost:3000",
      WORKERS,
    ]);
  });

  test("menerima array", () => {
    expect(parseCsrfOrigins([WORKERS, "http://localhost:8787"])).toEqual([
      WORKERS,
      "http://localhost:8787",
    ]);
  });

  test("kosong → default lokal", () => {
    expect(parseCsrfOrigins("")).toEqual([DEFAULT_CSRF_ORIGIN]);
    expect(parseCsrfOrigins(undefined)).toEqual([DEFAULT_CSRF_ORIGIN]);
    expect(parseCsrfOrigins(" , ")).toEqual([DEFAULT_CSRF_ORIGIN]);
  });
});

describe("CSRF multi-origin", () => {
  test("origin pertama (lokal) diterima", async () => {
    const res = await app("http://localhost:3000," + WORKERS).request(
      "/studio/register",
      register("http://localhost:3000")
    );
    expect(res.status).toBe(302);
  });

  test("origin kedua (workers.dev) diterima", async () => {
    const res = await app("http://localhost:3000," + WORKERS).request(
      "/studio/register",
      register(WORKERS)
    );
    expect(res.status).toBe(302);
  });

  test("origin di luar daftar ditolak 403", async () => {
    const res = await app("http://localhost:3000," + WORKERS).request(
      "/studio/register",
      register("https://situs-jahat.example")
    );
    expect(res.status).toBe(403);
  });

  test("tanpa header Origin ditolak 403", async () => {
    const res = await app(WORKERS).request("/studio/register", register(null));
    expect(res.status).toBe(403);
  });
});
