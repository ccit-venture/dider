import { randomUUID } from "crypto";
import type { DbAdapter } from "../db/types";
import { slugify } from "../lib/slug";

export type Label = {
  id: string;
  title: string;
  slug: string;
  created_at: string;
};

export type LabelWithCount = Label & {
  /** Jumlah dokumen terbit yang memakai label ini. */
  total: number;
};

/** Model: tabel labels & project_labels — label terkurasi untuk dokumen. */
export class LabelModel {
  constructor(private db: DbAdapter) {}

  /** Label beserta jumlah dokumen terbit yang memakainya (search + pagination). */
  async listWithCount(
    opts: { q?: string; limit?: number; offset?: number } = {}
  ): Promise<LabelWithCount[]> {
    const q = (opts.q ?? "").trim();
    const params: (string | number)[] = [];
    let where = "1=1";
    if (q) {
      where = "l.title LIKE ?";
      params.push(`%${q}%`);
    }
    let sql = `SELECT l.id, l.title, l.slug, l.created_at,
                      (SELECT COUNT(*) FROM project_labels pl
                         JOIN projects p ON p.id = pl.project_id
                        WHERE pl.label_id = l.id AND p.status = 'published') AS total
                 FROM labels l
                WHERE ${where}
                ORDER BY l.title COLLATE NOCASE ASC`;
    if (opts.limit && opts.limit > 0) {
      sql += " LIMIT ? OFFSET ?";
      params.push(opts.limit, opts.offset ?? 0);
    }
    return this.db
      .prepare(sql)
      .bind(...params)
      .all<LabelWithCount>();
  }

  /** Jumlah label yang cocok pencarian (untuk pagination). */
  async count(opts: { q?: string } = {}): Promise<number> {
    const q = (opts.q ?? "").trim();
    const params: string[] = [];
    let where = "1=1";
    if (q) {
      where = "title LIKE ?";
      params.push(`%${q}%`);
    }
    const row = await this.db
      .prepare(`SELECT COUNT(*) AS c FROM labels WHERE ${where}`)
      .bind(...params)
      .first<{ c: number }>();
    return row?.c ?? 0;
  }

  async findBySlug(slug: string): Promise<Label | null> {
    return this.db
      .prepare("SELECT id, title, slug, created_at FROM labels WHERE slug = ?")
      .bind(slug)
      .first<Label>();
  }

  /** Buat label baru. Return null kalau nama sudah dipakai (case-insensitive). */
  async create(title: string): Promise<Label | null> {
    const clean = title.trim();
    if (!clean) return null;

    const slug = slugify(clean);
    const exists = await this.db
      .prepare("SELECT 1 AS x FROM labels WHERE title = ? COLLATE NOCASE OR slug = ?")
      .bind(clean, slug)
      .first<{ x: number }>();
    if (exists) return null;

    const id = randomUUID();
    await this.db
      .prepare("INSERT INTO labels (id, title, slug) VALUES (?, ?, ?)")
      .bind(id, clean, slug)
      .run();
    return this.db
      .prepare("SELECT id, title, slug, created_at FROM labels WHERE id = ?")
      .bind(id)
      .first<Label>();
  }

  /** Hapus label beserta relasinya ke dokumen (dokumen tetap utuh). */
  async delete(id: string): Promise<void> {
    await this.db.prepare("DELETE FROM project_labels WHERE label_id = ?").bind(id).run();
    await this.db.prepare("DELETE FROM labels WHERE id = ?").bind(id).run();
  }

  /** Id label yang menempel pada satu dokumen. */
  async idsFor(projectId: string): Promise<string[]> {
    const rows = await this.db
      .prepare("SELECT label_id FROM project_labels WHERE project_id = ?")
      .bind(projectId)
      .all<{ label_id: string }>();
    return rows.map((r) => r.label_id);
  }

  /** Peta projectId -> Set(labelId) dalam satu query (hindari N+1). */
  async idsForMany(projectIds: string[]): Promise<Map<string, Set<string>>> {
    const map = new Map<string, Set<string>>();
    if (projectIds.length === 0) return map;
    const placeholders = projectIds.map(() => "?").join(",");
    const rows = await this.db
      .prepare(`SELECT project_id, label_id FROM project_labels WHERE project_id IN (${placeholders})`)
      .bind(...projectIds)
      .all<{ project_id: string; label_id: string }>();
    for (const r of rows) {
      if (!map.has(r.project_id)) map.set(r.project_id, new Set());
      map.get(r.project_id)!.add(r.label_id);
    }
    return map;
  }

  /** Ganti seluruh label sebuah dokumen dengan daftar id yang diberikan. */
  async setFor(projectId: string, labelIds: string[]): Promise<void> {
    await this.db.prepare("DELETE FROM project_labels WHERE project_id = ?").bind(projectId).run();
    for (const labelId of labelIds) {
      await this.db
        .prepare("INSERT OR IGNORE INTO project_labels (project_id, label_id) VALUES (?, ?)")
        .bind(projectId, labelId)
        .run();
    }
  }
}
