import { Hono } from "hono";
import type { Context } from "hono";
import { randomUUID } from "crypto";
import type { Db } from "../db";
import { ProjectModel, type Status } from "../models/project.model";
import { LabelModel } from "../models/label.model";
import type { PublicUser } from "../models/user.model";
import { requireAuth, requireAdmin } from "../middleware/auth.middleware";
import { view, redirect, flashSuccess, flashError } from "../view";
import { buildPagination, pageOffset } from "../lib/pagination";
import type { Storage } from "../lib/storage";

const MAX_PDF_SIZE = 50 * 1024 * 1024; // 50MB
/** Prefix key penyimpanan; URL publik tetap `/uploads/<uuid>.pdf` di dua runtime. */
const UPLOAD_DIR = "uploads";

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
export function projectController(db: Db, storage: Storage) {
  const app = new Hono();

  if (!db.adapter) {
    app.all("*", (c) => c.text("mode supabase belum diimplementasikan", 501));
    return app;
  }

  const projects = new ProjectModel(db.adapter);
  const labels = new LabelModel(db.adapter);

  /** Tandai dokumen yang file PDF-nya hilang di storage. */
  const withMissingFlag = async <T extends { pdf_path: string }>(docs: T[]) => {
    const out: (T & { missing: boolean })[] = [];
    for (const d of docs) out.push({ ...d, missing: !(await storage.exists(d.pdf_path)) });
    return out;
  };

  /**
   * Render daftar dokumen. Dipakai dua halaman berbeda:
   * - /studio/documents → dokumen MILIK SENDIRI (semua peran, termasuk admin)
   * - /studio/posts     → SEMUA dokumen (khusus admin)
   */
  const renderList = async (c: Context, mode: "own" | "all") => {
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
      total: await projects.count(filter),
      baseUrl: admin ? "/studio/posts" : "/studio/documents",
      params: { status: status === "published" ? undefined : status, label: labelSlug, q },
    });

    const rows = await projects.search({
      ...filter,
      limit: pagination.per,
      offset: pageOffset(pagination),
    });
    const documents = await withMissingFlag(rows);

    return view(c, "studio/documents/index", {
      pagination,
      q,
      params: { status: status === "published" ? "" : status, label: labelSlug ?? "", q },
      mode,
      basePath: admin ? "/studio/posts" : "/studio/documents",
      documents,
      status,
      stats: await projects.stats(scope),
      isAdmin: isAdmin(user),
      allLabels: await labels.listWithCount(),
      // Peta label per dokumen untuk dialog "atur label".
      labelMap: await labels.idsForMany(documents.map((d) => d.id)),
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
    // Tolak file yang menyamar sebagai PDF (cek 5 byte pertama: "%PDF-").
    const bytes = await file.arrayBuffer();
    if (!looksLikePdf(bytes)) {
      flashError(c, "File tersebut bukan PDF yang valid.");
      return redirect(c, "/studio/documents");
    }

    const id = randomUUID();
    const pdfPath = `${UPLOAD_DIR}/${id}.pdf`;
    try {
      await storage.put(pdfPath, bytes);
    } catch {
      flashError(c, "Gagal menyimpan file PDF. Coba lagi.");
      return redirect(c, "/studio/documents");
    }
    try {
      await projects.create(title, pdfPath, id, uploaderId);
    } catch {
      // Jangan tinggalkan file orphan kalau insert DB gagal.
      try {
        await storage.delete(pdfPath);
      } catch {}
      flashError(c, "Gagal menyimpan data dokumen. Coba lagi.");
      return redirect(c, "/studio/documents");
    }
    flashSuccess(c, `Dokumen "${title}" berhasil di-upload.`);
    return redirect(c, "/studio/documents");
  });

  // GET /studio/documents/trash — daftar dokumen di trash
  app.get("/documents/trash", requireAuth(db), async (c) => {
    const user = currentUser(c);
    const scope = isAdmin(user) ? null : (user?.id ?? "__none__");
    const documents = await withMissingFlag(await projects.listTrashed(scope));
    return view(c, "studio/documents/trash", {
      documents,
      stats: await projects.stats(scope),
    });
  });

  // POST /studio/documents/:id/archive — arsipkan (sembunyi dari publik, bukan hapus)
  app.post("/documents/:id/archive", requireAuth(db), async (c) => {
    const user = currentUser(c);
    const doc = await projects.findById(c.req.param("id") ?? "");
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
    await projects.archive(doc.id);
    flashSuccess(c, `Dokumen "${doc.title}" diarsipkan.`);
    return redirect(c, "/studio/documents");
  });

  // POST /studio/documents/:id/publish — terbitkan lagi dari arsip
  app.post("/documents/:id/publish", requireAuth(db), async (c) => {
    const user = currentUser(c);
    const doc = await projects.findById(c.req.param("id") ?? "");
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
    await projects.publish(doc.id);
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
    hardDelete(c, projects, storage, currentUser(c))
  );

  // POST /studio/documents/:id/trash-and-delete — dari popup halaman utama:
  // pindahkan ke trash lalu hapus permanen dalam satu aksi eksplisit.
  app.post("/documents/:id/trash-and-delete", requireAuth(db), (c) =>
    hardDelete(c, projects, storage, currentUser(c), { allowActive: true })
  );

  // POST /studio/documents/:id/restore — restore dari trash
  app.post("/documents/:id/restore", requireAuth(db), async (c) => {
    const id = c.req.param("id") ?? "";
    const doc = await projects.findById(id);
    if (!doc || doc.status !== "trashed") {
      flashError(c, "Dokumen tidak ditemukan di trash.");
      return redirect(c, "/studio/documents/trash");
    }
    if (!canManage(currentUser(c), doc.uploader_id)) {
      flashError(c, "Kamu tidak berhak memulihkan dokumen ini.");
      return redirect(c, "/studio/documents/trash");
    }
    await projects.restore(id);
    if (await storage.exists(doc.pdf_path)) {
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

/** Cek magic bytes PDF ("%PDF-"). Mencegah file non-PDF yang di-rename .pdf. */
function looksLikePdf(bytes: ArrayBuffer): boolean {
  if (bytes.byteLength < 5) return false;
  const head = new Uint8Array(bytes, 0, 5);
  return (
    head[0] === 0x25 && // %
    head[1] === 0x50 && // P
    head[2] === 0x44 && // D
    head[3] === 0x46 && // F
    head[4] === 0x2d //    -
  );
}

/** Soft delete: pindahkan ke trash. File PDF tetap tersimpan. */
async function softDelete(c: Context, projects: ProjectModel, user: PublicUser | null) {
  const id = c.req.param("id") ?? "";
  const doc = await projects.findById(id);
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
  await projects.softDelete(id);
  flashSuccess(c, `Dokumen "${doc.title}" dipindahkan ke trash.`);
  return redirect(c, "/studio/documents");
}

/** Hard delete: hapus baris DB + file permanen. Default hanya dari trash. */
async function hardDelete(
  c: Context,
  projects: ProjectModel,
  storage: Storage,
  user: PublicUser | null,
  opts: { allowActive?: boolean } = {}
) {
  const id = c.req.param("id") ?? "";
  const doc = await projects.findById(id);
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
  await projects.delete(id);
  try {
    await storage.delete(doc.pdf_path);
  } catch {
    // file sudah tidak ada — abaikan
  }
  flashSuccess(c, `Dokumen "${doc.title}" dihapus permanen.`);
  return redirect(c, fromTrash ? "/studio/documents/trash" : "/studio/documents");
}
