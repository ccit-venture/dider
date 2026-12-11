/**
 * Tipe minimal Cloudflare (D1 + R2) yang benar-benar dipakai repo ini.
 *
 * Kenapa tidak memakai `@cloudflare/workers-types`? Paket itu mendeklarasikan
 * global (`Request`, `Response`, `crypto`, dll.) yang bertabrakan dengan tipe
 * Bun/Node yang dipakai build server. Dengan deklarasi lokal, `tsc` tetap bersih
 * untuk dua target sekaligus.
 */

export interface D1Result<T = unknown> {
  results?: T[];
  success?: boolean;
  meta?: { changes?: number };
}

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = unknown>(): Promise<T | null>;
  all<T = unknown>(): Promise<D1Result<T>>;
  run<T = unknown>(): Promise<D1Result<T>>;
}

export interface D1Database {
  prepare(sql: string): D1PreparedStatement;
}

export interface R2Range {
  offset: number;
  length: number;
}

export interface R2Object {
  key: string;
  size: number;
  httpEtag: string;
  writeHttpMetadata(headers: Headers): void;
}

export interface R2ObjectBody extends R2Object {
  body: ReadableStream;
  range?: R2Range;
}

export interface R2PutOptions {
  httpMetadata?: { contentType?: string; contentDisposition?: string };
}

export interface R2Bucket {
  put(key: string, value: ArrayBuffer | Uint8Array, options?: R2PutOptions): Promise<R2Object>;
  get(key: string, options?: { range?: Headers | Record<string, string> }): Promise<R2ObjectBody | null>;
  delete(key: string): Promise<void>;
  head(key: string): Promise<R2Object | null>;
}
