import { randomUUID } from "crypto";
import type { DbAdapter } from "../db/types";
import { hashPassword, verifyPassword } from "../lib/password";

/** Peran user: 'admin' = internal CCIT, 'contributor' = pengunggah biasa. */
export type Role = "admin" | "contributor";

/** Opsi daftar akun (pencarian, filter peran, pagination). */
export type UserListOptions = {
  q?: string;
  role?: Role | "all";
  limit?: number;
  offset?: number;
};

export type PublicUser = {
  id: string;
  username: string;
  full_name: string | null;
  role: Role;
  created_at: string;
};

/** Model: tabel users — auth aplikasi. */
export class UserModel {
  constructor(private db: DbAdapter) {}

  /** Cari user lengkap (termasuk password_hash) by username — untuk login. */
  async findByUsername(username: string) {
    return this.db
      .prepare("SELECT id, username, password_hash FROM users WHERE username = ?")
      .bind(username)
      .first<{ id: string; username: string; password_hash: string }>();
  }

  /** Ambil data publik user by id (tanpa password). */
  async findPublic(id: string): Promise<PublicUser | null> {
    return this.db
      .prepare("SELECT id, username, full_name, role, created_at FROM users WHERE id = ?")
      .bind(id)
      .first<PublicUser>();
  }

  /** Register: hash password, simpan user, return id. */
  async create(username: string, password: string, fullName?: string): Promise<string> {
    const id = randomUUID();
    const hash = await hashPassword(password);
    // User pertama otomatis admin supaya selalu ada yang bisa mengelola.
    const row = await this.db.prepare("SELECT COUNT(*) AS c FROM users").first<{ c: number }>();
    const role: Role = (row?.c ?? 0) === 0 ? "admin" : "contributor";
    await this.db
      .prepare(
        "INSERT INTO users (id, username, full_name, password_hash, role) VALUES (?, ?, ?, ?, ?)"
      )
      .bind(id, username, fullName ?? null, hash, role)
      .run();
    return id;
  }

  /** Verifikasi login: return userId kalau password benar, null kalau salah. */
  async verifyPassword(username: string, password: string): Promise<string | null> {
    const row = await this.findByUsername(username);
    if (!row) return null;
    const ok = await verifyPassword(password, row.password_hash);
    return ok ? row.id : null;
  }

  /** WHERE + parameter bersama untuk list() dan count(). */
  private filter(opts: UserListOptions): { where: string; params: string[] } {
    const q = (opts.q ?? "").trim();
    const parts = ["1=1"];
    const params: string[] = [];
    if (q) {
      parts.push("(u.username LIKE ? OR u.full_name LIKE ?)");
      params.push(`%${q}%`, `%${q}%`);
    }
    if (opts.role === "admin" || opts.role === "contributor") {
      parts.push("u.role = ?");
      params.push(opts.role);
    }
    return { where: parts.join(" AND "), params };
  }

  /** Daftar akun + jumlah dokumennya (khusus admin), dengan pencarian & pagination. */
  async list(
    opts: UserListOptions = {}
  ): Promise<(PublicUser & { document_count: number })[]> {
    const { where, params } = this.filter(opts);
    let sql = `SELECT u.id, u.username, u.full_name, u.role, u.created_at,
                      (SELECT COUNT(*) FROM projects p
                        WHERE p.uploader_id = u.id AND p.status != 'trashed') AS document_count
                 FROM users u
                WHERE ${where}
                ORDER BY u.role = 'admin' DESC, u.username COLLATE NOCASE ASC`;
    if (opts.limit && opts.limit > 0) {
      sql += " LIMIT ? OFFSET ?";
      params.push(String(opts.limit), String(opts.offset ?? 0));
    }
    return this.db
      .prepare(sql)
      .bind(...params)
      .all<PublicUser & { document_count: number }>();
  }

  /** Jumlah akun yang cocok filter (untuk pagination). */
  async count(opts: UserListOptions = {}): Promise<number> {
    const { where, params } = this.filter(opts);
    const row = await this.db
      .prepare(`SELECT COUNT(*) AS c FROM users u WHERE ${where}`)
      .bind(...params)
      .first<{ c: number }>();
    return row?.c ?? 0;
  }

  /** Jumlah akun per peran (tanpa filter), untuk ringkasan di halaman akun. */
  async countByRole(): Promise<{ admin: number; contributor: number }> {
    const rows = await this.db
      .prepare("SELECT role, COUNT(*) AS c FROM users GROUP BY role")
      .all<{ role: Role; c: number }>();
    const result = { admin: 0, contributor: 0 };
    for (const r of rows) result[r.role] = r.c;
    return result;
  }

  async countAdmins(): Promise<number> {
    const row = await this.db
      .prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'admin'")
      .first<{ c: number }>();
    return row?.c ?? 0;
  }

  /** Ubah peran user. Return false kalau user tidak ada. */
  async setRole(id: string, role: Role): Promise<boolean> {
    const res = await this.db
      .prepare("UPDATE users SET role = ? WHERE id = ?")
      .bind(role, id)
      .run();
    return res.changes > 0;
  }

  /** Reset password oleh admin. Return false kalau user tidak ada. */
  async setPassword(id: string, password: string): Promise<boolean> {
    const hash = await hashPassword(password);
    const res = await this.db
      .prepare("UPDATE users SET password_hash = ? WHERE id = ?")
      .bind(hash, id)
      .run();
    return res.changes > 0;
  }
}
