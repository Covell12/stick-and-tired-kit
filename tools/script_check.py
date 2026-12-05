#!/usr/bin/env python3
"""Check a script against GUIDE.md section 2 before voicing it.   python3 tools/script_check.py <episode | path/to/script.json> [speed]

Reads src/episodes/<episode>/script.json: a list of
  {id, text, say?, gap?, facts?: [..], screen?: [..], aside?: true}
facts  = the sourced facts this sentence SAYS (each one a date, number, name, quote or event from sources.md)
screen = extra sourced facts shown as text while the sentence plays and not said (date chip, ticker, label)
aside  = a reaction line that carries no fact (at most 2 per episode, the sign-off included)
The voice tools ignore facts / screen / aside. Exit code 1 if anything is marked FAIL."""
import json, os, re, sys

ep = sys.argv[1]
speed = float(sys.argv[2]) if len(sys.argv) > 2 else 1.1
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
# an episode with no voice (edit.json, no script.json: edits, loops, the pause challenge) has no script; its on-screen text is checked by edit_check.py
if not ep.endswith('.json') and not os.path.exists(f'{root}/src/episodes/{ep}/script.json') and os.path.exists(f'{root}/src/episodes/{ep}/edit.json'):
    import subprocess
    print(f'{ep} has no voice (edit.json, no script.json): checking its on-screen text with tools/edit_check.py')
    sys.exit(subprocess.run([sys.executable, os.path.join(root, 'tools', 'edit_check.py'), ep]).returncode)
script = json.load(open(ep if ep.endswith('.json') else f'{root}/src/episodes/{ep}/script.json'))

# targets (GUIDE.md section 2, "Density and arc")
WORDS = (100, 120); SPOKEN_MIN = 16; SCREEN_MIN = 8; ASIDES_MAX = 2; LEN_MAX = (40.0, 43.5); SENT_WORDS = 16
CPS = 14.3 * speed / 1.1         # letters a second, measured on three episodes (ElevenLabs "Mike"), pauses left out.
                                 # Words mislead: 106 words full of long words and abbreviations ran longer than 112 short ones.
PAUSE = 0.3                      # the voice's own pause per sentence (ElevenLabs sets these, not `gap`)
TAIL = 3.3                       # lead-in plus sign-off to the end of the outro
BANNED = ['buckle up', "let's dive in", "here's the thing", "here's where", 'but wait', 'plot twist', 'spoiler alert',
          "you won't believe", 'moral of the story', 'stay tuned', 'the result?', 'wild', 'insane', 'crazy', 'shocking',
          'stunning', 'bombshell', 'never say never', 'long story short', 'at the end of the day', "it's not just"]
NUM = r"\b(\d[\d,.]*|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion|trillion)\b"

