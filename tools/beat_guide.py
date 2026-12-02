"""python3 tools/beat_guide.py <episode>   For an edit whose song is added in the YouTube app: out/<episode>_beat-guide.mp4 = the render with the kit's
real tick recording on every beat of edit.json (louder on bar lines, loudest on the drop), so the owner can line the song up by ear."""
import sys, json, os, subprocess, soundfile as sf, numpy as np
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); ep = sys.argv[1]
d = json.load(open(f'{root}/src/episodes/{ep}/edit.json')); end = d['cards'][-1]['beats'][0]
tk, sr = sf.read(f'{root}/public/sfx/tick.wav'); tk = tk if tk.ndim == 1 else tk.mean(1)
out = np.zeros(int((d['beats'][-1] + 2) * sr))
for i, b in enumerate(d['beats'][:end]):
    s = int(b * sr); g = 1.0 if i == d['drop_beat'] else 0.85 if i % 4 == 0 else 0.4
    n = min(len(tk), len(out) - s); out[s:s + n] += tk[:n] * g
sf.write('/tmp/_ticks.wav', out, sr)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{root}/out/{ep}.mp4', '-i', '/tmp/_ticks.wav', '-filter_complex', '[0:a][1:a]amix=inputs=2:normalize=0[a]',
                '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', f'{root}/out/{ep}_beat-guide.mp4'], check=True)
print(f'out/{ep}_beat-guide.mp4')
