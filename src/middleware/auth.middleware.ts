import { getCookie, setCookie, deleteCookie } from "hono/cookie";
import type { Context, Next } from "hono";
import type { Db } from "../db";
import { SessionModel } from "../models/session.model";
import { UserModel } from "../models/user.model";
import { flashError } from "../view";
import type { DbAdapter } from "../db/types";

function sessions(adapter: DbAdapter) {
  return new SessionModel(adapter);
}

/** Request datang lewat HTTPS? Dipakai untuk flag `Secure` pada cookie. */
function isSecure(c: Context): boolean {
  try {
    return new URL(c.req.url).protocol === "https:";
  } catch {
    return false;
  }
}

/** Ambil userId dari session cookie (null kalau belum login). */
export async function getUserId(c: Context, db: Db): Promise<string | null> {
  const sid = getCookie(c, "sid");
  if (!sid || !db.adapter) return null;
  return sessions(db.adapter).findBySid(sid);
}

/** Buat session baru (cookie httpOnly, 7 hari, Secure saat HTTPS). */
export async function createSession(c: Context, db: Db, userId: string) {
  if (!db.adapter) return;
  const sid = await sessions(db.adapter).create(userId);
  setCookie(c, "sid", sid, {
    httpOnly: true,
    sameSite: "Lax",
    path: "/",
    secure: isSecure(c),
    maxAge: 60 * 60 * 24 * 7,
  });
}

/** Hapus session dari DB + cookie. */
export async function destroySession(c: Context, db: Db) {
  const sid = getCookie(c, "sid");
  if (sid && db.adapter) await sessions(db.adapter).delete(sid);
  deleteCookie(c, "sid");
}

/** Middleware: wajib login. Simpan userId di c.set("userId"). Redirect ke login. */
export function requireAuth(db: Db) {
  return async (c: Context, next: Next) => {
    const userId = await getUserId(c, db);
    if (!userId) return c.redirect("/studio/login", 302);
    c.set("userId", userId);
    await next();
  };
}

/** Middleware guest: halaman login/register — kalau sudah login, arahkan ke dashboard studio. */
export function redirectIfAuthenticated(db: Db) {
  return async (c: Context, next: Next) => {
    const userId = await getUserId(c, db);
    if (userId) return c.redirect("/studio", 302);
    await next();
  };
}

/**
 * Middleware: wajib login DAN berperan admin (internal CCIT).
 * Guard dicek di server — menyembunyikan menu saja tidak cukup.
 */
export function requireAdmin(db: Db) {
  return async (c: Context, next: Next) => {
    const userId = await getUserId(c, db);
    if (!userId) return c.redirect("/studio/login", 302);

    const user = db.adapter ? await new UserModel(db.adapter).findPublic(userId) : null;
    if (!user || user.role !== "admin") {
      flashError(c, "Halaman ini hanya untuk admin CCIT.");
      return c.redirect("/studio", 302);
    }

    c.set("userId", userId);
    await next();
  };
}
