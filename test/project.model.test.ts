import { describe, expect, test } from "bun:test";
import { ProjectModel } from "../src/models/project.model";
import { UserModel } from "../src/models/user.model";
import { createTestDb, testAdapter } from "./helpers";

describe("ProjectModel", () => {
  test("create → findById", async () => {
    const db = createTestDb();
    const projects = new ProjectModel(testAdapter(db));

    const id = await projects.create("Majalah Angkatan", "uploads/a.pdf");

    const p = await projects.findById(id);
    expect(p?.title).toBe("Majalah Angkatan");
    expect(p?.pdf_path).toBe("uploads/a.pdf");
  });

  test("list mengembalikan ringkasan dokumen", async () => {
    const db = createTestDb();
    const projects = new ProjectModel(testAdapter(db));

    await projects.create("A", "uploads/a.pdf");
    await projects.create("B", "uploads/b.pdf");

    const list = await projects.list();
    expect(list).toHaveLength(2);
    const namaList = list.map((p) => p.title).sort();
    expect(namaList).toEqual(["A", "B"]);
    expect(list.every((p) => p.pdf_path.startsWith("uploads/"))).toBe(true);
  });

  test("findById mengembalikan null untuk id tidak ada", async () => {
    const db = createTestDb();
    const projects = new ProjectModel(testAdapter(db));
    expect(await projects.findById("id-ngasal")).toBeNull();
  });

  test("delete menghapus dokumen", async () => {
    const db = createTestDb();
    const projects = new ProjectModel(testAdapter(db));

    const id = await projects.create("Majalah", "uploads/a.pdf");
    await projects.delete(id);

    expect(await projects.findById(id)).toBeNull();
  });

  test("softDelete: hilang dari list, muncul di listTrashed, restore mengembalikan", async () => {
    const db = createTestDb();
    const projects = new ProjectModel(testAdapter(db));

    const id = await projects.create("Majalah", "uploads/a.pdf");
    await projects.softDelete(id);

    expect(await projects.list()).toHaveLength(0);
    expect((await projects.listTrashed()).map((p) => p.id)).toEqual([id]);
    expect((await projects.findById(id))?.deleted_at).toBeTruthy();

    await projects.restore(id);
    expect((await projects.list()).map((p) => p.id)).toEqual([id]);
    expect(await projects.listTrashed()).toHaveLength(0);
    expect((await projects.findById(id))?.deleted_at).toBeNull();
  });

  test("softDelete dua kali tidak mengubah deleted_at", async () => {
    const db = createTestDb();
    const projects = new ProjectModel(testAdapter(db));

    const id = await projects.create("Majalah", "uploads/a.pdf");
    await projects.softDelete(id);
    const first = (await projects.findById(id))!.deleted_at;

    await projects.softDelete(id);
    expect((await projects.findById(id))!.deleted_at).toBe(first);
  });

  test("create default category 'latest', views 0", async () => {
    const db = createTestDb();
    const projects = new ProjectModel(testAdapter(db));

    const id = await projects.create("Majalah", "uploads/a.pdf");
    const p = (await projects.findById(id))!;
    expect(p.category).toBe("latest");
    expect(p.views).toBe(0);
  });

  test("listShelf('popular') urut dari views terbanyak", async () => {
    const db = createTestDb();
    const projects = new ProjectModel(testAdapter(db));

    const a = await projects.create("A", "uploads/a.pdf");
    const b = await projects.create("B", "uploads/b.pdf");
    await projects.incrementViews(b);
    await projects.incrementViews(b);
    await projects.incrementViews(a);

    expect((await projects.listShelf("popular")).map((p) => p.id)).toEqual([b, a]);
  });

  test("listShelf('latest') urut dari terbaru", async () => {
    const db = createTestDb();
    const projects = new ProjectModel(testAdapter(db));

    const a = await projects.create("A", "uploads/a.pdf");
    const b = await projects.create("B", "uploads/b.pdf");
    db.query("UPDATE projects SET updated_at = datetime('now','-1 day') WHERE id = ?").run(a);

    expect((await projects.listShelf("latest")).map((p) => p.id)).toEqual([b, a]);
  });

  test("incrementViews menambah hitungan tampil", async () => {
    const db = createTestDb();
    const projects = new ProjectModel(testAdapter(db));

    const id = await projects.create("Majalah", "uploads/a.pdf");
    await projects.incrementViews(id);
    await projects.incrementViews(id);
    expect((await projects.findById(id))!.views).toBe(2);
  });

  test("create menyimpan uploader_id & list join nama uploader", async () => {
    const db = createTestDb();
    const projects = new ProjectModel(testAdapter(db));
    const userId = await new UserModel(testAdapter(db)).create(
      "admin",
      "rahasia123",
      "Admin Dider"
    );

    const id = await projects.create("Majalah", "uploads/a.pdf", undefined, userId);
    const p = (await projects.findById(id))!;
    expect(p.uploader_id).toBe(userId);
    expect(p.uploader).toBe("Admin Dider");

    expect((await projects.list())[0].uploader).toBe("Admin Dider");
  });

  test("uploader null (data lama) → uploader tetap null, tidak error", async () => {
    const db = createTestDb();
    const projects = new ProjectModel(testAdapter(db));

    const id = await projects.create("Majalah", "uploads/a.pdf");
    const p = (await projects.findById(id))!;
    expect(p.uploader_id).toBeNull();
    expect(p.uploader).toBeNull();
  });
});
