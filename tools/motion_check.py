#!/usr/bin/env python3
"""How much moves on screen, second by second.   python3 tools/motion_check.py <episode>     (needs out/<episode>.mp4: render first)

Compares frames 0.1 s apart at low resolution, with the caption band masked out, and prints one bar per second.
A stretch counts as STILL when less than 0.25% of the picture changes per 0.1 s (only blinking and breathing).
Fails if any still stretch is longer than 1.0 s, if more than 12% of the episode is still, or if the average change is under 9%
(GUIDE.md section 4, "Motion"). Measured on Nov 30, 2026: nvidia 10.8% average and 13% still; iran, rename-ai and openai-limits about 5% and 20 to 29% still.
Exception (added Dec 4, 2026 by afterimage): an episode whose edit.json lists "still_ok": [[from, to, why], ...] has those windows left out
of all three measures, and the output names them. Only for genres where stillness IS the content (the stare of an afterimage illusion)."""
import subprocess, sys, os, json
import numpy as np
ep = sys.argv[1]
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
src = ep if ep.endswith('.mp4') else f'{root}/out/{ep}.mp4'
W, H, FPS, THR, MAX_STILL, MAX_SHARE, MIN_AVG = 135, 240, 10, 0.25, 1.0, 0.12, 9.0
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', src, '-vf', f'fps={FPS},scale={W}:{H},format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
f = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16)
f[:, 172:202, :] = 0                                              # captions change every few words: not counted
changed = (np.abs(np.diff(f, axis=0)) > 24).mean(axis=(1, 2)) * 100   # % of pixels that changed in each 0.1 s step
still = changed < THR
EXCUSED = []
edp = f'{root}/src/episodes/{ep}/edit.json'
if not ep.endswith('.mp4') and os.path.exists(edp): EXCUSED = json.load(open(edp)).get('still_ok', [])
keep = np.ones(len(changed), bool)
for a, b, why in EXCUSED: keep[int(round(a * FPS)):int(round(b * FPS))] = False
full = changed.copy()
runs, i = [], 0
still = still & keep
while i < len(still):
    if still[i]:
        j = i
        while j < len(still) and still[j]: j += 1
        if (j - i) / FPS > MAX_STILL: runs.append((i / FPS, j / FPS))
        i = j
    else: i += 1
for s in range(0, len(changed), FPS):
    c = full[s:s + FPS]; m = c.mean()
    print(f'{s // FPS:>3}s {m:5.1f}  ' + '#' * min(60, int(m * 3)) + ('   excused' if not keep[s:s + FPS].any() else '   still' if still[s:s + FPS].mean() > 0.7 else ''))
for a, b, why in EXCUSED: print(f'EXCUSED {a:.1f}s to {b:.1f}s ({b - a:.1f} s): {why} (edit.json still_ok, GUIDE 2b "illusion")')
changed = changed[keep]; share = still[keep].mean() if keep.any() else 0.0
print(f'\n{ep}: average change {changed.mean():.2f}% per 0.1 s, still for {share * 100:.0f}% of the time, longest still stretch {max([b - a for a, b in runs], default=0):.1f} s' + (f' (measured over the {keep.sum() / FPS:.1f} s outside the excused windows; whole video {full.mean():.2f}%)' if EXCUSED else ''))
bad = [f'still from {a:.1f}s to {b:.1f}s ({b - a:.1f} s): add a move, a prop entrance or a camera move there' for a, b in runs]
if share > MAX_SHARE: bad.append(f'still {share * 100:.0f}% of the time; the limit is {MAX_SHARE * 100:.0f}%')
if changed.mean() < MIN_AVG: bad.append(f'average change {changed.mean():.1f}%; the target is {MIN_AVG}% or more (nvidia, the reference, is 10.8%)')
for b in bad: print('FAIL', b)
print('OK' if not bad else f'{len(bad)} to fix')
sys.exit(1 if bad else 0)
