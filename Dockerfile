# syntax=docker/dockerfile:1

# ---------------------------------------------------------------------------
# Dider — image produksi
# Runtime Bun (server + Tailwind CLI). PDF & database disimpan di volume.
# ---------------------------------------------------------------------------
FROM oven/bun:1.2-alpine AS base
WORKDIR /app

# ---------------------------------------------------------------------------
# 1. Dependency (di-cache selama lockfile tidak berubah)
# ---------------------------------------------------------------------------
FROM base AS deps
COPY package.json bun.lock ./
# devDependencies diperlukan untuk build CSS (Tailwind CLI)
RUN bun install --frozen-lockfile

# ---------------------------------------------------------------------------
# 2. Build aset (Tailwind → public/style.css)
# ---------------------------------------------------------------------------
FROM deps AS build
COPY src ./src
COPY views ./views
COPY public ./public
RUN bun run build:css

# ---------------------------------------------------------------------------
# 3. Runtime
# ---------------------------------------------------------------------------
FROM base AS runtime
ENV NODE_ENV=production \
    PORT=3000 \
    DB_DRIVER=sqlite \
    DB_FILE=/app/data/app.db \
    CSRF_ORIGIN=http://localhost:3000

# Semua dependency ikut dibawa: `bunx @tailwindcss/cli` dipakai saat build,
# dan paket runtime (hono, eta, pdfjs-dist, page-flip) diserve dari
# node_modules lewat route /vendor/*.
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/public ./public
COPY package.json bun.lock ./
COPY src ./src
COPY views ./views
# Skema SQL — diimpor sebagai teks oleh src/db.ts (`migrations/0001_init.sql`).
COPY migrations ./migrations
COPY supabase ./supabase

# Folder yang harus writable (di-overlay volume saat dijalankan).
RUN mkdir -p /app/data /app/uploads && chown -R bun:bun /app

USER bun
EXPOSE 3000

# Health check memakai endpoint /health yang sudah ada.
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT}/health" >/dev/null || exit 1

CMD ["bun", "run", "src/index.ts"]
