import { describe, expect, test } from "bun:test";
import type { Database } from "bun:sqlite";
import { d1Adapter } from "../src/db/d1";
import { ProjectModel } from "../src/models/project.model";
import { UserModel } from "../src/models/user.model";
import { createTestDb } from "./helpers";
import type { D1Database, D1PreparedStatement, D1Result } from "../src/lib/cf-types";

/**
 * D1 palsu di atas bun:sqlite. Tujuannya bukan menguji D1 asli, tapi memastikan
 * adapter D1 memetakan API (bind/first/all/run) dengan benar, sehingga model
 * berperilaku sama persis di Workers seperti di Bun.
 */
class FakeD1Statement implements D1PreparedStatement {
  constructor(
    private readonly db: Database,
    private readonly sql: string,
    private readonly params: unknown[] = []
  ) {}

  bind(...values: unknown[]): D1PreparedStatement {
    return new FakeD1Statement(this.db, this.sql, values);
  }

  async first<T = unknown>(): Promise<T | null> {
    const row = this.db.query(this.sql).get(...(this.params as never[]));
    return (row ?? null) as T | null;
  }

  async all<T = unknown>(): Promise<D1Result<T>> {
    return {
      results: this.db.query(this.sql).all(...(this.params as never[])) as T[],
      success: true,
    };
  }

  async run<T = unknown>(): Promise<D1Result<T>> {
    const res = this.db.query(this.sql).run(...(this.params as never[]));
    return { success: true, meta: { changes: res.changes } };
  }
}

class FakeD1 implements D1Database {
  constructor(private readonly db: Database) {}
  prepare(sql: string): D1PreparedStatement {
    return new FakeD1Statement(this.db, sql);
  }
}

describe("Adapter D1", () => {
  test("ProjectModel jalan di atas D1 (create, findById, list)", async () => {
    const projects = new ProjectModel(d1Adapter(new FakeD1(createTestDb())));

    const id = await projects.create("Majalah D1", "uploads/a.pdf");
    const doc = await projects.findById(id);
    expect(doc?.title).toBe("Majalah D1");
    expect(doc?.slug).toBe("majalah-d1");

    await projects.incrementViews(id);
    expect((await projects.findById(id))?.views).toBe(1);
    expect((await projects.list()).map((d) => d.id)).toEqual([id]);
  });

  test("run() meneruskan meta.changes → setRole false untuk id tidak ada", async () => {
    const users = new UserModel(d1Adapter(new FakeD1(createTestDb())));

    const id = await users.create("admin", "rahasia123");
    expect(await users.setRole(id, "contributor")).toBe(true);
    expect(await users.setRole("id-ngasal", "admin")).toBe(false);
  });

  test("query agregat lewat first() (stats) mengembalikan angka", async () => {
    const projects = new ProjectModel(d1Adapter(new FakeD1(createTestDb())));
    const a = await projects.create("A", "uploads/a.pdf");
    await projects.create("B", "uploads/b.pdf");
    await projects.archive(a);

    expect(await projects.stats()).toEqual({
      published: 1,
      archived: 1,
      trashed: 0,
      views: 0,
    });
  });
});
