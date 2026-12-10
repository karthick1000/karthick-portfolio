#!/usr/bin/env bash
# Rebuilds public/resume.pdf from resume/resume.html with headless Chrome.
# Needs the Carlito font (or Calibri) installed so the PDF embeds TrueType text.
set -euo pipefail
cd "$(dirname "$0")/.."
CHROME="${CHROME:-google-chrome}"
"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer \
  --print-to-pdf=public/resume.pdf "file://$PWD/resume/resume.html"
