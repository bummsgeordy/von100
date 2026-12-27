#!/bin/zsh
set -e

cd "${0:A:h}"
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"

if ! command -v npm >/dev/null || ! command -v node >/dev/null ||
   ! node -e 'const [major, minor, patch] = process.versions.node.split(".").map(Number)
     process.exit(major >= 26 || (major === 24 && minor >= 15) ||
       (major === 22 && (minor > 22 || (minor === 22 && patch >= 2))) ? 0 : 1)'; then
  echo "Bitte installiere eine aktuelle Version von Node.js LTS inklusive npm von https://nodejs.org/."
  read "unused?Zum Schließen die Eingabetaste drücken."
  exit 1
fi

if [[ ! -x node_modules/.bin/vite || ! -e node_modules/.package-lock.json ||
      package-lock.json -nt node_modules/.package-lock.json ||
      package.json -nt node_modules/.package-lock.json ]]; then
  echo "Installiere die benötigten Pakete für von100 …"
  npm ci --include=dev --no-audit --no-fund
fi

echo "von100 startet im Browser. Zum Beenden im Terminal Ctrl+C drücken."
exec npm run dev -- --host 127.0.0.1 --port 5173 --open /von100/
