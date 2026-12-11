import { describe, expect, test } from "bun:test";
import { unlinkSync } from "fs";
import { createTestApp, formHeaders, formPostHeaders, registerUser } from "./helpers";

const PDF_BODY = "%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF";

type App = ReturnType<typeof createTestApp>;

async function upload(app: App, cookie: string, title: string, body: string | Uint8Array, name = "x.pdf") {
  const form = new FormData();
  form.append("title", title);
  form.append("pdf", new File([body], name, { type: "application/pdf" }));
  return app.request("/studio/documents", {
    method: "POST",
    headers: { cookie, ...formHeaders },
    body: form,
  });
}

/** Id dokumen dari halaman daftar (penanda data-doc-id). */
async function docId(app: App, cookie: string, title: string): Promise<string | null> {
  const html = await (await app.request("/studio/documents", { headers: { cookie } })).text();
  const row = html.split('data-doc-id="').slice(1).find((r) => r.includes(title));
  return row ? row.slice(0, row.indexOf('"')) : null;
}

describe("Validasi upload PDF", () => {
  test("PDF valid diterima", async () => {
    const app = createTestApp();
    const cookie = await registerUser(app);

    await upload(app, cookie, "PDF Valid", PDF_BODY);
    const id = await docId(app, cookie, "PDF Valid");
    expect(id).toBeTruthy();

    if (id) {
      try {
        unlinkSync(`uploads/${id}.pdf`);
      } catch {}
    }
  });

  test("file berisi HTML yang di-rename .pdf ditolak (magic bytes)", async () => {
    const app = createTestApp();
    const cookie = await registerUser(app);

    await upload(app, cookie, "File Jahat", "<html><script>alert(1)</script></html>");
    expect(await docId(app, cookie, "File Jahat")).toBeNull();
  });

  test("file kosong ditolak", async () => {
    const app = createTestApp();
    const cookie = await registerUser(app);

    await upload(app, cookie, "File Kosong", "");
    expect(await docId(app, cookie, "File Kosong")).toBeNull();
  });

  test("ekstensi/MIME bukan PDF ditolak sebelum dibaca", async () => {
    const app = createTestApp();
    const cookie = await registerUser(app);

    const form = new FormData();
    form.append("title", "Bukan PDF");
    form.append("pdf", new File(["halo"], "catatan.txt", { type: "text/plain" }));
    const res = await app.request("/studio/documents", {
      method: "POST",
      headers: { cookie, ...formHeaders },
      body: form,
    });

    expect(res.status).toBe(302);
    expect(await docId(app, cookie, "Bukan PDF")).toBeNull();
  });

  test("upload tanpa login ditolak (redirect ke login)", async () => {
    const app = createTestApp();
    const form = new FormData();
    form.append("title", "Anonim");
    form.append("pdf", new File([PDF_BODY], "x.pdf", { type: "application/pdf" }));

    const res = await app.request("/studio/documents", {
      method: "POST",
      headers: { ...formHeaders },
      body: form,
    });
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toContain("/studio/login");
  });

  test("POST dari origin asing ditolak CSRF (403)", async () => {
    const app = createTestApp();
    const res = await app.request("/studio/documents", {
      method: "POST",
      headers: { ...formPostHeaders, origin: "https://situs-jahat.example" },
      body: "",
    });
    expect(res.status).toBe(403);
  });

  test("POST tanpa header Origin lolos CSRF, lalu ditolak auth (302 login)", async () => {
    const app = createTestApp();
    const res = await app.request("/studio/documents", {
      method: "POST",
      headers: formPostHeaders,
      body: "",
    });
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toContain("/studio/login");
  });
});
