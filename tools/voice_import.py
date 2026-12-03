"""Use narration recorded elsewhere (ElevenLabs, a human voice, any audio file) instead of the built-in voice.

  python3 tools/voice_import.py <episode> --text           print the exact text to paste into the voice tool
  python3 tools/voice_import.py <episode> <audio file> [speed]   import the finished recording (one file, whole script, in order)
                                                                 speed 1.1 = 10% faster without changing pitch (default 1.0)

It listens to the recording with a speech-recognition model that reports when each word was said, lines those words up
with script.json, and writes the same files tools/voice.py writes:
  public/<episode>/vo.wav, src/episodes/<episode>/timing.json (real word times), src/episodes/<episode>/voice_report.txt
READ THE REPORT: any word that was heard differently from the script is listed, and the run ends with "WARNINGS: n".
In script.json, `say` may contain performance tags such as "[sighs]"; they are sent to the voice tool but never shown in captions."""
import sys, json, re, os, difflib, subprocess, tempfile
import numpy as np, soundfile as sf

ASR_DIR = os.environ.get('ASR_TS_DIR', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'models', 'sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8'))   # filled by tools/setup.sh
FPS = 30; LEAD = 0.35; TAIL = 2.7
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ep = sys.argv[1]
script = json.load(open(f'{root}/src/episodes/{ep}/script.json'))
TAIL = float(script[0].get('tail', TAIL))   # a quiz that loops ends soon after its last word
lex = json.load(open(f'{root}/tools/lexicon.json')); SAME = {b: a for a, b in lex.pop('_same_sound', [])}
if sys.argv[2] == '--text':
    print(' '.join(s.get('say', s['text']) for s in script)); sys.exit()
src = sys.argv[2]; speed = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0

_C = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split()
_O = 'zeroth first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth twentieth'.split()
NUM = {str(i): w for i, w in enumerate(_C)}
suf = lambda i: 'st' if i % 10 == 1 and i != 11 else 'nd' if i % 10 == 2 and i != 12 else 'rd' if i % 10 == 3 and i != 13 else 'th'
NUM.update({f'{i}{suf(i)}': w for i, w in enumerate(_O)})
for i in range(1, 10): NUM[f'2{i}'] = 'twenty ' + _C[i]; NUM[f'2{i}{suf(i)}'] = 'twenty ' + _O[i]
NUM.update({'30': 'thirty', '30th': 'thirtieth', '31': 'thirty one', '31st': 'thirty first'})
def norm(w):
    """one written word -> list of comparable spoken tokens"""
    w = re.sub(r'\[[^\]]*\]', ' ', w.lower()).replace('u.s.', 'us').replace('%', ' percent').replace('-', ' ')
    out = []
    for t in re.sub(r"[^a-z0-9 ]", '', w.replace("'", '')).split():
        out += NUM.get(t, t).split()
    return [SAME.get(t, t) for t in out]

# ---- load audio, listen ----
tmp = tempfile.mkdtemp()
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-af', f'atempo={speed}', '-ar', '44100', '-ac', '1', f'{tmp}/a44.wav'], check=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{tmp}/a44.wav', '-ar', '16000', '-ac', '1', f'{tmp}/a16.wav'], check=True)
import sherpa_onnx
rec = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=f'{ASR_DIR}/encoder.int8.onnx', decoder=f'{ASR_DIR}/decoder.int8.onnx', joiner=f'{ASR_DIR}/joiner.int8.onnx',
                                                    tokens=f'{ASR_DIR}/tokens.txt', model_type='nemo_transducer', num_threads=2)
x16, _ = sf.read(f'{tmp}/a16.wav', dtype='float32')
st = rec.create_stream(); st.accept_waveform(16000, x16); rec.decode_stream(st)
heard_text = st.result.text.strip()
hw = []   # heard words: [text, start]
for tok, ts in zip(st.result.tokens, st.result.timestamps):
    if tok.startswith(' ') or not hw: hw.append([tok.strip(), ts])
    else: hw[-1][0] += tok
hw = [h for h in hw if re.sub(r'[^A-Za-z0-9]', '', h[0])]
dur16 = len(x16) / 16000
# heard tokens with times (a heard word like "11" can become one token "eleven"; "21" two tokens sharing the span)
ht = []
for i, (w, t0) in enumerate(hw):
    t1 = hw[i + 1][1] if i + 1 < len(hw) else min(dur16, t0 + 0.6)
    toks = norm(w)
    for k, tk in enumerate(toks): ht.append((tk, t0 + (t1 - t0) * k / len(toks), t0 + (t1 - t0) * (k + 1) / len(toks)))

# ---- script tokens ----
stoks = []   # (token, sentence index, word index)
for si, s in enumerate(script):
    for wi, w in enumerate(s['text'].split()):
        for tk in norm(w) or ['']: stoks.append((tk, si, wi))
