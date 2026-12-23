#!/bin/bash
# Convert each generated HTML file (A4) and card to a print-ready PDF using headless Chrome.
set -e
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
DIR="$(cd "$(dirname "$0")" && pwd)"
HTML="$DIR/html"
PDF="$DIR/pdf"
mkdir -p "$PDF"

for f in "$HTML"/*.html "$DIR"/cards/*.html; do
  name="$(basename "${f%.html}")"
  echo "→ $name.pdf"
  "$CHROME" --headless --disable-gpu --no-pdf-header-footer \
    --print-to-pdf="$PDF/$name.pdf" \
    --no-margins=false \
    "file://$f" >/dev/null 2>&1
done
echo "Done. PDFs in $PDF"
