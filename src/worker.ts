import { Hono } from "hono";
import type { ExecutionContext } from "hono";
import { createApp } from "./app";
import { d1Adapter } from "./db/d1";
import { R2Storage } from "./lib/storage.r2";
import { precompiledViewLoader } from "./lib/view-loader.precompiled";
import { configureViews } from "./view";
import type { D1Database, R2Bucket } from "./lib/cf-types";
import type { Db } from "./db";
import { views } from "./generated/views";

/**
 * Entry point Cloudflare Workers.
 *
 * Template di-precompile ke `src/generated/views.ts` (`bun run build:views`)
 * karena Workers tidak punya filesystem DAN melarang `new Function` (cara Eta
 * mengompilasi template saat runtime). Database = D1, file PDF = R2.
 */
configureViews(precompiledViewLoader(views));

export interface Env {
  DB: D1Database;
  PDFS: R2Bucket;
  /**
   * Origin yang diizinkan untuk form POST (CSRF), boleh daftar dipisah koma:
   * `http://localhost:8787,https://dider.akun.workers.dev`.
   */
  CSRF_ORIGIN?: string;
}

/** Satu app per isolate per binding D1 — hindari menyusun router tiap request. */
const apps = new WeakMap<D1Database, Hono>();

function appFor(env: Env): Hono {
  const existing = apps.get(env.DB);
  if (existing) return existing;

  const db: Db = { driver: "d1", adapter: d1Adapter(env.DB) };
  const app = createApp({
    db,
    storage: new R2Storage(env.PDFS),
    csrfOrigins: env.CSRF_ORIGIN,
  });
  apps.set(env.DB, app);
  return app;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    return appFor(env).fetch(request, env, ctx);
  },
};
