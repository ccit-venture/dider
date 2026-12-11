import { env } from "bun";
import { initDb } from "./db";
import { createApp } from "./app";
import { configureViews } from "./view";
import { fsViewLoader } from "./lib/view-loader.fs";
import { LocalStorage } from "./lib/storage.local";
import { installStatic } from "./static.bun";

/** Entry point runtime Bun (dev, Docker, VPS). Port dari env `PORT`. */
configureViews(fsViewLoader());

const db = await initDb();
const app = createApp({
  db,
  storage: new LocalStorage("."),
  csrfOrigins: env.CSRF_ORIGIN,
  installStatic,
});

export default {
  port: Number(env.PORT || 3000),
  fetch: app.fetch,
};
