import { Hono } from "hono";
import type { Context } from "hono";
import type { Db } from "../db";
import { UserModel, type PublicUser, type Role } from "../models/user.model";
import { requireAdmin } from "../middleware/auth.middleware";
import { view, redirect, flashSuccess, flashError } from "../view";
import { buildPagination, pageOffset } from "../lib/pagination";

function currentUser(c: Context): PublicUser | null {
  return (c.get("user" as never) as PublicUser | null) ?? null;
}

/** Controller: /studio/accounts — manajemen akun (khusus admin CCIT). */
export function accountController(db: Db) {
  const app = new Hono();

  if (!db.adapter) {
    app.all("*", (c) => c.text("mode supabase belum diimplementasikan", 501));
    return app;
  }

  const users = new UserModel(db.adapter);

  // GET /studio/accounts — daftar akun + jumlah dokumen (search, filter peran, pagination)
  app.get("/accounts", requireAdmin(db), async (c) => {
    const q = (c.req.query("q") ?? "").trim();
    const rawRole = c.req.query("role");
    const role: Role | "all" =
      rawRole === "admin" || rawRole === "contributor" ? rawRole : "all";

    const filter = { q, role };
    const pagination = buildPagination({
      pageRaw: c.req.query("page"),
      perRaw: c.req.query("per"),
      total: await users.count(filter),
      baseUrl: "/studio/accounts",
      params: { q, role: role === "all" ? undefined : role },
    });

    return view(c, "studio/accounts/index", {
      accounts: await users.list({
        ...filter,
        limit: pagination.per,
        offset: pageOffset(pagination),
      }),
      currentUserId: currentUser(c)?.id ?? null,
      pagination,
      q,
      role,
      summary: await users.countByRole(),
    });
  });

  // POST /studio/accounts/:id/role — ubah peran
  app.post("/accounts/:id/role", requireAdmin(db), async (c) => {
    const id = c.req.param("id") ?? "";
    const body = await c.req.parseBody();
    const role = String(body.role ?? "") as Role;

    if (role !== "admin" && role !== "contributor") {
      flashError(c, "Peran tidak dikenal.");
      return redirect(c, "/studio/accounts");
    }

    const target = await users.findPublic(id);
    if (!target) {
      flashError(c, "Akun tidak ditemukan.");
      return redirect(c, "/studio/accounts");
    }

    // Jangan sampai admin terakhir hilang (tidak ada yang bisa mengelola lagi).
    if (target.role === "admin" && role === "contributor" && (await users.countAdmins()) <= 1) {
      flashError(c, "Tidak bisa menurunkan admin terakhir. Angkat admin lain dulu.");
      return redirect(c, "/studio/accounts");
    }
    // Cegah menurunkan diri sendiri agar tidak terkunci di luar halaman admin.
    if (target.id === currentUser(c)?.id && role === "contributor") {
      flashError(c, "Kamu tidak bisa menurunkan peranmu sendiri.");
      return redirect(c, "/studio/accounts");
    }
    if (target.role === role) {
      flashError(c, `${target.username} sudah berperan ${role}.`);
      return redirect(c, "/studio/accounts");
    }

    await users.setRole(id, role);
    flashSuccess(c, `Peran ${target.username} diubah menjadi ${role}.`);
    return redirect(c, "/studio/accounts");
  });

  // POST /studio/accounts/:id/password — reset password oleh admin (wajib konfirmasi)
  app.post("/accounts/:id/password", requireAdmin(db), async (c) => {
    const id = c.req.param("id") ?? "";
    const body = await c.req.parseBody();
    const password = String(body.password ?? "");
    const confirmation = String(body.password_confirm ?? "");

    const target = await users.findPublic(id);
    if (!target) {
      flashError(c, "Akun tidak ditemukan.");
      return redirect(c, "/studio/accounts");
    }
    // Minimal 6 karakter — dicek juga di klien, tapi server tetap penentu.
    if (password.length < 6) {
      flashError(c, "Password baru minimal 6 karakter.");
      return redirect(c, "/studio/accounts");
    }
    if (password !== confirmation) {
      flashError(c, "Konfirmasi password tidak sama. Password tidak diubah.");
      return redirect(c, "/studio/accounts");
    }

    await users.setPassword(id, password);
    flashSuccess(c, `Password ${target.username} direset.`);
    return redirect(c, "/studio/accounts");
  });

  return app;
}
