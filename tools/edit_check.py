"""python3 tools/edit_check.py <episode>     Checks an EDIT (GUIDE section 2c) before it is rendered. Reads src/episodes/<episode>/edit.json.
Fails on: length outside 18-22 s; a shot longer than 3 s (the end card may be longer); more than 9 words on a shot (the date tag does not count); a shot with no source;
a media file that is missing, not listed, marked as showing people, or under a licence other than public domain, CC0 or CC BY; music with no licence.
Two owner exceptions (Dec 1, 2026): media marked owner_supplied (photos the owner sends; they live in public/<ep>/owner/, which git ignores, and may show people),
and music marked added_in: youtube_app (a song the owner adds from the Shorts library in the phone app; the file then has no music)."""
import sys, os, json, re
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); ep = sys.argv[1]
d = json.load(open(f'{root}/src/episodes/{ep}/edit.json')); beats = d['beats']; bad = []
bt = lambda n: beats[n] if n < len(beats) else beats[-1] + (n - len(beats) + 1) * (beats[-1] - beats[-2])
OK = re.compile(r'^(public domain|cc0|cc by [0-9.]+)$', re.I)
# Patterns that make on-screen text read as machine-written (owner, Dec 1, 2026). A real quote is exempt from none of these except the ellipsis inside it.
AI_TELLS = [(r'[\u2014\u2013]|--', 'has a dash; split it into two lines or cut it'), (r'^[^“"‘]*\u2026|^[^“"‘]*\.\.\.', 'trails off with an ellipsis'),
            (r';', 'has a semicolon'), (r'^[A-Z ’\']{2,24}\?$', 'is a rhetorical question; state the fact instead'),
            (r'^[^“"‘0-9$]{3,30}:$', 'is a colon set-up ("THE PLAN:"); put the fact itself on screen'),
            (r'\b(plot twist|buckle up|here.s the thing|game.?changer|unveil|delve|meanwhile|little did|in his own words|the result\?|enter |spoiler)\b', 'uses a stock phrase'),
            (r'\b(\w+), (\w+),? and (\w+)\b', 'lists three things (the rule of three reads as written by a machine)')]
cards = d['cards']; total = bt(cards[-1]['beats'][1]); media = {m['file']: m for m in d['media']}
print(f'{ep}: {len(cards)} shots, {total:.1f} s, {d.get("bpm")} BPM, drop on beat {d.get("drop_beat")}')
# pause ("pause the video" challenge, added Dec 4, 2026 by pause-challenge): no voice, 30 to 42 s, rounds with one target frame each; the
# "shots" are scene times for the contact sheets, so they may last longer than 3 s; on-screen lines must not ask questions (the end card
# says "Comment your best try", not a question); only lines that state a fact need a source; the end card asks for a comment.
PAUSE = d.get('format') == 'pause'
if PAUSE:
    if not 30 <= total <= 42: bad.append(f'length {total:.1f} s; a pause challenge is 30 to 42 s')
    if not any('comment' in ' '.join(c['text']).lower() for c in cards[-4:]): bad.append('the end card should ask for a comment')
