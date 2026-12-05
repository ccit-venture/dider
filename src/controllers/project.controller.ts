import { Hono } from "hono";
import type { Context } from "hono";
import { randomUUID } from "crypto";
import { unlinkSync, existsSync } from "fs";
import type { Db } from "../db";
import { ProjectModel, type Status } from "../models/project.model";
import { LabelModel } from "../models/label.model";
import type { PublicUser } from "../models/user.model";
import { requireAuth, requireAdmin } from "../middleware/auth.middleware";
import { view, redirect, flashSuccess, flashError } from "../view";
import { buildPagination, pageOffset } from "../lib/pagination";

const MAX_PDF_SIZE = 50 * 1024 * 1024; // 50MB
const UPLOAD_DIR = "uploads"; // harus sinkron dengan serveStatic /uploads/* di app.ts

/** User yang sedang login (di-inject middleware locals). */
function currentUser(c: Context): PublicUser | null {
  return (c.get("user" as never) as PublicUser | null) ?? null;
}

function isAdmin(user: PublicUser | null): boolean {
  return user?.role === "admin";
}

/**
 * Admin boleh mengelola semua dokumen; contributor hanya miliknya sendiri.
 * Ini yang mencegah mahasiswa melihat/menghapus dokumen internal.
 */
function canManage(user: PublicUser | null, uploaderId: string | null): boolean {
  if (!user) return false;
  if (user.role === "admin") return true;
  return uploaderId === user.id;
}

