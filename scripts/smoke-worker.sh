#!/usr/bin/env bash
#
# Smoke test Worker (Cloudflare runtime) sebelum deploy.
#
# Kenapa perlu: `wrangler deploy --dry-run` hanya memeriksa bundling. Bug yang
# baru muncul saat RUNTIME di workerd — misalnya `EvalError: Code generation from
# strings disallowed` karena template Eta dikompilasi dengan `new Function` —
# tidak akan tertangkap. Skrip ini menjalankan worker sungguhan (D1 + R2 lokal)
# lalu memakai jalur pengguna: register → upload PDF → buka reader → unduh file.
#
# Pakai: bash scripts/smoke-worker.sh   (butuh curl; dijalankan juga oleh CI)
set -euo pipefail

PORT="${SMOKE_PORT:-8787}"
ORIGIN="http://localhost:${PORT}"
BASE="http://127.0.0.1:${PORT}"
LOG="$(mktemp -t wrangler-smoke.XXXXXX.log)"
JAR="$(mktemp -t smoke-cookies.XXXXXX)"
PDF="$(mktemp -t smoke.XXXXXX.pdf)"
LIST_FILE="$(mktemp -t smoke-list.XXXXXX.html)"
READER_FILE="$(mktemp -t smoke-reader.XXXXXX.html)"
WRANGLER_LOG="${LOG}"
export WRANGLER_HIDE_BANNER=true

cleanup() {
  local code=$?
  if [ -n "${WRANGLER_PID:-}" ] && kill -0 "${WRANGLER_PID}" 2>/dev/null; then
    kill "${WRANGLER_PID}" 2>/dev/null || true
    wait "${WRANGLER_PID}" 2>/dev/null || true
  fi
  if [ "$code" -ne 0 ]; then
    echo "--- log wrangler (tail 80) ---"
    tail -80 "${WRANGLER_LOG}" || true
  fi
  rm -f "${JAR}" "${PDF}" "${LIST_FILE}" "${READER_FILE}" "${WRANGLER_LOG}"
  exit "$code"
}
trap cleanup EXIT

fail() {
  echo "::error::$*" >&2
  echo "GAGAL: $*" >&2
  exit 1
}

# --- 1. Artefak build (template ter-precompile + aset statis) ----------------
bun run build:views
bun run build:vendor
[ -s public/style.css ] || bun run build:css
[ -s public/vendor/pdfjs-dist/build/pdf.min.mjs ] || fail "vendor pdf.js tidak ada"
if grep -qE "new Function[[:space:]]*\(" src/generated/views.ts; then
  fail "src/generated/views.ts memakai new Function (dilarang Workers)"
fi

# --- 2. Skema D1 lokal -------------------------------------------------------
bunx wrangler d1 execute dider-db --local --file=migrations/0001_init.sql >/dev/null

# --- 3. Jalankan worker ------------------------------------------------------
bunx wrangler dev --port "${PORT}" > "${WRANGLER_LOG}" 2>&1 &
WRANGLER_PID=$!

for _ in $(seq 1 60); do
  if curl -fsS "${BASE}/health" >/dev/null 2>&1; then break; fi
  if ! kill -0 "${WRANGLER_PID}" 2>/dev/null; then fail "wrangler dev berhenti sendiri"; fi
  sleep 1
done
curl -fsS "${BASE}/health" >/dev/null || fail "worker tidak siap di ${BASE} dalam 60 detik"

code() { curl -s -o /dev/null -w '%{http_code}' "$@"; }

expect() {
  local want="$1" path="$2"
  shift 2
  local got
  got="$(code "${BASE}${path}" "$@")"
  [ "$got" = "$want" ] || fail "${path} → ${got}, seharusnya ${want}"
  echo "ok  GET ${path} → ${got}"
}

# --- 4. Halaman HTML (INI yang 500 kalau template belum ter-precompile) ------
expect 200 "/"
expect 200 "/explore"
expect 200 "/studio/login"
expect 200 "/studio/register"
expect 302 "/read/dokumen-tidak-ada"

