#!/usr/bin/env bash
# bash tools/setup.sh    One-time setup in a fresh workspace: installs packages and downloads the voice and speech-check models into ./models (about 1.3 GB).
# Everything comes from npm, PyPI and GitHub releases, which a Claude cloud workspace can reach. Safe to re-run; finished steps are skipped.
set -euo pipefail
cd "$(dirname "$0")/.."
echo "== node packages"; [ -d node_modules ] || npm install --no-audit --no-fund
echo "== python packages"; python3 -c "import kokoro_onnx, sherpa_onnx, soundfile, scipy, PIL" 2>/dev/null || pip install --break-system-packages -q kokoro-onnx sherpa-onnx soundfile scipy pillow numpy
mkdir -p models; cd models
get() { [ -e "$2" ] || { echo "   downloading $2"; curl -fsSL --retry 3 -o "$2.part" "$1" && mv "$2.part" "$2"; }; }
echo "== built-in voice (Kokoro)"
get https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx kokoro-v1.0.onnx
get https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin voices-v1.0.bin
echo "== speech-check models"
for m in sherpa-onnx-whisper-base.en sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8; do
  [ -d "$m" ] || { get "https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/$m.tar.bz2" "$m.tar.bz2"; tar xjf "$m.tar.bz2" && rm "$m.tar.bz2"; }
done
cd ..
echo "== tools"; command -v ffmpeg >/dev/null && echo "   ffmpeg ok" || echo "   !! ffmpeg missing: install it"
for c in "${CHROME:-}" /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"; do [ -n "$c" ] && [ -x "$c" ] && { echo "   chrome: $c"; break; }; done
npx tsc && echo "== type-check ok"
echo "Setup done. Next: read GUIDE.md, then  python3 tools/new_episode.py <name>"
