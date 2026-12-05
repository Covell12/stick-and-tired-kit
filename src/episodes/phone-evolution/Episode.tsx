import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {clamp, eback, ein, eout, lerp, Pose, rnd, seg, smooth, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {INK, Stickman} from '../../kit/Stickman';
import {camTransform, Dust, Float, Sfx, shake} from '../../kit/props';
import {SERIF, Serif} from '../../kit/EditRun';
import {fitSerif, serifWidth} from '../../kit/serifMetrics';
import {BalanceScale, EraKind, EraRoom, ERA_LOOK, headAtWorld, PhoneArt, phoneBox, PhoneKind, PhoneMorph, PhoneState, reach, YearCounter} from '../../kit/eras';

// PHONE EVOLUTION (no voice, music only, loops). A big year counter rolls from 1973 to 2026 while the phone in the host's hands morphs
// from one era to the next: the 1973 prototype, the first one for sale, the first text, flip phones, the first camera phone, the touchscreen,
// big screens, folding phones and today. Each stop gets a few short serif tags (sources: sources.md). His pose changes with the era: the
// brick in both hands at his ear, one-handed at the ear, reading a text, snapping a flip, a selfie, tapping, two hands on a big screen, a fold,
// and neck-bent scrolling. Payoff: a balance scale, the 1973 brick on one pan and today's phones dropping onto the other until it levels at
// six. Then everything rewinds to 1973 and the last frame leads straight into frame 0.
// Look: our own new set (EraRoom in src/kit/eras.tsx), full-colour ink, the wallpaper, floor and one object changing with each decade behind
// a sliding edge; a year ruler on the floor scrolls with the counter. Lettering in the edit serif (music-only, GUIDE 2c).
// Music in the file: Kevin MacLeod, "Digital Lemonade" (CC BY 3.0), 32.06 s to 66.06 s of the track (68 beats at 120 BPM), the last 0.6 s
// crossfaded into the 0.6 s before 32.06 s so the sound loops (public/phone-evolution/music.wav). Stops land on the beat.

export const FRAMES = 1020;
const FPS = 30;
export const DUR = FRAMES / FPS;           // 34.0 s = 68 beats at 120 BPM
export const duration = DUR;
const SCALE = 1.55, GROUND = 1400;

// ---------- the stops ----------
type Stop = {year: number; L: number; kind: PhoneKind; era: EraKind; model: string; label: string; stats: string[]};
const STOPS: Stop[] = [
  {year: 1973, L: 0, kind: 'proto73', era: 'e70', model: 'April 3, 1973', label: 'First handheld call', stats: ['About 1.1 kg']},
  {year: 1983, L: 4, kind: 'brick83', era: 'e80', model: 'DynaTAC 8000X', label: 'First one for sale', stats: ['$3,995', '30 minutes of talk']},
  {year: 1992, L: 7, kind: 'bar92', era: 'e92', model: 'December 3, 1992', label: 'First text message', stats: ['It said Merry Christmas']},
  {year: 1996, L: 10, kind: 'flip96', era: 'e96', model: 'StarTAC', label: 'Flip phones', stats: ['About 88 g']},
  {year: 1999, L: 13, kind: 'cam99', era: 'e99', model: 'Kyocera VP-210', label: 'First camera phone', stats: ['0.11 megapixels', 'Held 20 photos']},
  {year: 2007, L: 16, kind: 'touch07', era: 'e07', model: 'iPhone', label: 'Touchscreen phones', stats: ['3.5 inch screen', '$499']},
  {year: 2011, L: 19, kind: 'big11', era: 'e11', model: 'Galaxy Note', label: 'Big screens', stats: ['5.3 inch screen']},
  {year: 2019, L: 22, kind: 'fold19', era: 'e19', model: 'Galaxy Fold', label: 'Folding phones', stats: ['7.3 inch screen', '$1,980']},
  {year: 2026, L: 25, kind: 'slab26', era: 'e26', model: 'iPhone 17, from 2025', label: 'Today', stats: ['177 g', '6.3 inch screen']},
];
const ROLL = 0.75, MORPH: [number, number] = [0.7, 0.1];   // the counter rolls in the last 0.75 s before a stop; the phone morphs from L-0.7 to L-0.1
const PAY = 27.9, REW = 33.0;                              // payoff starts, rewind starts (ends at DUR = frame 0)
const T_TOSS = 28.35, T_PAN1 = 28.75, T_BRICK = 29.15, DROPS = [29.5, 29.8, 30.1, 30.4, 30.7], T_LEVEL = 30.75;
const tagsOut = (i: number) => (i === STOPS.length - 1 ? PAY - 0.3 : STOPS[i + 1].L - 0.72);

// ---------- year on the counter (an integer whenever it is at rest) ----------
const io = smooth;
const yearAt = (t: number) => {
  if (t >= REW) return lerp(2026, 1973, io(seg(t, REW, DUR - 0.02)));
  let y = 1973;
  for (let i = 1; i < STOPS.length; i++) if (t >= STOPS[i].L - ROLL) y = lerp(STOPS[i - 1].year, STOPS[i].year, io(seg(t, STOPS[i].L - ROLL, STOPS[i].L)));
  return y;
};
const LANDINGS = [...STOPS.map((s) => s.L), DUR];
const bump = (t: number, at: number) => (t < at ? 0 : eout(seg(t, at, at + 0.08)) * (1 - seg(t, at + 0.08, at + 0.45)));
const landBump = (t: number) => LANDINGS.reduce((m, L) => Math.max(m, bump(t, L)), 0);

// ---------- the room ----------
const roomAt = (t: number): {era: EraKind; next?: EraKind; wipe: number; dir: number} => {
  if (t >= REW) return {era: 'e26', next: 'e70', wipe: io(seg(t, REW, DUR - 0.15)), dir: -1};
  for (let i = STOPS.length - 1; i >= 1; i--) {
    const a = STOPS[i].L - ROLL;
    if (t >= STOPS[i].L - 0.05) return {era: STOPS[i].era, wipe: 0, dir: 1};
    if (t >= a) return {era: STOPS[i - 1].era, next: STOPS[i].era, wipe: io(seg(t, a, STOPS[i].L - 0.05)), dir: i % 2 ? 1 : -1};
  }
  return {era: 'e70', wipe: 0, dir: 1};
};

// ---------- what each phone is doing ----------
const flipOpen = (t: number) => {   // snaps open, shut, open again
  const k = [[10.3, 1], [11.2, 0], [11.7, 1]] as const; let v = 0, from = 0;
  for (const [at, to] of k) { if (t >= at) { v = lerp(from, to, eout(seg(t, at, at + 0.14))); from = to; } }
  return v;
};
const TAPS = [[16.55, -22, -40], [17.05, 14, -18], [17.55, -6, 10]] as const;
const stateOf = (kind: PhoneKind, t: number): PhoneState => {
  if (kind === 'flip96') return {open: flipOpen(t), t};
  if (kind === 'fold19') return {fold: eout(seg(t, 22.35, 22.85)), t};
  if (kind === 'cam99') return {shot: t >= 14 ? 1 - seg(t, 14.05, 14.5) : 0, t};
  if (kind === 'touch07') { const tp = TAPS.filter((x) => t >= x[0]).pop(); return {t, tap: tp ? seg(t, tp[0], tp[0] + 0.4) : -1, tapX: tp?.[1], tapY: tp?.[2]}; }
  if (kind === 'slab26') return {t, scroll: t * 120 + 70 * Math.max(0, Math.sin(t * 5))};
  return {t};
};
/** the phone in his hands at time t: from-kind, to-kind and the morph fraction */
const phoneAt = (t: number) => {
  if (t >= REW) return {a: STOPS[0].kind, b: STOPS[0].kind, u: 1};
  for (let i = STOPS.length - 1; i >= 1; i--) {
    const a = STOPS[i].L - MORPH[0], b = STOPS[i].L - MORPH[1];
    if (t >= b) return {a: STOPS[i].kind, b: STOPS[i].kind, u: 1};
    if (t >= a) return {a: STOPS[i - 1].kind, b: STOPS[i].kind, u: smooth(seg(t, a, b)), ta: a, tb: b};
  }
  return {a: STOPS[0].kind, b: STOPS[0].kind, u: 1};
};

// ---------- the host ----------
const STRAIN: Pose = {px: 720, face: 0.2, lx: 0.5, ly: 0, eo: 1.35, mo: 0.35, brow: 1, smile: 0, tilt: -0.1, lean: -0.05, hy: 134, lfx: -46, lfy: 134, rfx: 46, rfy: 134, kn: 0, rot: 0, a1: -0.3, a2: -0.15, b1: 0.3, b2: 0.15};
const P = new Tracks();
P.K(0, STRAIN, 'lin');
// 1973: the brick rings, he braces, staggers under the weight
P.K(0.85, {eo: 1.75, mo: 0.7, brow: 1, face: 0.05}, 'out');
P.K(1.5, {eo: 1.3, mo: 0.25, face: 0.3, tilt: -0.16}, 'io');
act.walkTo(P, 1.7, 660, 0.6);
P.K(2.5, {lean: -0.12, tilt: -0.2, eo: 1.45, mo: 0.5, hy: 128, lfy: 128, rfy: 128}, 'io');
act.walkTo(P, 2.6, 740, 0.6);
P.K(3.4, {hy: 142, lfy: 142, rfy: 142, lean: 0, tilt: 0, brow: 0, mo: 0, eo: 1.1}, 'io');
// 1983: one hand at the ear, the other on his hip, strolls while he talks
P.K(3.9, {face: 0.35, lx: 0.4, eo: 0.85, smile: 1.4, a1: -0.95, a2: 0.95, lfx: -32, rfx: 32}, 'back');
act.walkTo(P, 4.3, 640, 1.1);
P.K(5.55, {face: 0, lx: 0, eo: 1.65, brow: 1, smile: 0, mo: 0.5}, 'out');   // the price
P.K(6.0, {eo: 1.0, brow: 0, mo: 0, smile: 0.4}, 'io');
act.nod(P, 6.0, 1, 0.25);
// 1992: reads the first text with both hands, delighted
P.K(6.9, {face: 0.45, lx: 0.6, ly: 1, tilt: 0.18, eo: 1.1, smile: 1.3, brow: 0, a1: -0.3, a2: -0.15}, 'io');
act.hop(P, 7.35, 26);
P.K(7.9, {eo: 1.5, smile: 1.8, mo: 0.35, tilt: 0.08}, 'out');
act.bounce(P, 8.0, 2, 16);
act.walkTo(P, 8.7, 760, 0.6);
// 1996: snaps the flip open and shut, very cool about it
P.K(9.9, {face: 0.55, lx: 1, ly: -0.2, tilt: -0.05, eo: 0.65, brow: -1, smile: 1.5, mo: 0, a1: -0.45, a2: 0.4}, 'back');
P.K(10.35, {lean: 0.06}, 'out'); P.K(10.7, {lean: 0}, 'io');
P.K(11.25, {lean: -0.05, eo: 1.2, brow: 0}, 'out'); P.K(11.75, {lean: 0.06, eo: 0.65, brow: -1}, 'out'); P.K(12.1, {lean: 0}, 'io');
act.walkTo(P, 12.15, 690, 0.5);
// 1999: a selfie, then the flash
P.K(12.9, {face: 0.6, lx: 1, ly: -1, tilt: -0.14, eo: 1.2, smile: 1.9, mo: 0.45, brow: 0, a1: -1.05, a2: -2.6}, 'back');
P.K(13.95, {eo: 1.25}, 'lin'); P.K(14.02, {eo: 0.05, mo: 0}, 'lin');
P.K(14.3, {eo: 1.7, brow: 1, mo: 0.6, smile: 0}, 'out');
act.hop(P, 14.3, 22);
P.K(14.9, {eo: 1.1, brow: 0, mo: 0, smile: 0.8, a1: -0.35, a2: 0.2}, 'io');
act.walkTo(P, 15.0, 760, 0.5);
// 2007: tapping the glass
P.K(15.9, {face: 0.45, lx: 0.5, ly: 0.9, tilt: 0.14, eo: 1.2, smile: 1.3, mo: 0, brow: 0}, 'io');
for (const [at] of TAPS) { P.K(at - 0.05, {lean: 0.09, eo: 1.35}, 'out'); P.K(at + 0.3, {lean: 0, eo: 1.2}, 'io'); }
act.nod(P, 18.0, 1, 0.22);
// 2011: a big screen in both hands
P.K(18.9, {face: 0.3, lx: 0.3, ly: 0.5, tilt: 0.05, lean: -0.08, eo: 1.6, brow: 1, mo: 0.4, smile: 0.6}, 'back');
act.bounce(P, 19.3, 2, 18);
P.K(20.1, {eo: 1.1, mo: 0, brow: 0, smile: 1.2}, 'io');
act.walkTo(P, 20.3, 700, 0.6);
act.headShake(P, 21.0, 1);
// 2019: it unfolds, the hat jumps
P.K(21.9, {face: 0.35, lx: 0.4, ly: 0.8, tilt: 0.12, lean: 0, eo: 1.1, brow: 0, mo: 0, smile: 1}, 'io');
P.K(22.85, {eo: 1.9, brow: 1, mo: 1, hy: 166, lfy: 146, rfy: 146, tilt: -0.15}, 'out');
P.K(23.15, {hy: 142, lfy: 142, rfy: 142}, 'in');
P.K(23.7, {eo: 1.2, brow: 0, mo: 0.2, smile: 1.4, tilt: 0.05}, 'io');
act.doubleTake(P, 24.0, {face: 0.3, ly: 0.8, lx: 0.3});
// 2026: neck bent over the feed, shuffles along without looking up
P.K(24.9, {face: 0.5, lx: 0.4, ly: 1, tilt: 0.42, lean: 0.12, eo: 0.6, brow: 0, mo: 0, smile: 0.4, hy: 136, lfy: 136, rfy: 136}, 'io');
act.walkTo(P, 25.4, 820, 1.4);
P.K(27.0, {lean: 0.16, tilt: 0.45, eo: 0.5}, 'io');
// payoff: looks up at the scale, tosses his phone on a pan, the brick slams the other one
P.K(27.6, {face: -0.6, lx: -1, ly: 0.2, tilt: 0, lean: 0, eo: 1.4, smile: 0.6, hy: 142, lfy: 142, rfy: 142}, 'io');
P.K(28.2, {b1: 2.4, b2: 2.9, lean: 0.06}, 'io');
P.K(T_TOSS + 0.15, {b1: -0.9, b2: -1.4, lean: -0.08, face: -0.8}, 'out');
P.K(28.9, {b1: 0.3, b2: 0.15, lean: 0, eo: 1.3}, 'io');
act.recoil(P, T_BRICK, -50);
for (let i = 0; i < DROPS.length; i++) { P.K(DROPS[i] + 0.12, {tilt: 0.16, eo: 1.4, ly: 0.4}, 'out'); P.K(DROPS[i] + 0.27, {tilt: 0, ly: 0}, 'io'); }
P.K(T_LEVEL + 0.25, {...POSE.pointLeft, eo: 1.5, brow: 1, smile: 1.6, mo: 0.4, lean: 0}, 'back');
P.K(31.7, {face: 0, lx: 0, ly: 0, eo: 1.0, brow: 0, mo: 0, smile: 0.3, a1: -0.3, a2: -0.15, b1: 0.3, b2: 0.15}, 'io');
P.K(32.4, {...POSE.shrug}, 'back');
// rewind: jumps back to where 1973 found him and takes the brick again
act.jumpTo(P, REW, 720);
P.K(DUR, STRAIN, 'io');

// phone placement relative to his head (dx, dy), its tilt, and where each hand grips it (in the phone's own coordinates); gA/gB = how much
// the back/front hand is on the phone (0 = the keyed arm pose)
const PH = new Tracks({dx: 118, dy: 12, rot: 8, ax: -52, ay: 70, bx: 34, by: 118, gA: 1, gB: 1, s: 1});
const hold = (i: number, v: Pose) => { const L = STOPS[i].L; PH.H(L - MORPH[0]); PH.K(L - MORPH[1], v, 'io'); };
hold(1, {dx: 112, dy: 22, rot: 10, bx: 20, by: 100, gA: 0, gB: 1});
hold(2, {dx: 88, dy: 195, rot: -6, ax: -42, ay: 70, bx: 40, by: 70, gA: 1, gB: 1});
hold(3, {dx: 120, dy: 80, rot: 10, bx: 8, by: 46, gA: 0, gB: 1});
hold(4, {dx: 140, dy: -120, rot: -10, bx: 0, by: 80, gA: 0, gB: 1});
hold(5, {dx: 70, dy: 160, rot: -6, ax: -44, ay: 40, bx: 14, by: 10, gA: 1, gB: 1});
hold(6, {dx: 88, dy: 205, rot: 0, ax: -62, ay: 30, bx: 62, by: 30, gA: 1, gB: 1});
hold(7, {dx: 70, dy: 205, rot: 0, ax: -92, ay: 40, bx: -20, by: 60, gA: 1, gB: 1});
PH.K(22.35, {bx: -20}, 'lin'); PH.K(22.85, {bx: 92, by: 30}, 'out');
hold(8, {dx: 70, dy: 175, rot: -8, ax: -40, ay: 70, bx: 36, by: 70, gA: 0, gB: 1});
PH.K(T_TOSS - 0.05, {gB: 1}, 'lin'); PH.K(T_TOSS + 0.05, {gB: 0}, 'lin');
PH.K(REW + 0.55, {dx: 118, dy: 12, rot: 8, ax: -52, ay: 70, bx: 34, by: 118, gA: 0, gB: 0, s: 0}, 'lin');
PH.K(DUR - 0.12, {gA: 1, gB: 1}, 'io'); PH.K(DUR - 0.1, {s: 1}, 'back');
PH.H(DUR);

// ---------- camera ----------
const zoomAt = (t: number) => 1 + 0.035 * landBump(t) + 0.05 * bump(t, T_BRICK) + 0.04 * bump(t, T_LEVEL) + 0.012 * Math.sin((2 * Math.PI * t) / DUR);
const IMPACTS: [number, number][] = [...STOPS.map((s): [number, number] => [s.L, 6]), [DUR, 6], [T_BRICK, 22], [T_PAN1, 6], ...DROPS.map((d): [number, number] => [d + 0.22, 4]), [REW + 0.62, 8]];

// ---------- sound ----------
const SFX: [string, number, number][] = [];
STOPS.forEach((s, i) => {
  if (i > 0) {
    SFX.push(['whoosh', s.L - ROLL, 0.28]);
    for (let k = 0; k < 7; k++) SFX.push(['tick', s.L - ROLL + 0.05 + k * 0.095, 0.14]);
  }
  if (i > 0) SFX.push(['pop_lo', s.L, 0.32]);
  s.stats.forEach((_, j) => { if (i > 0) SFX.push(['pop_hi', s.L + 0.35 + j * 0.2, 0.16]); });
});
SFX.push(['pop_lo', 0, 0.32]);
SFX.push(['ring', 0.8, 0.22], ['sigh', 2.45, 0.22]);
SFX.push(['coins', 4.35, 0.3]);
SFX.push(['type', 7.05, 0.3], ['type', 7.2, 0.3], ['type', 7.35, 0.3], ['bell', 7.55, 0.22]);
SFX.push(['snap', 10.3, 0.5], ['snap', 11.2, 0.45], ['snap', 11.7, 0.5]);
SFX.push(['shutter', 14.0, 0.6]);
TAPS.forEach(([at]) => SFX.push(['click', at, 0.45]));
SFX.push(['coins', 16.55, 0.2], ['boing', 19.3, 0.22], ['whoosh', 22.35, 0.3], ['huh', 22.9, 0.35], ['coins', 22.55, 0.25], ['sigh', 26.9, 0.22]);
SFX.push(['pop_lo', PAY, 0.5], ['whoosh', T_TOSS, 0.3], ['pop', T_PAN1, 0.45], ['slide_down', T_BRICK - 0.3, 0.25], ['thud', T_BRICK, 0.85]);
DROPS.forEach((d) => SFX.push(['pop_hi', d + 0.22, 0.35]));
SFX.push(['bell', T_LEVEL, 0.55], ['fanfare', T_LEVEL + 0.05, 0.28]);
SFX.push(['scratch', REW - 0.05, 0.4], ['whoosh_down', REW, 0.3], ['jump', REW + 0.1, 0.3], ['thud', REW + 0.62, 0.35]);
for (let k = 0; k < 9; k++) SFX.push(['tick', REW + 0.08 + k * 0.1, 0.12]);
// footsteps under every walk
for (const [a, d] of [[1.7, 0.6], [2.6, 0.6], [4.3, 1.1], [8.7, 0.6], [12.15, 0.5], [15.0, 0.5], [20.3, 0.6], [25.4, 1.4]] as const)
  for (let k = 0; k < Math.max(2, Math.round(d / 0.2)); k++) SFX.push([k % 2 ? 'step2' : 'step', a + (k + 0.5) * (d / Math.max(2, Math.round(d / 0.2))), 0.16]);

// ---------- pieces ----------
/** a tag line that slides in from the left with a short blur and bobs while it is up */
const Tag: React.FC<{t: number; at: number; out: number; y: number; size: number; italic?: boolean; seed: number; children: string}> = ({t, at, out, y, size, italic, seed, children}) => {
  if (t < at || t >= out + 0.16) return null;
  const u = eout(seg(t, at, at + 0.16)), o = 1 - ein(seg(t, out, out + 0.16));
  return (
    <g opacity={Math.min(u, o)} transform={`translate(${-40 * (1 - u) - 60 * (1 - o)} 0)`}>
      <Float t={t} seed={seed} amp={4} rot={0.5}>
        <rect x={62} y={y - size * 0.8} width={serifWidth(children, size, italic) + 36} height={size * 1.04} rx={size * 0.28} fill="#101118" opacity={0.74} />
        <text x={80} y={y + 4} fontFamily={SERIF} fontStyle={italic ? 'italic' : 'normal'} fontSize={size} fill="#000" opacity={0.6} style={{filter: 'blur(9px)', whiteSpace: 'pre'}}>{children}</text>
        <text x={80} y={y} fontFamily={SERIF} fontStyle={italic ? 'italic' : 'normal'} fontSize={size} letterSpacing={-size * 0.01} fill="#fff" opacity={italic ? 0.88 : 1} style={{filter: u < 1 ? `blur(${(1 - u) * 6}px)` : undefined, whiteSpace: 'pre'}}>{children}</text>
      </Float>
    </g>
  );
};
const TAG_W = 520;
const StopTags: React.FC<{t: number; i: number; at: number; out: number}> = ({t, i, at, out}) => {
  const s = STOPS[i];
  return (
    <g>
      <Tag t={t} at={at} out={out} y={492} size={fitSerif(s.model, TAG_W, 46, true)} italic seed={i * 4}>{s.model}</Tag>
      <Tag t={t} at={at + 0.15} out={out} y={568} size={fitSerif(s.label, TAG_W, 70)} seed={i * 4 + 1}>{s.label}</Tag>
      {s.stats.map((x, j) => <Tag key={j} t={t} at={at + 0.35 + j * 0.2} out={out} y={670 + j * 100} size={fitSerif(x, TAG_W, 92)} seed={i * 4 + 2 + j}>{x}</Tag>)}
    </g>
  );
};
/** a phone lying flat (side view) for the stack on the scale */
const FlatPhone: React.FC = () => (
  <g><rect x={-100} y={-20} width={200} height={20} rx={7} fill="#2a2d36" stroke={INK} strokeWidth={5} /><rect x={-88} y={-17} width={176} height={4} rx={2} fill="#7c5cff" /></g>
);
const Sweat: React.FC<{t: number; x: number; y: number}> = ({t, x, y}) => (
  <g>{[0, 1, 2].map((i) => { const u = ((t + i * 0.37) % 1.1) / 1.1, s = i % 2 ? 1 : -1;
    return <path key={i} transform={`translate(${x + s * (40 + 70 * u)} ${y - 30 + 140 * u * u - 60 * u}) scale(${0.9 - 0.3 * u})`} d="M0 -16 Q11 0 0 10 Q-11 0 0 -16Z" fill="#7ad3ff" stroke={INK} strokeWidth={4} opacity={clamp(4 * u) * (1 - u)} />; })}</g>
);
const Snow: React.FC<{t: number; a: number; b: number}> = ({t, a, b}) => {
  if (t < a || t > b) return null;
  const o = seg(t, a, a + 0.3) * (1 - seg(t, b - 0.3, b));
  return <g opacity={o}>{Array.from({length: 46}).map((_, i) => { const x = rnd(`sn${i}x`, 0, 1080) + 30 * Math.sin(t * 2 + i), y = ((rnd(`sn${i}y`, 0, 1500) + (t - a) * rnd(`sn${i}v`, 220, 420)) % 1500) - 60, r = rnd(`sn${i}r`, 6, 13);
    return <circle key={i} cx={x} cy={y} r={r} fill="#fff" stroke="#9cc3d6" strokeWidth={2} />; })}</g>;
};
const Streaks: React.FC<{t: number; a: number; b: number}> = ({t, a, b}) => {
  if (t < a || t > b) return null;
  const k = Math.sin(Math.PI * seg(t, a, b));
  return <g opacity={k}>{Array.from({length: 12}).map((_, i) => { const y = 450 + rnd(`sk${i}`, 0, 650), x = ((rnd(`sx${i}`, 0, 1400) + (t - a) * 2600) % 1500) - 300;
    return <rect key={i} x={x} y={y} width={rnd(`sw${i}`, 120, 260)} height={6} rx={3} fill="#fff" opacity={0.7} />; })}</g>;
};

export const PhoneEvolutionEpisode: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const v = yearAt(t), speed = (yearAt(t + 0.02) - yearAt(t - 0.02)) / 0.04;
  // the floor ruler creeps on between stops (months passing); the counter itself only shows whole years
  const stopIdx = STOPS.reduce((k, s, i) => (t >= s.L ? i : k), 0);
  const creep = t < REW && speed === 0 ? 0.45 * seg(t, STOPS[stopIdx].L, (stopIdx < STOPS.length - 1 ? STOPS[stopIdx + 1].L - ROLL : REW)) : 0;
  const room = roomAt(t);

  // host pose, plus the strain of the 1973 brick (periodic in 0.5 s, so frame 0 follows the last frame)
  const p = alive(P, t, {idle: 0.4});
  const strain = Math.max(1 - seg(t, 3.0, 3.4), seg(t, DUR - 0.35, DUR - 0.05));
  if (strain > 0) { const w = 7 * strain * Math.abs(Math.sin(2 * Math.PI * t)); p.hy -= w; p.lfy -= w; p.rfy -= w; p.lean += 0.03 * strain * Math.sin(4 * Math.PI * t); }
  const ring = t > 0.8 && t < 1.6 ? 4 * Math.sin(t * 90) * (1 - seg(t, 1.3, 1.6)) : 0;

  // phone: anchored to his head, hands put on it
  const ph = PH.pose(t);
  const head = headAtWorld(p, SCALE, GROUND);
  const anchor: [number, number] = [head[0] + ph.dx, head[1] + ph.dy];
  const rot = ((ph.rot + ring) * Math.PI) / 180, cr = Math.cos(rot), sr = Math.sin(rot);
  const W = (x: number, y: number): [number, number] => [anchor[0] + ph.s * (x * cr - y * sr), anchor[1] + ph.s * (x * sr + y * cr)];
  const fl = phoneAt(t);
  // tapping finger in 2007: the front hand goes to the icon on each tap
  let bxy: [number, number] = [ph.bx, ph.by];
  if (t > 15.9 && t < 18.3) { const tp = TAPS.filter((x) => t >= x[0] - 0.15).pop(); const k = tp ? Math.sin(Math.PI * seg(t, tp[0] - 0.15, tp[0] + 0.25)) : 0; bxy = [lerp(ph.bx, (tp?.[1] ?? 0) + 10, k), lerp(ph.by, (tp?.[2] ?? 0) + 12, k)]; }
  // thumb flicks while scrolling in 2026
  if (t > 24.9 && t < T_TOSS - 0.2) bxy = [bxy[0], bxy[1] - 14 * Math.max(0, Math.sin(t * 5))];
  const gA = W(ph.ax, ph.ay), gB = W(bxy[0], bxy[1]);
  if (ph.gA > 0.001) { const [a1, a2] = reach(p, SCALE, GROUND, gA); p.a1 = lerp(p.a1, a1, ph.gA); p.a2 = lerp(p.a2, a2, ph.gA); }
  if (ph.gB > 0.001) { const [b1, b2] = reach(p, SCALE, GROUND, gB); p.b1 = lerp(p.b1, b1, ph.gB); p.b2 = lerp(p.b2, b2, ph.gB); }
  const inHand = t < T_TOSS || t >= REW + 0.5;
  const talking = t > 4.2 && t < 5.5 ? 0.55 * Math.max(0, Math.sin(t * 11)) : 0;

  // payoff: scale, tilt from the weights on it, the stack of today's phones
  const scaleRise = t < PAY ? 0 : t < REW ? seg(t, PAY, PAY + 0.4) : 1 - seg(t, REW, REW + 0.3);
  const nOn = (t >= T_PAN1 ? 1 : 0) + DROPS.filter((d) => t >= d + 0.22).length;
  const targetTilt = t < T_PAN1 ? 0 : t < T_BRICK ? 0.3 : -0.32 + 0.32 * ((nOn - 1) / 5);
  const lastEvent = [T_PAN1, T_BRICK, ...DROPS.map((d) => d + 0.22)].filter((x) => t >= x).pop() ?? 0;
  const prevTilt = (() => { const tt = lastEvent - 0.001; if (tt < T_PAN1) return 0; if (tt < T_BRICK) return 0.3; const n = 1 + DROPS.filter((d) => tt >= d + 0.22).length; return -0.32 + 0.32 * ((n - 1) / 5); })();
  const tilt = lastEvent ? lerp(prevTilt, targetTilt, eback(seg(t, lastEvent, lastEvent + 0.35))) + (t > T_LEVEL ? 0.03 * Math.sin((t - T_LEVEL) * 9) * Math.exp(-(t - T_LEVEL) * 2.2) : 0) : 0;
  const SX = 490;
  const brickY = -720 * (1 - ein(seg(t, T_BRICK - 0.3, T_BRICK)));
  const stack = (
    <g>
      {Array.from({length: nOn}).map((_, i) => <g key={i} transform={`translate(0 ${-i * 22})`}><FlatPhone /></g>)}
      {DROPS.map((d, i) => (t >= d && t < d + 0.22 ? <g key={`f${i}`} transform={`translate(0 ${-(i + 1) * 22 - 700 * (1 - ein(seg(t, d, d + 0.22)))})`}><FlatPhone /></g> : null))}
    </g>
  );
  // the tossed phone flies from his hand to the right pan
  const toss = t >= T_TOSS && t < T_PAN1 ? (() => { const u = seg(t, T_TOSS, T_PAN1), from = gB, to: [number, number] = [SX + 200, 1180 - 10]; return {x: lerp(from[0], to[0], u), y: lerp(from[1], to[1], u) - 220 * Math.sin(Math.PI * u), r: lerp(-8, 90, u)}; })() : null;

  const z = zoomAt(t), cx = 540 + 16 * Math.sin((2 * Math.PI * t) / 4.25), cy = 960 + 10 * Math.sin((2 * Math.PI * t) / 8.5);   // slow sway, periodic in 34 s
  const look = ERA_LOOK[room.wipe > 0.5 && room.next ? room.next : room.era];
  const flash = t >= 14.0 ? 1 - seg(t, 14.0, 14.35) : 0;

  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <g transform={camTransform(z, cx, cy, shake(t, IMPACTS))}>
          <EraRoom t={t} era={room.era} next={room.next} wipe={room.wipe} dir={room.dir} year={v + creep} />
          {STOPS.slice(1).map((s) => <Streaks key={s.year} t={t} a={s.L - ROLL} b={s.L} />)}
          <Streaks t={t} a={REW} b={DUR} />
          <Snow t={t} a={7.2} b={9.6} />
          {/* payoff scale */}
          {scaleRise > 0 && (
            <BalanceScale t={t} x={SX} tilt={tilt} rise={scaleRise}
              left={t >= T_BRICK - 0.3 ? <g transform={`translate(0 ${-165 + brickY})`}><PhoneArt kind="proto73" st={{t}} /></g> : null}
              right={stack} />
          )}
          {t >= T_BRICK && t < T_BRICK + 0.6 && <Dust t={t} at={T_BRICK} x={SX - 200} y={1190} />}
          {/* counter */}
          <g transform="translate(540 318)"><YearCounter t={t} v={v} speed={speed} bump={landBump(t)} accent={look.accent} /></g>
          {/* tags */}
          {STOPS.map((s, i) => (i === 0
            ? <g key={i}><StopTags t={t} i={0} at={-1} out={tagsOut(0)} />{t >= DUR - 0.5 && <StopTags t={t} i={0} at={DUR - 0.5} out={DUR + 1} />}</g>
            : <StopTags key={i} t={t} i={i} at={s.L} out={tagsOut(i)} />))}
          {/* host and the phone in his hands */}
          <Stickman p={p} t={t} ground={GROUND} scale={SCALE} mouth={talking} />
          {inHand && ph.s > 0.01 && (
            <g transform={`translate(${anchor[0]} ${anchor[1]}) rotate(${(rot * 180) / Math.PI}) scale(${ph.s})`}>
              {fl.u < 1 || fl.a !== fl.b
                ? (() => { const sa = stateOf(fl.a, fl.ta ?? t), sb = stateOf(fl.b, fl.tb ?? t), A = phoneBox(fl.a, sa), B = phoneBox(fl.b, sb);
                  return <g transform={`translate(${lerp(A.cx, B.cx, fl.u)} ${lerp(A.cy, B.cy, fl.u)})`}><PhoneMorph a={fl.a} sa={sa} b={fl.b} sb={sb} u={fl.u} id="hp" /></g>; })()
                : <PhoneArt kind={fl.b} st={stateOf(fl.b, t)} id="hp" />}
            </g>
          )}
          {inHand && ph.gA > 0.5 && <circle cx={gA[0]} cy={gA[1]} r={15} fill={INK} />}
          {inHand && ph.gB > 0.5 && <circle cx={gB[0]} cy={gB[1]} r={15} fill={INK} />}
          {toss && <g transform={`translate(${toss.x} ${toss.y}) rotate(${toss.r})`}><PhoneArt kind="slab26" st={{t}} id="tp" /></g>}
          {strain > 0.05 && <g opacity={strain}><Sweat t={t} x={head[0]} y={head[1] - 40} /></g>}
          {ring !== 0 && [0, 1, 2].map((i) => <path key={i} d={`M${anchor[0] + 80 + i * 18} ${anchor[1] - 120 - i * 10} q14 18 0 36`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.8} />)}
          {/* payoff labels and lines */}
          {scaleRise > 0.5 && t >= T_BRICK && t < REW && (
            <g opacity={1 - seg(t, 32.7, 32.95)}>
              <text x={SX - 200} y={1300} textAnchor="middle" fontFamily={SERIF} fontSize={66} fill="#fff" style={{filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.7))'}}>About 1.1 kg</text>
              <text x={SX - 200} y={1356} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={46} fill="#fff" opacity={0.9} style={{filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.7))'}}>1973</text>
            </g>
          )}
          {scaleRise > 0.5 && t >= T_PAN1 && t < REW && (
            <g opacity={1 - seg(t, 32.7, 32.95)}>
              <text x={SX + 200} y={1300} textAnchor="middle" fontFamily={SERIF} fontSize={66 * (1 + 0.15 * bump(t, lastEvent))} fill="#fff" style={{filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.7))'}}>{`×${nOn}`}</text>
              <text x={SX + 200} y={1356} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={46} fill="#fff" opacity={0.9} style={{filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.7))'}}>177 g each</text>
            </g>
          )}
          <Serif t={t} at={DROPS[0]} out={32.95} y={532} size={fitSerif("About six of today's phones", 960, 84)}>About six of today's phones</Serif>
          <Serif t={t} at={T_LEVEL} out={32.95} y={624} size={fitSerif('weigh one 1973 brick', 960, 84)}>weigh one 1973 brick</Serif>
          {/* the hook line, up for 1973 and again for the loop */}
          <Serif t={t} at={-1} out={tagsOut(0)} y={164} size={60}>Phones, 1973 to 2026</Serif>
          {t >= DUR - 0.3 && <Serif t={t} at={DUR - 0.3} out={DUR + 1} y={164} size={60}>Phones, 1973 to 2026</Serif>}
        </g>
        {flash > 0 && <rect width={1080} height={1920} fill="#fff" opacity={0.85 * flash} />}
      </svg>
      <Audio src={staticFile('phone-evolution/music.wav')} volume={0.9} />
      {SFX.map(([name, at, vol], i) => <Sfx key={i} name={name} at={at} vol={vol * 0.7} />)}
    </AbsoluteFill>
  );
};
