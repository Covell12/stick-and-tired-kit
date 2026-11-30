# Stick and Tired video kit

Reusable kit for the Stick and Tired channel (@stickandtiredtv): vertical stickman news Shorts built with Remotion.

**Start with `GUIDE.md`.** It is the rulebook and the manual.

Quick commands
- new episode: `python3 tools/new_episode.py <name>`
- script check (facts, length, banned phrases): `python3 tools/script_check.py <name>`
- motion check (how much moves, where it goes still): `python3 tools/motion_check.py <name>`
- thumbnail: `bash tools/thumb.sh <name>`
- voice (ElevenLabs): `python3 tools/voice_import.py <name> --text`, generate in Chrome, then `python3 tools/voice_import.py <name> <file.mp3> 1.1`
- voice (built-in fallback): `python3 tools/voice.py <name>`
- either way, read `src/episodes/<name>/voice_report.txt`
- visual check: `python3 tools/sheet.py <name>`
- render: `bash tools/render.sh <name>`
- upload copy for YouTube (under 3.8 MB): `bash tools/upload_copy.sh <name>`, then GUIDE.md section 7
- reference pictures of all poses, sets and props: `python3 tools/gallery.py` → `docs/`
- brand graphics: `node tools/brand.mjs "STICK AND TIRED"`

Setup on a new machine
- `npm install`
- `pip install kokoro-onnx soundfile sherpa-onnx scipy pillow`
- Kokoro voice files (`kokoro-v1.0.onnx`, `voices-v1.0.bin`) from github.com/thewh1teagle/kokoro-onnx/releases → set `KOKORO_DIR`
- Speech-check models from github.com/k2-fsa/sherpa-onnx/releases (asr-models): `sherpa-onnx-whisper-base.en` → `ASR_DIR`, and `sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8` (word timings for imported narration) → `ASR_TS_DIR`
- Sound packs: `python3 tools/sfx_pack.py <folder>` rebuilds `public/sfx` from the Kenney CC0 packs (already included)
- A Chrome/Chromium for rendering → set `CHROME` to its path if Remotion cannot download its own