# formats (GUIDE.md section 2b): the first sentence may carry "format": "news" (default), "explainer", "story", "list", "day" and the others below
FORMAT = script[0].get('format', 'news')
if FORMAT == 'explainer': SPOKEN_MIN, SCREEN_MIN, ASIDES_MAX = 12, 6, 2
if FORMAT == 'story': SPOKEN_MIN, SCREEN_MIN, ASIDES_MAX = 16, 6, 2
if FORMAT == 'list': SPOKEN_MIN, SCREEN_MIN, ASIDES_MAX = 14, 6, 2
# records ("i tried to match world records", added Dec 4, 2026 by record-scale): he tries each record, a counter measures him, he fails,
# then the record appears to scale beside him. List thresholds, plus the machine-text checks below on the script and the screen text.
RECORDS = FORMAT == 'records'
if RECORDS: SPOKEN_MIN, SCREEN_MIN, ASIDES_MAX = 14, 6, 2
# ranking (tier list, added Dec 4, 2026 by planet-ranking): a list with more items and a live counter per item; the closing lines ask
# for the viewer's ranking in the comments, then the lie-down sign-off. Same thresholds as a list, and the machine-text check of the quiz.
RANKING = FORMAT == 'ranking'
if RANKING: SPOKEN_MIN, SCREEN_MIN, ASIDES_MAX = 14, 6, 2
# pov ("POV: you're a $1 bill", added Dec 4, 2026 by dollar-pov): a second-person story that follows one thing through its life, the host
# playing the thing; a life counter runs from frame 1. Thresholds of a list, the machine-text checks below, at least half the sentences
# in the second person, and the lie-down sign-off must loop back to frame 1 (it is checked like every other lie-down line).
POV = FORMAT == 'pov'
if POV: SPOKEN_MIN, SCREEN_MIN, ASIDES_MAX = 14, 6, 2
# day ("a day in the life, history edition", added Dec 4, 2026 by roman-day): the host lives one day of a past job in time order, a day clock
# in the corner runs from dawn to night, each stop carries its sourced number, the pay and the length of service are the payoff, then the
# lie-down sign-off. List thresholds, plus the machine-text checks (dashes, ellipses, semicolons, colons, question marks).
DAY = FORMAT == 'day'
if DAY: SPOKEN_MIN, SCREEN_MIN, ASIDES_MAX = 14, 6, 2
# quiz ("one of these is fake", added Dec 3, 2026 by myth-quiz): rounds of two claims, a silent countdown after each pair
# (`"countdown": true` on that sentence, its `gap` is the countdown), no lie-down ending because the video loops back to round one.
# speedrun ("speedrun of history", added Dec 4, 2026 by earth-speedrun): a long span squeezed into a fixed clock that runs from frame 1
# (a year counter and a progress bar), events said as they pass, then the payoff (how small the last part is on that clock) and the
# lie-down. List thresholds with more screen facts (the counter and the chips carry the exact dates), plus the machine-text checks.
SPEEDRUN = FORMAT == 'speedrun'
if SPEEDRUN: SPOKEN_MIN, SCREEN_MIN, ASIDES_MAX = 14, 8, 2
# every format added after Dec 3 (quiz, records, ranking, wyr, speedrun, spot, and any new one) gets the machine-text checks
MT = FORMAT not in ('explainer', 'story', 'list')
# whatif ("what if everyone ...", a physics thought experiment, added Dec 4, 2026 by everyone-jumps): frame 1 already shows the setup
# with a counter or gauge running; each sentence is one step of the physics with a number computed in code from sourced inputs (the
# arithmetic goes in sources.md); the payoff is the part nobody thinks about. Fewer words because the narration budget is 560 characters.
# Machine-text checks as for records and ranking, and the text the voice gets must stay within 560 characters.
WHATIF = FORMAT == 'whatif'
if WHATIF: SPOKEN_MIN, SCREEN_MIN, ASIDES_MAX, WORDS, LEN_MAX = 12, 6, 2, (70, 100), (30.0, 42.0)
# myth ("myth math experiment", added Dec 4, 2026 by paper-fold): a famous claim worked out live on screen (fold counter and thickness
# counter from frame 1), real comparison stops as the number passes them, then the real-world twist and his failed attempt. Records
# thresholds and the same machine-text checks; every derived number must come from code that sources.md names.
MYTH = FORMAT == 'myth'
if MYTH: SPOKEN_MIN, SCREEN_MIN, ASIDES_MAX, RECORDS = 14, 6, 2, True
QUIZ = FORMAT == 'quiz'
if QUIZ: SPOKEN_MIN, SCREEN_MIN, ASIDES_MAX, WORDS, LEN_MAX, TAIL = 9, 6, 2, (55, 95), (30.0, 40.0), 1.3
# would you rather (added Dec 4, 2026 by would-you-rather): rounds of two options on a split screen, a vote bar the host fills by polling an
# imaginary crowd, then the sourced fact that changes the answer. A sentence that only reads out the two options carries `"options": true`
# and needs no fact. The closing lines ask which the viewer would pick in the comments, then the lie-down sign-off. Narration is capped at
# 560 characters (shared ElevenLabs credits), so it says 7 facts or more and shows 8 or more; the machine-text checks apply, question marks included.
WYR = FORMAT == 'wyr'
if WYR: SPOKEN_MIN, SCREEN_MIN, ASIDES_MAX, WORDS, LEN_MAX = 7, 8, 2, (60, 100), (30.0, 42.0)   # fewer said, more shown: 560 characters
MACHINE = [(r'[\u2014\u2013]|\s-\s|--', 'a dash'), (r'\.\.\.|\u2026', 'an ellipsis'), (r';', 'a semicolon'), (r':', 'a colon set-up')]
# spot the difference (no voice, added Dec 4, 2026 by spot-difference): script.json holds only the ON-SCREEN lines, one item each
# ({"id", "text"}); nothing is spoken, so there are no facts, no length estimate and no lie-down. Each line gets the machine-text checks
# (dashes, ellipses, semicolons, colons, questions, banned phrases), sentence case, 6 words at most; the end card (last two lines) asks for a comment.
# illusion (no voice, added Dec 4, 2026 by afterimage): an optical illusion the viewer does with their own eyes ("stare at the dot for
# 20 seconds"). Same shape of script.json as spot (only the on-screen lines) and the same checks, comment line on the end card included.
if FORMAT in ('spot', 'illusion'):
    bad = []
    for x in script:
        line = x['text']; print(f"  {x['id']:<4} {len(line.split()):>2}w  {line}")
        for pat, what in MACHINE + [(r'\?', 'a question')]:
            if re.search(pat, line): bad.append(f"{x['id']}: {what} in \"{line}\".")
        for b in BANNED:
            if re.search(r'\b' + re.escape(b), line.lower()): bad.append(f"{x['id']}: banned phrase \"{b}\".")
        letters_only = re.sub(r'[^A-Za-z]', '', line)
        if len(letters_only) > 5 and letters_only.isupper(): bad.append(f"{x['id']}: \"{line}\" is in capitals; use sentence case.")
        if len(line.split()) > 6: bad.append(f"{x['id']}: {len(line.split())} words; 6 at most on screen.")
    if 'comment' not in ' '.join(x['text'] for x in script[-2:]).lower(): bad.append('the end card (last two lines) should ask for a comment.')
    print(f"\n{ep} ({FORMAT}): {len(script)} on-screen lines, no narration")
    for b in bad: print('FAIL', b)
    print('OK' if not bad else f'{len(bad)} to fix'); sys.exit(1 if bad else 0)
