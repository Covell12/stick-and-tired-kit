"""python3 tools/sfx_pack.py <folder with the Kenney packs>
Rebuilds public/sfx from real recordings (Kenney audio packs, CC0: free for any use, no credit required).
 - MAP below says which recording becomes which kit sound name. Change a line and re-run to swap a sound.
 - Sounds not in MAP keep their synthesized version (made by tools/sound.py).
 - Every recording is also copied to public/sfx/lib/<pack>/ so an episode can use any of them: ['lib/impact/impact_glass_heavy_000.ogg', time, vol]  (interface and ui packs are .wav)
"""
import sys, os, glob, shutil, subprocess
import numpy as np, soundfile as sf
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); src = sys.argv[1]
MAP = {  # kit name: recording (file name without extension)
    'thud': 'impact_punch_heavy_000', 'stamp': 'impact_plank_medium_000', 'fall': 'impact_soft_heavy_000',
    'step': 'footstep_concrete_000', 'step2': 'footstep_concrete_001',
    'pop': 'pluck_001', 'pop_hi': 'pluck_002', 'pop_lo': 'drop_002',
    'tick': 'tick_001', 'bell': 'confirmation_001', 'huh': 'question_001',
    'whoosh': 'maximize_006', 'whoosh_down': 'minimize_006',
    'slide_down': 'high_down', 'jump': 'phase_jump_1', 'fanfare': 'jingles_pizzi_7', 'glass': 'impact_glass_heavy_000', 'paper': 'book_flip_1', 'coins': 'handle_coins',
}
SYNTH = 'pop pop_hi pop_lo thud whoosh whoosh_down slide_down boing jump huh tick step spit bell crunch fanfare ring skid'.split()   # names tools/sound.py makes
PACKS = {'interface': 'kenney-interface-sounds', 'ui': 'kenney-ui-audio', 'impact': 'kenney-impact-sounds-for-godot', 'digital': 'kenney-digital-audio-for-godot', 'rpg': 'kenney-rpg-audio-for-godot', 'jingles': 'kenney-music-jingles-for-godot'}
files = {}
for pack, folder in PACKS.items():
    os.makedirs(f'{root}/public/sfx/lib/{pack}', exist_ok=True)
    for f in sorted(glob.glob(f'{src}/{folder}/**/*.ogg', recursive=True) + glob.glob(f'{src}/{folder}/**/*.wav', recursive=True)):
        name = os.path.splitext(os.path.basename(f))[0]; files.setdefault(name, f)
        shutil.copy(f, f'{root}/public/sfx/lib/{pack}/{os.path.basename(f)}')
    lic = glob.glob(f'{src}/{folder}/LICENSE*')
    if lic: shutil.copy(lic[0], f'{root}/public/sfx/lib/{pack}/LICENSE.txt')
os.makedirs(f'{root}/public/sfx/synth', exist_ok=True)
for name, rec in MAP.items():
    if rec not in files: print('missing', rec); continue
    dst = f'{root}/public/sfx/{name}.wav'
    if name in SYNTH and os.path.exists(dst) and not os.path.exists(f'{root}/public/sfx/synth/{name}.wav'): shutil.copy(dst, f'{root}/public/sfx/synth/{name}.wav')   # keep the synthesized one
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', files[rec], '-ar', '44100', '-ac', '2', f'{dst}.tmp.wav'], check=True)
    x, sr = sf.read(f'{dst}.tmp.wav', dtype='float32'); os.remove(f'{dst}.tmp.wav')
    x = x / max(1e-9, np.abs(x).max()) * 0.8; sf.write(dst, x, sr)
    print('%-12s <- %-28s %.2fs' % (name, rec, len(x) / sr))
print(len(files), 'recordings copied to public/sfx/lib/')
