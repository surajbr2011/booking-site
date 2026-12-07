#!/usr/bin/env bash
# Builds the upload package for Hostinger: dist/public_html + dist/exotica-hostinger.zip
# Usage: npm ci && bash scripts/build-hostinger.sh
set -euo pipefail
cd "$(dirname "$0")/.."

npx next build
rm -rf dist && mkdir -p dist/public_html
cp -R out/. dist/public_html/
cp -R hostinger/api dist/public_html/api
rm -f dist/public_html/api/config.php          # never ship real secrets
cp hostinger/root.htaccess dist/public_html/.htaccess
mkdir -p dist/database && cp hostinger/database/schema.sql dist/database/
cp hostinger/README-HOSTINGER.md dist/

(cd dist && rm -f exotica-hostinger.zip && zip -qr exotica-hostinger.zip public_html database README-HOSTINGER.md)
echo "Done: dist/exotica-hostinger.zip"