/** Controller web: /studio/documents — upload PDF, daftar, trash, hapus, restore. */
export function projectController(db: Db) {
  const app = new Hono();

  if (!db.sqlite) {
    app.all("*", (c) => c.text("mode supabase belum diimplementasikan", 501));
    return app;
  }

  const projects = new ProjectModel(db.sqlite);
  const labels = new LabelModel(db.sqlite);

  /**
   * Render daftar dokumen. Dipakai dua halaman berbeda:
   * - /studio/documents → dokumen MILIK SENDIRI (semua peran, termasuk admin)
   * - /studio/posts     → SEMUA dokumen (khusus admin)
   */
  const renderList = (c: Context, mode: "own" | "all") => {
    const user = currentUser(c);
    const admin = mode === "all";
    const scope = admin ? null : (user?.id ?? "__none__");
    const raw = c.req.query("status");
    const status: Status =
      raw === "archived" ? "archived" : raw === "trashed" ? "trashed" : "published";
    const labelSlug = c.req.query("label") || undefined;
    const q = (c.req.query("q") ?? "").trim();

    const filter = { status, uploaderId: scope, labelSlug, q };
    const pagination = buildPagination({
      pageRaw: c.req.query("page"),
      perRaw: c.req.query("per"),
      total: projects.count(filter),
      baseUrl: admin ? "/studio/posts" : "/studio/documents",
      params: { status: status === "published" ? undefined : status, label: labelSlug, q },
    });

    const documents = projects
      .search({ ...filter, limit: pagination.per, offset: pageOffset(pagination) })
      .map((d) => ({ ...d, missing: !existsSync(d.pdf_path) }));

    return view(c, "studio/documents/index", {
      pagination,
      q,
      params: { status: status === "published" ? "" : status, label: labelSlug ?? "", q },
      mode,
      basePath: admin ? "/studio/posts" : "/studio/documents",
      documents,
      status,
      stats: projects.stats(scope),
      isAdmin: isAdmin(user),
      allLabels: labels.listWithCount(),
      // Peta label per dokumen untuk dialog "atur label".
      labelMap: labels.idsForMany(documents.map((d) => d.id)),
      activeLabel: labelSlug ?? "",
    });
  };

  // GET /studio/documents — dokumen milik sendiri + tab status
  app.get("/documents", requireAuth(db), (c) => renderList(c, "own"));

  // GET /studio/posts — semua dokumen dari semua akun (khusus admin)
  app.get("/posts", requireAdmin(db), (c) => renderList(c, "all"));

  // POST /studio/documents — upload PDF
  app.post("/documents", requireAuth(db), async (c) => {
    const body = await c.req.parseBody();
    const title = String(body.title ?? "").trim() || "Untitled";
    const file = body.pdf;
    const uploaderId = (c.get("userId" as never) as string | undefined) ?? null;

    if (!(file instanceof File)) {
      flashError(c, "Pilih file PDF untuk di-upload.");
      return redirect(c, "/studio/documents");
    }
    const isPdf =
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      flashError(c, "Hanya file PDF yang diizinkan.");
      return redirect(c, "/studio/documents");
    }
    if (file.size > MAX_PDF_SIZE) {
      flashError(c, "Ukuran PDF maksimal 50MB.");
      return redirect(c, "/studio/documents");
    }

    const id = randomUUID();
    const pdfPath = `${UPLOAD_DIR}/${id}.pdf`;
    await Bun.write(pdfPath, file);
    if (!existsSync(pdfPath)) {
      flashError(c, "Gagal menyimpan file PDF di server. Coba lagi.");
      return redirect(c, "/studio/documents");
    }
    try {
      projects.create(title, pdfPath, id, uploaderId);
    } catch {
      // Jangan tinggalkan file orphan kalau insert DB gagal.
      try {
        unlinkSync(pdfPath);
      } catch {}
      flashError(c, "Gagal menyimpan data dokumen. Coba lagi.");
      return redirect(c, "/studio/documents");
    }
    flashSuccess(c, `Dokumen "${title}" berhasil di-upload.`);
    return redirect(c, "/studio/documents");
  });

  // GET /studio/documents/trash — daftar dokumen di trash
  app.get("/documents/trash", requireAuth(db), (c) => {
    const user = currentUser(c);
    const scope = isAdmin(user) ? null : (user?.id ?? "__none__");
    const documents = projects
      .listTrashed(scope)
      .map((d) => ({ ...d, missing: !existsSync(d.pdf_path) }));
    return view(c, "studio/documents/trash", {
      documents,
      stats: projects.stats(scope),
    });
  });

  // POST /studio/documents/:id/archive — arsipkan (sembunyi dari publik, bukan hapus)
  app.post("/documents/:id/archive", requireAuth(db), (c) => {
    const user = currentUser(c);
    const doc = projects.findById(c.req.param("id") ?? "");
    if (!doc) {
      flashError(c, "Dokumen tidak ditemukan.");
      return redirect(c, "/studio/documents");
    }
    if (!canManage(user, doc.uploader_id)) {
      flashError(c, "Kamu tidak berhak mengubah dokumen ini.");
      return redirect(c, "/studio/documents");
    }
    if (doc.status !== "published") {
      flashError(c, "Hanya dokumen terbit yang bisa diarsipkan.");
      return redirect(c, "/studio/documents");
    }
    projects.archive(doc.id);
    flashSuccess(c, `Dokumen "${doc.title}" diarsipkan.`);
    return redirect(c, "/studio/documents");
  });

  // POST /studio/documents/:id/publish — terbitkan lagi dari arsip
  app.post("/documents/:id/publish", requireAuth(db), (c) => {
    const user = currentUser(c);
    const doc = projects.findById(c.req.param("id") ?? "");
    if (!doc) {
      flashError(c, "Dokumen tidak ditemukan.");
      return redirect(c, "/studio/documents?status=archived");
    }
    if (!canManage(user, doc.uploader_id)) {
      flashError(c, "Kamu tidak berhak mengubah dokumen ini.");
      return redirect(c, "/studio/documents?status=archived");
    }
    if (doc.status !== "archived") {
      flashError(c, "Dokumen ini tidak sedang diarsipkan.");
      return redirect(c, "/studio/documents?status=archived");
    }
    projects.publish(doc.id);
    flashSuccess(c, `Dokumen "${doc.title}" kembali terbit.`);
    return redirect(c, "/studio/documents?status=archived");
  });

  // POST /studio/documents/:id/delete — soft delete (masuk trash). Hard delete
  // TIDAK lewat sini — wajib lewat /hard-delete eksplisit.
  app.post("/documents/:id/delete", requireAuth(db), (c) =>
    softDelete(c, projects, currentUser(c))
  );

  // POST /studio/documents/:id/hard-delete — hard delete permanen (dari trash)
  app.post("/documents/:id/hard-delete", requireAuth(db), (c) =>
    hardDelete(c, projects, currentUser(c))
  );

  // POST /studio/documents/:id/trash-and-delete — dari popup halaman utama:
  // pindahkan ke trash lalu hapus permanen dalam satu aksi eksplisit.
  app.post("/documents/:id/trash-and-delete", requireAuth(db), (c) =>
    hardDelete(c, projects, currentUser(c), { allowActive: true })
  );

  // POST /studio/documents/:id/restore — restore dari trash
  app.post("/documents/:id/restore", requireAuth(db), (c) => {
    const id = c.req.param("id") ?? "";
    const doc = projects.findById(id);
    if (!doc || doc.status !== "trashed") {
      flashError(c, "Dokumen tidak ditemukan di trash.");
      return redirect(c, "/studio/documents/trash");
    }
    if (!canManage(currentUser(c), doc.uploader_id)) {
      flashError(c, "Kamu tidak berhak memulihkan dokumen ini.");
      return redirect(c, "/studio/documents/trash");
    }
    projects.restore(id);
    if (existsSync(doc.pdf_path)) {
      flashSuccess(c, `Dokumen "${doc.title}" dipulihkan.`);
    } else {
      flashError(
        c,
        `Dokumen "${doc.title}" dipulihkan, tetapi file PDF-nya tidak ditemukan di server.`
      );
    }
    return redirect(c, "/studio/documents/trash");
  });

  return app;
}

