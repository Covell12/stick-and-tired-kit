"""python3 tools/sfx_real.py
Rebuilds every kit sound in public/sfx from real recordings. No sound effect in this kit is synthesized (owner's rule, Nov 30, 2026).
Source: BigSoundBank.com, recorded by Joseph Sardin, CC0 1.0 (free for any use, no credit required; licence page https://bigsoundbank.com/droit.html).
The untouched recordings are in public/sfx/lib/bigsoundbank/<number>.ogg; the number is the sound's number on the site.
CUTS says which stretch of which recording becomes which kit sound: name: (number, start s, end s). Most recordings hold several takes;
change the times to pick another take, then run this again. Only cutting (the start is trimmed to just before the sound begins), a short fade at each end and levelling are applied: no pitch change, no effects.
To add a sound: find it on bigsoundbank.com, download the OGG into public/sfx/lib/bigsoundbank/, add a line to TITLES and to CUTS, run this."""
import os, subprocess, shutil
import numpy as np, soundfile as sf
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); lib = f'{root}/public/sfx/lib/bigsoundbank'
TITLES = {'1074': 'Bubbles Burst (made with the mouth)', '0648': 'Champagne cork #2', '0613': 'Pen click', '2531': 'Counter Bell #3', '1795': 'Whoosh #3', '0573': 'Whoosh #2', '1796': 'Whoosh #4',
          '0105': 'Punch #1', '2452': 'Body Fall #1', '1588': 'Gavel, 1 blow', '0879': 'Squeaker toy #2', '0500': 'Tire squeal', '0164': 'Turned Page', '0193': 'Coins #1', '1553': 'Party horn #1',
          '0206': 'Large spring', '0352': 'Mouth Noises #1', '0253': 'Fixed Telephone Ring #4', '1114': 'Apple crunched #2', '0514': 'Footsteps, Shoe on Concrete', '1835': 'Jumping on concrete #1',
          '0148': 'Glass Burst', '0433': 'Battery Joke #1 (drum sting)', '2402': 'Drum Roll 1 L', '0170': 'Man Snoring', '0019': 'Applause: 150 People', '1405': 'Sigh by the Mouth',
          '0483': 'Finger clashes (finger snaps)', '0007': 'Clock',
          '0588': 'Vinyl Disc: End', '0587': 'Vinyl disc: Start #1', '2858': 'Vinyl Scratch #1', '2861': 'Vinyl Scratch #4', '2868': 'Vinyl Scratch #11', '1485': 'Gong, very strong',
          '1023': 'Explosion far Away #1', '3113': 'Thunder #2', '0218': 'Heart Beat', '2390': 'Paparazzi #2', '2842': 'Typewriter, Key'}
CUTS = {
    # the names the episodes already use
    'pop': ('1074', 0.16, 0.50), 'pop_hi': ('0483', 1.13, 1.45), 'pop_lo': ('0648', 0.20, 0.80), 'tick': ('0007', 0.21, 0.60), 'bell': ('2531', 0.10, 2.60),
    'whoosh': ('1795', 0.20, 0.80), 'whoosh_down': ('1796', 0.15, 0.90), 'slide_down': ('0573', 0.06, 0.70),
    'thud': ('0105', 0.74, 1.25), 'fall': ('2452', 0.04, 0.70), 'stamp': ('1588', 0.0, 0.32), 'huh': ('0879', 0.86, 1.36), 'skid': ('0500', 0.24, 1.20),
    'paper': ('0164', 0.06, 0.70), 'coins': ('0193', 0.12, 1.10), 'fanfare': ('1553', 0.02, 0.94), 'boing': ('0206', 0.05, 1.75), 'spit': ('0352', 0.78, 1.10),
    'ring': ('0253', 0.0, 1.90), 'crunch': ('1114', 0.16, 0.95), 'step': ('0514', 0.02, 0.30), 'step2': ('0514', 0.38, 0.72), 'jump': ('1835', 0.94, 1.45), 'glass': ('0148', 0.0, 1.90),
    # new names
    'click': ('0613', 0.26, 0.60), 'snap': ('0483', 0.11, 0.45), 'rimshot': ('0433', 0.0, 2.40), 'drumroll': ('2402', 0.0, 4.40), 'snore': ('0170', 0.38, 1.95),
    'applause': ('0019', 0.30, 5.00), 'sigh': ('1405', 0.58, 1.95),
    # added Dec 1 for the EDIT format
    'scratch': ('2858', 0.06, 1.13), 'scratch2': ('2868', 0.09, 0.87), 'scratch3': ('2861', 0.07, 1.30), 'record_stop': ('0588', 0.04, 1.44), 'record_start': ('0587', 0.48, 3.19),
    'gong': ('1485', 0.10, 3.53), 'boom': ('1023', 0.03, 0.76), 'thunder': ('3113', 0.77, 4.52), 'heartbeat': ('0218', 0.05, 2.0),
    'camera_burst': ('2390', 0.63, 3.38), 'shutter': ('2390', 0.05, 0.24), 'type': ('2842', 0.16, 0.30),
}
for name, (num, a, b) in CUTS.items():
    tmp = f'{root}/public/sfx/_tmp.wav'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{lib}/{num}.ogg', '-ar', '44100', '-ac', '2', tmp], check=True)
    x, sr = sf.read(tmp, dtype='float32'); os.remove(tmp)
    x = x[int(a * sr):int(b * sr)].copy(); m = np.abs(x).max(axis=1); on = int(np.argmax(m > 0.08 * m.max())); x = x[max(0, on - int(0.008 * sr)):]   # the sound starts within 8 ms, so it lands on its cue
    f = int(0.005 * sr); tail = min(len(x) // 3, int(0.12 * sr))
    x[:f] *= np.linspace(0, 1, f)[:, None]; x[-tail:] *= np.linspace(1, 0, tail)[:, None]
    x = x / max(1e-9, np.abs(x).max()) * 0.8; sf.write(f'{root}/public/sfx/{name}.wav', x, sr)
    print('%-12s <- #%s %-36s %.2f-%.2f s' % (name, num, TITLES[num][:36], a, b))
with open(f'{lib}/SOURCES.md', 'w') as o:
    o.write('# Recordings from BigSoundBank.com\n\nRecorded by Joseph Sardin. Licence: CC0 1.0 (https://bigsoundbank.com/droit.html). Downloaded Nov 30, 2026 as OGG from `https://bigsoundbank.com/UPLOAD/ogg/<number>.ogg`.\n\n| File | Title on the site | Kit sounds cut from it |\n|---|---|---|\n')
    for num, title in sorted(TITLES.items()):
        o.write(f"| {num}.ogg | {title} | {', '.join(n for n, c in CUTS.items() if c[0] == num)} |\n")
shutil.rmtree(f'{root}/public/sfx/synth', ignore_errors=True)
print(len(CUTS), 'kit sounds written; none synthesized')
