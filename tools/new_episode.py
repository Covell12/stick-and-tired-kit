"""python3 tools/new_episode.py <name>   Creates src/episodes/<name>/ with a starter script and choreography, and lists it in src/episodes/index.ts.
<name>: lower-case letters, digits and dashes (it becomes the composition id and the output file name)."""
import sys, os, re, json
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
name = sys.argv[1]
if not re.fullmatch(r'[a-z][a-z0-9-]*', name): raise SystemExit('name must be lower-case letters, digits, dashes')
d = f'{root}/src/episodes/{name}'
if os.path.exists(d): raise SystemExit('episode already exists')
os.makedirs(d)
comp = ''.join(w.capitalize() for w in name.split('-')) + 'Episode'
json.dump([
    {"id": "s1", "text": "Say the whole story in one sentence here, with one number.", "gap": 0.3, "facts": ["fact said", "fact said"], "screen": ["fact shown, not said"]},
    {"id": "s2", "text": "Then who, what and since when.", "gap": 0.2, "facts": ["fact said"], "screen": ["exact date"]},
    {"id": "s3", "text": "Then each event in time order, one per sentence, with its date.", "gap": 0.2, "facts": ["fact said"], "screen": []},
    {"id": "s4", "text": "I'm going to go lie down.", "say": "[sighs] I'm going to go lie down.", "aside": True}], open(f'{d}/script.json', 'w'), indent=1)
