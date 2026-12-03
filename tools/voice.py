"""Narration builder + audio check.   python3 tools/voice.py <episode> [voice] [speed]

Reads   src/episodes/<episode>/script.json   list of {id, text, say?, gap?}
          text = what the caption shows.   say = what the voice model is given (only when it must differ).
        tools/lexicon.json                   words that are always respelled for the voice (e.g. "U.S." -> "US")
Writes  public/<episode>/vo.wav
        src/episodes/<episode>/timing.json        sentence + word times, per-frame mouth value for lip sync
        src/episodes/<episode>/voice_report.txt   READ THIS EVERY TIME. It lists, per sentence:
            - the phonemes the model was given (so a wrong pronunciation is visible before anyone listens)
            - what a speech-recognition model heard back (so dropped or garbled words are caught)
            - pauses inside a clause (so "U . S ." style stutters are caught)
The run ends with "WARNINGS: n". Fix the script / lexicon and re-run until every warning is understood.

Each clause (split at , : ;) is voiced on its own so clause starts are exact; words inside a clause are spread by syllable weight."""
import sys, json, re, os, difflib
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from kokoro_onnx import Kokoro

_M = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'models')   # filled by tools/setup.sh
MODEL_DIR = os.environ.get('KOKORO_DIR', _M)
ASR_DIR = os.environ.get('ASR_DIR', f'{_M}/sherpa-onnx-whisper-base.en')
FPS = 30; LEAD = 0.35; TAIL = 2.7;   # TAIL leaves room for the signature outro after the last word
CLAUSE_GAP = 0.11; PAUSE_WARN = 0.16
ep = sys.argv[1]; voice = sys.argv[2] if len(sys.argv) > 2 else 'am_puck'; speed = float(sys.argv[3]) if len(sys.argv) > 3 else 1.1
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
script = json.load(open(f'{root}/src/episodes/{ep}/script.json'))
TAIL = float(script[0].get('tail', TAIL))   # a quiz that loops ends soon after its last word ("tail" on the first item)
lexicon = json.load(open(f'{root}/tools/lexicon.json'))
SAME = {b: a_ for a_, b in lexicon.pop('_same_sound', [])}   # spellings the listener uses for a name that is pronounced correctly
k = Kokoro(f'{MODEL_DIR}/kokoro-v1.0.onnx', f'{MODEL_DIR}/voices-v1.0.bin')
ph = k.tokenizer.phonemize

asr = None
if os.path.isdir(ASR_DIR):
    import sherpa_onnx
    asr = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=f'{ASR_DIR}/base.en-encoder.int8.onnx', decoder=f'{ASR_DIR}/base.en-decoder.int8.onnx',
                                                     tokens=f'{ASR_DIR}/base.en-tokens.txt', language='en', task='transcribe', num_threads=2)

def respell(text):
    """apply the lexicon word by word, keeping punctuation that follows the word"""
    out = []
    for w in text.split():
        m = re.match(r'^(.*?)([,:;?!]*)$', w); core, tail = m.group(1), m.group(2)
        hit = lexicon.get(core) or lexicon.get(core.rstrip('.'))
        if hit is None and core.endswith('.') and core[:-1] in lexicon: hit = lexicon[core[:-1]]
        out.append((hit + ('.' if core.endswith('.') and not hit.endswith('.') and core not in lexicon else '') if hit else core) + tail)
    return ' '.join(out)

def weight(w):
    core = re.sub(r'[^A-Za-z0-9]', '', w)
    if core.isupper() and len(core) > 1: return len(core) * 1.1
    if core.isdigit(): return 2.5
    return 0.6 + max(1, len(re.findall(r'[aeiouyAEIOUY]+', core)))

def trim(x, sr, thr=0.008):
    hop = sr // 100; e = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2)) for i in range(0, len(x) - hop, hop)])
    on = np.where(e > thr)[0]; a, b = max(0, on[0] - 5), min(len(e), on[-1] + 7)
    return x[a * hop:b * hop], e[a:b]

def inner_pauses(e):
    out = []; sil = e < 0.012; i = 0
    while i < len(sil):
        if sil[i]:
            j = i
            while j < len(sil) and sil[j]: j += 1
            if (j - i) / 100 >= PAUSE_WARN and i > 3 and j < len(sil) - 3: out.append((i / 100, (j - i) / 100))
            i = j
        else: i += 1
    return out

def clauses(txt):
    out = [[]]
    for w in txt.split():
        out[-1].append(w)
        if re.search(r'[,:;]$', w): out.append([])
    return [' '.join(g) for g in out if g]

_C = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split()
_O = 'zeroth first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth twentieth'.split()
NUM = {str(i): w for i, w in enumerate(_C)}
NUM.update({f"{i}{'st' if i % 10 == 1 and i != 11 else 'nd' if i % 10 == 2 and i != 12 else 'rd' if i % 10 == 3 and i != 13 else 'th'}": w for i, w in enumerate(_O)})
for i, (c, o) in enumerate(zip(_C[1:10], _O[1:10]), 1): NUM[f'2{i}'] = 'twenty ' + c; NUM[f"2{i}{'st' if i == 1 else 'nd' if i == 2 else 'rd' if i == 3 else 'th'}"] = 'twenty ' + o
NUM.update({'30': 'thirty', '30th': 'thirtieth', '31': 'thirty one', '31st': 'thirty first'})
def norm(s):
    """compare what was scripted with what was heard: lower-case, no punctuation, digits spelled out"""
    s = s.lower().replace('u.s.', 'us').replace('%', ' percent').replace('-', ' ')
    return [SAME.get(w, w) for w in ' '.join(NUM.get(w, w) for w in re.sub(r"[^a-z0-9' ]", ' ', s).split()).split()]

