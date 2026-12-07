#!/usr/bin/env bash
# Builds the MilesWeb upload package: dist/exotica-milesweb.zip (contents go into public_html)
# Usage: npm ci && npm run build:milesweb
set -euo pipefail
cd "$(dirname "$0")/.."
npx next build
rm -rf dist && mkdir -p dist/public_html
cp -R out/. dist/public_html/
rm -f dist/public_html/__forms.html           # Netlify-only file
cp deploy/milesweb/.htaccess deploy/milesweb/contact.php dist/public_html/
cp deploy/milesweb/README-MILESWEB.md dist/
(cd dist && zip -qr exotica-milesweb.zip public_html README-MILESWEB.md)
echo "Done: dist/exotica-milesweb.zip"