open(f'{d}/Episode.tsx', 'w').write('''import React from 'react';
import {cues, pop, REST, RUN_STRIDE, seg, STAND, Timing, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {Stickman} from '../../kit/Stickman';
import {GROUND, Newsroom, Street} from '../../kit/backgrounds';
import {BigWord, C, Dust, Pop, SpeedLines, Txt, Zzz} from '../../kit/props';
import {Outro, SfxCue, Short} from '../../kit/Short';
import timingJson from './timing.json';

// GUIDE.md section 4 has the animation rules; section 6 lists every pose, move, set and prop.
const tm = timingJson as Timing;
const q = cues(tm);
const SCALE = 1.55, CAD = 2.2;

// ---------- cues (from the narration: q.s start of a sentence, q.e end, q.w(sentence, word) a word) ----------
const tStop = q.w('s1', 'story');
const cutB = q.s('s2') - 0.2, cutEnd = q.e('s4') + 0.25;
const tFact = q.s('s3');
const tAsleep = cutEnd + 0.25 + 0.38;

// ---------- performance ----------
const P = new Tracks();
P.K(0, {px: 430, face: 1}, 'lin');
act.skid(P, tStop);                                  // runs in, skids to a stop
P.K(tStop + 0.9, {...POSE.presentUp}); P.H(cutB);
P.K(cutB + 0.01, {px: 540, ...STAND, ...REST, ...POSE.neutralFace, face: 0.5}, 'lin');
P.K(q.s('s2') + 0.3, {...POSE.presentUp}); P.H(tFact - 0.1);
act.shock(P, tFact); act.doubleTake(P, tFact + 0.15);
P.H(q.s('s4') - 0.1); P.K(q.s('s4') + 0.2, {...POSE.weary, ...POSE.lookCam}); P.H(cutEnd);
P.K(cutEnd + 0.01, {...STAND, ...POSE.weary, px: 640, face: 0}, 'lin');
act.sleep(P, cutEnd + 0.25, 640);                    // signature ending

const RUN_V = RUN_STRIDE * SCALE * CAD;
const scrollAt = (t: number) => (t < tStop ? RUN_V * t : RUN_V * tStop + RUN_V * 0.3 * (seg(t, tStop, tStop + 0.3) - seg(t, tStop, tStop + 0.3) ** 2 / 2));

// ---------- camera, shake, sound ----------
const CAM = new Tracks({z: 1.14, cx: 540, cy: 1030});
CAM.H(tStop - 0.05).K(tStop + 0.35, {z: 1, cy: 960}, 'out').H(tFact - 0.02).K(tFact + 0.16, {z: 1.22, cy: 640}, 'out').K(cutEnd, {z: 1, cy: 960}, 'lin');
const IMPACTS: [number, number][] = [[tStop, 10], [tFact, 24], [tAsleep, 12]];
const SFX: SfxCue[] = [
  ...Array.from({length: Math.floor(tStop * CAD * 2)}).map((_, i): SfxCue => ['step', (i + 0.3) / (CAD * 2), 0.45]),
  ['skid', tStop, 0.4], ['pop', q.s('s2')], ['thud', tFact, 0.8],
  ['slide_down', cutEnd + 0.3, 0.25], ['thud', tAsleep, 0.5], ['bell', cutEnd + 0.6, 0.22],
];

export const __COMP__: React.FC = () => (
  <Short tm={tm} voice="__NAME__/vo.wav" cam={CAM} impacts={IMPACTS} cuts={[cutB, cutEnd]} sfx={SFX}>
    {(t) => {
      const p = alive(P, t, {runUntil: tStop, cadence: CAD});
      const scene = t < cutB ? 'A' : t < cutEnd ? 'B' : 'END';
      return (
        <g>
          {scene === 'A' && (
            <g>
              <Street t={t} scroll={scrollAt(t)} />
              <SpeedLines t={t} a={0} b={tStop} y0={900} y1={1380} />
              <Pop t={t} at={tStop} out={cutB} x={540} y={420} rot={-3}><BigWord size={120} fill={C.red}>HEADLINE</BigWord></Pop>
            </g>
          )}
          {scene === 'B' && (
            <Newsroom t={t} ticker="BREAKING">
              <Txt x={540} y={430} size={96}>FIRST FACT</Txt>
              <Pop t={t} at={tFact} x={540} y={560}><Txt size={64} fill={C.red}>the contradiction</Txt></Pop>
            </Newsroom>
          )}
          {scene === 'END' && <Outro t={t} at={cutEnd} />}
          <Dust t={t} at={tStop} x={p.px + 120} y={GROUND} dir={-1} />
          <Dust t={t} at={tAsleep} x={330} y={GROUND} /><Dust t={t} at={tAsleep} x={700} y={GROUND} dir={-1} />
          <Stickman p={p} t={t} ground={GROUND} scale={SCALE} mouth={q.mouth(t)} />
          <Zzz t={t} at={tAsleep + 0.2} x={p.px - 317} y={GROUND - 190} />
        </g>
      );
    }}
  </Short>
);
export const duration = tm.duration;
'''.replace('__COMP__', comp).replace('__NAME__', name))
open(f'{d}/sources.md', 'w').write(f'# Sources: {name}\n\n| Fact in the script | Date | Source |\n|---|---|---|\n|  |  |  |\n')
open(f'{d}/thumb.tsx', 'w').write("""import React from 'react';
import {POSE} from '../../kit/acts';
import {Newsroom} from '../../kit/backgrounds';
import {C} from '../../kit/props';
import {Thumb} from '../../kit/Thumb';

// Thumbnail rules: GUIDE.md section 7b. Every word here must be true of the video.
export const Thumbnail: React.FC = () => (
  <Thumb bg={<Newsroom t={1} />} pose={POSE.shock} tag="TAG" lines={[{text: 'TWO WORDS', fill: C.yel}, {text: 'THEN', fill: '#fff'}, {text: 'ONE', fill: C.red}]} />
);
""")
idx = f'{root}/src/episodes/index.ts'; s = open(idx).read()
s = s.replace("\n/** Every episode", f"import {{duration as {name.replace('-', '_')}Duration, {comp}}} from './{name}/Episode';\n\n/** Every episode", 1).replace('\n\n\n', '\n\n')
s = s.replace("  // NEW_EPISODES_ABOVE", f"  {{id: '{name}', component: {comp}, duration: {name.replace('-', '_')}Duration}},\n  // NEW_EPISODES_ABOVE")
s = s.replace("\n/** Every episode", f"import {{Thumbnail as {name.replace('-', '_')}Thumb}} from './{name}/thumb';\n\n/** Every episode", 1).replace('\n\n\n', '\n\n')
s = s.replace("  // NEW_THUMBS_ABOVE", f"  '{name}': {name.replace('-', '_')}Thumb,\n  // NEW_THUMBS_ABOVE")
open(idx, 'w').write(s)
print(f'created src/episodes/{name}/ . Next: edit script.json, run  python3 tools/script_check.py {name} , then voice it')
