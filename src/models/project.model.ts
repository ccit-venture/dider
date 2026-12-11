import { randomUUID } from "crypto";
import type { DbAdapter } from "../db/types";
import { slugify } from "../lib/slug";

/** Status dokumen — satu-satunya penentu tampil/tidaknya dokumen. */
export type Status = "published" | "archived" | "trashed";

export type Project = {
  id: string;
  title: string;
  slug: string;
  pdf_path: string;
  category: string;
  status: Status;
  views: number;
  uploader_id: string | null;
  created_at: string;
  updated_at: string;
  archived_at: string | null;
  deleted_at: string | null;
  labels: string | null;
};

export type ProjectSummary = Pick<
  Project,
  | "id" | "title" | "slug" | "pdf_path" | "category" | "status" | "views" | "uploader_id"
  | "created_at" | "updated_at" | "archived_at" | "deleted_at"
> & {
  /** Nama tampilan uploader (full_name atau username). NULL kalau data lama. */
  uploader: string | null;
  /** Nama-nama label dipisah "||" (GROUP_CONCAT); NULL kalau belum ada. */
  labels: string | null;
};

/** Urutan rak buku: 'latest' = terbaru, 'popular' = paling banyak dibaca. */
export type ShelfSort = "latest" | "popular";

/** Urutan di studio: tambah 'oldest' & 'trashed'. */
export type SortKey = ShelfSort | "oldest" | "trashed";

/** Opsi filter/pencarian dokumen (dipakai search() & count()). */
export type SearchOptions = {
  sort?: SortKey;
  q?: string;
  status?: Status;
  uploaderId?: string | null;
  /** Slug label; hanya dokumen berlabel ini yang diambil. */
  labelSlug?: string;
  limit?: number;
  offset?: number;
};

const SHELF_SELECT = `
  SELECT p.id, p.title, p.slug, p.pdf_path, p.category, p.status, p.views, p.uploader_id,
         p.created_at, p.updated_at, p.archived_at, p.deleted_at,
         COALESCE(u.full_name, u.username) AS uploader,
         (SELECT GROUP_CONCAT(l.title, '||')
            FROM project_labels pl JOIN labels l ON l.id = pl.label_id
           WHERE pl.project_id = p.id) AS labels
  FROM projects p
  LEFT JOIN users u ON u.id = p.uploader_id
`;

/** Model: tabel projects — dokumen PDF yang di-upload. */
export class ProjectModel {
  constructor(private db: DbAdapter) {}

  /** Daftar dokumen terbit (default), terbaru dulu. */
  async list(): Promise<ProjectSummary[]> {
    return this.search({ status: "published" });
  }

  /** Daftar dokumen terbit milik satu user (dipakai contributor). */
  async listByUploader(uploaderId: string): Promise<ProjectSummary[]> {
    return this.search({ status: "published", uploaderId });
  }

  /**
   * Ringkasan untuk dashboard studio, dihitung per status.
   * uploaderId opsional — contributor hanya melihat angkanya sendiri.
   */
  async stats(uploaderId?: string | null): Promise<{
    published: number;
    archived: number;
    trashed: number;
    views: number;
  }> {
    const scope = uploaderId ? " AND uploader_id = ?" : "";
    const params = uploaderId ? [uploaderId] : [];
    const rows = await this.db
      .prepare(`SELECT status, COUNT(*) AS c FROM projects WHERE 1=1${scope} GROUP BY status`)
      .bind(...params)
      .all<{ status: Status; c: number }>();
    const byStatus = { published: 0, archived: 0, trashed: 0 } as Record<Status, number>;
    for (const r of rows) byStatus[r.status] = r.c;
    const views = await this.db
      .prepare(
        `SELECT COALESCE(SUM(views), 0) AS v FROM projects WHERE status = 'published'${scope}`
      )
      .bind(...params)
      .first<{ v: number }>();
    return {
      published: byStatus.published ?? 0,
      archived: byStatus.archived ?? 0,
      trashed: byStatus.trashed ?? 0,
      views: views?.v ?? 0,
    };
  }

  /** Dokumen terbaru, dibatasi limit (untuk dashboard). */
  async recent(limit = 5, uploaderId?: string | null): Promise<ProjectSummary[]> {
    return this.search({ status: "published", uploaderId, limit });
  }

  /** Daftar dokumen untuk rak: sort 'latest' (terbaru) atau 'popular' (paling dibaca). */
  async listShelf(sort: ShelfSort = "latest"): Promise<ProjectSummary[]> {
    return this.search({ sort });
  }

  /** WHERE + parameter bersama untuk search() dan count(). */
  private filter(opts: SearchOptions): { where: string; params: (string | number)[] } {
    // Default 'published' (fail-closed): query publik tidak boleh bocor arsip/trash.
    const status = opts.status ?? "published";
    const q = (opts.q ?? "").trim();

    let where = "p.status = ?";
    const params: (string | number)[] = [status];
    if (opts.uploaderId) {
      where += " AND p.uploader_id = ?";
      params.push(opts.uploaderId);
    }
    if (opts.labelSlug) {
      where +=
        " AND p.id IN (SELECT pl.project_id FROM project_labels pl JOIN labels l ON l.id = pl.label_id WHERE l.slug = ?)";
      params.push(opts.labelSlug);
    }
    if (q) {
      where += " AND (p.title LIKE ? OR COALESCE(u.full_name, u.username) LIKE ?)";
      const like = `%${q}%`;
      params.push(like, like);
    }
    return { where, params };
  }