# --- 5. Register (form POST + CSRF + session cookie + PBKDF2) ---------------
got="$(curl -s -o /dev/null -w '%{http_code}' -c "${JAR}" -X POST "${BASE}/studio/register" \
  -H "Origin: ${ORIGIN}" \
  -d "username=smoke&password=rahasia123&full_name=Smoke")"
[ "$got" = "302" ] || fail "register → ${got}, seharusnya 302"
echo "ok  POST /studio/register → 302"

expect 200 "/studio" -b "${JAR}"
expect 200 "/studio/documents" -b "${JAR}"
expect 200 "/studio/labels" -b "${JAR}"

# Catatan: JANGAN memakai `printf ... | grep -q` untuk memeriksa body halaman.
# `grep -q` berhenti di kecocokan pertama, `printf` lalu kena SIGPIPE, dan dengan
# `set -o pipefail` pipeline dianggap GAGAL (exit 141) → test gagal acak di CI.
# Semua pemeriksaan body memakai file + `grep -m1` tanpa pipeline.

# --- 6. Upload PDF → R2 -----------------------------------------------------
printf '%%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%%%EOF\n' > "${PDF}"
got="$(curl -s -o /dev/null -w '%{http_code}' -b "${JAR}" -X POST "${BASE}/studio/documents" \
  -H "Origin: ${ORIGIN}" \
  -F "title=Smoke Test" -F "pdf=@${PDF};type=application/pdf")"
[ "$got" = "302" ] || fail "upload PDF → ${got}, seharusnya 302"
echo "ok  POST /studio/documents → 302"

curl -s -b "${JAR}" -o "${LIST_FILE}" "${BASE}/studio/documents"
SLUG="$(grep -o -m1 'data-doc-slug="[^"]*"' "${LIST_FILE}" || true)"
SLUG="${SLUG#data-doc-slug=\"}"
SLUG="${SLUG%\"}"
[ -n "${SLUG}" ] || fail "dokumen hasil upload tidak muncul di /studio/documents ($(wc -c < "${LIST_FILE}") byte)"
echo "ok  dokumen terdaftar: ${SLUG}"

# --- 7. Reader + file dari R2 ----------------------------------------------
READER_STATUS="$(curl -s -o "${READER_FILE}" -w '%{http_code}' "${BASE}/read/${SLUG}")"
if ! grep -q 'id="reader"' "${READER_FILE}"; then
  # Diagnostik: kalau gagal, tampilkan status + potongan body di log CI.
  echo "--- /read/${SLUG}: status ${READER_STATUS}, $(wc -c < "${READER_FILE}") byte ---" >&2
  head -c 600 "${READER_FILE}" >&2 || true
  echo >&2
  fail "/read/${SLUG} tidak memuat reader"
fi
PDF_URL="$(grep -o -m1 '/uploads/[A-Za-z0-9._-]*\.pdf' "${READER_FILE}" || true)"
[ -n "${PDF_URL}" ] || fail "URL PDF tidak ada di halaman reader"
echo "ok  GET /read/${SLUG} → reader"

got="$(code "${BASE}${PDF_URL}")"
[ "$got" = "200" ] || fail "GET ${PDF_URL} → ${got}, seharusnya 200"
echo "ok  GET ${PDF_URL} → 200"

got="$(code -H 'Range: bytes=0-9' "${BASE}${PDF_URL}")"
[ "$got" = "206" ] || fail "GET ${PDF_URL} (Range) → ${got}, seharusnya 206"
echo "ok  GET ${PDF_URL} (Range) → 206"

# --- 8. Tidak ada error runtime yang tertelan ------------------------------
if grep -q "EvalError\|Code generation from strings disallowed" "${WRANGLER_LOG}"; then
  fail "log worker memuat EvalError (template Eta dikompilasi saat runtime)"
fi

echo "✓ smoke worker lolos"
