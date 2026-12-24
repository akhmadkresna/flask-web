#!/usr/bin/env bash
# Regenerates static/thumbs/*.jpg from real frames of each episode.
# Needs: the app running on :5050, node + playwright, python3 + Pillow.   Usage: tools/make_thumbs.sh
set -euo pipefail
cd "$(dirname "$0")/.."
TMP=$(mktemp -d)
declare -A POSTER=( [runaway-pizza]=676 [rocket-pup]=380 [dino-party]=590 [new-year]=1139 )   # seconds into each episode
for slug in "${!POSTER[@]}"; do
  NOCAP=1 node tools/shoot.mjs "$slug" "${POSTER[$slug]}" "$TMP" >/dev/null
  python3 - "$TMP" "$slug" <<'PY'
import sys, glob
from PIL import Image
tmp, slug = sys.argv[1:3]
f = glob.glob(f"{tmp}/{slug}-*.png")[0]
Image.open(f).convert("RGB").resize((800, 450), Image.LANCZOS).save(f"static/thumbs/{slug}.jpg", quality=84, optimize=True)
PY
  echo "thumb: $slug"
done
rm -rf "$TMP"
