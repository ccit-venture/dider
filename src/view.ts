import { Eta } from "eta";
import { getCookie, setCookie, deleteCookie } from "hono/cookie";
import type { Context } from "hono";
import type { PublicUser } from "./models/user.model";

/**
 * Sumber template: filesystem (Bun) atau fungsi ter-precompile (Cloudflare
 * Workers). `resolvePath` mengubah nama template jadi key, `readFile` mengambil
 * isinya dari disk, dan `register` (opsional) mendaftarkan template yang sudah
 * dikompilasi ke Eta — dipakai Workers, yang tidak boleh memakai `new Function`.
 */
export interface ViewLoader {
  resolvePath(template: string): string;
  readFile(path: string): string;
  /** Daftarkan template hasil kompilasi (Workers). Kalau ada, `cache` dinyalakan. */
  register?(eta: Eta): void;
}

let eta = new Eta({ autoEscape: true, cache: false });
let configured = false;

/**
 * Pasang loader template. Dipanggil sekali oleh entry point:
 * - `src/index.ts`      → `fsViewLoader()` (Bun: baca disk, hot reload)
 * - `src/worker.ts`     → `precompiledViewLoader(views)` (Workers)
 * - `test/helpers.ts`   → `fsViewLoader()`
 */
export function configureViews(loader: ViewLoader, opts: { cache?: boolean } = {}) {
  // Loader ter-precompile: template statis & sudah terdaftar, jadi cache wajib
  // menyala. Tanpa cache, Eta akan memanggil readFile → error.
  const cache = opts.cache ?? loader.register !== undefined;
  eta = new Eta({ autoEscape: true, cache });
  eta.resolvePath = (template: string) => loader.resolvePath(template);
  eta.readFile = (path: string) => loader.readFile(path);
  loader.register?.(eta);
  configured = true;
}

export type Flash = { type: "success" | "error"; message: string } | null;

const MONTHS_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

/** Format tanggal SQLite ("YYYY-MM-DD HH:MM:SS", UTC) → "13 November 2026". */
export function formatDate(value: string | null | undefined): string {
  if (!value) return "-";
  const d = new Date(value.replace(" ", "T") + "Z");
  if (isNaN(d.getTime())) return value;
  return `${d.getDate()} ${MONTHS_ID[d.getMonth()]} ${d.getFullYear()}`;
}

/** Render template Eta → response HTML. Analog `return view(...)` di Laravel. */
export function view(
  c: Context,
  template: string,
  data: Record<string, unknown> = {}
) {
  if (!configured) {
    throw new Error("View loader belum dikonfigurasi — panggil configureViews() di entry point.");
  }
  const user = c.get("user" as never) as PublicUser | null;
  const flash = c.get("flash" as never) as Flash;
  return c.html(
    eta.render(template, {
      user,
      flash,
      path: c.req.path,
      formatDate,
      ...data,
    })
  );
}

/** Redirect (PRG — Post/Redirect/Get). */
export function redirect(c: Context, to: string, status: 301 | 302 = 302) {
  return c.redirect(to, status);
}

/** Set flash message via cookie (dibaca sekali, lalu dihapus). */
function setFlash(c: Context, type: "success" | "error", message: string) {
  setCookie(c, "flash", JSON.stringify({ type, message }), {
    httpOnly: true,
    sameSite: "Lax",
    path: "/",
    maxAge: 60,
  });
}

export function flashSuccess(c: Context, message: string) {
  setFlash(c, "success", message);
}

export function flashError(c: Context, message: string) {
  setFlash(c, "error", message);
}

/** Baca + hapus flash dari cookie (dipanggil di middleware locals). */
export function consumeFlash(c: Context): Flash {
  const raw = getCookie(c, "flash");
  if (!raw) return null;
  deleteCookie(c, "flash");
  try {
    const parsed = JSON.parse(raw);
    return parsed.type && parsed.message ? parsed : null;
  } catch {
    return null;
  }
}
