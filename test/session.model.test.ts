import { describe, expect, test } from "bun:test";
import { SessionModel } from "../src/models/session.model";
import { createTestDb, testAdapter } from "./helpers";

describe("SessionModel", () => {
  test("create lalu findBySid mengembalikan userId", async () => {
    const db = createTestDb();
    const sessions = new SessionModel(testAdapter(db));

    const sid = await sessions.create("user-1");
    expect(await sessions.findBySid(sid)).toBe("user-1");
  });

  test("findBySid mengembalikan null untuk sid tidak dikenal", async () => {
    const db = createTestDb();
    const sessions = new SessionModel(testAdapter(db));

    expect(await sessions.findBySid("sid-ngasal")).toBeNull();
  });

  test("delete menghapus session", async () => {
    const db = createTestDb();
    const sessions = new SessionModel(testAdapter(db));

    const sid = await sessions.create("user-1");
    await sessions.delete(sid);
    expect(await sessions.findBySid(sid)).toBeNull();
  });

  test("session kedaluwarsa (>7 hari) → findBySid null", async () => {
    const db = createTestDb();
    const sessions = new SessionModel(testAdapter(db));

    const sid = await sessions.create("user-1");
    db.query("UPDATE sessions SET created_at = datetime('now', '-8 days') WHERE id = ?").run(sid);
    expect(await sessions.findBySid(sid)).toBeNull();
  });

  test("create membersihkan session kedaluwarsa", async () => {
    const db = createTestDb();
    const sessions = new SessionModel(testAdapter(db));

    const lama = await sessions.create("user-1");
    db.query("UPDATE sessions SET created_at = datetime('now', '-8 days') WHERE id = ?").run(lama);
    await sessions.create("user-2");

    const sisa = db.query("SELECT id FROM sessions").all() as { id: string }[];
    expect(sisa.map((s) => s.id)).not.toContain(lama);
  });
});