a = [t[0] for t in stoks]; b = [t[0] for t in ht]
times = [None] * len(stoks); warnings = 0; problems = []
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    if tag == 'equal':
        for k in range(i2 - i1): times[i1 + k] = (ht[j1 + k][1], ht[j1 + k][2])
    else:
        if i2 > i1:
            lo = ht[j1][1] if j1 < len(ht) and j2 > j1 else (ht[j1 - 1][2] if j1 > 0 else 0.0)
            hi = ht[j2 - 1][2] if j2 > j1 else (ht[j1][1] if j1 < len(ht) else dur16)
            for k in range(i2 - i1): times[i1 + k] = (lo + (hi - lo) * k / (i2 - i1), lo + (hi - lo) * (k + 1) / (i2 - i1))
        problems.append((stoks[i1][1] if i1 < len(stoks) else len(script) - 1, f"{' '.join(a[i1:i2]) or '(nothing)'} -> {' '.join(b[j1:j2]) or '(nothing)'}"))

# ---- build timing ----
x44, sr = sf.read(f'{tmp}/a44.wav', dtype='float32')
x44 = x44 * (0.9 / max(1e-9, np.abs(x44).max()))
total = LEAD + len(x44) / sr + TAIL
buf = np.concatenate([np.zeros(int(LEAD * sr), dtype=np.float32), x44, np.zeros(int(TAIL * sr), dtype=np.float32)])
sentences = []
for si, s in enumerate(script):
    words = s['text'].split(); wt = []
    for wi, w in enumerate(words):
        ts = [times[k] for k, t in enumerate(stoks) if t[1] == si and t[2] == wi and times[k]]
        wt.append({'w': w, 't0': round(LEAD + ts[0][0], 3), 't1': round(LEAD + ts[-1][1], 3)})
    sentences.append({'id': s['id'], 'text': s['text'], 'start': wt[0]['t0'], 'end': wt[-1]['t1'], 'words': wt})
hop10 = sr // 100
env10 = np.array([np.sqrt(np.mean(buf[i:i + hop10] ** 2)) for i in range(0, len(buf) - hop10, hop10)])
for i, s in enumerate(sentences):   # a sentence ends where the voice actually stops (last loud moment before the next sentence starts)
    nxt = sentences[i + 1]['start'] if i + 1 < len(sentences) else LEAD + len(x44) / sr
    a_, b_ = int(s['words'][-1]['t0'] * 100), max(int(s['words'][-1]['t0'] * 100) + 1, int((nxt - 0.03) * 100))
    loud = np.where(env10[a_:b_] > 0.02)[0]
    s['end'] = round(min((a_ + loud[-1] + 1) / 100 if len(loud) else nxt - 0.03, nxt - 0.03), 3); s['words'][-1]['t1'] = s['end']
# a long `gap` in the script (a quiz countdown, a beat for a reveal) is a planned silence: the recording reads straight through, so cut it open there
shift = 0.0; pieces = []; cut0 = 0
for i, s in enumerate(sentences):
    for w in s['words']: w['t0'] = round(w['t0'] + shift, 3); w['t1'] = round(w['t1'] + shift, 3)
    s['start'] = s['words'][0]['t0']; s['end'] = round(s['end'] + shift, 3)
    want = float(script[i].get('gap', 0))
    if want >= 0.5 and i + 1 < len(sentences):
        have = sentences[i + 1]['start'] - (s['end'] - shift)
        if want > have:
            cut = int(((s['end'] - shift) + 0.03) * sr)
            pieces += [buf[cut0:cut], np.zeros(int((want - have) * sr), dtype=np.float32)]; cut0 = cut; shift += want - have
pieces.append(buf[cut0:]); buf = np.concatenate(pieces); total += shift
os.makedirs(f'{root}/public/{ep}', exist_ok=True)
sf.write(f'{root}/public/{ep}/vo.wav', buf, sr)
hop = sr // FPS
m = np.clip(np.array([float(np.sqrt(np.mean(buf[i:i + hop] ** 2))) for i in range(0, len(buf) - hop, hop)]) / 0.14, 0, 1)
m = np.convolve(m, [0.25, 0.5, 0.25], 'same')
json.dump({'fps': FPS, 'duration': round(total, 3), 'voice': f'imported: {os.path.basename(src)} x{speed}', 'sentences': sentences, 'mouth': [round(float(v), 2) for v in m]},
          open(f'{root}/src/episodes/{ep}/timing.json', 'w'))

nwords = sum(len(s['text'].split()) for s in script)
out = [f'imported {os.path.basename(src)}   duration {total:.2f}s   words {nwords}  ({nwords / (len(x44) / sr) * 60:.0f} words/min)', '']
for s in sentences: out.append('%-4s %6.2f %6.2f  %s' % (s['id'], s['start'], s['end'], s['text']))
out += ['', 'heard back (whole recording):', '  ' + heard_text, '']
for si, p in problems:
    out.append(f"!! WARNING [{script[si]['id']}]: script vs heard: {p}"); warnings += 1
gaps = [(sentences[i + 1]['start'] - sentences[i]['end'], sentences[i]['id']) for i in range(len(sentences) - 1)]
for g, sid in gaps:
    if g > 1.2 and g > float(next(x for x in script if x['id'] == sid).get('gap', 0)) + 0.3: out.append(f'!! WARNING [{sid}]: {g:.1f}s of silence after this sentence'); warnings += 1
out.append(f'WARNINGS: {warnings}')
open(f'{root}/src/episodes/{ep}/voice_report.txt', 'w').write('\n'.join(out) + '\n'); print('\n'.join(out))
