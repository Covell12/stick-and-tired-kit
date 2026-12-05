#!/usr/bin/env bash
# bash tools/thumb.sh <episode> [episode ...]   (or: bash tools/thumb.sh all)
#   -> out/thumbs/<episode>.jpg : the custom thumbnail, 1080x1920 JPEG under 2 MB (YouTube's limit), from src/episodes/<episode>/thumb.tsx
#   then: python3 tools/thumb_sheet.py  -> out/thumbs/_sheet.jpg, every thumbnail at feed size. Look at both (GUIDE.md section 7b).
set -euo pipefail
cd "$(dirname "$0")/.."
[ $# -ge 1 ] || { echo "usage: bash tools/thumb.sh <episode> [episode ...] | all"; exit 1; }
LIST="$(IFS=,; echo "$*")"
# a private temp folder for this run: Remotion leaves a ~200 MB bundle in the temp folder, and parallel renders must not delete each other's
export TMPDIR="$(mktemp -d /tmp/thumbs-tmp-XXXXXX)"
trap 'rm -rf "$TMPDIR"' EXIT
node tools/thumb.mjs "$LIST"
python3 - <<'PY'
import os
from PIL import Image
for ep in open('out/thumbs/_png/_last.txt').read().split():
    im = Image.open(f'out/thumbs/_png/{ep}.png').convert('RGB')
    assert im.size == (1080, 1920), (ep, im.size)
    out = f'out/thumbs/{ep}.jpg'
    for q in (92, 88, 84, 80, 75, 70, 60):          # best quality that stays under 2 MB
        im.save(out, quality=q, optimize=True, progressive=True, subsampling=0 if q >= 88 else 2)
        if os.path.getsize(out) < 1_950_000: break
    print(f'{out}  1080x1920  q{q}  {os.path.getsize(out)/1e6:.2f} MB')
PY
