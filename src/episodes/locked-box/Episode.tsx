import React from 'react';
import {cues, lerp, REST, seg, STAND, Timing, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {INK, Stickman} from '../../kit/Stickman';
import {GROUND, ServerRoom} from '../../kit/backgrounds';
import {Meadow, Painted, Petals} from '../../kit/painted';
import {BigWord, C, CountUp, Dust, Float, Meter, Pill, Pop, Spotlight, Txt, Zzz} from '../../kit/props';
import {Outro, SfxCue, Short} from '../../kit/Short';
import timingJson from './timing.json';

// Format: explainer (GUIDE section 2b). One picture, built step by step: a locked glove box. Look: painted countryside.
// New set made for this episode: Meadow (day and sunset). Library set: ServerRoom, softened with <Painted>.
const tm = timingJson as Timing;
const q = cues(tm);
const SCALE = 1.55, CAD = 2.2;

const tStop = q.w('s1', 'answer'), tWithout = q.w('s1', 'without'), tQuestion = q.w('s1', 'question');
const tS2 = q.s('s2'), tBox = q.w('s2', 'box'), tGloves = q.w('s2', 'gloves');
const tS3 = q.s('s3'), tGold = q.w('s3', 'gold'), tInside = q.w('s3', 'inside'), tLock = q.w('s3', 'lock'), tKey = q.w('s3', 'key');
const cutB = q.s('s4') - 0.15, tS4 = q.s('s4'), tJeweler = q.w('s4', 'jeweler'), tReach = q.w('s4', 'reaches'), tMakes = q.w('s4', 'makes'), tRing = q.w('s4', 'ring'), tNever = q.w('s4', 'never');
const tS5 = q.s('s5'), tUnlock = q.w('s5', 'unlock'), tOnly = q.w('s5', 'only');
const cutC = q.s('s6') - 0.15, tS6 = q.s('s6'), tFully = q.w('s6', 'fully'), tFirst6 = q.w('s6', 'first'), tIBM = q.w('s6', 'ibm');
const tS7 = q.s('s7'), tCatch = q.w('s7', 'catch'), tThick = q.w('s7', 'thick'), tEvery = q.w('s7', 'everything'), tLonger = q.w('s7', 'longer');
const cutD = q.s('s8') - 0.15, tOpened = q.w('s8', 'opened'), tTypes = q.w('s8', 'types'), tSecond = q.w('s8', 'second');
const tS9 = q.s('s9'), tSix = q.w('s9', 'six'), tTimes = q.w('s9', 'times');
const tS10 = q.s('s10'), tExp = q.w('s10', 'expensive');
const tLie = q.s('s11'), cutEnd = q.e('s11') + 0.25, tAsleep = cutEnd + 0.25 + 0.38;

const P = new Tracks();
P.K(0, {px: -140, face: 1}, 'lin'); P.K(tStop, {px: 380}, 'lin');
act.skid(P, tStop);
P.K(tQuestion, {...REST, ...POSE.shrug, ...POSE.lookCam}); P.H(tS2 - 0.05);
P.K(tS2 + 0.3, {...REST, ...POSE.neutralFace, ...POSE.presentUp}); P.H(tGloves);
act.bounce(P, tGloves + 0.1, 2);
P.K(tS3 + 0.1, {...REST, ...POSE.neutralFace, ...STAND});
act.walkTo(P, tS3 + 0.15, 640, 0.7);
P.K(tLock, {...REST, ...POSE.presentUp, face: -0.3}); P.H(tKey - 0.05);
P.K(tKey + 0.15, {...REST, ...POSE.fingerUp, smile: 1.4}); P.H(cutB);
// sunset: the jeweler works through the gloves
P.K(cutB + 0.01, {px: 640, ...STAND, ...REST, ...POSE.neutralFace, face: -0.4}, 'lin');
act.walkTo(P, tS4 + 0.05, 320, 0.7);
P.K(tReach + 0.5, {...REST, ...POSE.lookUp, eo: 1.4}); P.H(tRing);
act.hop(P, tRing, 22);
P.K(tNever + 0.1, {...REST, ...POSE.neutralFace, ...POSE.armsCrossed}); act.headShake(P, tNever + 0.2);
P.H(tS5); P.K(tS5 + 0.05, {...REST, ...POSE.neutralFace});
act.walkTo(P, tS5 + 0.1, 600, 0.6);
P.K(tOnly, {...REST, ...POSE.presentUp, smile: 1.6, face: -0.3}); act.bounce(P, tOnly + 0.2, 2); P.H(cutC);
// server room: the real name, and the catch
P.K(cutC + 0.01, {px: 300, ...STAND, ...REST, ...POSE.neutralFace, face: 0.6}, 'lin');
act.walkTo(P, tS6 + 0.1, 760, 0.8);
P.K(tFully + 0.9, {...REST, ...POSE.presentUp, face: -0.3}); P.H(tIBM);
P.K(tIBM + 0.2, {...REST, ...POSE.fingerUp}); P.H(tS7);
P.K(tCatch + 0.2, {...REST, ...POSE.neutralFace, ...POSE.think}); P.H(tThick - 0.1);
act.slump(P, tThick);
P.H(tLonger); P.K(tLonger + 0.3, {...STAND, ...REST, ...POSE.weary, lean: 0, tilt: 0}); P.H(cutD);
// meadow again: the first real one
P.K(cutD + 0.01, {px: 330, ...STAND, ...REST, ...POSE.neutralFace, face: 0.5}, 'lin');
P.K(tOpened, {...POSE.presentUp}); P.H(tTypes - 0.05);
P.K(tTypes + 0.2, {...REST, ...POSE.armsCrossed, face: 0.3, ly: -1}); act.stomp(P, tSecond - 0.1);
P.H(tS9); act.recoil(P, tSix, 80);
P.K(tTimes + 0.5, {...REST, ...POSE.neutralFace, ...POSE.handOnCheek}); P.H(tS10);
P.K(tS10 + 0.05, {...REST, ...POSE.neutralFace});
act.walkTo(P, tS10 + 0.1, 520, 0.5);
P.K(tExp + 0.2, {...REST, ...POSE.shrug, ...POSE.lookCam}); P.H(tLie - 0.1);
P.K(tLie + 0.2, {...REST, ...POSE.weary, ...POSE.lookCam}); P.H(cutEnd);
P.K(cutEnd + 0.01, {...STAND, ...POSE.weary, px: 640, face: 0}, 'lin');
act.sleep(P, cutEnd + 0.25, 640);

const CAM = new Tracks({z: 1.1, cx: 540, cy: 1000});
CAM.H(tStop - 0.05).K(tStop + 0.35, {z: 1, cy: 960}, 'out');
CAM.H(tBox - 0.02).K(tBox + 0.2, {z: 1.12, cy: 720}, 'out').H(tS3).K(tS3 + 0.8, {z: 1.06, cx: 580, cy: 860}, 'io');
CAM.H(tLock - 0.02).K(tLock + 0.15, {z: 1.14, cx: 540, cy: 700}, 'out').H(cutB - 0.02).K(cutB, {z: 1.08, cx: 580, cy: 900}, 'lin');
CAM.H(tS4 + 0.05).K(tS4 + 0.9, {cx: 500}, 'io').H(tRing - 0.02).K(tRing + 0.15, {z: 1.16, cx: 540, cy: 700}, 'out').H(tS5).K(tS5 + 0.7, {z: 1.06, cx: 570, cy: 880}, 'io');
CAM.H(cutC - 0.02).K(cutC, {z: 1.04, cx: 520, cy: 940}, 'lin').H(tS6 + 0.1).K(tS6 + 1.0, {cx: 560}, 'io');
CAM.H(tThick - 0.02).K(tThick + 0.2, {z: 1.1, cx: 550, cy: 800}, 'out').H(cutD - 0.02).K(cutD, {z: 1, cx: 540, cy: 960}, 'lin');
CAM.H(tTypes).K(tSecond + 0.3, {z: 1.1, cy: 760}, 'io').H(tSix - 0.02).K(tSix + 0.15, {z: 1.1, cy: 760}, 'out').H(tS10).K(tS10 + 0.6, {z: 1, cy: 960}, 'io');
CAM.H(tLie - 0.05).K(tLie + 0.6, {z: 1.2, cy: 1010}, 'io').H(cutEnd - 0.02).K(cutEnd, {z: 1, cx: 540, cy: 960}, 'lin');
const IMPACTS: [number, number][] = [[tStop, 10], [tLock, 12], [tRing, 10], [tThick + 0.3, 12], [tSecond + 0.17, 10], [tSix, 14], [tAsleep, 12]];
const steps = (a: number, n: number, every = 0.2): SfxCue[] => Array.from({length: n}).map((_, i): SfxCue => [i % 2 ? 'step2' : 'step', a + (i + 0.6) * every, 0.4]);
const SFX: SfxCue[] = [
  ...steps(0, 7, 0.21), ['skid', tStop, 0.4], ['huh', tQuestion, 0.2], ['pop', tBox], ['pop_hi', tGloves], ...steps(tS3 + 0.15, 3), ['coins', tGold, 0.4], ['thud', tInside + 0.3, 0.4], ['stamp', tLock, 0.6], ['bell', tKey, 0.3],
  ...steps(tS4 + 0.05, 3), ['pop', tJeweler], ['whoosh', tReach, 0.3], ['tick', tMakes, 0.5], ['tick', tMakes + 0.2, 0.5], ['tick', tMakes + 0.4, 0.5], ['bell', tRing, 0.35], ...steps(tS5 + 0.1, 3), ['pop_hi', tUnlock + 0.3], ['fanfare', tOnly, 0.2],
  ...steps(tS6 + 0.1, 4), ['pop', tFully], ['pop_lo', tFirst6], ['pop_hi', tIBM], ['pop', tCatch], ['slide_down', tThick, 0.25], ['thud', tThick + 0.3, 0.4], ['tick', tEvery, 0.4], ['tick', tEvery + 0.6, 0.4],
  ['pop', tOpened], ['tick', tTypes, 0.4], ['tick', tTypes + 0.5, 0.4], ['tick', tTypes + 1.0, 0.4], ['thud', tSecond + 0.17, 0.5], ['coins', tSix, 0.5], ['pop_hi', tTimes + 0.3], ...steps(tS10 + 0.1, 2), ['huh', tExp + 0.3, 0.2],
  ['slide_down', cutEnd + 0.3, 0.25], ['fall', tAsleep, 0.6], ['pop', cutEnd + 0.15], ['pop_hi', cutEnd + 0.33], ['bell', cutEnd + 0.6, 0.22],
];
const Line: React.FC<{x?: number; y: number; size?: number; fill?: string; children: React.ReactNode}> = ({x = 540, y, size = 30, fill = '#6b5a45', children}) => <Txt x={x} y={y} size={size} weight={500} fill={fill}>{children}</Txt>;

/** The one picture of the episode: a locked glove box. Everything in it is driven by the clock. Origin = centre of the box. */
const GloveBox: React.FC<{t: number}> = ({t}) => {
  const show = seg(t, tBox - 0.1, tBox + 0.2), locked = t >= tLock && t < tUnlock + 0.3, gIn = seg(t, tInside - 0.1, tInside + 0.35);
  const reach = seg(t, tReach, tReach + 0.4) * (1 - seg(t, tUnlock - 0.3, tUnlock)), gl = seg(t, tGloves - 0.1, tGloves + 0.2), tap = t > tMakes && t < tRing + 0.5 ? 10 * Math.sin(t * 30) : 0;
  const ring = seg(t, tRing - 0.1, tRing + 0.2), open = seg(t, tUnlock + 0.3, tUnlock + 0.6), gx = lerp(-330, -40, gIn), keyOut = seg(t, tKey - 0.2, tKey + 0.2);
  return (
    <g opacity={show} transform={`scale(${0.9 + 0.1 * show})`}>
      <rect x={-200} y={-120} width={400} height={250} rx={14} fill="#dff1ff" stroke={INK} strokeWidth={8} />
      <path d="M-200 -70 H200" stroke={INK} strokeWidth={5} opacity={0.3} />
      <g transform={`rotate(${-70 * open} -200 -120)`}><rect x={-212} y={-150} width={424} height={36} rx={10} fill="#a9744a" stroke={INK} strokeWidth={7} /></g>
      {/* gold, then ring */}
      {t >= tGold - 0.1 && ring < 1 && <path d={`M${gx - 34} 96 l14 -40 l34 -12 l26 26 l-6 30Z`} fill="#ffc93c" stroke={INK} strokeWidth={6} strokeLinejoin="round" opacity={(1 - ring) * seg(t, tGold - 0.1, tGold + 0.1)} />}
      {ring > 0 && <g transform={`translate(-40 ${70 - 190 * open}) scale(${ring})`}><circle r={30} fill="none" stroke="#ffc93c" strokeWidth={16} /><circle r={30} fill="none" stroke={INK} strokeWidth={4} /><circle r={38} fill="none" stroke={INK} strokeWidth={4} /><path d="M-10 -44 L0 -70 L10 -44Z" fill="#8fd0ff" stroke={INK} strokeWidth={4} />{[0, 1, 2, 3].map((i) => <line key={i} x1={0} y1={-86} x2={0} y2={-104} stroke="#ffc93c" strokeWidth={6} strokeLinecap="round" transform={`rotate(${i * 90 + t * 60})`} opacity={0.8} />)}</g>}
      {/* gloves through the right wall */}
      {[-30, 55].map((y, i) => <g key={i} opacity={gl}><path d={`M300 ${y} L${lerp(214, 20, reach) + (i ? -tap : tap)} ${lerp(y, 50 + i * 20, reach)}`} stroke={INK} strokeWidth={46} strokeLinecap="round" /><path d={`M300 ${y} L${lerp(214, 20, reach) + (i ? -tap : tap)} ${lerp(y, 50 + i * 20, reach)}`} stroke="#c96f5a" strokeWidth={34} strokeLinecap="round" /><circle cx={200} cy={y} r={30} fill="none" stroke={INK} strokeWidth={8} /></g>)}
      {/* padlock and key */}
      <g transform="translate(0 -150)" opacity={seg(t, tLock - 0.15, tLock)}>
        <path d="M-18 -8 V-30 A18 18 0 0 1 18 -30 V-8" fill="none" stroke={INK} strokeWidth={9} transform={locked ? '' : 'rotate(-35 -18 -8)'} /><rect x={-30} y={-10} width={60} height={46} rx={8} fill="#ffc93c" stroke={INK} strokeWidth={7} />
      </g>
      <g transform={`translate(${lerp(0, -330, keyOut)} ${lerp(-120, -40, keyOut)}) rotate(${-20 * keyOut})`} opacity={seg(t, tKey - 0.2, tKey - 0.1)}><circle r={18} fill="none" stroke={INK} strokeWidth={8} /><path d="M18 0 H70 M52 0 V16 M66 0 V12" stroke={INK} strokeWidth={8} strokeLinecap="round" /></g>
    </g>
  );
};
const typed = 'I am thinking about your question very carefully'.split(' ');

export const LockedBoxEpisode: React.FC = () => (
  <Short tm={tm} voice="locked-box/vo.wav" cam={CAM} impacts={IMPACTS} cuts={[cutB, cutC, cutD, cutEnd]} sfx={SFX} musicVol={0.14}>
    {(t) => {
      const p = alive(P, t, {runUntil: tStop, cadence: CAD});
      const scene = t < cutB ? 'A' : t < cutC ? 'B' : t < cutD ? 'C' : t < cutEnd ? 'D' : 'END';
      return (
        <g>
          {(scene === 'A' || scene === 'B') && (
            <g>
              <Painted><Meadow t={t} time={scene === 'A' ? 'day' : 'sunset'} /></Painted>
              {t < tBox - 0.1 ? (
                <g>
                  <Line y={272} size={32}>HOW IT WORKS</Line>
                  <Pop t={t} at={0.5} x={540} y={400} rot={-2}><Float t={t} seed={1}><BigWord size={96} fill={C.blue}>ENCRYPTED A.I.</BigWord></Float></Pop>
                  <Pop t={t} at={tWithout} x={540} y={520} rot={1}><Float t={t} seed={2}><Pill text="it answers without reading your question" size={34} /></Float></Pop>
                </g>
              ) : (
                <g>
                  <Line y={268} size={30}>{t < tS4 ? 'step 1: you lock it up' : t < tS5 ? 'step 2: the work happens inside' : 'step 3: you unlock it'}</Line>
                  <g transform="translate(540 480)"><GloveBox t={t} /></g>
                  <Pop t={t} at={tGold} x={200} y={365} d={0.25}><Pill text="YOU" size={34} fill={C.blue} color="#fff" /></Pop>
                  <Pop t={t} at={tKey} x={300} y={660} d={0.25}><Pill text="you keep the key" size={30} fill="#fff" /></Pop>
                  <Pop t={t} at={tJeweler} x={850} y={640} d={0.25}><Pill text="JEWELER" size={32} /></Pop>
                  <Pop t={t} at={tNever} x={820} y={345} rot={3}><Float t={t} seed={3}><Pill text="never touches it" size={30} fill={C.red} color="#fff" /></Float></Pop>
                  <Pop t={t} at={tOnly} x={250} y={565} rot={-3}><Float t={t} seed={4}><Pill text="only you see it" size={30} fill={C.green} color="#fff" /></Float></Pop>
                </g>
              )}
              <Petals t={t} n={scene === 'A' ? 12 : 9} color={scene === 'A' ? '#ffc2d1' : '#ffd0a8'} />
            </g>
          )}
          {scene === 'C' && (
            <g>
              <Painted wobble={8} light="#cfe0ff"><ServerRoom t={t} /></Painted>
              <Spotlight x={p.px} />
              {t < tS7 ? (
                <g>
                  <Pop t={t} at={tS6 + 0.05} x={330} y={285} d={0.25}><Pill text="gold = your question" size={30} fill="#fff" /></Pop>
                  <Pop t={t} at={tS6 + 0.2} x={740} y={285} d={0.25}><Pill text="gloves = the math" size={30} fill="#fff" /></Pop>
                  <Pop t={t} at={tFully} x={540} y={400} rot={-2}><Float t={t} seed={5}><BigWord size={54} fill={C.blue}>FULLY HOMOMORPHIC</BigWord></Float></Pop>
                  <Pop t={t} at={tFully + 0.7} x={540} y={480} rot={-2}><Float t={t} seed={6}><BigWord size={54} fill={C.blue}>ENCRYPTION</BigWord></Float></Pop>
                  <Pop t={t} at={tFirst6} x={480} y={590} rot={2}><Float t={t} seed={7}><Pill text="proven possible: IBM, 2009" size={34} /></Float></Pop>
                  <Pop t={t} at={tIBM + 0.5} x={480} y={660} d={0.25}><Txt size={26} weight={500}>the glove-box picture is Craig Gentry’s</Txt></Pop>
                </g>
              ) : (
                <g>
                  <Pop t={t} at={tCatch} x={540} y={290} rot={-2}><Pill text="THE CATCH" size={44} fill={C.red} color="#fff" /></Pop>
                  <g transform="translate(200 400)" opacity={seg(t, tThick - 0.1, tThick + 0.1)}><Meter w={680} h={46} p={seg(t, tThick, tThick + 0.35)} color={C.green} label="NORMAL A.I." /></g>
                  <g transform="translate(200 520)" opacity={seg(t, tEvery - 0.1, tEvery + 0.1)}><Meter w={680} h={46} p={0.06 + 0.1 * seg(t, tEvery, tLonger + 0.8)} color={C.red} label="THROUGH THE GLOVES" /></g>
                  <Pop t={t} at={tLonger} x={430} y={630} rot={-2}><Float t={t} seed={8}><Pill text="about 70 times slower" size={36} /></Float></Pop>
                </g>
              )}
            </g>
          )}
          {scene === 'D' && (
            <g>
              <Painted><Meadow t={t} time="day" /></Painted>
              <Line y={270} size={30}>THE FIRST ONE · OPENED NOV 30, 2026</Line>
              <Pop t={t} at={tOpened} x={540} y={340} rot={-1}><Float t={t} seed={9}><Pill text="Bel-0 · Belfort Labs · Belgium" size={38} /></Float></Pop>
              <rect x={170} y={400} width={740} height={120} rx={16} fill="#fff" stroke="#8a5a36" strokeWidth={5} opacity={seg(t, tTypes - 0.2, tTypes)} />
              <Txt x={192} y={472} size={29} weight={500} anchor="start">{typed.slice(0, Math.max(0, Math.floor((t - tTypes) * 2) + (t >= tTypes ? 1 : 0))).join(' ') + (t >= tTypes && Math.floor(t * 3) % 2 ? ' |' : '')}</Txt>
              <Pop t={t} at={tSecond} x={300} y={585} rot={-2}><Float t={t} seed={10}><Pill text="2 words a second" size={34} fill={C.red} color="#fff" /></Float></Pop>
              <Pop t={t} at={tSecond + 0.3} x={740} y={585} rot={2}><Float t={t} seed={11}><Pill text="a normal one: about 140" size={28} fill="#fff" /></Float></Pop>
              <Pop t={t} at={tSix} x={540} y={665} rot={-3}><Float t={t} seed={12}><CountUp t={t} a={tSix} b={tTimes + 0.3} to={600} size={72} fill={C.red} fmt={(n) => `×${Math.round(n)} COST`} /></Float></Pop>
              <Petals t={t} />
            </g>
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