  async search(opts: SearchOptions = {}): Promise<ProjectSummary[]> {
    const sort = opts.sort ?? "latest";
    let orderBy = "p.updated_at DESC";
    if (sort === "popular") orderBy = "p.views DESC, p.updated_at DESC";
    else if (sort === "oldest") orderBy = "p.created_at ASC";
    else if (sort === "trashed") orderBy = "p.deleted_at DESC";

    const { where, params } = this.filter(opts);
    let sql = `${SHELF_SELECT} WHERE ${where} ORDER BY ${orderBy}`;
    if (opts.limit && opts.limit > 0) {
      sql += " LIMIT ? OFFSET ?";
      params.push(opts.limit, opts.offset ?? 0);
    }
    return this.db
      .prepare(sql)
      .bind(...params)
      .all<ProjectSummary>();
  }

  /** Jumlah dokumen yang cocok dengan filter (untuk pagination). */
  async count(opts: SearchOptions = {}): Promise<number> {
    const { where, params } = this.filter(opts);
    const row = await this.db
      .prepare(
        `SELECT COUNT(*) AS c FROM projects p LEFT JOIN users u ON u.id = p.uploader_id WHERE ${where}`
      )
      .bind(...params)
      .first<{ c: number }>();
    return row?.c ?? 0;
  }

  /** Daftar dokumen di trash, terbaru di-trash dulu. */
  async listTrashed(uploaderId?: string | null): Promise<ProjectSummary[]> {
    return this.search({ status: "trashed", uploaderId, sort: "trashed" });
  }

  /** Ambil satu dokumen lengkap (termasuk yang di-trash + nama uploader). */
  async findById(id: string): Promise<(Project & { uploader: string | null }) | null> {
    return this.db
      .prepare(`${SHELF_SELECT} WHERE p.id = ?`)
      .bind(id)
      .first<Project & { uploader: string | null }>();
  }

  /** Ambil dokumen lewat slug publik (/read/:slug). */
  async findBySlug(slug: string): Promise<(Project & { uploader: string | null }) | null> {
    return this.db
      .prepare(`${SHELF_SELECT} WHERE p.slug = ?`)
      .bind(slug)
      .first<Project & { uploader: string | null }>();
  }

  /** Slug unik untuk judul baru; tambah akhiran angka kalau sudah dipakai. */
  async uniqueSlug(title: string): Promise<string> {
    const base = slugify(title);
    let slug = base;
    let n = 2;
    while (
      await this.db.prepare("SELECT 1 AS x FROM projects WHERE slug = ?").bind(slug).first<{
        x: number;
      }>()
    ) {
      slug = `${base}-${n++}`;
    }
    return slug;
  }

  /** Simpan dokumen baru (file sudah disimpan lewat Storage), return id. */
  async create(
    title: string,
    pdfPath: string,
    id: string = randomUUID(),
    uploaderId: string | null = null
  ): Promise<string> {
    await this.db
      .prepare(
        "INSERT INTO projects (id, title, slug, pdf_path, category, uploader_id) VALUES (?, ?, ?, ?, 'latest', ?)"
      )
      .bind(id, title, await this.uniqueSlug(title), pdfPath, uploaderId)
      .run();
    return id;
  }

  /** Tambah hitungan tampil (dipanggil saat dokumen dibuka di reader). */
  async incrementViews(id: string): Promise<void> {
    await this.db.prepare("UPDATE projects SET views = views + 1 WHERE id = ?").bind(id).run();
  }

  /**
   * Arsipkan: sembunyikan dari publik tanpa menghapus.
   * archived_at disimpan sebagai jejak waktu (dipakai juga saat restore).
   */
  async archive(id: string): Promise<void> {
    await this.db
      .prepare(
        "UPDATE projects SET status = 'archived', archived_at = datetime('now'), updated_at = datetime('now') WHERE id = ? AND status = 'published'"
      )
      .bind(id)
      .run();
  }

  /** Terbitkan lagi dari arsip. */
  async publish(id: string): Promise<void> {
    await this.db
      .prepare(
        "UPDATE projects SET status = 'published', archived_at = NULL, updated_at = datetime('now') WHERE id = ? AND status = 'archived'"
      )
      .bind(id)
      .run();
  }

  /** Soft delete (masuk trash). archived_at DIBIARKAN agar restore tahu tujuan. */
  async softDelete(id: string): Promise<void> {
    await this.db
      .prepare(
        "UPDATE projects SET status = 'trashed', deleted_at = datetime('now'), updated_at = datetime('now') WHERE id = ? AND status != 'trashed'"
      )
      .bind(id)
      .run();
  }

  /** Restore dari trash → kembali ke 'archived' bila sebelumnya diarsipkan. */
  async restore(id: string): Promise<void> {
    await this.db
      .prepare(
        "UPDATE projects SET status = CASE WHEN archived_at IS NOT NULL THEN 'archived' ELSE 'published' END, deleted_at = NULL, updated_at = datetime('now') WHERE id = ? AND status = 'trashed'"
      )
      .bind(id)
      .run();
  }

  /** Hard delete: hapus baris permanen (file dihapus oleh controller). */
  async delete(id: string): Promise<void> {
    await this.db.prepare("DELETE FROM projects WHERE id = ?").bind(id).run();
  }
}
