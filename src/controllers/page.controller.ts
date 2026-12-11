import { Hono } from "hono";
import type { Context } from "hono";
import type { Db } from "../db";
import { ProjectModel, type Project } from "../models/project.model";
import { LabelModel } from "../models/label.model";
import { view, redirect, flashError } from "../view";
import type { Storage } from "../lib/storage";

/** Controller web: halaman publik — homepage + reader flipbook (/read/:slug). */
export function pageController(db: Db, storage: Storage) {
  const app = new Hono();

  app.get("/", async (c) => {
    const projects = db.adapter ? new ProjectModel(db.adapter) : null;
    const sort = c.req.query("sort") === "popular" ? "popular" : "latest";
    const all = projects ? await projects.listShelf(sort) : [];
    // Homepage = etalase: satu edisi unggulan + 10 teratas di rak.
    const documents = all.slice(0, 10);
    return view(c, "homepage/index", {
      documents,
      sort,
      total: all.length,
      popular: projects ? (await projects.listShelf("popular")).slice(0, 3).map((d) => d.id) : [],
    });
  });

  // GET /explore — halaman list publik: search + filter urutan.
  app.get("/explore", async (c) => {
    const projects = db.adapter ? new ProjectModel(db.adapter) : null;
    const rawSort = c.req.query("sort") ?? "";
    const sort =
      rawSort === "popular" || rawSort === "oldest" ? rawSort : ("latest" as const);
    const q = (c.req.query("q") ?? "").trim();
    const labelSlug = (c.req.query("label") ?? "").trim();

    const labels = db.adapter ? new LabelModel(db.adapter) : null;
    const usedLabels = labels
      ? (await labels.listWithCount()).filter((l) => l.total > 0)
      : [];
    // Abaikan label yang tidak dikenal supaya URL asal-asalan tidak menyaring kosong.
    const activeLabel = usedLabels.some((l) => l.slug === labelSlug) ? labelSlug : "";

    const documents = projects
      ? await projects.search({ sort, q, labelSlug: activeLabel || undefined })
      : [];
    const total = projects ? (await projects.list()).length : 0;
    // Penanda "POPULER" di kartu: 3 besar views (konsisten dengan homepage).
    const popular = projects
      ? (await projects.listShelf("popular")).slice(0, 3).map((d) => d.id)
      : [];
    return view(c, "homepage/explore", {
      documents,
      sort,
      q,
      total,
      popular,
      usedLabels,
      activeLabel,
    });
  });

  // GET /read/:slug — reader flipbook (URL publik yang enak dibaca).
  // Terima juga UUID lama /read/:id → dialihkan permanen ke slug kanonik.
  app.get("/read/:slug", async (c) => {
    if (!db.adapter) return c.text("mode supabase belum diimplementasikan", 501);
    const projects = new ProjectModel(db.adapter);
    const param = c.req.param("slug");

    const bySlug = await projects.findBySlug(param);
    if (!bySlug) {
      const byId = await projects.findById(param);
      if (byId) return redirect(c, `/read/${byId.slug}`, 301);
      flashError(c, "Dokumen tidak ditemukan.");
      return redirect(c, "/");
    }

    return renderReader(c, projects, storage, bySlug);
  });

  // URL lama /old-read/:id → 301 ke /read/:slug (bookmark & link lama tetap hidup).
  app.get("/old-read/:id", async (c) => {
    if (!db.adapter) return c.text("mode supabase belum diimplementasikan", 501);
    const projects = new ProjectModel(db.adapter);
    const doc = await projects.findById(c.req.param("id") ?? "");
    if (!doc) {
      flashError(c, "Dokumen tidak ditemukan.");
      return redirect(c, "/");
    }
    return redirect(c, `/read/${doc.slug}`, 301);
  });

  return app;
}

/** Render halaman reader untuk dokumen yang sudah ditemukan. */
async function renderReader(
  c: Context,
  projects: ProjectModel,
  storage: Storage,
  doc: Project & { uploader: string | null }
) {
  // Hanya dokumen terbit yang boleh dibaca publik (arsip & trash tersembunyi).
  if (doc.status !== "published") {
    flashError(c, "Dokumen tidak ditemukan.");
    return redirect(c, "/");
  }
  if (!(await storage.exists(doc.pdf_path))) {
    flashError(c, "File PDF tidak ditemukan di server. Upload ulang dokumen ini.");
    return redirect(c, "/");
  }
  await projects.incrementViews(doc.id);
  // pdf_path di DB = "uploads/x.pdf"; view butuh nama file saja untuk URL /uploads/...
  const document = { ...doc, pdf_path: doc.pdf_path.replace(/^uploads\//, "") };
  return view(c, "homepage/read", { document });
}
