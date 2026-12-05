import React from 'react';
import {clamp, cues, eout, lerp, Pose, REST, runPose, RUN_STRIDE, seg, smooth, STAND, Timing, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {INK, rig, Stickman} from '../../kit/Stickman';
import {GROUND, Street} from '../../kit/backgrounds';
import {PlanetWorld} from '../../kit/planets';
import {BigWord, C, Dust, Float, Particles, Pill, Pop, Stars, Txt, Zzz} from '../../kit/props';
import {Outro, SfxCue, Short} from '../../kit/Short';
import {earthAt, EVEREST, FoldCounter, FoldWorld, fmtLayers, fmtThick, fView, FView, ISS_ALT, KARMAN, MOON_D, PaperStack, thick} from '../../kit/fold';
import timingJson from './timing.json';

// Format: myth (new, GUIDE 2b), a "myth math experiment": the famous claim that 42 folds of paper reach the Moon, worked out live.
// Look: full-colour ink. New set: FoldWorld (src/kit/fold.tsx), one column of sky at TRUE HEIGHT from a sunny back garden to the Moon;
// the stack of paper doubles at its real height and the camera pulls back with it past his height, the house, Everest, the edge of space,
// the space station and the Moon. Then the twist on the Street (an earlier set: the real record, a strip of tissue over a kilometre long),
// in PlanetWorld space (an earlier episode's set: the sheet 42 folds would need), and back in the garden where his own sheet jams at 7.
// Frame 1 is already mid-fold with the counter running. All numbers: sources.md and fold_math.py.
const tm = timingJson as Timing;
const q = cues(tm);

// ---------- cues ----------
const cutC = q.s('s8') - 0.15, cutD = q.s('s10') - 0.12, cutE = q.s('s11') - 0.12, cutEnd = q.e('s12') + 0.25, tAsleep = cutEnd + 0.25 + 0.38;
const tMoon1 = q.w('s1', 'moon'), tDoubles = q.w('s2', 'doubles');
const tDrop = Math.max(tDoubles + 0.15, Math.min(tDoubles + 0.3, q.e('s2') - 0.2)), tLand = tDrop + 0.3;
// every later beat waits for the one before it, so a fast voice squeezes the gaps instead of breaking the key order
const t15 = Math.max(q.w('s3', 'fifteen'), tLand + 0.3), tTaller = Math.max(q.w('s3', 'taller'), t15 + 0.3);
const tJump = Math.max(tTaller + 0.4, q.s('s4') - 0.35), tHang = tJump + 0.5;
const t16 = Math.max(q.w('s4', 'house'), tHang + 0.35);
const t27 = Math.max(q.w('s5', 'passes'), t16 + 0.5), tEv = Math.max(q.w('s5', 'everest'), t27 + 0.1);
const t32 = Math.max(q.w('s6', 'past'), t27 + 0.6), tStation = Math.max(q.w('s6', 'station'), t32 + 0.1);
const t42 = Math.max(q.w('s7', 'moon'), t32 + 0.6);
const win = (t: number, a: number, b: number) => t >= a && t < b;

// ---------- the fold clock: F(t) = folds done (continuous); each fold snaps at the end of its interval, so the stack doubles in a jump ----------
type FK = [number, number, ('lin' | 'io' | 'in' | 'out')?];
const FKEYS: FK[] = [
  [0, 1.55], [tMoon1, 4, 'lin'], [q.e('s1') + 0.1, 4.6, 'out'], [tDoubles, 8, 'io'], [tDrop, 9, 'out'], [tLand + 0.05, 9],
  [Math.max(tLand + 0.1, Math.min(q.s('s3') + 0.2, t15 - 0.25)), 11.5, 'in'], [t15, 15, 'io'], [tHang + 0.05, 15],
  [t16, 16, 'io'], [Math.min(t16 + 0.55, t27 - 0.5), 16.2, 'out'], [t27, 27, 'io'], [t27 + 0.25, 27.2, 'out'], [t32, 32, 'io'], [t32 + 0.25, 32.2, 'out'], [t42, 42, 'io'],
];
const EASE = {lin: (u: number) => u, io: smooth, in: (u: number) => u * u, out: (u: number) => 1 - (1 - u) ** 2};
const Fraw = (t: number) => {
  if (t <= FKEYS[0][0]) return FKEYS[0][1];
  for (let i = 1; i < FKEYS.length; i++) { const [t1, f1, e = 'io'] = FKEYS[i], [t0, f0] = FKEYS[i - 1]; if (t < t1) return lerp(f0, f1, EASE[e](seg(t, t0, t1))); }
  return FKEYS[FKEYS.length - 1][1];
};
const snap = (u: number) => eout(seg(u, 0.45, 1));
const Fs = (t: number) => { const f = Fraw(t), n = Math.floor(f + 1e-9); return n + snap(f - n); };
const foldNo = (t: number) => Math.floor(Fs(t) + 0.02);
/** times when fold n completes (F crosses n) */
const foldTimes: number[] = [];
for (let t = 0, prev = Fraw(0); t < cutC; t += 0.01) { const f = Fraw(t); for (let n = Math.floor(prev) + 1; n <= Math.floor(f + 1e-9); n++) foldTimes.push(t); prev = f; }

// ---------- the camera in metres: H = how many metres fit between the ground and the top line ----------
const HMIN = 3.6;
const camH = (t: number) => Math.max(HMIN, 1.55 * thick(Fraw(t) + 0.15)) * (1 + 0.045 * Math.sin((2 * Math.PI * t) / 2.6));   // a slow breathing zoom keeps the holds alive
const X0 = 600;   // the stack's screen column
const vAt = (t: number): FView => fView(t < cutC ? camH(t) : HMIN, X0);
const trueScale = (v: FView) => (1.8 * v.k) / 416;

// ---------- the sheet in his hand (front view): each fold halves one side (drawn at 0.78 so it stays visible) and doubles the edge ----------
const Sheet: React.FC<{f: number; jam?: number}> = ({f, jam = 0}) => {
  const n = Math.floor(f + 1e-9), u = f - n;
  let W = 72, H = 102;
  for (let i = 1; i <= n; i++) { if (i % 2) W *= 0.78; else H *= 0.78; }
  const layers = Math.min(n, 7), cy = -H / 2 - 8;
  const nextVertical = (n + 1) % 2 === 1, c = Math.cos(Math.PI * u);
  const face = '#fbf6ea', back = '#e8dfc6';
  const base = nextVertical ? <rect x={-W / 2} y={cy - H / 2} width={W / 2} height={H} fill={face} stroke={INK} strokeWidth={4} /> : <rect x={-W / 2} y={cy} width={W} height={H / 2} fill={face} stroke={INK} strokeWidth={4} />;
  const flap = nextVertical
    ? <g transform={`translate(0 0) scale(${c} 1)`}><rect x={0} y={cy - H / 2} width={W / 2} height={H} fill={c > 0 ? face : back} stroke={INK} strokeWidth={4} /></g>
    : <g transform={`translate(0 ${cy}) scale(1 ${c}) translate(0 ${-cy})`}><rect x={-W / 2} y={cy - H / 2} width={W} height={H / 2} fill={c > 0 ? face : back} stroke={INK} strokeWidth={4} /></g>;
  return (
    <g transform={`rotate(${jam * 6 * Math.sin(jam * 40)})`}>
      {Array.from({length: layers}).map((_, j) => <rect key={j} x={-W / 2 + (layers - j) * 2.6} y={cy - H / 2 + (layers - j) * 2.6} width={W} height={H} fill={j % 2 ? '#efe7d2' : '#e0d6bb'} stroke={INK} strokeWidth={3} />)}
      {base}{flap}
      {n === 0 && u < 0.05 && [0, 1, 2, 3].map((i) => <line key={i} x1={-W / 2 + 10} y1={cy - H / 2 + 18 + i * 16} x2={W / 2 - 12} y2={cy - H / 2 + 18 + i * 16} stroke="#c9d6ee" strokeWidth={3} />)}
    </g>
  );
};

// ---------- performance (P.px = his place in CENTIMETRES in the garden; converted with the metre camera) ----------
const HANG: Pose = {a1: -2.55, a2: -2.8, b1: -2.45, b2: -2.7, lfx: -14, lfy: 142, rfx: 20, rfy: 140, hy: 142, kn: 0, lean: 0, rot: 0, tilt: 0.05, face: -0.6, eo: 1.5, mo: 0.4, brow: 1};
const HOLD: Pose = {b1: -0.45, b2: -1.35, a1: -0.9, a2: -1.6, face: -0.55};
const P = new Tracks({...REST, ...STAND, px: 60, face: -0.6, eo: 1, lx: 0, ly: 0, mo: 0, smile: 1, xe: 0, wink: 0, brow: 0, sq: 0});
// A: folding in his hands; the back hand reaches over on each fold
P.K(0, {...HOLD, ly: 0.3, lx: -0.6, brow: -1, eo: 1.1}, 'lin');
const handFolds = foldTimes.filter((x) => x < tDrop - 0.1);
let lastHandKey = 0;
handFolds.forEach((tf) => { const a = Math.max(lastHandKey + 0.04, tf - 0.28), e = Math.max(a + 0.06, tf + 0.08); P.K(a, {a1: -1.5, a2: -2.6, lean: -0.06}, 'io'); P.K(e, {a1: -0.9, a2: -1.6, lean: 0}, 'out'); lastHandKey = e; });
P.H(tMoon1 - 0.05, 'face', 'lx', 'ly', 'eo', 'mo', 'smile'); P.K(tMoon1 + 0.2, {face: -0.1, lx: 0, ly: -0.2, eo: 1.3, smile: 0.4});
P.K(q.s('s2') + 0.3, {face: -0.55, lx: -0.6, ly: 0.3, eo: 1.1, smile: 1});
// drops it, it lands and starts growing by itself; he steps back and looks up
P.H(tDrop - 0.15, 'b1', 'b2', 'lean', 'tilt'); P.K(tDrop, {b1: -1.3, b2: -1.0, lean: -0.15, tilt: -0.15, ly: 1}, 'out');
P.K(tLand + 0.15, {...REST, lean: 0, tilt: 0, ly: 0.6, eo: 1.4, mo: 0.4, brow: 0});
P.K(t15 - 0.1, {...POSE.lookUp, face: -0.7, lx: -0.6, eo: 1.5});
act.shock(P, t15, {face: -0.7, ly: -1});
P.K(tTaller + 0.3, {...POSE.lookUp, a1: -2.5, a2: -3.0, b1: 0.5, b2: -0.6, face: -0.7, lx: -0.6, eo: 1.4, mo: 0.2, brow: 0});
// jumps and grabs the top; hangs on while it doubles
P.H(tJump, 'hy', 'lfy', 'rfy', 'a1', 'a2', 'b1', 'b2');
P.K(tJump + 0.15, {hy: 112, lfy: 112, rfy: 112, a1: -0.4, a2: -0.2, b1: 0.4, b2: 0.2, brow: -1, eo: 1.2, ly: -1}, 'io');
P.K(tHang, {...HANG}, 'out');
P.K(t16 + 0.2, {eo: 1.8, mo: 0.8, ly: 1, lx: -0.6, face: -0.3});
P.K(tEv + 0.1, {eo: 1.6, mo: 0.5, ly: 0.6, lx: -1, face: -0.3, lfx: -40, rfx: 50, rfy: 126});
P.K(tStation, {eo: 1.9, mo: 1, ly: -0.5, lx: -0.4, face: -0.6, lfx: -10, rfx: 20, rfy: 140});
P.K(t42 + 0.1, {eo: 1.9, mo: 1, ly: 1, lx: -1, face: -0.9, brow: 1, tilt: -0.2});
P.H(cutC - 0.05);
// C: the real record on the Street
const pC = 300;   // screen px in this scene (no metre camera)
P.K(cutC, {...STAND, ...REST, ...POSE.neutralFace, px: pC, face: 0.7, lx: 1, rot: 0, tilt: 0, eo: 1.2}, 'lin');
const tTwelve = q.w('s8', 'twelve'), tBritney = q.w('s8', 'britney');
P.K(tTwelve + 0.2, {...POSE.pointRight, face: 0.8, eo: 1.3, brow: 1});
P.K(tBritney - 0.05, {...REST, eo: 1.1, brow: 0});
act.walkTo(P, tBritney, pC + 170, 0.8);
P.K(tBritney + 1.1, {...POSE.lookCam, ...POSE.shrug, face: 0.3});
const tRun0 = q.s('s9') + 0.1, tRun1 = Math.min(q.e('s9') + 0.05, cutD - 0.6);
P.H(tRun0 - 0.05);
P.K(tRun1 + 0.05, {...STAND, ...REST, face: 0.8, eo: 1, lx: 0, ly: 0}, 'lin');
act.slump(P, tRun1 + 0.1);
P.H(cutD - 0.05);
// D: floating in space holding the end of the strip
P.K(cutD, {...STAND, ...REST, b1: 1.2, b2: 0.9, a1: -1.4, a2: -1.9, lfx: -50, lfy: 120, rfx: 40, rfy: 150, kn: 0.5, face: 0.7, lx: 1, ly: -0.5, eo: 1.4, mo: 0.3, hy: 142, tilt: 0}, 'lin');
const tHundred = q.w('s10', 'hundred');
P.K(tHundred, {eo: 1.9, mo: 1, brow: 1, a1: -2.3, a2: -2.8});
P.K(q.e('s10'), {eo: 1.3, mo: 0.2, brow: 0, a1: -1.6, a2: -2.0});
P.H(cutE - 0.05);
// E: his sheet, jammed at fold seven; slams it down and stomps on it
const tJammed = q.w('s11', 'jammed'), tSeven = q.w('s11', 'seven');
P.K(cutE, {...STAND, ...REST, ...POSE.neutralFace, ...HOLD, a1: -1.5, a2: -2.6, px: 40, face: 0.5, brow: -1, eo: 1.2, tilt: 0, lean: 0.1, rot: 0, kn: 0}, 'lin');
P.K(tJammed - 0.05, {lean: 0.16, eo: 0.6, brow: -1, mo: 0.5, hy: 136, lfy: 136, rfy: 136}, 'io');
P.K(tJammed + 0.15, {lean: 0, eo: 1.8, mo: 0.8, brow: 1, hy: 142, lfy: 142, rfy: 142, a1: -0.9, a2: -1.6}, 'out');
const tThrow = Math.max(tJammed + 0.3, Math.min(tSeven + 0.15, q.e('s11') - 0.1));
P.K(tThrow, {b1: -2.6, b2: -2.9, brow: -1, eo: 1.2, mo: 0}, 'io');
P.K(tThrow + 0.15, {b1: -0.6, b2: -0.3, lean: -0.12}, 'in');
const tStomp = tThrow + 0.25;
act.stomp(P, tStomp);
P.K(tStomp + 0.6, {...REST, ...POSE.weary, ...POSE.lookCam});
act.slump(P, Math.max(q.w('s12', 'lie') - 0.1, tStomp + 0.75));
P.H(cutEnd);
P.K(cutEnd + 0.01, {...STAND, ...POSE.weary, px: 640, face: 0, rot: 0, lean: 0}, 'lin');
act.sleep(P, cutEnd + 0.25, 640);

// ---------- camera punches, shake, sound ----------
const CAM = new Tracks({z: 1, cx: 540, cy: 960});
const punch = (t: number, z = 1.08, cy = 960, hold = 0.3) => { CAM.H(t - 0.02).K(t + 0.12, {z, cy}, 'out').H(t + hold).K(t + hold + 0.3, {z: 1, cy: 960}, 'io'); };
// no punch-ins: the counter sits at the top of the frame and a zoom would cut it off (GUIDE 10, deep-countdown); shakes and counter swells instead
void punch;
// slow camera pans and pushes inside each scene (motion_check: the garden and street scenes were too still); small enough to keep the counter whole
CAM.K(0, {z: 1.0, cx: 540}, 'lin').K(tDrop, {z: 1.05, cx: 590}, 'lin').K(tLand + 0.2, {z: 1, cx: 540}, 'io');
CAM.H(cutC - 0.02).K(cutC, {z: 1.0, cx: 590}, 'lin').K(cutD - 0.02, {z: 1.05, cx: 490}, 'lin');
CAM.K(cutD, {z: 1.05, cx: 490}, 'lin').K(cutE - 0.02, {z: 1.0, cx: 590}, 'lin');
CAM.K(cutE, {z: 1.0, cx: 590}, 'lin').K(cutEnd - 0.02, {z: 1.05, cx: 490}, 'lin').K(cutEnd, {z: 1, cx: 540}, 'lin');
const IMPACTS: [number, number][] = [[tLand, 8], [t15, 12], [tHang, 8], [t27, 8], [t32, 10], [t42, 22], [cutC + 0.05, 14], [tJammed, 10], [tStomp + 0.27, 14], [tAsleep, 12]];
const stepsIn = (a: number, b: number, rate: number) => Array.from({length: Math.max(0, Math.floor((b - a) * rate))}).map((_, i): SfxCue => [i % 2 ? 'step2' : 'step', a + i / rate, 0.35]);
const SFX: SfxCue[] = [
  ...foldTimes.filter((x) => x < tDrop).map((x): SfxCue => ['paper', Math.max(0, x - 0.25), 0.32]),
  ['pop', tMoon1 + 0.1, 0.35], ['pop_hi', tDoubles, 0.3],
  ['whoosh_down', tDrop, 0.3], ['thud', tLand, 0.5],
  ...foldTimes.filter((x) => x > tLand && x < cutC).map((x, i): SfxCue => ['tick', x - 0.02, Math.min(0.35, 0.18 + i * 0.006)]),
  ['pop_lo', t15, 0.5], ['huh', tTaller + 0.1, 0.3], ['jump', tJump + 0.15, 0.4], ['boing', tHang, 0.35],
  ['whoosh', t16 - 0.25, 0.35], ['pop', t16, 0.35], ['whoosh', t27 - 0.6, 0.4], ['pop_hi', tEv, 0.35],
  ['whoosh', t32 - 0.6, 0.45], ['pop_hi', tStation, 0.35], ['whoosh', t42 - 0.9, 0.5], ['gong', t42, 0.45], ['pop', t42 + 0.25, 0.35],
  ['scratch', cutC - 0.05, 0.6], ['stamp', tTwelve + 0.05, 0.45], ['pop', tBritney, 0.35], ['pop_hi', q.w('s8', 'record') + 0.05, 0.3],
  ['paper', tRun0 - 0.05, 0.4], ...stepsIn(tRun0, tRun1, 5.5), ['skid', tRun1, 0.35], ['sigh', tRun1 + 0.2, 0.35],
  ['whoosh', cutD + 0.05, 0.3], ['pop_hi', tHundred, 0.4],
  ['crunch', tJammed - 0.1, 0.4], ['stamp', tJammed + 0.1, 0.45], ['whoosh_down', tThrow + 0.05, 0.3], ['thud', tStomp + 0.27, 0.7], ['boing', tStomp + 0.32, 0.4],
  ['sigh', q.w('s12', 'lie') - 0.2, 0.3],
  ['slide_down', cutEnd + 0.3, 0.25], ['fall', tAsleep, 0.6], ['pop', cutEnd + 0.15], ['pop_hi', cutEnd + 0.33], ['bell', cutEnd + 0.6, 0.22],
];

// ---------- pieces ----------
const Chip: React.FC<{t: number; a: number; b: number; x?: number; y?: number; text: string; fill?: string; seed?: number; size?: number}> = ({t, a, b, x = 540, y = 540, text, fill = '#fff', seed = 0, size = 44}) => (
  <Pop t={t} at={a} out={b} x={x} y={y} rot={-2}><Float t={t} seed={seed}><Pill text={text} size={size} fill={fill} /></Float></Pop>
);
/** a label stuck to a world point that moves with the camera */
const Tag: React.FC<{t: number; at: number; out: number; x: number; y: number; text: string; size?: number; anchor?: 'start' | 'middle' | 'end'; o?: number}> = ({t, at, out, x, y, text, size = 46, anchor = 'middle', o = 1}) =>
  o <= 0.01 ? null : <g opacity={o}><Pop t={t} at={at} out={out} x={x} y={y}><Txt size={size} fill="#fff" stroke={INK} sw={size * 0.26} anchor={anchor}>{text}</Txt></Pop></g>;

/** the host in the garden at true size, or hanging from the top of the stack once he has jumped */
const GardenHost: React.FC<{p: Pose; t: number; v: FView; stackTop: number; stackRight: number; handBUp?: React.ReactNode}> = ({p, t, v, stackTop, stackRight, handBUp}) => {
  const S0 = trueScale(v), gx = v.x(p.px / 100);
  if (t < tJump + 0.15) return <Stickman p={{...p, px: gx}} t={t} ground={v.G} scale={S0} mouth={q.mouth(t)} handBUp={handBUp} />;
  const S = Math.max(S0, 0.62), u = smooth(seg(t, tJump + 0.15, tHang));
  const pp = {...p, rot: (p.rot ?? 0) + (u >= 1 ? 0.07 * Math.sin(t * 3.1) : 0), lfy: p.lfy + (u >= 1 ? 8 * Math.sin(t * 9) : 0), rfy: p.rfy + (u >= 1 ? 8 * Math.sin(t * 9 + 2) : 0)};
  const R = rig(pp, t), hx = (R.ah[0] + R.bh[0]) / 2, hy = (R.ah[1] + R.bh[1]) / 2;
  const hangX = stackRight + 6 - S * hx, hangG = stackTop + 6 - S * hy;
  const x = lerp(gx, hangX, u), g = lerp(v.G, hangG, u) - 160 * Math.sin(Math.PI * u) * S0;
  return <Stickman p={{...pp, px: x}} t={t} ground={g} scale={lerp(S0, S, u)} mouth={q.mouth(t)} shadow={u < 0.1} />;
};

export const PaperFoldEpisode: React.FC = () => (
  <Short tm={tm} voice="paper-fold/vo.wav" music="paper-fold/music.mp3" musicVol={0.1} cam={CAM} impacts={IMPACTS} cuts={[cutC, cutD, cutE, cutEnd]} sfx={SFX} drift={0.02}>
    {(t) => {
      const p = alive(P, t);
      const scene = t < cutC ? 'AB' : t < cutD ? 'C' : t < cutE ? 'D' : t < cutEnd ? 'E' : 'END';
      if (scene === 'END') return (
        <g>
          <Outro t={t} at={cutEnd} />
          <Dust t={t} at={tAsleep} x={330} y={GROUND} /><Dust t={t} at={tAsleep} x={700} y={GROUND} dir={-1} />
          <Stickman p={p} t={t} ground={GROUND} scale={1.55} mouth={q.mouth(t)} />
          <Zzz t={t} at={tAsleep + 0.2} x={p.px - 317} y={GROUND - 190} />
        </g>
      );
      // ---------------------------------------------------------------- A + B: one continuous pull-back from the garden to the Moon
      if (scene === 'AB') {
        const v = vAt(t), f = Fs(t), n = foldNo(t), h = thick(f);
        const onGround = t >= tLand;
        const W = Math.min(150, Math.max(46, 0.3 * v.k)), stackLeft = v.x(0) - W / 2, stackTop = v.y(h);
        const E = earthAt(v);
        // the falling block between his hand and the ground
        const R = rig(p, t), S0 = trueScale(v), handX = v.x(p.px / 100) + S0 * R.bh[0], handY = v.G + S0 * R.bh[1];
        const dropU = seg(t, tDrop, tLand);
        const fallX = lerp(handX, v.x(0), dropU), fallY = lerp(handY - 30, v.G - 10, dropU * dropU);
        // world labels
        const evTop = v.G - EVEREST * v.k, evO = seg(EVEREST * v.k, 60, 140) * (1 - seg(t, q.s('s6') + 0.3, q.s('s6') + 0.6));
        const kTop = E.cy - (E.r + KARMAN * v.k), iTop = E.cy - (E.r + ISS_ALT * v.k);
        const mx = E.cx + MOON_D * v.k * Math.sin(-0.3), my = E.cy - MOON_D * v.k * Math.cos(-0.3), mr = Math.max(1737.4e3 * v.k, 90);
        const bump = foldTimes.reduce((b, x) => (t >= x && t < x + 0.25 ? Math.max(b, 1 - (t - x) / 0.25) : b), 0);
        return (
          <g>
            <FoldWorld t={t} v={v} />
            {/* his height, next to the stack at fold 15 */}
            {win(t, tTaller - 0.1, tJump + 0.1) && <g opacity={seg(t, tTaller - 0.1, tTaller + 0.1)}>
              <line x1={v.x(-0.4)} y1={v.y(1.8)} x2={v.x(1.1)} y2={v.y(1.8)} stroke="#fff" strokeWidth={6} strokeDasharray="16 10" />
              <Txt x={v.x(-0.25) - 30} y={v.y(1.8) + 16} size={44} fill="#fff" stroke={INK} sw={11} anchor="end">me 1.8 m</Txt>
            </g>}
            {onGround && <PaperStack v={v} h={h} minW={46} maxW={150} glow={bump * 0.6} />}
            {/* the doubling: a flash on the top edge at every fold */}
            {onGround && bump > 0 && <rect x={stackLeft - 10} y={stackTop - 10} width={W + 20} height={20} rx={10} fill="#fff7c2" opacity={bump * 0.8} />}
            {!onGround && t >= tDrop && <g transform={`translate(${fallX} ${fallY}) rotate(${dropU * 160})`}><rect x={-24} y={-14} width={48} height={28} rx={4} fill="#fbf6ea" stroke={INK} strokeWidth={5} /></g>}
            <Dust t={t} at={tLand} x={v.x(0)} y={v.G} />
            <GardenHost p={p} t={t} v={v} stackTop={stackTop} stackRight={stackLeft + W} handBUp={t < tDrop ? <Sheet f={f} /> : undefined} />
            {/* stops along the way */}
            <Tag t={t} at={t16} out={t27 - 0.5} x={v.x(-4.7)} y={v.y(6.6) - 40} text="a house" o={1 - seg(t, t27 - 0.9, t27 - 0.5)} />
            {evO > 0.01 && <Tag t={t} at={tEv - 0.15} out={q.s('s6') + 0.6} x={330} y={Math.max(470, evTop - 40)} text="Everest 8,849 m" size={44} o={evO} />}
            {kTop > 430 && <Tag t={t} at={Math.max(t27 + 0.3, foldTimes[29] ?? t27 + 0.3)} out={t42} x={70} y={kTop - 18} text="edge of space 100 km" size={38} anchor="start" o={1 - seg(kTop, 1250, 1350)} />}
            {iTop > 430 && <Tag t={t} at={t32 - 0.1} out={t42 + 0.6} x={70} y={iTop - 22} text="space station about 400 km" size={38} anchor="start" o={1 - seg(iTop, 1300, 1380)} />}
            {my > 200 && <Pop t={t} at={Math.max(t32 + 0.4, t42 - 0.8)} x={Math.max(250, Math.min(mx - 40, 480))} y={my + mr + 60}><Float t={t} seed={4}><Pill text="Moon 384,400 km" size={34} fill="#fff" /></Float></Pop>}
            {t > t42 && t < t42 + 0.5 && <circle cx={v.x(0)} cy={stackTop} r={30 + 500 * (t - t42)} fill="none" stroke="#fff3b0" strokeWidth={14 * (1 - (t - t42) / 0.5)} />}
            <Pop t={t} at={-0.4} out={q.s('s3') - 0.2} x={540} y={525} rot={-2}><BigWord size={74} fill={C.yel}>42 folds to the Moon</BigWord></Pop>
            <Chip t={t} a={tMoon1 + 0.05} b={q.s('s3') - 0.2} y={630} text="goal Moon 384,400 km" size={36} fill="#bfe6ff" seed={1} />
            {foldTimes.filter((x) => x > q.s('s2') - 0.2 && x < tDrop).map((x, i) => <Pop key={i} t={t} at={x} out={x + 0.45} x={handX - 70} y={handY - 150}><Txt size={52} fill={C.yel} stroke={INK} sw={12}>×2</Txt></Pop>)}
            <Chip t={t} a={t42 + 0.25} b={cutC} y={520} text="4.4 trillion layers" fill={C.yel} size={44} seed={2} />
            <FoldCounter t={t} fold={`FOLD ${n}`} value={fmtThick(h)} sub={fmtLayers(n)} bump={bump} gold={t > t42 ? 1 : 0} />
          </g>
        );
      }
      // ---------------------------------------------------------------- C: the real record, on the Street
      if (scene === 'C') {
        const RUN_V = RUN_STRIDE * 1.55 * 2.2, running = t >= tRun0 && t < tRun1;
        const dist = t < tRun0 ? 0 : RUN_V * (Math.min(t, tRun1) - tRun0) + (t > tRun1 ? RUN_V * 0.25 * (1 - Math.exp(-(t - tRun1) / 0.25)) : 0);
        const total = RUN_V * (tRun1 - tRun0) + RUN_V * 0.25;
        const pr = {...p};
        if (running) { const r = runPose((t - tRun0) * 2.2), a = seg(t, tRun0, tRun0 + 0.12) * (1 - seg(t, tRun1 - 0.08, tRun1)); for (const k in r) pr[k] = lerp(pr[k], r[k], a); }
        const unroll = seg(t, tRun0 - 0.25, tRun0 + 0.1);
        const metres = Math.round(1219 * clamp(dist / total));
        const endX = 700 + total - dist + 80;   // the far end of the strip arrives as he stops
        return (
          <g>
            <Street t={t} scroll={dist} />
            {/* the strip of tissue along the pavement */}
            {unroll > 0 && <g>
              <rect x={700 - dist - 40} y={GROUND - 4} width={Math.max(0, Math.min(endX, 1400) - (700 - dist - 40)) * unroll} height={22} fill="#ffffff" stroke={INK} strokeWidth={4} />
              {Array.from({length: 30}).map((_, i) => { const x = 700 - dist + i * 70; return x < Math.min(endX, 1400) * (unroll < 1 ? unroll : 1) && x > -40 ? <line key={i} x1={x} y1={GROUND - 2} x2={x} y2={GROUND + 16} stroke="#c9c2ad" strokeWidth={3} strokeDasharray="3 3" /> : null; })}
              {endX < 1300 && <g transform={`translate(${endX} ${GROUND - 14})`}><circle r={26} fill="#fff" stroke={INK} strokeWidth={5} /><circle r={9} fill="#c9a77c" stroke={INK} strokeWidth={3} /></g>}
            </g>}
            {/* the folded block: 12 folds */}
            {unroll < 1 && <g transform={`translate(${700 - dist} ${GROUND + 16}) scale(1.35 ${1.35 * (1 - unroll * 0.9)})`}>
              <rect x={-80} y={-130} width={160} height={130} rx={6} fill="#fff" stroke={INK} strokeWidth={6} />
              {Array.from({length: 12}).map((_, i) => <line key={i} x1={-80} y1={-10 - i * 10} x2={80} y2={-10 - i * 10} stroke="#d8cfb6" strokeWidth={3} />)}
            </g>}
            <Stickman p={pr} t={t} ground={GROUND} scale={1.55} mouth={q.mouth(t)} />
            <Chip t={t} a={tBritney} b={cutD} y={500} text="Britney Gallivan, 2002" size={44} seed={5} />
            <Chip t={t} a={q.w('s8', 'record') + 0.1} b={cutD} y={598} text="Guinness World Records" size={34} fill="#bfe6ff" seed={6} />
            <FoldCounter t={t} fold={t < tRun0 - 0.1 ? 'REAL RECORD' : 'TISSUE PAPER'} value={t < tRun0 - 0.1 ? '12 folds' : `${metres.toLocaleString('en-US')} m`} sub={t < tRun0 - 0.1 ? '4,096 layers' : 'unfolded'}
              gold={1} bump={t < cutC + 0.4 ? 1 - seg(t, cutC + 0.05, cutC + 0.4) : t > tRun1 ? 1 - seg(t, tRun1, tRun1 + 0.3) : 0} />
          </g>
        );
      }
      // ---------------------------------------------------------------- D: the sheet 42 folds would need
      if (scene === 'D') {
        const ly = Math.round(107000 * (1 - (1 - seg(t, cutD + 0.2, q.w('s10', 'years') + 0.2)) ** 2));
        const hx = 330 + 55 * Math.sin(t * 1.3), hg = 1230 + 45 * Math.sin(t * 1.7), rot = 0.22 * Math.sin(t * 1.1);
        const pd = {...p, rot};
        const R = rig(pd, t), bx = hx + 1.3 * R.bh[0], by = hg + 1.3 * R.bh[1];
        const VX = 860, VY = 470, off = (t * 0.9) % 1;
        const along = (u: number) => { const s = u ** 2.2; return {x: lerp(bx, VX, s), y: lerp(by, VY, s), w: lerp(90, 3, s)}; };
        return (
          <g>
            <PlanetWorld t={t} kind="space" />
            {/* the strip, running off to a vanishing point */}
            {(() => { const a = along(0), b = along(1); const nx = 0.45, ny = 0.9;
              return <polygon points={`${a.x - a.w * nx},${a.y - a.w * ny} ${b.x - b.w * nx},${b.y - b.w * ny} ${b.x + b.w * nx},${b.y + b.w * ny} ${a.x + a.w * nx},${a.y + a.w * ny}`} fill="#fbf6ea" stroke={INK} strokeWidth={5} strokeLinejoin="round" />; })()}
            {Array.from({length: 16}).map((_, i) => { const u = 1 - (i + off) / 16; if (u <= 0.02) return null; const c = along(u); return <line key={i} x1={c.x - c.w * 0.4} y1={c.y - c.w * 0.8} x2={c.x + c.w * 0.4} y2={c.y + c.w * 0.8} stroke="#c9c2ad" strokeWidth={Math.max(1, c.w * 0.05)} />; })}
            <Stickman p={{...pd, px: hx}} t={t} ground={hg} scale={1.3} mouth={q.mouth(t)} shadow={false} />
            <FoldCounter t={t} fold="FOR 42 FOLDS" value={`${ly.toLocaleString('en-US')} light years`} sub="sheet length needed" gold={t > q.w('s10', 'years') ? 1 : 0} bump={t > q.w('s10', 'years') + 0.2 ? 1 - seg(t, q.w('s10', 'years') + 0.2, q.w('s10', 'years') + 0.5) : 0} />
          </g>
        );
      }
      // ---------------------------------------------------------------- E: his own sheet, jammed at fold 7
      const v = fView(HMIN, X0), hxE = v.x(p.px / 100);
      const thrown = t >= tThrow + 0.1, jam = t > cutE && t < tThrow ? 0.4 + 0.6 * seg(t, tJammed - 0.3, tJammed) : 0;
      const squeeze = !thrown ? 7 + 0.18 * Math.max(0, Math.sin((t - cutE) * 7)) * (t < tJammed ? 1 : 0.3) : 7;
      const blockX = lerp(hxE - 90, hxE + 25, seg(t, tThrow + 0.1, tThrow + 0.3)), blockY = lerp(v.G - 300, v.G - 10, seg(t, tThrow + 0.1, tThrow + 0.3) ** 2);
      const squash = t > tStomp + 0.27 ? 1 - 0.5 * Math.exp(-(t - tStomp - 0.27) * 6) * Math.cos((t - tStomp - 0.27) * 22) : 1;
      const redO = t > tJammed ? 1 : 0;
      return (
        <g>
          <FoldWorld t={t} v={v} />
          {thrown && <g transform={`translate(${blockX} ${blockY + 10}) scale(1 ${t > tStomp + 0.2 ? clamp(squash, 0.4, 1.3) : 1}) translate(0 -10)`}><rect x={-30} y={-20} width={60} height={30} rx={4} fill="#fbf6ea" stroke={INK} strokeWidth={5} />{[0, 1, 2].map((i) => <line key={i} x1={-30} y1={-12 + i * 8} x2={30} y2={-12 + i * 8} stroke="#d8cfb6" strokeWidth={2} />)}</g>}
          <Stickman p={{...p, px: hxE}} t={t} ground={v.G} scale={trueScale(v)} mouth={q.mouth(t)} handBUp={!thrown ? <Sheet f={squeeze} jam={jam} /> : undefined} />
          {t > tJammed && t < tThrow + 0.6 && <Particles t={t} at={tJammed} x={hxE - 30} y={v.G - 400} n={8} seed="sweat" colors={['#8fd3ff', '#fff']} spread={[-150, -30]} speed={[200, 400]} grav={900} life={0.6} size={8} />}
          {t > tStomp + 0.3 && <Stars t={t} x={hxE + 25} y={v.G - 90} />}
          <Pop t={t} at={tJammed + 0.1} out={cutEnd} x={760} y={560} rot={-4}><Float t={t} seed={9}><Pill text="jammed" size={58} fill={C.red} color="#fff" /></Float></Pop>
          <FoldCounter t={t} fold="FOLD 7" value="12.8 mm" sub="128 layers" red={redO} bump={t > tJammed ? 1 - seg(t, tJammed, tJammed + 0.3) : 0} />
        </g>
      );
    }}
  </Short>
);
export const duration = tm.duration;
