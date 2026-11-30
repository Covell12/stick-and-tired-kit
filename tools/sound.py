"""One-time sound library builder.  python3 tools/sound.py
Writes public/sfx/*.wav (effects) and public/music/bounce.wav (60 s music bed). All synthesized here, so nothing is licensed from anyone."""
import numpy as np, soundfile as sf, os
from scipy.signal import butter, lfilter
SR = 44100; rng = np.random.default_rng(7)
root = os.path.join(os.path.dirname(__file__), '..', 'public')
os.makedirs(f'{root}/sfx', exist_ok=True); os.makedirs(f'{root}/music', exist_ok=True)
def tt(d): return np.arange(int(SR * d)) / SR
def hp(x, f): b, a = butter(2, f / (SR / 2), 'high'); return lfilter(b, a, x)
def lp(x, f): b, a = butter(2, f / (SR / 2), 'low'); return lfilter(b, a, x)
def note(m): return 440 * 2 ** ((m - 69) / 12)
def pluck(f, d=0.35):
    t = tt(d); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 9) + 0.35 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 28)) * np.minimum(1, t * 400)
def save(name, x, peak=0.8):
    x = np.asarray(x, dtype=np.float32); x = x / max(1e-9, np.abs(x).max()) * peak
    sf.write(f'{root}/sfx/{name}.wav', x, SR)

def pop(f=600, d=0.09):
    t = tt(d); fr = f * (1 + 1.2 * t / d); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 25)
def thud():
    t = tt(0.4); f = 40 + 110 * np.exp(-t * 25); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11)
    return x + 0.5 * lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 40)
def whoosh(d=0.35, up=True):
    t = tt(d); x = rng.standard_normal(len(t)); n = len(t); out = np.zeros(n)
    for s in range(8):
        a, b_ = s * n // 8, (s + 1) * n // 8; u = (s + 0.5) / 8; u = u if up else 1 - u
        fc = 500 + 3500 * u; bb, aa = butter(2, [fc * 0.7 / (SR / 2), fc * 1.3 / (SR / 2)], 'band'); out[a:b_] = lfilter(bb, aa, x)[a:b_]
    return out * np.sin(np.pi * t / d) ** 2
def sweep(f0, f1, d, wob=0):
    t = tt(d); f = f0 + (f1 - f0) * (t / d) + wob * np.sin(2 * np.pi * 9 * t); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * np.minimum(1, t / d)) ** 0.5
def tick():
    t = tt(0.03); return hp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 150)
def step():
    t = tt(0.07); return lp(rng.standard_normal(len(t)), 700) * np.exp(-t * 60) + 0.6 * np.sin(2 * np.pi * 90 * t) * np.exp(-t * 50)
def spit():
    t = tt(0.4); return hp(rng.standard_normal(len(t)), 1800) * np.exp(-t * 9) * (0.6 + 0.4 * np.sin(2 * np.pi * 45 * t))
def bell(f=1568):
    t = tt(0.9); return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.01 * t)) * np.exp(-t * 6)
def crunch():
    t = tt(0.12); return hp(rng.standard_normal(len(t)), 2000) * (rng.random(len(t)) > 0.6) * np.exp(-t * 20)
def fanfare():
    out = np.zeros(int(SR * 0.9))
    for i, m in enumerate([72, 76, 79, 84]):
        p = pluck(note(m), 0.55); a = int(i * 0.07 * SR); out[a:a + len(p)] += p
    return out
def ring():
    t = tt(0.3); return (np.sin(2 * np.pi * 1400 * t) * (np.sin(2 * np.pi * 22 * t) > 0) + np.sin(2 * np.pi * 1750 * t) * (np.sin(2 * np.pi * 22 * t) <= 0)) * np.minimum(1, t * 100) * np.minimum(1, (0.3 - t) * 100)
def skid():
    t = tt(0.4); return hp(rng.standard_normal(len(t)), 1500) * np.exp(-t * 6) * (0.5 + 0.5 * np.sin(2 * np.pi * 70 * t)) + 0.4 * sweep(900, 500, 0.4)

for name, x in dict(pop=pop(600), pop_hi=pop(760), pop_lo=pop(440), thud=thud(), whoosh=whoosh(0.38), whoosh_down=whoosh(0.38, False),
                    slide_down=sweep(1100, 220, 0.34), boing=sweep(250, 700, 0.35, wob=60), jump=sweep(300, 900, 0.25), huh=sweep(520, 820, 0.14),
                    tick=tick(), step=step(), spit=spit(), bell=bell(), crunch=crunch(), fanfare=fanfare(), ring=ring(), skid=skid()).items():
    save(name, x)

# ---- music bed: 60 s, 120 bpm, C Am F G ----
N = SR * 60; music = np.zeros((N, 2))
def add(x, t0, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N: return
    x = x[:N - i]; music[i:i + len(x), 0] += x * g * (1 - max(0, pan)); music[i:i + len(x), 1] += x * g * (1 + min(0, pan))
def bass(f, d=0.4):
    t = tt(d); x = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2 * f * t) + 0.15 * np.sin(2 * np.pi * 3 * f * t); return x * np.exp(-t * 6) * np.minimum(1, t * 300)
def kick():
    t = tt(0.22); f = 45 + 90 * np.exp(-t * 30); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 16)
def hat():
    t = tt(0.04); return hp(rng.standard_normal(len(t)), 7000) * np.exp(-t * 90)
def clap():
    t = tt(0.14); return hp(rng.standard_normal(len(t)), 1200) * np.exp(-t * 35)
prog = [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [57, 60, 65]), (43, [59, 62, 67])]
mel = [[72, None, 76, 79, None, 76, 72, None], [69, None, 72, 76, None, 72, 69, None], [65, None, 69, 72, 77, None, 72, 69], [67, 71, 74, None, 79, None, 74, 71]]
mel2 = [[79, 76, None, 72, 76, None, 79, 84], [76, None, 72, 69, None, 72, 76, None], [77, None, 72, 69, 65, None, 69, 72], [74, 79, None, 74, 71, None, 67, None]]
for b in range(30):
    t0 = b * 2.0; root_, ch = prog[b % 4]
    for q in range(4):
        tb = t0 + q * 0.5
        add(bass(note(root_ if q % 2 == 0 else root_ + 7)), tb, 0.55)
        for m in ch: add(pluck(note(m), 0.22), tb + 0.25, 0.16, pan=0.3)
        add(hat(), tb + 0.25, 0.10, pan=-0.3)
        if q % 2 == 0: add(kick(), tb, 0.5)
        else: add(clap(), tb, 0.13)
    if b >= 1:
        for e, m in enumerate((mel if (b // 4) % 2 == 0 else mel2)[b % 4]):
            if m: add(pluck(note(m), 0.4), t0 + e * 0.25, 0.20, pan=-0.2)
music = np.tanh(music * 1.2); music /= np.abs(music).max() / 0.8
sf.write(f'{root}/music/bounce.wav', music.astype(np.float32), SR)
print('sound library written')
