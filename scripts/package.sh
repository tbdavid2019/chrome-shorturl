#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

command -v node >/dev/null 2>&1 || { echo "Error: node is required" >&2; exit 1; }
command -v zip >/dev/null 2>&1 || { echo "Error: zip is required" >&2; exit 1; }
command -v unzip >/dev/null 2>&1 || { echo "Error: unzip is required" >&2; exit 1; }

VERSION="$(node -p "const v = require('./manifest.json').version; if (!/^\d+\.\d+\.\d+$/.test(v)) process.exit(1); v")"
OUT_DIR="package"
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
  "styles/theme.css"
  "fonts/jetbrains-mono-latin.woff2"
  "icons/icon16.png"
  "icons/icon48.png"
  "icons/icon128.png"
  "libs/qrcode.js"
)

for file in "${REQUIRED_FILES[@]}"; do
  if [[ ! -f "$file" || -L "$file" || ! -s "$file" ]]; then
    echo "Error: Missing, symlinked, or empty required production file: $file" >&2
    exit 1
  fi
done

if [[ "${SKIP_TESTS:-0}" != "1" ]]; then
  node --test tests/extension.test.mjs
fi

STAGE_DIR="$(mktemp -d "${TMPDIR:-/tmp}/chrome-shorturl-stage.XXXXXX")"
trap 'rm -rf "$STAGE_DIR"' EXIT

for file in "${REQUIRED_FILES[@]}"; do
  mkdir -p "${STAGE_DIR}/$(dirname "$file")"
  cp "$file" "${STAGE_DIR}/${file}"
done

# Inject GLSOFT_PUBLIC_TOKEN and AIURL_PUBLIC_TOKEN from environment or .env strictly into staged background.js
node -e '
const fs = require("fs");
const stageBgPath = process.argv[1];
const envPath = process.argv[2];

const envFileVars = {};
if (fs.existsSync(envPath)) {
  const raw = fs.readFileSync(envPath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const match = trimmed.match(/^(?:export\s+)?([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (!match) continue;
    let val = match[2].trim();
    if ((val.startsWith("\"") && val.endsWith("\"")) || (val.startsWith("\x27") && val.endsWith("\x27"))) {
      val = val.slice(1, -1);
    }
    envFileVars[match[1]] = val.trim();
  }
}

const resolveToken = (envKey, placeholder) => {
  const fromProcess = (process.env[envKey] || "").trim();
  if (fromProcess && fromProcess !== placeholder) {
    return { value: fromProcess, source: "env" };
  }
  const fromFile = (envFileVars[envKey] || "").trim();
  if (fromFile && fromFile !== placeholder) {
    return { value: fromFile, source: ".env" };
  }
  return { value: "", source: "empty" };
};

const primary = resolveToken("GLSOFT_PUBLIC_TOKEN", "your_glsoft_public_token_here");
const backup = resolveToken("AIURL_PUBLIC_TOKEN", "your_aiurl_public_token_here");

let bgSrc = fs.readFileSync(stageBgPath, "utf8");
const replaceMarker = (markerName, tokenObj) => {
  const marker = new RegExp(`^(const ${markerName} = )[^;]*;`, "m");
  if (!marker.test(bgSrc)) {
    console.error(`Error: ${markerName} marker not found in staged background.js`);
    process.exit(1);
  }
  if (tokenObj.value) {
    bgSrc = bgSrc.replace(marker, (_, prefix) => `${prefix}${JSON.stringify(tokenObj.value)};`);
  }
};

replaceMarker("DEFAULT_PRIMARY_TOKEN", primary);
replaceMarker("DEFAULT_BACKUP_TOKEN", backup);
fs.writeFileSync(stageBgPath, bgSrc, "utf8");

console.log(`GLSOFT_PUBLIC_TOKEN: ${primary.value ? `injected (${primary.source})` : "empty"}`);
console.log(`AIURL_PUBLIC_TOKEN:  ${backup.value ? `injected (${backup.source})` : "empty"}`);
' "${STAGE_DIR}/background.js" "${ROOT_DIR}/.env"

node --check "${STAGE_DIR}/background.js"

mkdir -p "$OUT_DIR"
rm -f "${ROOT_DIR}/${OUT_ZIP}"

(
  cd "$STAGE_DIR"
  zip -X -q "${ROOT_DIR}/${OUT_ZIP}" "${REQUIRED_FILES[@]}"
)

echo "Created Chrome Web Store package: ${OUT_ZIP} (source background.js left unchanged)"
ls -lh "$OUT_ZIP"
unzip -l "$OUT_ZIP"
