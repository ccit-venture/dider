import { describe, expect, test } from "bun:test";
import { hashPassword, pbkdf2Hash, pbkdf2Verify, verifyPassword } from "../src/lib/password";

describe("Password", () => {
  test("Bun memakai argon2 untuk hash baru", async () => {
    const hash = await hashPassword("rahasia123");
    expect(hash.startsWith("$argon2")).toBe(true);
  });

  test("PBKDF2 round-trip (jalur Cloudflare Workers)", async () => {
    const hash = await pbkdf2Hash("rahasia123");
    expect(hash.startsWith("pbkdf2$sha256$100000$")).toBe(true);
    expect(await pbkdf2Verify("rahasia123", hash)).toBe(true);
    expect(await pbkdf2Verify("salah", hash)).toBe(false);
  });

  test("salt berbeda → hash berbeda untuk password sama", async () => {
    expect(await pbkdf2Hash("sama")).not.toBe(await pbkdf2Hash("sama"));
  });

  test("hash rusak/asing ditolak, tidak melempar error", async () => {
    expect(await pbkdf2Verify("rahasia123", "pbkdf2$sha256$abc$xx$yy")).toBe(false);
    expect(await pbkdf2Verify("rahasia123", "pbkdf2$sha256$")).toBe(false);
    expect(await verifyPassword("rahasia123", "bukan-hash-apa-apa")).toBe(false);
  });

  test("verifyPassword tetap menerima hash PBKDF2 di runtime Bun", async () => {
    const hash = await pbkdf2Hash("rahasia123");
    expect(await verifyPassword("rahasia123", hash)).toBe(true);
    expect(await verifyPassword("salah", hash)).toBe(false);
  });

  test("argon2 lama tetap bisa diverifikasi di Bun (kompatibilitas data)", async () => {
    const hash = await Bun.password.hash("rahasia123");
    expect(await verifyPassword("rahasia123", hash)).toBe(true);
  });
});
