import type { DbAdapter, DbStatement } from "./types";
import type { D1Database, D1PreparedStatement } from "../lib/cf-types";

/**
 * Adapter Cloudflare D1.
 *
 * Catatan penting:
 * - D1 tidak punya `exec()` multi-statement → skema dijalankan lewat file
 *   migrasi (`migrations/0001_init.sql`) memakai `wrangler d1 execute`.
 * - Tidak ada `PRAGMA journal_mode`/`foreign_keys`; jangan bergantung pada
 *   `ON DELETE CASCADE` untuk konsistensi data.
 */
class D1Statement implements DbStatement {
  constructor(private readonly stmt: D1PreparedStatement) {}

  bind(...values: unknown[]): DbStatement {
    return new D1Statement(this.stmt.bind(...values));
  }

  async first<T = unknown>(): Promise<T | null> {
    return (await this.stmt.first<T>()) ?? null;
  }

  async all<T = unknown>(): Promise<T[]> {
    const res = await this.stmt.all<T>();
    return res.results ?? [];
  }

  async run(): Promise<{ changes: number }> {
    const res = await this.stmt.run();
    return { changes: res.meta?.changes ?? 0 };
  }
}

export function d1Adapter(db: D1Database): DbAdapter {
  return { prepare: (sql) => new D1Statement(db.prepare(sql)) };
}
