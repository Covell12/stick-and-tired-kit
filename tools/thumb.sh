#!/usr/bin/env bash
# bash tools/thumb.sh <episode>   -> out/<episode>_thumb.jpg  (1080x1920 custom thumbnail from src/episodes/<episode>/thumb.tsx, under 2 MB)
# and out/<episode>_thumb_small.jpg, the same picture at stamp size, to judge whether it still reads in a feed.
set -euo pipefail
cd "$(dirname "$0")/.."
EP="$1"
CHROME="${CHROME:-/usr/bin/google-chrome}" node tools/stills.mjs "thumb-$EP" 0 >/dev/null
cp "out/stills/thumb-${EP}_0.jpg" "out/${EP}_thumb.jpg"
python3 -c "
from PIL import Image
im=Image.open('out/${EP}_thumb.jpg'); im.resize((180,320)).save('out/${EP}_thumb_small.jpg', quality=85)
import os; print('out/${EP}_thumb.jpg', im.size, round(os.path.getsize('out/${EP}_thumb.jpg')/1e6,2), 'MB')"
