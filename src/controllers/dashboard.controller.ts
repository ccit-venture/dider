import { Hono } from "hono";
import type { Db } from "../db";
import { ProjectModel } from "../models/project.model";
import type { PublicUser } from "../models/user.model";
import { requireAuth } from "../middleware/auth.middleware";
import { view } from "../view";
import type { Storage } from "../lib/storage";

/** Controller web: GET /studio — dashboard ringkasan. */
export function dashboardController(db: Db, storage: Storage) {
  const app = new Hono();

  if (!db.adapter) {
    app.all("*", (c) => c.text("mode supabase belum diimplementasikan", 501));
    return app;
  }

  const projects = new ProjectModel(db.adapter);

  // GET /studio — dashboard (wajib login). Contributor hanya melihat datanya sendiri.
  app.get("/", requireAuth(db), async (c) => {
    const user = (c.get("user" as never) as PublicUser | null) ?? null;
    const admin = user?.role === "admin";
    const scope = admin ? null : (user?.id ?? "__none__");

    const rows = await projects.recent(5, scope);
    const recent: ((typeof rows)[number] & { missing: boolean })[] = [];
    for (const d of rows) recent.push({ ...d, missing: !(await storage.exists(d.pdf_path)) });

    return view(c, "studio/dashboard", {
      stats: await projects.stats(scope),
      recent,
      isAdmin: admin,
    });
  });

  return app;
}
