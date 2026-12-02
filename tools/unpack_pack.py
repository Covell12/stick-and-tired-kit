"""python3 -I tools/unpack_pack.py <pack.bin> <out_dir>   Unpacks a media pack downloaded through Chrome (GUIDE 2c, "Getting media into the workspace").
Pack layout: [uint32 little-endian length of the JSON header][JSON list of {name, len, title, lic, artist, page}][the files' bytes, in order].
Writes each file into out_dir plus meta.json (titles, licences, authors, source pages for edit.json and CREDITS.md). Use a new, empty out_dir."""
import json, struct, sys
src, out = sys.argv[1], sys.argv[2]
b = open(src, 'rb').read(); n = struct.unpack('<I', b[:4])[0]; meta = json.loads(b[4:4 + n]); p = 4 + n
for m in meta:
    if 'len' not in m: print('missing', m); continue
    name = m['name'].replace('/', '_').replace('..', '_')
    open(f"{out}/{name}", 'wb').write(b[p:p + m['len']]); p += m['len']
json.dump(meta, open(f'{out}/meta.json', 'w'), indent=1)
for m in meta: print(m['name'], m.get('len'), '|', m.get('title'), '|', m.get('lic'), '|', m.get('artist'))