# evolution timeline (no voice, added Dec 4, 2026 by phone-evolution): a year counter rolls through dated stops while an object morphs, with
# short stat tags per stop and a payoff comparison, then it loops. script.json lists every ON-SCREEN line ({"id", "text", "facts"}); each
# line gets the machine-text checks, sentence case and 6 words at most, and must name the sources.md row(s) it rests on in `facts`
# (each key must appear in sources.md). Needs 8 or more distinct fact keys (the stops).
if FORMAT == 'timeline':
    bad = []
    src = open(os.path.join(os.path.dirname(ep) if ep.endswith('.json') else f'{root}/src/episodes/{ep}', 'sources.md')).read().lower()
    keys = set()
    for x in script:
        line = x['text']; f = x.get('facts', []); keys |= set(f); print(f"  {x['id']:<4} {len(line.split()):>2}w  {line:<30} {', '.join(f)}")
        for pat, what in MACHINE + [(r'\?', 'a question')]:
            if re.search(pat, line): bad.append(f"{x['id']}: {what} in \"{line}\".")
        for b in BANNED:
            if re.search(r'\b' + re.escape(b), line.lower()): bad.append(f"{x['id']}: banned phrase \"{b}\".")
        letters_only = re.sub(r'[^A-Za-z]', '', line)
        if len(letters_only) > 5 and letters_only.isupper(): bad.append(f"{x['id']}: \"{line}\" is in capitals; use sentence case.")
        if len(line.split()) > 6: bad.append(f"{x['id']}: {len(line.split())} words; 6 at most on screen.")
        if not f and not x.get('aside'): bad.append(f"{x['id']}: no fact key; every line on screen needs a sources.md row (or mark it aside).")
        for k in f:
            if k.lower() not in src: bad.append(f"{x['id']}: fact key \"{k}\" is not in sources.md.")
    if len(keys) < 8: bad.append(f'{len(keys)} fact keys; a timeline needs 8 or more stops worth of sourced facts.')
    print(f"\n{ep} (timeline): {len(script)} on-screen lines, {len(keys)} sourced facts, no narration")
    for b in bad: print('FAIL', b)
    print('OK' if not bad else f'{len(bad)} to fix'); sys.exit(1 if bad else 0)