def spelled_out(word):
    """True when the model would read a normal-looking word as a letter name + the rest (e.g. 'Hwong' -> 'aitch-wong')."""
    core = re.sub(r'[^A-Za-z]', '', word)
    if len(core) < 3 or core.isupper() or core[0].upper() in 'AEIOUNMLSFR': return False   # those letter names are ordinary syllables
    try: return ph(core).replace('ˈ', '').replace('ˌ', '') == (ph(core[0].upper()) + ph(core[1:])).replace('ˈ', '').replace('ˌ', '')
    except Exception: return False

t = LEAD; chunks = []; sentences = []; sr = 24000; report = []; warnings = 0
for s in script:
    said_text = s.get('say') or respell(s['text'])
    shown = clauses(s['text']); said = clauses(said_text)
    if len(shown) != len(said): raise SystemExit(f"{s['id']}: 'say' must have the same commas/colons as 'text'")
    start = t; wt = []; sent_audio = []; lines = [f"[{s['id']}] {s['text']}"]
    if said_text != s['text']: lines.append(f"    voiced as : {said_text}")
    for ci, (cs, cy) in enumerate(zip(shown, said)):
        p = ph(cy); lines.append(f"    phonemes  : {p}")
        if re.search(r'[.!?]\S', p) or re.search(r'\w\.\s', p[:-1]) and not re.search(r'[.!?]\s', cy[:-1]):
            lines.append('    !! WARNING: a full stop inside the phonemes will be read as a pause (abbreviation with dots?). Respell it in tools/lexicon.json'); warnings += 1
        for w in cy.split():
            if spelled_out(w): lines.append(f"    !! WARNING: '{w}' will be read as a letter name plus the rest ({ph(w)}). Use the normal spelling or another respelling"); warnings += 1
        x, sr = k.create(cy, voice=voice, speed=speed, lang='en-us')
        x, e = trim(np.asarray(x, dtype=np.float32), sr)
        for at, d in inner_pauses(e):
            if not re.search(r'[.!?]\s', cy): lines.append(f"    !! WARNING: {d:.2f}s pause inside the clause at +{at:.2f}s (\"{cy}\")"); warnings += 1
        dur = len(x) / sr; g = cs.split(); ws = [weight(w) for w in g]; tot = sum(ws); c = 0.0
        for w, wgt in zip(g, ws):
            d = dur * wgt / tot; wt.append({'w': w, 't0': round(t + c, 3), 't1': round(t + c + d, 3)}); c += d
        chunks.append((t, x)); sent_audio += [x, np.zeros(int(CLAUSE_GAP * sr), dtype=np.float32)]
        t += dur + (CLAUSE_GAP if ci < len(shown) - 1 else 0)
    if asr is not None:
        st = asr.create_stream(); st.accept_waveform(16000, resample_poly(np.concatenate(sent_audio), 2, 3).astype(np.float32)); asr.decode_stream(st)
        heard = st.result.text.strip(); lines.append(f"    heard back: {heard}")
        a, b = norm(said_text), norm(heard)
        if a != b:
            diff = [f"{'/'.join(a[i1:i2]) or '-'} -> {'/'.join(b[j1:j2]) or '-'}" for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b).get_opcodes() if tag != 'equal']
            lines.append(f"    !! WARNING: heard differently: {'; '.join(diff)}   (names often differ in spelling only; judge by the phonemes above)"); warnings += 1
        if heard.count(',') > said_text.count(','):
            lines.append('    !! WARNING: the listener heard a pause (comma) that is not in the script'); warnings += 1
    else:
        lines.append('    heard back: (speech-recognition model not found; set ASR_DIR)')
    report += lines + ['']
    sentences.append({'id': s['id'], 'text': s['text'], 'start': round(start, 3), 'end': round(t, 3), 'words': wt})
    t += s.get('gap', 0.22)
total = t + TAIL
buf = np.zeros(int(total * sr), dtype=np.float32)
for st_, x in chunks: buf[int(st_ * sr):int(st_ * sr) + len(x)] += x
buf *= 0.9 / np.abs(buf).max()
os.makedirs(f'{root}/public/{ep}', exist_ok=True)
sf.write(f'{root}/public/{ep}/vo.wav', buf, sr)
hop = sr // FPS
m = np.clip(np.array([float(np.sqrt(np.mean(buf[i:i + hop] ** 2))) for i in range(0, len(buf) - hop, hop)]) / 0.14, 0, 1)
m = np.convolve(m, [0.25, 0.5, 0.25], 'same')
json.dump({'fps': FPS, 'duration': round(total, 3), 'voice': voice, 'sentences': sentences, 'mouth': [round(float(v), 2) for v in m]}, open(f'{root}/src/episodes/{ep}/timing.json', 'w'))
words = sum(len(s['text'].split()) for s in script)
head = [f'voice {voice}  speed {speed}  duration {total:.2f}s  words {words}  ({words / (total - LEAD - TAIL) * 60:.0f} words/min)', '']
for s in sentences: head.append('%-4s %6.2f %6.2f  %s' % (s['id'], s['start'], s['end'], s['text']))
out = '\n'.join(head + [''] + report + [f'WARNINGS: {warnings}'])
open(f'{root}/src/episodes/{ep}/voice_report.txt', 'w').write(out + '\n'); print(out)
