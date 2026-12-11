import { randomUUID } from "crypto";
import type { DbAdapter } from "../db/types";

const SESSION_TTL_DAYS = 7;

/** Model: tabel sessions — session cookie (berlaku 7 hari). */
export class SessionModel {
  constructor(private db: DbAdapter) {}

  /** Buat session baru, return sid. Sekalian bersihkan session kedaluwarsa. */
  async create(userId: string): Promise<string> {
    await this.db
      .prepare(
        `DELETE FROM sessions WHERE created_at <= datetime('now', '-${SESSION_TTL_DAYS} days')`
      )
      .run();
    const sid = randomUUID();
    await this.db
      .prepare("INSERT INTO sessions (id, user_id) VALUES (?, ?)")
      .bind(sid, userId)
      .run();
    return sid;
  }

  /** Cari userId dari sid; null kalau tidak ada atau sudah kedaluwarsa. */
  async findBySid(sid: string): Promise<string | null> {
    const row = await this.db
      .prepare(
        `SELECT user_id FROM sessions WHERE id = ? AND created_at > datetime('now', '-${SESSION_TTL_DAYS} days')`
      )
      .bind(sid)
      .first<{ user_id: string }>();
    return row?.user_id ?? null;
  }

  /** Hapus session (logout). */
  async delete(sid: string): Promise<void> {
    await this.db.prepare("DELETE FROM sessions WHERE id = ?").bind(sid).run();
  }
}
