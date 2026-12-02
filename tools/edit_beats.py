"""python3 tools/edit_beats.py <episode>
For the EDIT format. Reads public/<episode>/music.mp3 (the 20-odd seconds of the track that the edit uses), finds the beats and the loudest jump
(the "drop"), and writes them into src/episodes/<episode>/edit.json as "beats" (seconds) and "drop_beat". Shots are then cut on those beats.
Needs librosa:  pip install --break-system-packages librosa
To choose the section in the first place: python3 tools/edit_beats.py --scan <track.mp3> prints the tempo and how loud each 5 seconds is."""
import sys, os, json, warnings
warnings.filterwarnings('ignore')
import numpy as np, librosa
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
if sys.argv[1] == '--scan':
    y, sr = librosa.load(sys.argv[2], sr=22050, mono=True); tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units='time')
    rms = librosa.feature.rms(y=y, hop_length=512)[0]; t = librosa.frames_to_time(np.arange(len(rms)), sr=sr, hop_length=512)
    print('length %.0f s, tempo %.1f BPM, first beats %s' % (len(y) / sr, float(np.atleast_1d(tempo)[0]), np.round(beats[:8], 3)))
    print('loudness per 5 s:', ' '.join('%d:%.2f' % (a, rms[(t >= a) & (t < a + 5)].mean()) for a in range(0, int(len(y) / sr) - 5, 5)))
    sys.exit()
ep = sys.argv[1]; p = f'{root}/src/episodes/{ep}/edit.json'; d = json.load(open(p))
y, sr = librosa.load(f'{root}/public/{ep}/music.mp3', sr=22050, mono=True)
tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units='time'); tempo = float(np.atleast_1d(tempo)[0])
# a steady grid from the detected beats (least squares), starting at 0 if the first beat is near the start
k = np.arange(len(beats)); per, off = np.polyfit(k, beats, 1)
while off > per * 0.5: off -= per
grid = [round(float(off + i * per), 3) for i in range(int((len(y) / sr - off) / per) + 1)]
grid = [max(0.0, g) for g in grid]
rms = librosa.feature.rms(y=y, hop_length=256)[0]; t = librosa.frames_to_time(np.arange(len(rms)), sr=sr, hop_length=256)
lv = [rms[(t >= g) & (t < g + per)].mean() for g in grid[:-1]]; jumps = [lv[i] / max(1e-6, np.mean(lv[max(0, i - 4):i])) if i >= 4 else 0 for i in range(len(lv))]
drop = int(np.argmax(jumps)); d['bpm'] = round(60 / per, 1); d['beats'] = grid; d['drop_beat'] = drop
json.dump(d, open(p, 'w'), indent=1)
print(f'{ep}: {d["bpm"]} BPM, {len(grid)} beats, one beat = {per:.3f} s, drop on beat {drop} at {grid[drop]:.2f} s (x{jumps[drop]:.1f} louder)')
