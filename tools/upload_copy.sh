#!/usr/bin/env bash
# bash tools/upload_copy.sh <episode>   -> out/<episode>_upload.mp4, a copy small enough for the Chrome upload tool (limit 3.8 MB per upload).
# Same 1080x1920 picture, two-pass encode at a low bitrate. Flat cartoon art survives this well; YouTube re-encodes whatever it gets anyway.
# It lowers the video bitrate step by step until the file fits. Run tools/render.sh first.
set -euo pipefail
cd "$(dirname "$0")/.."
EP="$1"; IN="out/$EP.mp4"; OUT="out/${EP}_upload.mp4"; LIMIT=3700000
[ -f "$IN" ] || { echo "render first: bash tools/render.sh $EP"; exit 1; }
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
BR=$(python3 -c "print(int(min(900, (3.45e6*8/$DUR - 80000)/1000)))")   # kbit/s that should land near 3.45 MB with 80k audio
while :; do
  ffmpeg -y -loglevel error -i "$IN" -c:v libx264 -b:v ${BR}k -maxrate $((BR*18/10))k -bufsize $((BR*36/10))k -preset slow -pass 1 -passlogfile out/_2pass -an -f null /dev/null
  ffmpeg -y -loglevel error -i "$IN" -c:v libx264 -b:v ${BR}k -maxrate $((BR*18/10))k -bufsize $((BR*36/10))k -preset slow -pass 2 -passlogfile out/_2pass -c:a aac -b:a 80k -movflags +faststart "$OUT"
  SIZE=$(stat -c %s "$OUT" 2>/dev/null || stat -f %z "$OUT")
  [ "$SIZE" -le "$LIMIT" ] && break
  BR=$((BR*85/100)); [ "$BR" -lt 200 ] && { echo "cannot fit under the limit; shorten the episode or upload by hand"; exit 1; }
done
rm -f out/_2pass*
echo "$OUT  $(python3 -c "print(round($SIZE/1e6,2))") MB at ${BR}k video"
