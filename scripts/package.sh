#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

VERSION="$(node -p "require('./manifest.json').version")"
OUT_DIR="dist"
OUT_ZIP="${OUT_DIR}/chrome-shorturl-v${VERSION}.zip"

REQUIRED_FILES=(
  "manifest.json"
  "background.js"
  "utils.js"
  "popup.html"
  "popup.js"
  "options.html"
  "options.js"
  "history.html"
  "history.js"
  "_locales/en/messages.json"
  "_locales/zh_TW/messages.json"
  "styles/fonts.css"
  "fonts/jetbrains-mono-latin.woff2"
  "icons/icon16.png"
  "icons/icon48.png"
  "icons/icon128.png"
  "libs/qrcode.js"
)

for file in "${REQUIRED_FILES[@]}"; do
  if [[ ! -f "$file" ]]; then
    echo "Error: Missing required production file: $file" >&2
    exit 1
  fi
done

mkdir -p "$OUT_DIR"
rm -f "$OUT_ZIP"

zip -X -q "$OUT_ZIP" "${REQUIRED_FILES[@]}"

echo "Created Chrome Web Store package: ${OUT_ZIP}"
ls -lh "$OUT_ZIP"
unzip -l "$OUT_ZIP"
