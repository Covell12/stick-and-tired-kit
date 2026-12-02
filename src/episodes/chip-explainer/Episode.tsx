import React from 'react';
import {cues, lerp, REST, seg, STAND, Timing, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {INK, Stickman} from '../../kit/Stickman';
import {Boardroom, Cleanroom, GROUND, ServerRoom, TradingFloor} from '../../kit/backgrounds';
import {Arrow, BigWord, Burst, C, Chip, CountUp, Dust, Float, Ingot, LightBeam, Mug, Particles, Pill, Pop, SandPile, slam, Stamp, Txt, Wafer, Zzz} from '../../kit/props';
import {OUTFITS} from '../../kit/outfits';
import {Outro, SfxCue, Short} from '../../kit/Short';
import timingJson from './timing.json';

// Format: explainer (GUIDE section 2b). One picture, built step by step: the silicon itself, from a sand pile to a packaged chip, labelled STEP 1 to 4.
// Look: full colour ink. The fab scenes sit under the yellow light real lithography bays use, and the host works them in a bunny suit (OUTFITS.bunnysuit).
// New set made for this episode: Cleanroom (yellow bay, wafer pods gliding on the ceiling track, tools with swinging robot arms). Library set from an
// earlier episode: ServerRoom. Original sets: Boardroom, TradingFloor. Motion: eight walks, a spit take at the price, a slump at "three months".
const tm = timingJson as Timing;
const q = cues(tm);
const SCALE = 1.55, CAD = 2.2;

// ---------- cues ----------
const tSand = q.w('s1', 'sand'), tStop = q.w('s1', 'become'), tChip = q.w('s1', 'chip'), tTwo = q.w('s1', 'two'), tBillion1 = q.w('s1', 'billion'), tSwitches = q.w('s1', 'switches');
const cutB = q.s('s2') - 0.15, tS2 = q.s('s2'), tCooked = q.w('s2', 'cooked'), tSilicon = q.w('s2', 'silicon'), tPurified = q.w('s2', 'purified'), tStray = q.w('s2', 'stray'), tBillion2 = q.w('s2', 'billion');
const tS3 = q.s('s3'), tSeed = q.w('s3', 'seed'), tPulls = q.w('s3', 'pulls'), tGiant = q.w('s3', 'giant'), tCrystal = q.w('s3', 'crystal');
const tS4 = q.s('s4'), tSliced = q.w('s4', 'sliced'), tThin = q.w('s4', 'thin'), tCredit = q.w('s4', 'credit'), tCard = q.w('s4', 'card');
const cutC = q.s('s5') - 0.15, tS5 = q.s('s5'), tBunny = q.w('s5', 'bunny'), tTen = q.w('s5', 'ten'), tCleaner = q.w('s5', 'cleaner'), tOutside = q.w('s5', 'outside');
const tS6 = q.s('s6'), tGoo = q.w('s6', 'goo'), tLight = q.w('s6', 'light'), tCircuit = q.w('s6', 'circuit');
const cutD = q.s('s7') - 0.15, tLitho = q.w('s7', 'lithography'), tOnly = q.w('s7', 'only'), tAsml = q.w('s7', 'asml'), tBest = q.w('s7', 'best');
const cutE = q.s('s8') - 0.15, tS8 = q.s('s8'), tLasers = q.w('s8', 'lasers'), tHit = q.w('s8', 'hit'), tDrops = q.w('s8', 'drops'), tFifty = q.w('s8', 'fifty'), tTimes = q.w('s8', 'times');
const tS9 = q.s('s9'), tEtches = q.w('s9', 'etches'), tIons = q.w('s9', 'ions'), tFired = q.w('s9', 'fired'), tRepeats = q.w('s9', 'repeats'), tThree = q.w('s9', 'three');
const tS10 = q.s('s10'), tSaw = q.w('s10', 'saw'), tChips = q.w('s10', 'chips'), tGood = q.w('s10', 'good'), tPackaged = q.w('s10', 'packaged');
const cutF = q.s('s11') - 0.15, tS11 = q.s('s11'), tWork = q.w('s11', 'work'), tSand2 = q.w('s11', 'sand');
const tLie = q.s('s12'), cutEnd = q.e('s12') + 0.25, tAsleep = cutEnd + 0.25 + 0.38;
const NINES = 7, tNine = (i: number) => tPurified + 0.1 + i * 0.12, tNinesDone = tNine(NINES - 1);
const tSpit = tOnly + 0.75;                              // the price has finished counting
const SUIT = OUTFITS.bunnysuit, SUIT_NOMASK = {...OUTFITS.bunnysuit, mask: false};

// ---------- performance ----------
const P = new Tracks();
P.K(0, {px: -140, face: 1}, 'lin'); P.K(tStop, {px: 280}, 'lin');
act.skid(P, tStop);
P.K(tStop + 0.9, {...REST, ...POSE.neutralFace, ...POSE.presentUp}); P.H(tBillion1 - 0.1);
act.shock(P, tBillion1);
P.K(tBillion1 + 0.6, {...REST, ...POSE.neutralFace, ...POSE.lookCam, eo: 1.3}); P.H(cutB);
// boardroom: step 1 (sand to silicon) and step 2 (crystal to wafers)
P.K(cutB + 0.01, {px: 860, ...STAND, ...REST, ...POSE.neutralFace, face: -0.6}, 'lin');
act.walkTo(P, tS2 + 0.02, 600, 0.6);
P.K(tCooked + 0.5, {...POSE.pointLeft}); P.H(tPurified - 0.05);
act.leanIn(P, tPurified, 1);
P.H(tStray - 0.1); act.hop(P, tStray, 26);
P.K(tBillion2 + 0.1, {...STAND, ...REST, ...POSE.neutralFace, ...POSE.lookCam}); P.H(tS3);
act.walkTo(P, tS3 + 0.05, 820, 0.6);
P.K(tSeed + 0.1, {...REST, ...POSE.presentUp, face: -0.6}); P.H(tGiant - 0.05);
act.bounce(P, tGiant, 2);
P.H(tS4); P.K(tSliced + 0.25, {...REST, ...POSE.neutralFace, ...POSE.holdOut, a1: -0.6, a2: -1.9, face: -0.3, ly: -0.5});
P.H(tCredit - 0.05); act.nod(P, tCredit, 1); P.H(cutC);
// cleanroom: step 3, in a bunny suit
P.K(cutC + 0.01, {px: 180, ...STAND, ...REST, ...POSE.neutralFace, face: 0.6}, 'lin');
act.walkTo(P, tS5 + 0.02, 500, 0.6);
act.lookAround(P, tBunny + 0.3, 1);
P.H(tTen - 0.05); act.recoil(P, tTen + 0.1, 70);
P.K(tCleaner + 0.2, {...REST, ...POSE.neutralFace, ...POSE.fingerUp}); P.H(tS6);
act.walkTo(P, tS6 + 0.02, 830, 0.7);
P.K(tGoo - 0.1, {...REST, ...POSE.neutralFace, face: -0.7}); act.leanIn(P, tGoo, -1);
P.H(tLight - 0.05); act.recoil(P, tLight + 0.05, -50);
P.K(tCircuit + 0.2, {...REST, ...POSE.neutralFace, ...POSE.pointLeft, lean: 0}); P.H(cutD);
// trading floor: the price, with a mug (mask pulled down)
P.K(cutD + 0.01, {px: 820, ...STAND, ...REST, ...POSE.neutralFace, ...POSE.sip, face: -0.4}, 'lin');
P.H(tLitho + 0.3); P.K(tLitho + 0.5, {...POSE.holdOut, tilt: 0, eo: 1, ly: -1});
P.H(tSpit - 0.1); act.spitTake(P, tSpit);
P.K(tSpit + 0.6, {...STAND, b1: 0.6, b2: 1.9, eo: 1.6, mo: 0.5, face: -0.3, tilt: 0, brow: 1}); P.H(cutE);
// cleanroom again: the light source, the loop, the saw
P.K(cutE + 0.01, {px: 860, ...STAND, ...REST, ...POSE.neutralFace, face: -0.6}, 'lin');
act.walkTo(P, tS8 + 0.02, 220, 0.8);
act.leanIn(P, tDrops + 0.25, 1);
P.H(tFifty - 0.05); act.bounce(P, tFifty, 3);
P.K(tTimes + 0.3, {...STAND, ...REST, ...POSE.neutralFace, ...POSE.lookCam, eo: 1.5}); P.H(tS9);
act.walkTo(P, tS9 + 0.02, 500, 0.6);
act.hop(P, tIons + 0.1, 26);
P.K(tFired + 0.3, {...REST, ...POSE.neutralFace, ...POSE.presentUp, face: 0.3}); P.H(tThree - 0.1);
act.slump(P, tThree);
P.H(tS10 + 0.05); act.getUp(P, tS10 + 0.05, 500, {eo: 1, face: 0.6});
act.walkTo(P, tSaw + 0.15, 860, 0.6);
P.K(tGood, {...REST, ...POSE.neutralFace, ...POSE.pointLeft}); P.H(tPackaged);
act.nod(P, tPackaged, 1); P.H(cutF);
// server room: where the chips end up
P.K(cutF + 0.01, {px: 280, ...STAND, ...REST, ...POSE.neutralFace, face: 0.6}, 'lin');
act.walkTo(P, tS11 + 0.02, 560, 0.6);
P.K(tWork + 0.1, {...REST, ...POSE.shrug, ...POSE.lookCam}); P.H(tSand2 + 0.1);
act.headShake(P, tSand2 + 0.15, 1);
P.H(tLie - 0.1); P.K(tLie + 0.2, {...STAND, ...REST, ...POSE.weary, ...POSE.lookCam}); P.H(cutEnd);
P.K(cutEnd + 0.01, {...STAND, ...POSE.weary, px: 640, face: 0}, 'lin');
act.sleep(P, cutEnd + 0.25, 640);

// ---------- camera, shake, sound ----------
const CAM = new Tracks({z: 1.12, cx: 540, cy: 1000});
CAM.H(tStop - 0.05).K(tStop + 0.35, {z: 1, cy: 960}, 'out').H(tBillion1 - 0.02).K(tBillion1 + 0.14, {z: 1.14, cx: 640, cy: 640}, 'out').H(cutB - 0.02).K(cutB, {z: 1.04, cx: 620, cy: 900}, 'lin');
CAM.H(tS2 + 0.02).K(tS2 + 0.6, {cx: 560}, 'io').H(tNinesDone - 0.02).K(tNinesDone + 0.14, {z: 1.13, cx: 640, cy: 560}, 'out').H(tBillion2).K(tBillion2 + 0.4, {z: 1.04, cx: 560, cy: 880}, 'io');
CAM.H(tS3 + 0.05).K(tS3 + 0.65, {cx: 640}, 'io').H(tGiant - 0.02).K(tGiant + 0.14, {z: 1.14, cx: 480, cy: 560}, 'out').H(tS4).K(tS4 + 0.5, {z: 1.05, cx: 600, cy: 860}, 'io');
CAM.H(tCredit - 0.02).K(tCredit + 0.14, {z: 1.13, cx: 640, cy: 520}, 'out').H(cutC - 0.02).K(cutC, {z: 1.04, cx: 440, cy: 940}, 'lin');
CAM.H(tS5 + 0.02).K(tS5 + 0.6, {cx: 540}, 'io').H(tTen - 0.02).K(tTen + 0.14, {z: 1.13, cx: 540, cy: 560}, 'out').H(tCleaner + 0.3).K(tCleaner + 0.8, {z: 1.04, cy: 900}, 'io');
CAM.H(tS6 + 0.02).K(tS6 + 0.7, {cx: 640}, 'io').H(tLight - 0.02).K(tLight + 0.14, {z: 1.13, cx: 560, cy: 520}, 'out').H(cutD - 0.02).K(cutD, {z: 1.05, cx: 600, cy: 900}, 'lin');
CAM.H(tLitho - 0.02).K(tLitho + 0.14, {z: 1.1, cx: 540, cy: 520}, 'out').H(tOnly).K(tOnly + 0.5, {z: 1.04, cx: 600, cy: 760}, 'io');
CAM.H(tSpit - 0.02).K(tSpit + 0.12, {z: 1.16, cx: 760, cy: 1000}, 'out').H(tSpit + 0.6).K(tSpit + 1.0, {z: 1.04, cx: 540, cy: 800}, 'io').H(cutE - 0.02).K(cutE, {z: 1.04, cx: 620, cy: 920}, 'lin');
CAM.H(tS8 + 0.02).K(tS8 + 0.8, {cx: 420}, 'io').H(tFifty - 0.02).K(tFifty + 0.14, {z: 1.13, cx: 560, cy: 560}, 'out').H(tS9).K(tS9 + 0.6, {z: 1.04, cx: 540, cy: 860}, 'io');
CAM.H(tRepeats - 0.02).K(tRepeats + 0.14, {z: 1.1, cx: 540, cy: 560}, 'out').H(tThree + 0.1).K(tThree + 0.5, {z: 1.08, cx: 520, cy: 980}, 'io').H(tS10 + 0.05).K(tS10 + 0.6, {z: 1.03, cx: 620, cy: 860}, 'io');
CAM.H(tChips - 0.02).K(tChips + 0.14, {z: 1.12, cx: 540, cy: 520}, 'out').H(cutF - 0.02).K(cutF, {z: 1.04, cx: 480, cy: 940}, 'lin');
CAM.H(tS11 + 0.02).K(tS11 + 0.6, {cx: 560}, 'io').H(tLie - 0.05).K(tLie + 0.6, {z: 1.2, cy: 1010}, 'io').H(cutEnd - 0.02).K(cutEnd, {z: 1, cx: 540, cy: 960}, 'lin');
const IMPACTS: [number, number][] = [[tStop, 10], [tBillion1, 18], [tNinesDone, 10], [tGiant, 12], [tCredit, 8], [tTen, 14], [tLight, 14], [tSpit, 18], [tFifty, 14], [tThree + 0.35, 10], [tChips, 12], [tAsleep, 12]];
const steps = (a: number, n: number, every = 0.2): SfxCue[] => Array.from({length: n}).map((_, i): SfxCue => [i % 2 ? 'step2' : 'step', a + (i + 0.6) * every, 0.4]);
const SFX: SfxCue[] = [
  ...steps(0.05, 5, 0.21), ['skid', tStop, 0.45], ['pop', tSand], ['pop_lo', tChip], ['tick', tTwo, 0.4], ['fanfare', tBillion1, 0.3], ['thud', tBillion1, 0.6],
  ...steps(tS2 + 0.02, 3), ['pop', tS2 + 0.05], ['whoosh_down', tCooked, 0.35], ['thud', tSilicon, 0.5], ...Array.from({length: NINES}).map((_, i): SfxCue => ['tick', tNine(i), 0.35]), ['pop_hi', tStray, 0.5],
  ...steps(tS3 + 0.05, 3), ['pop', tSeed], ['slide_down', tPulls, 0.25], ['pop_lo', tGiant + 0.1], ...[0, 1, 2, 3].map((i): SfxCue => ['snap', tSliced + 0.08 + i * 0.15, 0.45]), ['paper', tThin, 0.35], ['pop', tCredit], ['glass', tCard, 0.25],
  ...steps(tS5 + 0.02, 3), ['pop', tS5 + 0.15], ['tick', tTen, 0.4], ['stamp', tTen + 0.55, 0.5], ['pop_lo', tCleaner],
  ...steps(tS6 + 0.02, 4), ['whoosh', tGoo - 0.1, 0.3], ['lib/impact/impact_glass_heavy_000.ogg', tLight, 0.3], ['pop_hi', tCircuit],
  ['stamp', tLitho, 0.6], ['coins', tOnly + 0.1, 0.5], ['spit', tSpit, 0.7], ['coins', tSpit + 0.3, 0.4], ['pop', tBest],
  ...steps(tS8 + 0.02, 4), ...Array.from({length: 12}).map((_, i): SfxCue => ['click', tHit + i * 0.2, 0.3]), ['pop', tDrops], ['tick', tFifty, 0.4], ['fanfare', tTimes, 0.2],
  ...steps(tS9 + 0.02, 3), ['whoosh', tEtches, 0.3], ['pop_hi', tIons], ['pop_lo', tFired], ...[0, 1, 2, 3, 4].map((i): SfxCue => ['pop', tRepeats + i * 0.16, 0.3]), ['sigh', tThree + 0.1, 0.3],
  ...steps(tSaw + 0.15, 3), ['crunch', tSaw + 0.1, 0.4], ['crunch', tCuts(), 0.4], ['snap', tChips, 0.5], ['pop', tGood], ['stamp', tPackaged, 0.5],
  ...steps(tS11 + 0.02, 3), ['pop', tS11 + 0.1], ['pop_lo', tWork],
  ['slide_down', cutEnd + 0.3, 0.25], ['fall', tAsleep, 0.6], ['pop', cutEnd + 0.15], ['pop_hi', cutEnd + 0.33], ['bell', cutEnd + 0.6, 0.22], ['snore', tAsleep + 0.5, 0.3],
];
function tCuts() { return q.w('s10', 'cuts'); }

// ---------- drawings for this episode ----------
const StepTag: React.FC<{n: number; text: string; x?: number; y?: number}> = ({n, text, x = 150, y = 266}) => (
  <g><rect x={x - 10} y={y - 36} width={150} height={48} rx={12} fill={C.blue} stroke={INK} strokeWidth={5} /><Txt x={x + 65} y={y} size={30} fill="#fff">{`STEP ${n}`}</Txt><Txt x={x + 160} y={y} size={30} anchor="start">{text}</Txt></g>
);
/** furnace: brick body with a glowing mouth; origin at its base centre */
const Furnace: React.FC<{t: number}> = ({t}) => (
  <g stroke={INK} strokeLinejoin="round">
    <rect x={-40} y={-260} width={50} height={60} fill="#9b4a3a" strokeWidth={6} />
    <path d="M-110 0 V-170 Q-110 -205 -75 -205 H75 Q110 -205 110 -170 V0Z" fill="#b5563f" strokeWidth={8} />
    {[-140, -100, -60].map((y) => <line key={y} x1={-110} y1={y} x2={110} y2={y} stroke="#8a3d2e" strokeWidth={4} />)}
    <path d="M-60 -10 V-80 Q0 -120 60 -80 V-10Z" fill={t % 0.2 < 0.1 ? '#ffb347' : '#ffd36b'} strokeWidth={6} />
    {[0, 1, 2].map((i) => <path key={i} d={`M${-30 + i * 30} -14 Q${-40 + i * 30 + 8 * Math.sin(t * 13 + i)} -50 ${-30 + i * 30} -${68 + 10 * Math.sin(t * 9 + i * 2)}`} stroke="#e23e3e" strokeWidth={8} fill="none" strokeLinecap="round" />)}
  </g>
);
/** wafer cross-section: n layers stacked on a silicon slab; origin at the slab's top centre */
const Stack: React.FC<{n: number; w?: number}> = ({n, w = 560}) => (
  <g stroke={INK} strokeLinejoin="round">
    <rect x={-w / 2} y={0} width={w} height={60} fill="#b9bfcc" strokeWidth={6} />
    {Array.from({length: Math.floor(n)}).map((_, i) => <rect key={i} x={-w / 2 + (i % 2) * 18} y={-14 * (i + 1)} width={w - (i % 2) * 36} height={14} fill={['#d9822b', '#8fa0d8', '#e8c547', '#a98fd8'][i % 4]} strokeWidth={3} />)}
  </g>
);
const Bus: React.FC = () => (
  <g stroke={INK} strokeLinejoin="round">
    <rect x={-90} y={-60} width={180} height={70} rx={12} fill="#ffc93c" strokeWidth={6} />
    {[-66, -26, 14].map((x) => <rect key={x} x={x} y={-48} width={30} height={24} rx={4} fill="#bfe6ff" strokeWidth={4} />)}
    <rect x={54} y={-48} width={24} height={44} rx={4} fill="#bfe6ff" strokeWidth={4} />
    {[-50, 50].map((x) => <circle key={x} cx={x} cy={12} r={15} fill="#2a2a2e" strokeWidth={5} />)}
  </g>
);
const Saw: React.FC<{t: number}> = ({t}) => (
  <g transform={`rotate(${t * 900})`}>
    <path d={Array.from({length: 16}).map((_, i) => { const a = (i * Math.PI) / 8, b = a + Math.PI / 16; return `${i ? 'L' : 'M'}${Math.cos(a) * 46} ${Math.sin(a) * 46} L${Math.cos(b) * 36} ${Math.sin(b) * 36}`; }).join(' ') + 'Z'} fill="#dfe3ea" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <circle r={10} fill="#8a8f9c" stroke={INK} strokeWidth={4} />
  </g>
);
const Line: React.FC<{x?: number; y: number; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode}> = ({x = 540, y, size = 30, fill = INK, anchor = 'middle', children}) => <Txt x={x} y={y} size={size} fill={fill} anchor={anchor} weight={600}>{children}</Txt>;

export const ChipExplainerEpisode: React.FC = () => (
  <Short tm={tm} voice="chip-explainer/vo.wav" cam={CAM} impacts={IMPACTS} cuts={[cutB, cutC, cutD, cutE, cutF, cutEnd]} sfx={SFX}>
    {(t) => {
      const p = alive(P, t, {runUntil: tStop, cadence: CAD});
      const scene = t < cutB ? 'A' : t < cutC ? 'B' : t < cutD ? 'C' : t < cutE ? 'D' : t < cutF ? 'E' : t < cutEnd ? 'F' : 'END';
      const outfit = scene === 'C' || scene === 'E' ? SUIT : scene === 'D' ? SUIT_NOMASK : undefined;
      const nines = Math.max(0, Math.min(NINES, Math.floor((t - tNine(0)) / 0.12) + 1));
      const ingotLen = 270 * seg(t, tSeed, tCrystal + 0.3), ingotTop = 630 - ingotLen;
      const slices = t < tSliced ? 0 : Math.min(4, Math.floor((t - tSliced - 0.08) / 0.15) + 1);
      const layers = t < tS9 ? 1 : t < tRepeats ? 2 + seg(t, tEtches, tFired) * 1.5 : 3 + 9 * seg(t, tRepeats, tThree + 0.4);
      const sawX = lerp(340, 800, seg(t, tSaw - 0.1, q.w('s10', 'cuts') + 0.35)), sawY = 380 + 100 * Math.floor(3 * seg(t, tSaw - 0.1, q.w('s10', 'cuts') + 0.349));
      return (
        <g>
          {scene === 'A' && (
            <ServerRoom t={t}>
              <Pop t={t} at={0.35} x={540} y={272} d={0.25}><Pill text="HOW A CHIP GETS MADE" size={34} fill="#fff" /></Pop>
              <Pop t={t} at={tSand} x={300} y={600}><Float t={t} seed={1}><SandPile w={280} /></Float></Pop>
              <Pop t={t} at={tStop} x={420} y={480}><Arrow len={200} color={C.yel} /></Pop>
              <Pop t={t} at={tChip} x={790} y={450} rot={6}><Float t={t} seed={2}><g transform="scale(0.85)"><Chip label="AI" /></g></Float></Pop>
              <Burst t={t} at={tBillion1} x={650} y={620} r={200} color={C.yel} />
              <Pop t={t} at={tTwo} x={650} y={640} rot={-2}><Float t={t} seed={3}><CountUp t={t} a={tTwo} b={tBillion1} to={208} size={70} fill={C.red} fmt={(n) => `${Math.round(n)} BILLION`} /></Float></Pop>
              <Pop t={t} at={tSwitches} x={430} y={350} rot={-3}><Float t={t} seed={4}><Pill text="transistors · Nvidia Blackwell" size={24} /></Float></Pop>
            </ServerRoom>
          )}
          {scene === 'B' && (
            <Boardroom t={t}>
              {t < tS3 ? (
                <g>
                  <Pop t={t} at={tS2 - 0.1} x={0} y={0} d={0.2}><StepTag n={1} text="sand to silicon" /></Pop>
                  <Pop t={t} at={tS2 + 0.05} x={290} y={690}><Furnace t={t} /></Pop>
                  {t >= tCooked - 0.1 && t < tCooked + 0.6 && [0, 1, 2, 3, 4].map((i) => { const u = seg(t, tCooked - 0.1 + i * 0.06, tCooked + 0.3 + i * 0.06); return u > 0 && u < 1 ? <rect key={i} x={240 + i * 24} y={lerp(300, 560, u * u)} width={20} height={18} rx={4} fill={i % 2 ? '#2a2a2e' : '#f4f4f4'} stroke={INK} strokeWidth={3} transform={`rotate(${i * 30 + u * 200} ${250 + i * 24} ${lerp(300, 560, u * u)})`} /> : null; })}
                  <Pop t={t} at={tCooked + 0.1} x={290} y={350} rot={-3}><Float t={t} seed={5}><Pill text="about 1,800 °C" size={30} fill="#ffb347" /></Float></Pop>
                  {t >= tSilicon && <g transform={`translate(${lerp(400, 470, seg(t, tSilicon, tSilicon + 0.3))} 650)`}><path d="M-44 0 L-36 -40 L-6 -56 L32 -44 L46 -8 L20 6Z" fill="#8f96a6" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d="M-22 -36 L4 -46" stroke="#e6eaf2" strokeWidth={6} strokeLinecap="round" /><Txt y={46} size={28}>silicon</Txt></g>}
                  {t >= tNine(0) && <Float t={t} seed={6}><g transform="translate(700 450)"><BigWord size={64} fill={C.green}>{`99.${'9'.repeat(nines)}%`}</BigWord><Txt y={52} size={28} weight={600}>pure</Txt></g></Float>}
                  {t >= tS2 + 0.6 && Array.from({length: 18}).map((_, i) => <circle key={i} cx={600 + (i % 9) * 34} cy={560 + Math.floor(i / 9) * 34} r={11} fill={i === 13 && t >= tStray ? C.red : '#b9bfcc'} stroke={INK} strokeWidth={3} transform={i === 13 && t >= tStray ? `translate(0 ${-6 * Math.abs(Math.sin((t - tStray) * 8)) * (t < tStray + 0.6 ? 1 : 0)})` : undefined} />)}
                </g>
              ) : (
                <g>
                  <Pop t={t} at={tS3 - 0.05} x={0} y={0} d={0.2}><StepTag n={2} text="crystal to wafers" /></Pop>
                  {/* crane, seed rod and the crystal coming out of the crucible */}
                  <line x1={200} y1={300} x2={560} y2={300} stroke={INK} strokeWidth={10} strokeLinecap="round" />
                  {t < tSliced + 0.2 && <g transform={`translate(${t < tSliced ? 380 : lerp(380, 300, seg(t, tSliced, tSliced + 0.2))} ${ingotTop})`}><line x1={0} y1={300 - ingotTop} x2={0} y2={-90} stroke={INK} strokeWidth={5} /><Ingot len={ingotLen} w={120} /></g>}
                  <g transform="translate(380 700)"><path d="M-110 -70 Q-110 0 0 0 Q110 0 110 -70Z" fill="#9aa1b0" stroke={INK} strokeWidth={7} /><ellipse cy={-70} rx={110} ry={20} fill={t % 0.3 < 0.15 ? '#ff9b3d' : '#ffb347'} stroke={INK} strokeWidth={6} /></g>
                  <Pop t={t} at={tGiant} x={720} y={330} rot={3}><Float t={t} seed={7}><Pill text="up to 300 mm wide" size={30} /></Float></Pop>
                  {[0, 1, 2, 3].map((i) => i < slices && <g key={i} transform={`translate(${300 + i * 14} ${520 - i * 30})`}><Wafer r={110} tilt={0.3} id={`s${i}`} shine={i === 3 ? seg(t, tCard, tCard + 0.5) : -1} printed={0} /></g>)}
                  <Pop t={t} at={tThin} x={700} y={430}><g><Txt x={-200} y={10} size={28} anchor="start" weight={600}>wafer 0.775 mm</Txt><rect x={60} y={-4} width={150} height={8} fill="#b9bfcc" stroke={INK} strokeWidth={3} /></g></Pop>
                  <Pop t={t} at={tCredit} x={700} y={500}><g><Txt x={-200} y={10} size={28} anchor="start" weight={600}>card 0.76 mm</Txt><rect x={60} y={-4} width={150} height={8} fill={C.blue} stroke={INK} strokeWidth={3} /></g></Pop>
                  <Pop t={t} at={tCard} x={700} y={600} rot={-2}><Float t={t} seed={8}><Pill text="then polished mirror smooth" size={26} fill="#fff" /></Float></Pop>
                </g>
              )}
            </Boardroom>
          )}
          {scene === 'C' && (
            <Cleanroom t={t}>
              <Pop t={t} at={tS5 - 0.1} x={0} y={0} d={0.2}><StepTag n={3} text="print, etch, repeat" /></Pop>
              {t < tS6 ? (
                <g>
                  <Pop t={t} at={tS5 + 0.15} x={700} y={340} rot={2}><Float t={t} seed={9}><Pill text="ISO class 1 cleanroom" size={30} fill="#fff" /></Float></Pop>
                  <Pop t={t} at={tTen} x={540} y={470} rot={-2}><Float t={t} seed={10}><CountUp t={t} a={tTen} b={tTen + 0.5} to={10000} size={96} fill={C.blue} fmt={(n) => `${Math.round(n).toLocaleString('en-US')}×`} /></Float></Pop>
                  <Pop t={t} at={tCleaner} x={540} y={540}><Txt size={34} weight={600}>cleaner than outside air</Txt></Pop>
                  {t >= tOutside - 0.2 && <g>
                    <rect x={200} y={560} width={250} height={100} rx={10} fill="#d9d2b8" stroke={INK} strokeWidth={5} />{Array.from({length: 40}).map((_, i) => <circle key={i} cx={215 + ((i * 53) % 220) + 6 * Math.sin(t * 3 + i)} cy={573 + ((i * 29) % 74) + 5 * Math.cos(t * 2.5 + i)} r={4} fill="#6b6150" />)}<Txt x={325} y={690} size={22} weight={600}>outside</Txt>
                    <rect x={630} y={560} width={250} height={100} rx={10} fill="#fff" stroke={INK} strokeWidth={5} /><circle cx={755 + 30 * Math.sin(t * 1.4)} cy={610 + 20 * Math.cos(t * 1.1)} r={4} fill="#6b6150" /><Txt x={755} y={690} size={22} weight={600}>in here</Txt>
                  </g>}
                </g>
              ) : (
                <g>
                  {(() => { const coat = seg(t, tGoo - 0.1, tGoo + 0.4) * (1 - seg(t, tLight + 0.1, tCircuit + 0.3)); const spin = t < tLight ? (t - tS6) * 720 * seg(t, tS6, tGoo) : 0;
                    return <g transform="translate(620 520)"><Wafer r={160} coat={coat} printed={seg(t, tLight + 0.1, tCircuit + 0.3)} spin={spin} id="big" /></g>; })()}
                  {t >= tLight - 0.1 && <g>
                    <rect x={470} y={330} width={300} height={22} rx={4} fill="#3b3f4a" stroke={INK} strokeWidth={4} />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={495 + i * 55} y={334} width={26} height={14} fill="#fff" />)}
                    <g transform="translate(620 300)"><LightBeam w0={40} w1={310} h={220} t={t} id="litho" a={seg(t, tLight - 0.1, tLight + 0.05) * (1 - seg(t, tCircuit + 0.3, tCircuit + 0.5))} /></g>
                    <rect x={550} y={284} width={140} height={22} rx={6} fill="#6c7383" stroke={INK} strokeWidth={4} />
                  </g>}
                  <Pop t={t} at={tGoo} x={260} y={560} rot={-4}><Float t={t} seed={11}><Pill text="resist" size={30} fill="#d9822b" /></Float></Pop>
                </g>
              )}
            </Cleanroom>
          )}
          {scene === 'D' && (
            <TradingFloor t={t} tape="ASML  EUV  $250M     ASML  HIGH-NA EUV  $400M     ONE MAKER     ">
              <Pop t={t} at={tLitho} x={540} y={300} rot={-2}><Float t={t} seed={12}><BigWord size={80} fill={C.blue}>LITHOGRAPHY</BigWord></Float></Pop>
              <Pop t={t} at={tOnly} x={540} y={450} rot={2}><Float t={t} seed={13}><CountUp t={t} a={tOnly} b={tSpit} to={250} size={96} fill={C.green} fmt={(n) => `$${Math.round(n)}M`} /></Float></Pop>
              <Pop t={t} at={tSpit + 0.15} x={540} y={540}><Txt size={34} weight={600}>to $400M each</Txt></Pop>
              <Pop t={t} at={tAsml} x={830} y={380} rot={8}><Pill text="ASML" size={36} fill={C.yel} /></Pop>
              <Pop t={t} at={tBest - 0.1} x={230} y={640}><Bus /></Pop>
              <Pop t={t} at={tBest} x={560} y={650}><Txt size={30} weight={600}>size of a school bus · 150 tons</Txt></Pop>
            </TradingFloor>
          )}
          {scene === 'E' && (
            <Cleanroom t={t}>
              <StepTag n={t < tS10 ? 3 : 4} text={t < tS10 ? 'print, etch, repeat' : 'cut and package'} />
              {t < tS9 ? (
                <g>
                  <Line x={930} y={318} anchor="end" size={26}>inside the EUV machine</Line>
                  <g transform="translate(330 350)"><rect x={-40} y={-30} width={80} height={44} rx={8} fill="#6c7383" stroke={INK} strokeWidth={5} /><Txt y={-40} size={22} weight={600}>tin</Txt></g>
                  {Array.from({length: 6}).map((_, i) => { const y = 370 + ((t * 600 + i * 56) % 336); return <circle key={i} cx={330} cy={y} r={8} fill="#c9ccd6" stroke={INK} strokeWidth={3} opacity={y > 505 && t > tHit ? 0 : 1} />; })}
                  {t > tLasers && <line x1={130} y1={520} x2={322} y2={520} stroke={C.red} strokeWidth={10} opacity={0.6 + 0.4 * Math.sin(t * 50)} />}
                  {t > tHit && <g><circle cx={330} cy={520} r={26 + 10 * Math.abs(Math.sin(t * 31))} fill="#b46cff" opacity={0.85} /><path d="M420 420 Q470 520 420 620" stroke={INK} strokeWidth={10} fill="none" />
                    <g transform="translate(430 520) rotate(-90)"><LightBeam w0={60} w1={160} h={420} t={t} id="euv" a={seg(t, tHit, tHit + 0.2)} /></g></g>}
                  <Pop t={t} at={tDrops} x={650} y={398} rot={2}><Float t={t} seed={14}><Pill text="extreme ultraviolet, 13.5 nm" size={26} fill="#e6d4ff" /></Float></Pop>
                  <Pop t={t} at={tFifty} x={620} y={668} rot={-2}><Float t={t} seed={15}><CountUp t={t} a={tFifty} b={tTimes + 0.2} to={50000} size={58} fill={C.red} fmt={(n) => `${(Math.round(n / 1000) * 1000).toLocaleString('en-US')} / SECOND`} /></Float></Pop>
                </g>
              ) : t < tS10 ? (
                <g>
                  <g transform="translate(540 590)"><Stack n={layers} /></g>
                  {t >= tEtches && t < tIons && <Particles t={t} at={tEtches} x={540} y={420} n={18} seed="gas" colors={['#cfe6ff', '#9dbfe6']} spread={[40, 140]} speed={[100, 300]} grav={200} life={0.7} size={14} />}
                  {t >= tIons && t < tRepeats && Array.from({length: 10}).map((_, i) => { const u = ((t - tIons) * 1.6 + i / 10) % 1; return <circle key={i} cx={300 + i * 50} cy={lerp(330, 570, u)} r={9} fill={C.red} stroke={INK} strokeWidth={3} />; })}
                  <Pop t={t} at={tEtches} out={tRepeats - 0.2} x={300} y={350} rot={-4}><Stamp text="ETCH" color={C.blue} size={46} /></Pop>
                  <Pop t={t} at={tIons} out={tRepeats - 0.2} x={780} y={350} rot={4}><Stamp text="IONS" color={C.red} size={46} /></Pop>
                  <Pop t={t} at={tRepeats} x={330} y={345} rot={-2}><Float t={t} seed={16}><Pill text="up to 100 layers" size={28} /></Float></Pop>
                  <Pop t={t} at={tThree - 0.1} x={760} y={345} rot={2}><Float t={t} seed={17}><Pill text="700 to 1,400 steps" size={28} fill="#fff" /></Float></Pop>
                  <Pop t={t} at={tThree} x={540} y={694}><CountUp t={t} a={tThree} b={tThree + 0.6} from={1} to={12} size={40} fill={C.red} fmt={(n) => `WEEK ${Math.round(n)}`} /></Pop>
                </g>
              ) : (
                <g>
                  <g transform="translate(560 470)"><Wafer r={180} cut={seg(t, tChips - 0.1, tChips + 0.15)} bad={t >= tGood ? [2, 9, 23] : []} id="cut" /></g>
                  {t >= tSaw - 0.1 && t < q.w('s10', 'cuts') + 0.4 && <g transform={`translate(${sawX} ${sawY})`}><Saw t={t} /></g>}
                  {t >= tGood && [[400, 380], [620, 500], [500, 600]].map(([x, y], i) => <Pop key={i} t={t} at={tGood + i * 0.08} x={x} y={y}><path d="M-16 0 L-4 12 L18 -14" stroke={C.green} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Pop>)}
                  {[0, 1, 2].map((i) => <Pop key={i} t={t} at={tPackaged + i * 0.1} x={200 + i * 0} y={330 + i * 140}><Float t={t} seed={18 + i}><g transform="scale(0.5)"><Chip label="OK" /></g></Float></Pop>)}
                  <Pop t={t} at={tChips + 0.1} x={560} y={690} rot={-1}><Float t={t} seed={21}><Pill text="dozens to thousands per wafer" size={22} fill="#fff" /></Float></Pop>
                </g>
              )}
            </Cleanroom>
          )}
          {scene === 'F' && (
            <ServerRoom t={t}>
              <Pop t={t} at={cutF + 0.1} x={300} y={600}><Float t={t} seed={22}><SandPile w={260} /></Float></Pop>
              <Pop t={t} at={tS11 + 0.1} x={420} y={480}><Arrow len={200} color={C.yel} /></Pop>
              <Pop t={t} at={tS11 + 0.25} x={790} y={450} rot={6}><Float t={t} seed={23}><g transform="scale(0.85)"><Chip label="AI" /></g></Float></Pop>
              <Pop t={t} at={tWork} x={540} y={290}><Txt size={34} weight={600}>{'STEPS 1 → 4 · ABOUT 3 MONTHS'}</Txt></Pop>
            </ServerRoom>
          )}
          {scene === 'END' && <Outro t={t} at={cutEnd} />}

          {scene === 'D' && <Particles t={t} at={tSpit + 0.05} x={p.px - 40} y={GROUND - 340} n={22} seed="spit" colors={['#8fd0ff', '#c9ecff', '#fff']} spread={[190, 250]} speed={[500, 1100]} grav={1500} life={0.8} size={10} />}
          {scene === 'D' && t >= tSpit - 0.13 && t < tSpit + 0.9 && (() => { const k = slam(t, tSpit); return <g transform={`translate(300 940) rotate(-8) scale(${k.s * 0.55})`} opacity={k.o}><rect x={-250} y={-100} width={500} height={190} fill="#fff" opacity={0.93} /><Stamp text="EACH" color={C.red} size={110} /></g>; })()}
          <Dust t={t} at={tStop} x={p.px + 120} y={GROUND} dir={-1} />
          <Dust t={t} at={tAsleep} x={330} y={GROUND} /><Dust t={t} at={tAsleep} x={700} y={GROUND} dir={-1} />
          <Stickman p={p} t={t} ground={GROUND} scale={SCALE} mouth={q.mouth(t)} outfit={outfit}
            handBUp={scene === 'B' && t >= tSliced + 0.2 ? <g transform="translate(0 -20)"><Wafer r={46} printed={0} shine={seg(t, tCard, tCard + 0.5)} id="held" /></g> : scene === 'D' ? <Mug t={t} steam={t < tSpit} /> : undefined}
            handA={scene === 'B' && t >= tCredit - 0.1 ? <rect x={-34} y={-46} width={68} height={44} rx={6} fill={C.blue} stroke={INK} strokeWidth={4} /> : undefined} />
          <Zzz t={t} at={tAsleep + 0.2} x={p.px - 317} y={GROUND - 190} />
        </g>
      );
    }}
  </Short>
);
export const duration = tm.duration;
