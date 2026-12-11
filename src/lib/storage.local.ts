import type { Hono } from "hono";
import { serveStatic } from "hono/bun";
import { existsSync, mkdirSync, unlinkSync } from "fs";
import { dirname } from "path";
import type { Storage } from "./storage";

/**
 * Storage filesystem untuk runtime Bun (dev, Docker). key = path relatif,
 * mis. `"uploads/<uuid>.pdf"`.
 */
export class LocalStorage implements Storage {
  constructor(private readonly root: string = ".") {}

  private path(key: string): string {
    return this.root === "." ? key : `${this.root}/${key}`;
  }

  async put(key: string, data: ArrayBuffer): Promise<void> {
    const file = this.path(key);
    mkdirSync(dirname(file), { recursive: true });
    await Bun.write(file, data);
  }

  async delete(key: string): Promise<void> {
    const file = this.path(key);
    if (existsSync(file)) unlinkSync(file);
  }

  async exists(key: string): Promise<boolean> {
    return existsSync(this.path(key));
  }

  /** Bun: file langsung di-serve dari disk lewat `hono/bun` serveStatic. */
  install(app: Hono): void {
    app.use(
      "/uploads/*",
      serveStatic({
        root: this.root,
        // "/uploads/x.pdf" → "uploads/x.pdf" (relatif ke root)
        rewriteRequestPath: (p) => p.replace(/^\//, ""),
      })
    );
  }
}
