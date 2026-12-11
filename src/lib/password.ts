/**
 * Hash & verifikasi password yang jalan di dua runtime.
 *
 * - **Bun** (dev/Docker): `Bun.password` → argon2id. Ini yang dipakai sekarang.
 * - **Cloudflare Workers**: `Bun` tidak ada, jadi fallback ke **PBKDF2-SHA256**
 *   lewat WebCrypto (tersedia di Workers tanpa flag tambahan).
 *
 * Format hash PBKDF2: `pbkdf2$sha256$<iterasi>$<salt-b64>$<hash-b64>`.
 * Hash argon2 lama (dari instance Bun) **tidak bisa** diverifikasi di Workers —
 * user tersebut harus reset password sekali.
 */
const PBKDF2_PREFIX = "pbkdf2$sha256$";
const PBKDF2_ITERATIONS = 100_000;

function bunPassword():
  | { hash(pw: string): Promise<string>; verify(pw: string, hash: string): Promise<boolean> }
  | null {
  const g = globalThis as { Bun?: { password?: unknown } };
  const pw = g.Bun?.password as
    | { hash(pw: string): Promise<string>; verify(pw: string, hash: string): Promise<boolean> }
    | undefined;
  return pw && typeof pw.hash === "function" ? pw : null;
}

function toBase64(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

function fromBase64(value: string): Uint8Array<ArrayBuffer> {
  const bin = atob(value);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** Bandingkan dua byte array tanpa membocorkan waktu (constant-time). */
function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

async function pbkdf2Bits(
  password: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number
): Promise<Uint8Array> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    key,
    256
  );
  return new Uint8Array(bits);
}

export async function pbkdf2Hash(password: string, iterations = PBKDF2_ITERATIONS): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const bits = await pbkdf2Bits(password, salt, iterations);
  return `${PBKDF2_PREFIX}${iterations}$${toBase64(salt)}$${toBase64(bits)}`;
}

export async function pbkdf2Verify(password: string, stored: string): Promise<boolean> {
  const [scheme, algo, iterRaw, saltB64, hashB64] = stored.split("$");
  if (`${scheme}$${algo}$` !== PBKDF2_PREFIX || !saltB64 || !hashB64) return false;
  const iterations = Number(iterRaw);
  if (!Number.isFinite(iterations) || iterations <= 0) return false;
  const expected = fromBase64(hashB64);
  const actual = await pbkdf2Bits(password, fromBase64(saltB64), iterations);
  return timingSafeEqual(expected, actual);
}

/** Buat hash password baru (argon2 di Bun, PBKDF2 di Workers). */
export async function hashPassword(password: string): Promise<string> {
  const bun = bunPassword();
  if (bun) return bun.hash(password);
  return pbkdf2Hash(password);
}

/** Verifikasi password terhadap hash tersimpan. */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  if (stored.startsWith(PBKDF2_PREFIX)) return pbkdf2Verify(password, stored);
  const bun = bunPassword();
  if (!bun) return false; // hash argon2 tidak bisa diverifikasi tanpa Bun
  try {
    return await bun.verify(password, stored);
  } catch {
    return false;
  }
}
