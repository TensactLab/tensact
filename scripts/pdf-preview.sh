#!/usr/bin/env bash
# Make the first-page preview image for a research paper.
# Usage: scripts/pdf-preview.sh public/papers/my-paper.pdf   ->   public/images/papers/my-paper.jpg
# Needs `pdftoppm` (poppler-utils). Any tool that exports page 1 as a JPG (about 800px wide) works too.
set -euo pipefail
pdf="$1"; name="$(basename "${pdf%.pdf}")"
mkdir -p public/images/papers
pdftoppm -jpeg -jpegopt quality=85 -r 100 -f 1 -l 1 -singlefile "$pdf" "public/images/papers/$name"
echo "Wrote public/images/papers/$name.jpg"
