"""python3 tools/gallery.py  -> docs/poses.jpg, docs/sets.jpg, docs/props.jpg, docs/moves.jpg, docs/outfits.jpg : pictures of every pose, set and prop in the kit."""
import os, subprocess, shutil
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
env = dict(os.environ); env.setdefault('CHROME', '/usr/bin/google-chrome')
subprocess.run(['node', 'tools/stills.mjs', 'gallery-poses,gallery-sets,gallery-props,gallery-moves,gallery-outfits', '0'], cwd=root, env=env, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
os.makedirs(f'{root}/docs', exist_ok=True)
for n in ('poses', 'sets', 'props', 'moves', 'outfits'): shutil.copy(f'{root}/out/stills/gallery-{n}_0.jpg', f'{root}/docs/{n}.jpg'); print(f'docs/{n}.jpg')
