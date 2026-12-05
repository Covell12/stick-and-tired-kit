import React from 'react';
import {clamp, cues, lerp, pop, REST, seg, smooth, STAND, Timing, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {INK, Stickman} from '../../kit/Stickman';
import {Airport, GROUND} from '../../kit/backgrounds';
import {C, CountUp, Dust, Float, Mic, Mug, Particles, Pill, Pop, Txt, Zzz} from '../../kit/props';
import {Outro, SfxCue, Short} from '../../kit/Short';
import {Countdown, CrowdIsland, MiniPerson, MoveGauge, ThudRings} from '../../kit/crowd';
import {PlanetIcon, PlanetWorld, Stopwatch} from '../../kit/planets';
import timingJson from './timing.json';

// Format: whatif (new, GUIDE 2b). "What if all 8 billion people jumped at once?" Look: full-colour ink, a bright summer day over a sea of
// tiny stickmen in Rhode Island (new set CrowdIsland, src/kit/crowd.tsx), a cut to black space with the whole Earth (PlanetWorld space,
// from planet-ranking) for the atom-sized move, then the Airport set for the trip home. The "EARTH MOVED" gauge sits at the top the whole
// time; frame 1 is the giant countdown already draining over the bobbing crowd, with the people counter rolling. Payoff: the jump is
// nothing, the queue for the airport is two thousand years.
const tm = timingJson as Timing;
const q = cues(tm);

// ---------- cues ----------
const cutB = q.s('s3') - 0.15, cutC = q.s('s5') - 0.15, cutD = q.s('s6') - 0.15, cutE = q.s('s8') - 0.15, cutEnd = q.e('s10') + 0.25;
const tAsleep = cutEnd + 0.25 + 0.38;
const tJump = q.s('s4') - 0.05, tLand = q.s('s6') + 0.12;        // slow motion: 0.495 s of air shown over the whole of s4 and s5
const T1 = q.s('s2'), T2 = q.s('s3');                                // countdown 3 -> 2 -> 1 -> jump, one number per sentence
const AIR = 0.49, PEAK_NM = 0.0000214;
const airAt = (t: number) => (t < tJump || t > tLand ? 0 : Math.sin(Math.PI * seg(t, tJump, tLand)));
const tRhode = q.w('s2', 'rhode'), tThree = q.w('s2', 'three');
const tTogether = q.s('s3'), tFour = q.w('s3', 'four'), tKilos = q.w('s3', 'kilos');
const tHalf = q.w('s4', 'half');
const tAway = q.w('s5', 'away'), tFive = q.w('s5', 'five'), tAtom = q.w('s5', 'atom');
const tRolling = q.w('s6', 'rolling'), tTwo6 = q.w('s6', 'two');
const tS7 = q.s('s7'), tHome = q.w('s7', 'home');
const tAirport = q.w('s8', 'airport'), tFourM = q.w('s8', 'four');
const tRate = q.s('s9'), tTwoK = q.w('s9', 'two'), tYears = q.w('s9', 'years');
const tLie = q.s('s10');

// ---------- performance ----------
const P = new Tracks();
// A: counting down with a mic, bouncing to the beat, then walks over to the Rhode Island chips
P.K(0, {...STAND, ...POSE.neutralFace, px: 330, face: 0.5, b1: 1.3, b2: 2.6, a1: -0.6, a2: -1.9, eo: 1.2, mo: 0.3}, 'lin');
act.bounce(P, 0.05, 2, 20);
P.K(0.9, {face: -0.2, tilt: -0.1, ly: -1}, 'io');
P.H(T1 - 0.2); act.hop(P, T1 - 0.1, 26);
P.K(T1 + 0.5, {...POSE.lookCam, b2: 2.9}, 'io');
act.walkTo(P, Math.max(T1 + 0.6, q.s('s2') - 0.2), 640, 0.8);
P.K(tRhode + 0.25, {...POSE.pointLeft, a1: -2.2, a2: -2.1, b1: 0.4, b2: 0.2, face: -0.6}, 'back');
P.H(tThree); act.nod(P, tThree, 2, 0.3);
P.H(cutB - 0.05);
// B: wide view; the weight makes him lean in; the countdown hits 1; everyone jumps in slow motion, him too
P.K(cutB, {...STAND, ...REST, ...POSE.neutralFace, px: 760, face: 0.4, b1: 1.3, b2: 2.6, a1: -0.6, a2: -1.9}, 'lin');
act.hop(P, cutB + 0.05, 22);
P.H(Math.max(cutB + 0.5, tFour - 0.1)); act.leanIn(P, Math.max(cutB + 0.55, tFour - 0.05), -1);
P.K(Math.min(tKilos + 0.2, tJump - 0.5), {lean: 0, tilt: 0, face: 0.3, eo: 1.4, brow: 1, lx: 0, hy: 142, lfy: 142, rfy: 142}, 'io');
P.K(tJump - 0.25, {hy: 112, lfy: 112, rfy: 112, a1: -0.5, a2: -0.2, b1: 0.6, b2: 2.2, lean: 0.1, eo: 1.3, brow: -1}, 'io');
P.K(tJump + 0.4, {...STAND, lfy: 128, rfy: 128, lfx: -40, rfx: 40, ...POSE.cheer, b2: 2.6, face: 0.2, mo: 0.9}, 'out');
P.K(tHalf + 0.2, {eo: 1.6, mo: 0.6, face: 0.5, lx: 1}, 'io');
P.H(cutC - 0.05);
// C: on top of the whole Earth, still in the air; looks down at the Earth, then up at the atom
P.K(cutC, {...STAND, ...POSE.cheer, lfy: 128, rfy: 128, px: 540, face: 0.1, eo: 1.5, mo: 0.7}, 'lin');
P.K(tAway, {ly: 1, tilt: 0.2, a1: -1.4, a2: -2.2, b1: 1.4, b2: 2.2, eo: 1.7, mo: 0.4}, 'io');
P.K(tFive + 0.1, {ly: -1, tilt: -0.18, face: 0.6, lx: 1, b1: 2.2, b2: 2.7, a1: -0.5, a2: -0.2, eo: 1.4}, 'io');
P.H(Math.min(tAtom + 0.1, cutD - 0.3)); P.K(Math.min(tAtom + 0.4, cutD - 0.1), {...POSE.shrug, lfy: 132, rfy: 132}, 'io');
P.H(cutD - 0.05);
// D: lands with the crowd (hat pops), the thud keeps coming; then everyone turns to go home and he looks around
P.K(cutD, {...STAND, ...POSE.shrug, lfy: 136, rfy: 136, px: 640, face: 0.3, eo: 1.3}, 'lin');
P.K(tLand, {hy: 118, lfy: 118, rfy: 118, a1: -1.0, a2: -0.6, b1: 1.0, b2: 0.6, eo: 1.9, mo: 1, brow: 1, lean: 0.05}, 'in');
P.K(tLand + 0.35, {...STAND, ...REST, ...POSE.ohNo}, 'io');
const tWalkD = Math.min(tS7 + 0.6, cutE - 0.72), tLookD = Math.min(tS7 - 0.15, tWalkD - 0.72);
P.H(tRolling); act.recoil(P, tRolling, 60);
P.K(Math.max(tRolling + 0.55, Math.min(tTwo6 + 0.3, tLookD - 0.1)), {...POSE.handOnCheek, b1: 0.3, b2: 0.15, face: 0.6, lx: 1}, 'io');
act.lookAround(P, Math.max(tRolling + 0.6, tLookD), 1);
act.walkTo(P, Math.max(tRolling + 1.31, tWalkD), 300, 0.5);
P.H(cutE - 0.05);
// E: at the airport with a coffee; reads the board, spit take at two thousand years, slumps
P.K(cutE, {...STAND, ...REST, ...POSE.neutralFace, px: 1010, face: -0.5, b1: 0.6, b2: 1.9}, 'lin');
act.walkTo(P, cutE + 0.1, 820, 0.7);
P.K(tAirport + 0.2, {...POSE.lookUp, face: -0.2, b1: 0.6, b2: 1.9}, 'io');
P.H(tFourM); act.nod(P, tFourM, 1, 0.25);
P.H(tRate); P.K(tRate + 0.3, {...POSE.sip, face: 0.4}, 'io');
P.H(tTwoK - 0.08); act.spitTake(P, tTwoK - 0.02);
P.K(tYears + 0.4, {...STAND, ...REST, ...POSE.ohNo, face: 0.2, b1: 0.6, b2: 1.9}, 'io');
P.H(Math.max(tYears + 0.45, tLie - 0.1)); P.K(Math.max(tYears + 0.6, tLie + 0.25), {...POSE.weary, ...POSE.lookCam}); act.slump(P, Math.max(tYears + 0.7, q.e('s10') - 0.3));
P.H(cutEnd);
P.K(cutEnd + 0.01, {...STAND, ...POSE.weary, px: 640, face: 0, lean: 0, tilt: 0}, 'lin');
act.sleep(P, cutEnd + 0.25, 640);

// ---------- camera, shake, sound ----------
const CAM = new Tracks({z: 1, cx: 540, cy: 960});
const punch = (t: number, z = 1.1, cy = 960, cx = 540, hold = 0.4) => { CAM.H(t - 0.02).K(t + 0.14, {z, cy, cx}, 'out').H(t + hold).K(t + hold + 0.3, {z: 1, cy: 960, cx: 540}, 'io'); };
CAM.K(0, {z: 1.12, cy: 700}, 'lin').K(1.2, {z: 1, cy: 960}, 'io');
punch(T1, 1.08, 700, 540, 0.25);
punch(tThree, 1.06, 900, 400, 0.5);
punch(T2, 1.08, 700, 540, 0.25);
CAM.H(tJump - 0.02).K(tJump + 0.3, {z: 1.12, cy: 900}, 'out').K(cutC - 0.05, {z: 1.04, cy: 960}, 'io');
CAM.K(cutC, {z: 1, cy: 960}, 'lin');
punch(tFive, 1.1, 560, 760, 0.6);
CAM.K(cutD, {z: 1, cy: 960}, 'lin');
punch(tLand, 1.12, 1100, 540, 0.3);
CAM.K(cutE, {z: 1, cy: 960, cx: 540}, 'lin');
punch(tTwoK, 1.1, 640, 540, 0.6);
const IMPACTS: [number, number][] = [[T1, 6], [T2, 6], [tJump, 10], [tLand, 28], [tLand + 0.5, 12], [tLand + 0.9, 8], [tRolling + 0.1, 8], [tTwoK, 14], [tAsleep, 12]];
const SFX: SfxCue[] = [
  ['tick', 0.02, 0.5], ['drumroll', 0.1, 0.18], ['coins', 0.3, 0.18], ['tick', T1, 0.5], ['tick', T2, 0.5],
  ['step', T1 + 0.75, 0.3], ['step2', T1 + 1.0, 0.3], ['step', T1 + 1.25, 0.3],
  ['pop', tRhode, 0.4], ['pop_hi', tThree, 0.4],
  ['pop', tFour, 0.35], ['coins', tFour + 0.1, 0.3], ['pop_hi', tKilos, 0.35],
  ['jump', tJump, 0.6], ['whoosh', tJump + 0.05, 0.45], ['applause', tJump + 0.1, 0.35], ['tick', tHalf, 0.35],
  ['whoosh_down', tAway, 0.35], ['pop', tFive, 0.4], ['pop_hi', tAtom, 0.4],
  ['fall', tLand, 0.9], ['thud', tLand + 0.02, 0.8], ['crunch', tLand + 0.05, 0.4],
  ['thud', tLand + 0.5, 0.55], ['thud', tLand + 0.9, 0.4], ['thud', tLand + 1.35, 0.3], ['thud', tLand + 1.8, 0.22],
  ['pop', tRolling, 0.35], ['huh', tS7 + 0.1, 0.3], ['step', tHome + 0.1, 0.3], ['step2', tHome + 0.35, 0.3], ['step', tHome + 0.6, 0.3],
  ['step', cutE + 0.2, 0.3], ['step2', cutE + 0.45, 0.3], ['ring', tAirport, 0.2], ['paper', tFourM, 0.35],
  ['tick', tRate + 0.2, 0.3], ['spit', tTwoK, 0.6], ['stamp', tYears, 0.5], ['pop_hi', tYears + 0.4, 0.35], ['sigh', tLie + 0.2, 0.35],
  ['slide_down', cutEnd + 0.3, 0.25], ['fall', tAsleep, 0.6], ['pop', cutEnd + 0.15], ['pop_hi', cutEnd + 0.33], ['bell', cutEnd + 0.6, 0.22],
];

// ---------- pieces ----------
const Chip: React.FC<{t: number; a: number; b: number; x?: number; y?: number; text: string; fill?: string; seed?: number; size?: number; rot?: number}> = ({t, a, b, x = 540, y = 760, text, fill = '#fff', seed = 0, size = 46, rot = -2}) => (
  <Pop t={t} at={a} out={b} x={x} y={y} rot={rot}><Float t={t} seed={seed}><Pill text={text} size={size} fill={fill} /></Float></Pop>
);
const fmtInt = (n: number) => Math.round(n).toLocaleString('en-US');
/** one square metre seen from above, with three people in it */
const SquareMetre: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-110} y={-110} width={220} height={220} fill="#8fcf6a" stroke={INK} strokeWidth={8} strokeDasharray="22 12" />
    {[[-48, -40], [52, -22], [-6, 52]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y + 3 * Math.sin(t * 6 + i)})`}><circle r={30} fill={['#e23e3e', '#4682eb', '#ffc93c'][i]} stroke={INK} strokeWidth={6} /><circle r={17} fill="#fff" stroke={INK} strokeWidth={5} /></g>)}
    <Txt y={160} size={44} fill="#fff" stroke={INK} sw={12}>1 m²</Txt>
  </g>
);
/** Rhode Island as a small map card (a plain outline, not to survey accuracy) */
const RhodeCard: React.FC = () => (
  <g>
    <rect x={-150} y={-130} width={300} height={260} rx={18} fill="#d6f0ff" stroke={INK} strokeWidth={8} />
    <path d="M-60 -95 H40 L44 -10 Q70 10 52 40 L70 90 Q20 70 -10 95 L-60 92 Z" fill="#8fcf6a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M18 20 Q30 30 22 52 Q8 40 18 20Z" fill="#8fcf6a" stroke={INK} strokeWidth={5} />
    <circle cx={-12} cy={-20} r={11} fill={C.red} stroke={INK} strokeWidth={5} />
  </g>
);
/** a hydrogen atom: proton dot and a soft electron cloud */
const Atom: React.FC<{t: number; r: number}> = ({t, r}) => (
  <g>
    <defs><radialGradient id="ejCloud"><stop offset="0" stopColor="#7fb6ff" stopOpacity={0.95} /><stop offset="0.7" stopColor="#4682eb" stopOpacity={0.5} /><stop offset="1" stopColor="#4682eb" stopOpacity={0} /></radialGradient></defs>
    <circle r={r} fill="url(#ejCloud)" />
    <circle r={r} fill="none" stroke="#9fc4ff" strokeWidth={4} strokeDasharray="10 12" transform={`rotate(${t * 30})`} />
    <circle cx={r * 0.72 * Math.cos(t * 5)} cy={r * 0.72 * Math.sin(t * 5)} r={12} fill={C.yel} stroke={INK} strokeWidth={4} />
    <circle r={9} fill={C.red} stroke={INK} strokeWidth={3} />
  </g>
);

export const EveryoneJumpsEpisode: React.FC = () => (
  <Short tm={tm} voice="everyone-jumps/vo.wav" music="everyone-jumps/music.mp3" musicVol={0.16} cam={CAM} impacts={IMPACTS} cuts={[cutB, cutC, cutD, cutE, cutEnd]} sfx={SFX} drift={0.03}>
    {(t) => {
      const p = alive(P, t);
      const scene = t < cutB ? 'A' : t < cutC ? 'B' : t < cutD ? 'C' : t < cutE ? 'D' : t < cutEnd ? 'E' : 'END';
      const air = airAt(t), nm = PEAK_NM * air;
      const gauge = scene !== 'END' && <MoveGauge t={t} nm={nm} hot={air > 0.02 ? 0.6 + 0.4 * Math.sin(t * 10) : 0} />;
      const cdN = t < T1 ? '3' : t < T2 ? '2' : '1', cdU = t < T1 ? t / T1 : t < T2 ? seg(t, T1, T2) : seg(t, T2, tJump);
      const lift = air * 190;                                         // the host's jump, slow motion
      if (scene === 'END') return (
        <g>
          <Outro t={t} at={cutEnd} />
          <Dust t={t} at={tAsleep} x={330} y={GROUND} /><Dust t={t} at={tAsleep} x={700} y={GROUND} dir={-1} />
          <Stickman p={p} t={t} ground={GROUND} scale={1.55} mouth={q.mouth(t)} />
          <Zzz t={t} at={tAsleep + 0.2} x={p.px - 317} y={GROUND - 190} />
        </g>
      );
      // ---------------------------------------------------------------- A: countdown over the crowd, Rhode Island
      if (scene === 'A') return (
        <g>
          <CrowdIsland t={t} flash={Math.max(1 - seg(t, 0, 0.25), t > T1 ? 1 - seg(t, T1, T1 + 0.25) : 0)}>
            <Countdown n={cdN} u={cdU} x={540} y={385} r={140} />
            <Txt x={540} y={612} size={46} fill="#7dffb0">{`${fmtInt(8.2e9 * smooth(seg(t, 0, 1.6)))} people`}</Txt>
          </CrowdIsland>
          {t > tRhode - 0.1 && <Pop t={t} at={tRhode} out={cutB} x={240} y={900} rot={-4}><Float t={t} seed={3}><Txt y={-150} size={44} fill="#fff" stroke={INK} sw={12}>Rhode Island</Txt><RhodeCard /></Float></Pop>}
          <Chip t={t} a={tRhode + 0.35} b={cutB} x={260} y={1095} text="2,678 km² of land" seed={4} size={40} />
          <Pop t={t} at={tThree} out={cutB} x={900} y={1090} rot={4}><Float t={t} seed={5}><SquareMetre t={t} /></Float></Pop>
          <Stickman p={p} t={t} ground={GROUND} scale={1.55} mouth={q.mouth(t)} handBUp={t < tRhode ? <g transform="scale(0.9)"><Mic /></g> : undefined} />
          {gauge}
        </g>
      );
      // ---------------------------------------------------------------- B: the weight, then the jump (slow motion)
      if (scene === 'B') {
        const swR = seg(t, tJump, tLand) * AIR;
        return (
          <g>
            <CrowdIsland t={t} view="wide" air={air} flash={t > T2 ? 1 - seg(t, T2, T2 + 0.25) : 0}>
              {t < tJump && <Countdown n={cdN} u={cdU} x={300} y={410} r={120} />}
              {t < tJump && <g>
                <Txt x={720} y={330} size={40} fill="#9fb3d6">WE WEIGH</Txt>
                <Pop t={t} at={tFour - 0.1} x={720} y={440}><CountUp t={t} a={tFour - 0.1} b={tKilos + 0.2} to={426} size={110} fill={C.yel} fmt={(n) => `${Math.round(n)}`} /></Pop>
                <Txt x={720} y={520} size={42} fill="#fff">billion kg</Txt>
                {t > tKilos && <Pop t={t} at={tKilos + 0.1} x={720} y={585}><Txt size={34} fill="#7dffb0">Earth is 14 trillion</Txt><Txt y={40} size={34} fill="#7dffb0">times heavier</Txt></Pop>}
              </g>}
              {t >= tJump && <Pop t={t} at={tJump} x={540} y={470}><Txt size={190} fill={C.yel} stroke={INK} sw={26}>JUMP</Txt></Pop>}
            </CrowdIsland>
            <Chip t={t} a={tTogether + 0.2} b={tJump - 0.1} x={360} y={770} text="52 kg each, kids included" seed={6} size={34} />
            <Chip t={t} a={tJump + 0.3} b={cutC} x={260} y={790} text="a 30 cm jump" seed={8} size={44} />
            {t > tJump + 0.2 && <Pop t={t} at={tJump + 0.2} x={250} y={1060}><Float t={t} seed={9}><Stopwatch t={t} r={95} sweep={swR / 1} text={`${swR.toFixed(2)} s`} /></Float></Pop>}
            {t > tJump && <Txt x={250} y={1205} size={34} fill="#fff" stroke={INK} sw={10}>slow motion</Txt>}
            {air > 0.02 && <ellipse cx={p.px} cy={GROUND + 6} rx={120 - 50 * air} ry={18} fill="#000" opacity={0.18} />}
            <Stickman p={p} t={t} ground={GROUND - lift} scale={1.55} mouth={q.mouth(t)} shadow={air < 0.02} />
            {gauge}
          </g>
        );
      }
      // ---------------------------------------------------------------- C: the whole Earth and the atom
      if (scene === 'C') {
        const zoomIn = pop(t, tFive - 0.1, 0.4);
        return (
          <g>
            <PlanetWorld t={t} kind="space" />
            <g transform={`translate(540 ${1880 + 4 * air}) rotate(${t * 6})`}><PlanetIcon kind="earth" r={560} id="ejEarth" /></g>
            {/* the crowd: one yellow speck on top of the Earth, with a ring */}
            <circle cx={540} cy={1326 - 10 * air} r={10} fill={C.yel} stroke={INK} strokeWidth={4} />
            <circle cx={540} cy={1326} r={30 + 8 * Math.sin(t * 6)} fill="none" stroke={C.yel} strokeWidth={5} opacity={0.8} />
            <Pop t={t} at={tAway - 0.1} x={190} y={1150} rot={-3}><Float t={t} seed={10}><g><path d="M0 -60 V40" stroke={INK} strokeWidth={22} strokeLinecap="round" /><path d="M0 -60 V40" stroke={C.yel} strokeWidth={11} strokeLinecap="round" /><path d="M-34 14 L0 58 L34 14" fill={C.yel} stroke={INK} strokeWidth={8} strokeLinejoin="round" /></g><Txt y={110} size={40} fill="#fff" stroke={INK} sw={10}>Earth</Txt></Float></Pop>
            {/* the atom and the lens on the move */}
            <Pop t={t} at={cutC + 0.1} x={300} y={500}><Float t={t} seed={11}><Atom t={t} r={150} /><Txt y={215} size={40} fill="#fff" stroke={INK} sw={10}>1 hydrogen atom</Txt></Float></Pop>
            {zoomIn > 0 && <g>
              <path d={`M300 500 L${lerp(300, 650, zoomIn)} ${lerp(500, 360, zoomIn)} M300 500 L${lerp(300, 650, zoomIn)} ${lerp(500, 640, zoomIn)}`} stroke="#fff" strokeWidth={4} strokeDasharray="10 10" opacity={0.7} />
              <g transform={`translate(${lerp(300, 790, smooth(zoomIn))} 500) scale(${zoomIn})`}>
                <circle r={170} fill="#0e1630" stroke="#fff" strokeWidth={10} />
                {Array.from({length: 13}).map((_, i) => <circle key={i} cx={-120 + i * 20} cy={6 + 2 * Math.sin(t * 8 + i)} r={10} fill={C.red} stroke={INK} strokeWidth={3} />)}
                <path d="M-132 -30 V-46 H132 V-30" fill="none" stroke={C.yel} strokeWidth={7} />
                <Txt y={-62} size={34} fill={C.yel} stroke={INK} sw={8}>Earth moved</Txt>
              </g>
            </g>}
            <Chip t={t} a={tAtom} b={cutD} x={790} y={740} text="13 protons wide" seed={12} size={44} fill={C.yel} />
            <Stickman p={p} t={t} ground={1322 - 40 * air} scale={1.1} mouth={q.mouth(t)} shadow={false} />
            {gauge}
          </g>
        );
      }
      // ---------------------------------------------------------------- D: the landing, the thud keeps coming, time to go home
      if (scene === 'D') {
        const sinceLand = Math.max(0, t - tLand), thud = Math.min(142, sinceLand * 60);
        return (
          <g>
            <CrowdIsland t={t} air={air} face={t < tS7 + 0.3 ? 1 : -1} flash={t > tLand ? 1 - seg(t, tLand, tLand + 0.3) : 0}>
              {t < tLand ? <Txt x={540} y={470} size={150} fill={C.yel} stroke={INK} sw={22}>JUMP</Txt> : <g>
                <Txt x={540} y={300} size={40} fill="#9fb3d6">THUD STILL ARRIVING</Txt>
                <Txt x={540} y={470} size={170} fill="#fff" stroke={INK} sw={22}>{`${Math.floor(thud / 60)}:${String(Math.floor(thud % 60)).padStart(2, '0')}`}</Txt>
                {t > tRolling - 0.1 && <Pop t={t} at={tRolling - 0.1} x={540} y={600}><Txt size={40} fill={C.yel}>farthest jumper 49 km away</Txt></Pop>}
              </g>}
            </CrowdIsland>
            <ThudRings t={t} at={tLand} n={12} />
            <Particles t={t} at={tLand} x={540} y={1360} n={26} seed="landD" colors={['#c9b28a', '#a68c62', '#e8d9b4']} spread={[-170, -10]} speed={[300, 900]} grav={1800} life={0.9} size={11} />
            <Dust t={t} at={tLand} x={p.px - 120} y={GROUND} dir={-1} /><Dust t={t} at={tLand} x={p.px + 120} y={GROUND} />
            {t < tLand + 1.9 && <Pop t={t} at={cutD + 0.05} out={tLand + 1.9} x={860} y={800}><Float t={t} seed={13}><Stopwatch t={t} r={90} sweep={seg(t, tJump, tLand) * AIR} text={`${(seg(t, tJump, tLand) * AIR).toFixed(2)} s`} stopAt={tLand} /></Float></Pop>}
            <Stickman p={p} t={t} ground={GROUND - lift} scale={1.55} mouth={q.mouth(t)} />
            {gauge}
          </g>
        );
      }
      // ---------------------------------------------------------------- E: the airport, the queue home
      const yrs = 2000 * smooth(seg(t, tTwoK - 0.1, tYears + 0.3));
      return (
        <g>
          <Airport t={t} taxi={-200 + 60 * (t - cutE)}>
            <rect x={120} y={220} width={840} height={500} rx={8} fill="#161b28" />
            <Txt x={150} y={290} size={40} fill="#9fb3d6" anchor="start">DEPARTURES</Txt>
            <Txt x={930} y={290} size={40} fill={Math.floor(t * 3) % 2 ? C.yel : '#9fb3d6'} anchor="end">DELAYED</Txt>
            <Pop t={t} at={cutE + 0.2} x={540} y={390}><Txt size={70} fill={C.yel}>PVD to everywhere</Txt></Pop>
            <line x1={150} y1={430} x2={930} y2={430} stroke="#2c3550" strokeWidth={4} />
            {t < tFourM - 0.1 && <g>
              <Txt x={540} y={520} size={40} fill="#9fb3d6">IN LINE</Txt>
              <Txt x={540} y={630} size={96} fill="#fff">{fmtInt(8.2e9 - 130 * (t - cutE))}</Txt>
            </g>}
            {t > tFourM - 0.1 && t < tTwoK - 0.15 && <g>
              <Txt x={540} y={490} size={40} fill="#9fb3d6">ABOUT</Txt>
              <Pop t={t} at={tFourM - 0.1} x={540} y={610}><CountUp t={t} a={tFourM - 0.1} b={tFourM + 0.5} to={4} size={130} fill="#fff" fmt={(n) => `${Math.round(n)} million`} /></Pop>
              <Txt x={540} y={685} size={40} fill="#9fb3d6">people a year</Txt>
            </g>}
            {t >= tTwoK - 0.15 && <g>
              <Txt x={540} y={485} size={40} fill="#9fb3d6">LAST OF US HOME IN ABOUT</Txt>
              <Pop t={t} at={tTwoK - 0.15} x={540} y={630}><Txt size={170} fill={C.red} stroke="#fff" sw={10}>{fmtInt(Math.round(yrs / 10) * 10)}</Txt></Pop>
              <Txt x={540} y={700} size={50} fill="#fff">years</Txt>
            </g>}
          </Airport>
          {/* the line out to the plane, shuffling along the tarmac behind the window */}
          <g clipPath="url(#apWin)">{Array.from({length: 26}).map((_, i) => { const x = ((i * 44 + (t - cutE) * 38) % 1144) - 60, k = Math.sin((t - cutE) * 9 + i) * 0.5 + 0.5;
            return <MiniPerson key={i} x={x} y={1262 - 4 * k} s={0.55} shirt={['#e23e3e', '#4682eb', '#ffc93c', '#26a05a', '#9b5de5'][i % 5]} air={0} arms={0} face={1} full />; })}</g>
          <Chip t={t} a={tYears + 0.35} b={cutEnd} x={370} y={1180} text="every airline on Earth, 1.6 years" seed={15} size={32} fill={C.yel} />
          <Particles t={t} at={tTwoK} x={p.px + 60} y={GROUND - 520} n={20} seed="spitE" colors={['#7a4a2a', '#a0703f']} spread={[-60, 20]} speed={[300, 800]} grav={1400} life={0.8} size={9} />
          <Stickman p={p} t={t} ground={GROUND} scale={1.55} mouth={q.mouth(t)} handBUp={t > cutE ? <g transform={`scale(${clamp(pop(t, cutE, 0.3))})`}><Mug t={t} steam={t < tTwoK} /></g> : undefined} />
          {gauge}
        </g>
      );
    }}
  </Short>
);
export const duration = tm.duration;