fails, warns, rows = [], [], []
words = letters = spoken = screen = asides = 0
gaps = 0.0
for s in script:
    n = len(s['text'].split()); words += n; gaps += s.get('gap', 0.22)
    letters += len(re.sub(r'[^A-Za-z0-9]', '', s['text'])) + 2 * len(re.findall(r'[A-Z]\.', s['text']))   # "U.S." is said as letter names
    f, sc = s.get('facts', []), s.get('screen', [])
    spoken += len(f); screen += len(sc)
    flag = ''
    if s.get('aside'):
        asides += 1; flag = 'aside'
    elif not f and WYR and s.get('options'):
        flag = 'options'
    elif not f:
        fails.append(f"{s['id']}: no fact. Give it one from sources.md, mark it aside, or cut it."); flag = 'NO FACT'
    if n > SENT_WORDS: warns.append(f"{s['id']}: {n} words. Split it or move a detail to the screen.")
    # count number groups: "twenty-eighth" or "nine hundred" is one number
    groups = re.findall(r"(?:" + NUM[2:-2] + r")(?:[\s-]+(?:" + NUM[2:-2] + r"|first|second|third|\w+th))*", s['text'].lower())
    if len(groups) > 2: warns.append(f"{s['id']}: {len(groups)} numbers in one sentence. Say one, show the others.")
    if len(sc) > 2: warns.append(f"{s['id']}: {len(sc)} screen facts on one sentence. Nobody can read that many; 2 at most.")
    for b in BANNED:
        if re.search(r'\b' + re.escape(b), s['text'].lower()): fails.append(f"{s['id']}: banned phrase \"{b}\" (section 2).")
    if MT:   # text that reads machine-written (GUIDE 2c rules), applied to the script and its screen text for every newer format
        for item in [s['text']] + [re.sub(r'^[a-z ]+:\s*', '', x) for x in sc]:
            for pat, what in MACHINE + ([(r'\?', 'a question')] if not QUIZ else []):
                if re.search(pat, item): fails.append(f"{s['id']}: {what} in \"{item}\".")
        if s.get('countdown') and s.get('gap', 0) < 3.2: fails.append(f"{s['id']}: countdown gap {s.get('gap', 0)} s; the ring runs 3 s, give it 3.2 or more.")
    rows.append(f"  {s['id']:<4} {n:>2}w  said {len(f)}  screen {len(sc)}  {flag:<8} {s['text']}")

est = letters / CPS + PAUSE * len(script) + TAIL   # within about 2 s on nvidia, iran and rename-ai
if QUIZ: est = letters / CPS + gaps + 0.35 + TAIL      # the countdowns are real silent time
if WYR: est = letters / CPS + max(gaps, PAUSE * len(script)) + TAIL   # the polls are real silent time
last = script[-1]['text'].lower()
if QUIZ:
    if 'comment' not in last: fails.append('last line of a quiz should invite a comment with the score.')
    if sum(1 for x in script if x.get('countdown')) < 3: fails.append('a quiz needs three rounds (three sentences with "countdown": true).')
elif 'lie down' not in last: fails.append('last line is not the lying-down sign-off (section 2).')
if WYR and sum(1 for x in script if x.get('options')) < 3: fails.append('a would you rather needs three rounds (three sentences with "options": true).')
if (RANKING or WYR) and not any('comment' in x['text'].lower() for x in script[-3:]): fails.append('ask for the viewer\'s pick or ranking in the comments near the end.')
if RANKING and not any('comment' in x['text'].lower() for x in script[-3:]): fails.append('a ranking should ask for the viewer\'s ranking in the comments near the end.')
if WHATIF:
    vt = ' '.join(x.get('say', x['text']) for x in script)
    if len(vt) > 560: fails.append(f'the voice text is {len(vt)} characters; the narration budget is 560.')
if POV and sum(1 for x in script if re.search(r"\byou(r|'re|'ll)?\b", x['text'].lower())) * 2 < len(script):
    fails.append('a POV story is told to "you": at least half the sentences need "you" or "your".')
if spoken < SPOKEN_MIN: fails.append(f'{spoken} spoken facts; need {SPOKEN_MIN} or more.')
if screen < SCREEN_MIN: fails.append(f'{screen} screen-only facts; need {SCREEN_MIN} or more.')
if asides > ASIDES_MAX: fails.append(f'{asides} aside lines; {ASIDES_MAX} at most, sign-off included.')
if not WORDS[0] <= words <= WORDS[1]: warns.append(f'{words} words; target {WORDS[0]} to {WORDS[1]}.')
if est > LEN_MAX[1]: fails.append(f'estimated {est:.1f} s; over {LEN_MAX[1]} s. Cut words or merge two sentences; do not speed the voice past 1.15.')
elif est < LEN_MAX[0] - (0 if QUIZ else 3): warns.append(f'estimated {est:.1f} s; there is room for more facts.')

print('\n'.join(rows))
print(f"\n{ep} ({FORMAT}): {len(script)} sentences, {words} words, {letters} letters, {spoken} spoken facts, {screen} screen-only facts, "
      f"{spoken + screen} in all ({(spoken + screen) / est * 10:.1f} per 10 s), estimated {est:.1f} s at speed {speed}")
for w in warns: print('WARN', w)
for f in fails: print('FAIL', f)
print('OK' if not fails else f'{len(fails)} to fix')
sys.exit(1 if fails else 0)
