#!/usr/bin/env bash
# bash tools/render.sh <episode>   -> out/<episode>.mp4 at YouTube loudness (LUFS=-20 for an edit whose song is added in the YouTube app). Prints size, duration and loudness.
set -euo pipefail
cd "$(dirname "$0")/.."
EP="$1"; CHROME_BIN="${CHROME:-/usr/bin/google-chrome}"; mkdir -p out
ARGS=(); [ -x "$CHROME_BIN" ] && ARGS+=(--browser-executable="$CHROME_BIN"); [ -n "${CONC:-}" ] && ARGS+=(--concurrency="$CONC")   # CONC=2 when memory is short (parallel agents)
npx remotion render src/index.ts "$EP" "out/_raw_$EP.mp4" --crf=18 --log=error "${ARGS[@]}"
ffmpeg -y -loglevel error -i "out/_raw_$EP.mp4" -c:v copy -af loudnorm=I=${LUFS:--14}:TP=-1.5,alimiter=limit=0.84:level=false -c:a aac -b:a 192k -ar 48000 -movflags +faststart "out/_tmp_$EP.mp4"
mv "out/_tmp_$EP.mp4" "out/$EP.mp4"; rm -f "out/_raw_$EP.mp4"
ffprobe -v error -show_entries format=duration:stream=width,height -of default=nw=1 "out/$EP.mp4" | grep -v N/A
ffmpeg -hide_banner -i "out/$EP.mp4" -af loudnorm=print_format=summary -vn -f null - 2>&1 | grep -E "Input (Integrated|True Peak)"
echo "out/$EP.mp4"
