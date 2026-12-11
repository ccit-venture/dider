import { Hono } from "hono";
import type { Context } from "hono";
import type { Db } from "../db";
import { LabelModel } from "../models/label.model";
import { ProjectModel } from "../models/project.model";
import type { PublicUser } from "../models/user.model";
import { requireAuth, requireAdmin } from "../middleware/auth.middleware";
import { view, redirect, flashSuccess, flashError } from "../view";
import { buildPagination, pageOffset } from "../lib/pagination";

function currentUser(c: Context): PublicUser | null {
  return (c.get("user" as never) as PublicUser | null) ?? null;
}

/** Controller: /studio/labels — kelola daftar label (admin) + tempel label ke dokumen. */
export function labelController(db: Db) {
  const app = new Hono();

  if (!db.adapter) {
    app.all("*", (c) => c.text("mode supabase belum diimplementasikan", 501));
    return app;
  }

  const labels = new LabelModel(db.adapter);
  const projects = new ProjectModel(db.adapter);

  // GET /studio/labels — daftar label + form tambah (khusus admin, dengan pagination)
  app.get("/labels", requireAdmin(db), async (c) => {
    const q = (c.req.query("q") ?? "").trim();
    const pagination = buildPagination({
      pageRaw: c.req.query("page"),
      perRaw: c.req.query("per"),
      total: await labels.count({ q }),
      baseUrl: "/studio/labels",
      params: { q },
    });

    return view(c, "studio/labels/index", {
      labels: await labels.listWithCount({
        q,
        limit: pagination.per,
        offset: pageOffset(pagination),
      }),
      pagination,
      q,
    });
  });

  // POST /studio/labels — tambah label
  app.post("/labels", requireAdmin(db), async (c) => {
    const body = await c.req.parseBody();
    const title = String(body.title ?? "").trim();

    if (!title) {
      flashError(c, "Nama label wajib diisi.");
      return redirect(c, "/studio/labels");
    }
    if (title.length > 30) {
      flashError(c, "Nama label maksimal 30 karakter.");
      return redirect(c, "/studio/labels");
    }
    const created = await labels.create(title);
    if (!created) {
      flashError(c, `Label "${title}" sudah ada.`);
      return redirect(c, "/studio/labels");
    }
    flashSuccess(c, `Label "${created.title}" ditambahkan.`);
    return redirect(c, "/studio/labels");
  });

  // POST /studio/labels/:id/delete — hapus label (relasi dokumen ikut dibersihkan)
  app.post("/labels/:id/delete", requireAdmin(db), async (c) => {
    const id = c.req.param("id") ?? "";
    const label = (await labels.listWithCount()).find((l) => l.id === id);
    if (!label) {
      flashError(c, "Label tidak ditemukan.");
      return redirect(c, "/studio/labels");
    }
    await labels.delete(id);
    flashSuccess(c, `Label "${label.title}" dihapus.`);
    return redirect(c, "/studio/labels");
  });

  // POST /studio/documents/:id/labels — simpan label sebuah dokumen.
  // Admin boleh semua dokumen; contributor hanya miliknya.
  app.post("/documents/:id/labels", requireAuth(db), async (c) => {
    const user = currentUser(c);
    const doc = await projects.findById(c.req.param("id") ?? "");
    if (!doc) {
      flashError(c, "Dokumen tidak ditemukan.");
      return redirect(c, "/studio/documents");
    }
    const allowed = user?.role === "admin" || doc.uploader_id === user?.id;
    if (!allowed) {
      flashError(c, "Kamu tidak berhak memberi label dokumen ini.");
      return redirect(c, "/studio/documents");
    }

    const body = await c.req.parseBody({ all: true });
    const raw = body["label"];
    const picked = (Array.isArray(raw) ? raw : raw ? [raw] : [])
      .map((v) => String(v))
      .filter(Boolean);

    // Hanya simpan id yang benar-benar ada (jaga dari input liar).
    const valid = new Set((await labels.listWithCount()).map((l) => l.id));
    const ids = picked.filter((id) => valid.has(id));

    await labels.setFor(doc.id, ids);
    flashSuccess(
      c,
      ids.length === 0
        ? `Label dokumen "${doc.title}" dikosongkan.`
        : `Label dokumen "${doc.title}" diperbarui (${ids.length}).`
    );

    const back = c.req.query("status") === "archived" ? "?status=archived" : "";
    return redirect(c, `/studio/documents${back}`);
  });

  return app;
}