elif not 18 <= total <= 22: bad.append(f'length {total:.1f} s; an edit is 18 to 22 s')
for i, c in enumerate(cards):
    a, b = bt(c['beats'][0]), bt(c['beats'][1]); words = sum(len(x.split()) for x in c['text']); last = i == len(cards) - 1
    flag = ''
    if b - a > 3.05 and not last and not PAUSE: bad.append(f'shot {i + 1} lasts {b - a:.1f} s; 3 s at most'); flag = ' LONG'
    if words > 9: bad.append(f'shot {i + 1} has {words} words; 9 at most'); flag += ' WORDY'
    # owner, Dec 1, 2026: text must not look machine-written (GUIDE 2c, "Text")
    if not d.get('before_text_rule'):
        for line in c['text'] + ([c['tag']] if c.get('tag') else []):
            for pat, why in AI_TELLS:
                if re.search(pat, line, re.I): bad.append(f'shot {i + 1}: "{line}" {why}')
            if PAUSE and '?' in line: bad.append(f'shot {i + 1}: "{line}" asks a question')
            letters = re.sub(r'[^A-Za-z]', '', line)
            if len(letters) > 5 and letters.isupper(): bad.append(f'shot {i + 1}: "{line}" is in capitals; edits are set in sentence case in the serif (GUIDE 2c)')
    # owner, Dec 1, 2026: after the drop only statistics and short quotes or phrases
    if d.get('drop_beat') is not None and c['beats'][0] >= d['drop_beat'] and not last and not d.get('before_text_rule'):   # edits made before the rule are marked and left as they are
        quote = bool(c['text']) and c['text'][0].lstrip()[:1] in '“"‘'
        cap = 6 if quote else 4
        if words > cap: bad.append(f'shot {i + 1} (after the drop) has {words} words; {cap} at most for a {"quote" if quote else "stat or phrase"}'); flag += ' WORDY'
        if c.get('tag') and len(c['tag'].replace('·', ' ').split()) > 4: bad.append(f'shot {i + 1}: tag "{c["tag"]}" is longer than 4 words')
    if not c.get('source') and not last and not (PAUSE and not c['text']): bad.append(f'shot {i + 1} has no source')
    for f in ([c['media']] if isinstance(c.get('media'), str) else c.get('media') or []):
        if f not in media: bad.append(f'shot {i + 1}: {f} is not in the media list')
    print(f'  {i + 1:2d}  {a:5.2f}-{b:5.2f}  {str(c.get("media") or "card"):22s} {" / ".join(c["text"])}{flag}')
if i and cards[0]['beats'][0] != 0: bad.append('the first shot must start on beat 0')
if d.get('drop_beat') is not None and d['drop_beat'] not in [c['beats'][0] for c in cards]: bad.append(f'no shot starts on the drop (beat {d["drop_beat"]}); put the turn of the story there')
for f, m in media.items():
    if m.get('owner_supplied'):
        if not os.path.exists(f'{root}/public/{ep}/owner/{f}'): bad.append(f'{f} (owner) is missing from public/{ep}/owner')
        continue
    if not os.path.exists(f'{root}/public/{ep}/media/{f}'): bad.append(f'{f} is listed but missing from public/{ep}/media')
    if not OK.match(m.get('licence', '').strip()): bad.append(f'{f}: licence "{m.get("licence")}" is not public domain, CC0 or CC BY')
    if m.get('people'): bad.append(f'{f} shows real people; not allowed')
    if not m.get('page') or not m.get('author'): bad.append(f'{f}: author or source page missing')
for f in (os.listdir(f'{root}/public/{ep}/media') if os.path.isdir(f'{root}/public/{ep}/media') else []):   # a drawn edit (ipo-scale) has no media folder
    if f not in media: bad.append(f'{f} is in the media folder but not listed in edit.json')
mu = d.get('music', {})
if mu.get('added_in') == 'youtube_app': print(f'  music: "{mu.get("title")}" is added in the YouTube app; render has sound effects only')
elif not OK.match(mu.get('licence', '')) or not mu.get('page'): bad.append('music: licence or source page missing')
used = {f for c in cards for f in ([c['media']] if isinstance(c.get('media'), str) else c.get('media') or [])}
for f in media:
    if f not in used: bad.append(f'{f} is listed but no shot uses it')
print('credits for the description:'); print('  Music: "%s" by %s, %s' % (mu.get('title'), mu.get('artist'), mu.get('licence', 'added in the YouTube app')))
for f, m in media.items(): print('  %s: %s' % (m['title'], 'supplied by the owner' if m.get('owner_supplied') else '%s, %s' % (m['author'], m['licence'])))
print('\n'.join('FAIL ' + b for b in bad) if bad else 'OK'); sys.exit(1 if bad else 0)
