import type { Database } from "bun:sqlite";
import type { DbAdapter, DbStatement } from "./types";

/**
 * Adapter `bun:sqlite` — dipakai server Bun (dev, Docker) dan test.
 * API-nya dibungkus async agar identik dengan adapter D1.
 */
class BunStatement implements DbStatement {
  constructor(
    private readonly db: Database,
    private readonly sql: string,
    private readonly params: unknown[] = []
  ) {}

  bind(...values: unknown[]): DbStatement {
    return new BunStatement(this.db, this.sql, values);
  }

  async first<T = unknown>(): Promise<T | null> {
    const row = this.db.query(this.sql).get(...(this.params as never[]));
    return (row ?? null) as T | null;
  }

  async all<T = unknown>(): Promise<T[]> {
    return this.db.query(this.sql).all(...(this.params as never[])) as T[];
  }

  async run(): Promise<{ changes: number }> {
    const res = this.db.query(this.sql).run(...(this.params as never[]));
    return { changes: res.changes };
  }
}

export function bunAdapter(db: Database): DbAdapter {
  return { prepare: (sql) => new BunStatement(db, sql) };
}
