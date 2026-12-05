#!/usr/bin/env bash
# Install, fetch art tools, smoke-check, then run the dev server.
set -euo pipefail
cd "$(dirname "$0")"
npm install --no-audit --no-fund
npx playwright install chromium
mkdir -p tools
[ -d tools/cosprite ] || { git clone --depth 1 https://github.com/gracelungu/cosprite tools/cosprite && (cd tools/cosprite && npm install --no-audit --no-fund); }
[ -d tools/pixelfx ] || git clone --depth 1 https://github.com/patch-gg/pixelfx tools/pixelfx
node scripts/smoke.mjs
[ "${1:-}" = "--no-dev" ] || npm run dev
