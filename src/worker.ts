import { Hono } from "hono";
import type { ExecutionContext } from "hono";
import { createApp } from "./app";
import { d1Adapter } from "./db/d1";
import { R2Storage } from "./lib/storage.r2";
import { memoryViewLoader } from "./lib/view-loader.memory";
import { configureViews } from "./view";
import type { D1Database, R2Bucket } from "./lib/cf-types";
import type { Db } from "./db";
import { views } from "./generated/views";

/**
 * Entry point Cloudflare Workers.
 *
 * Template di-bundle ke `src/generated/views.ts` (`bun run build:views`) karena
 * Workers tidak punya filesystem. Database = D1, file PDF = R2.
 */
configureViews(memoryViewLoader(views), { cache: true });

export interface Env {
  DB: D1Database;
  PDFS: R2Bucket;
  /** Origin publik, mis. `https://dider.example.com` (CSRF). */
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
    csrfOrigin: env.CSRF_ORIGIN,
  });
  apps.set(env.DB, app);
  return app;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    return appFor(env).fetch(request, env, ctx);
  },
};
