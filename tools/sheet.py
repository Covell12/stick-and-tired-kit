"""Contact sheet for checking an episode by eye.   python3 tools/sheet.py <episode> [extra,frame,numbers]
Renders one frame shortly after the start of every sentence, one at its end, plus any extra frames, and tiles them
into out/sheets/<episode>_N.jpg (12 frames per sheet, each labelled with its time). Look at every sheet before rendering the video."""
import sys, json, os, subprocess
from PIL import Image, ImageDraw
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); ep = sys.argv[1]
frames = set(int(x) for x in sys.argv[2].split(',')) if len(sys.argv) > 2 else set()
if os.path.exists(f'{root}/src/episodes/{ep}/edit.json'):   # EDIT format: one frame early in each shot and one near its end
    ed = json.load(open(f'{root}/src/episodes/{ep}/edit.json')); fps = 30; bts = ed['beats']
    bt = lambda n: bts[n] if n < len(bts) else bts[-1] + (n - len(bts) + 1) * (bts[-1] - bts[-2])
    for c in ed['cards']:
        a, b = bt(c['beats'][0]), bt(c['beats'][1]); frames.add(round((a + min(0.35, (b - a) * 0.4)) * fps)); frames.add(round((b - 0.07) * fps))
    tm = {'duration': bt(ed['cards'][-1]['beats'][1])}
else:
    tm = json.load(open(f'{root}/src/episodes/{ep}/timing.json')); fps = tm['fps']
    for s in tm['sentences']:
        frames.add(round((s['start'] + min(0.45, (s['end'] - s['start']) * 0.5)) * fps)); frames.add(round((s['end'] - 0.05) * fps))
last = round(tm['duration'] * fps) - 1
frames |= {4, last - 45, last - 15}
frames = sorted(f for f in frames if 0 <= f <= last)
env = dict(os.environ); env.setdefault('CHROME', '/usr/bin/google-chrome')
r = subprocess.run(['node', 'tools/stills.mjs', ep, ','.join(map(str, frames))], cwd=root, env=env, capture_output=True, text=True)
if r.returncode: raise SystemExit('render failed:\n' + '\n'.join(l for l in (r.stdout + r.stderr).splitlines() if 'emory' not in l and 'docker' not in l)[-1500:])
os.makedirs(f'{root}/out/sheets', exist_ok=True)
W, H = 324, 576
for n in range(0, len(frames), 12):
    part = frames[n:n + 12]; sheet = Image.new('RGB', (W * 6, H * 2), 'white'); d = ImageDraw.Draw(sheet)
    for i, f in enumerate(part):
        im = Image.open(f'{root}/out/stills/{ep}_{f}.jpg').resize((W, H)); x, y = (i % 6) * W, (i // 6) * H
        sheet.paste(im, (x, y)); d.rectangle([x, y, x + 92, y + 22], fill='black'); d.text((x + 5, y + 5), f'{f / fps:5.2f}s f{f}', fill='white')
    out = f'{root}/out/sheets/{ep}_{n // 12 + 1}.jpg'; sheet.save(out, quality=85); print(out)