/** Soft delete: pindahkan ke trash. File PDF tetap di disk. */
function softDelete(c: Context, projects: ProjectModel, user: PublicUser | null) {
  const id = c.req.param("id") ?? "";
  const doc = projects.findById(id);
  if (!doc) {
    flashError(c, "Dokumen tidak ditemukan.");
    return redirect(c, "/studio/documents");
  }
  if (!canManage(user, doc.uploader_id)) {
    flashError(c, "Kamu tidak berhak menghapus dokumen ini.");
    return redirect(c, "/studio/documents");
  }
  if (doc.status === "trashed") {
    flashError(c, "Dokumen sudah ada di trash.");
    return redirect(c, "/studio/documents");
  }
  projects.softDelete(id);
  flashSuccess(c, `Dokumen "${doc.title}" dipindahkan ke trash.`);
  return redirect(c, "/studio/documents");
}

/** Hard delete: hapus baris DB + file permanen. Default hanya dari trash. */
function hardDelete(
  c: Context,
  projects: ProjectModel,
  user: PublicUser | null,
  opts: { allowActive?: boolean } = {}
) {
  const id = c.req.param("id") ?? "";
  const doc = projects.findById(id);
  if (!doc) {
    flashError(c, "Dokumen tidak ditemukan.");
    return redirect(c, "/studio/documents/trash");
  }
  if (!canManage(user, doc.uploader_id)) {
    flashError(c, "Kamu tidak berhak menghapus dokumen ini.");
    return redirect(c, "/studio/documents");
  }
  if (doc.status !== "trashed" && !opts.allowActive) {
    flashError(c, "Dokumen belum di trash. Pindahkan ke trash dulu.");
    return redirect(c, "/studio/documents");
  }
  const fromTrash = doc.status === "trashed";
  // Hapus baris dulu, lalu file. File orphan di-swallow (bukan kegagalan data).
  projects.delete(id);
  try {
    unlinkSync(doc.pdf_path);
  } catch {
    // file sudah tidak ada — abaikan
  }
  flashSuccess(c, `Dokumen "${doc.title}" dihapus permanen.`);
  return redirect(c, fromTrash ? "/studio/documents/trash" : "/studio/documents");
}
