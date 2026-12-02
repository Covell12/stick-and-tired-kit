import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, DEF, lerp, Pose, rnd, runPose, seg, smooth, Tracks} from './anim';
import {INK, rig, Stickman} from './Stickman';
import {Outfit} from './outfits';

/**
 * Stickman action scenes (GUIDE section 2c, "Stickman fights"; first used by fight-edit, Dec 2, 2026).
 * Everything is drawn, so a fight is ONE continuous performance in "action time" and every shot is only a camera on it. That is what keeps
 * momentum across cuts: the sword that leaves one shot is still moving in the next.
 *
 *   timeWarp(ramps)            action time tau(t) from real time t: slow motion, freeze frames and speed ramps ([t, rate, blend s])
 *   fighterTracks()            Tracks with the extra keys a fighter needs: grip (sword angle in the fist, deg) and spin (radians, 2.5D turn)
 *   FP.guard / raise / ...     sword poses for a fighter facing RIGHT. Key every fighter as if he faced right; dir -1 mirrors him on screen
 *   fighterPose(P, tau, o)     final pose: run windows (legs only, the sword arm stays keyed), breathing, blinks
 *   <Fighter>                  a stickman in costume with a <Sword> in the front hand, mirrored by dir, turned by spin
 *   swordAt / headAt           world positions of hand, blade middle, tip and head: point the camera at them, put sparks on them
 *   bladeHit(a, b)             where two blades cross (or come closest): the spark point of a clash
 *   <Trail>                    smear frame behind a fast blade (white swath with an ink edge), drawn from earlier action times
 *   <Sparks>                   clash: star flash, shock ring and streaks with gravity; runs in action time, so it floats in slow motion
 *   <FocusLines>               manga speed lines around a point (screen space), for impact frames
 *   <FightFrame>               renders a world through a list of camera shots: whips, zooms and spins across cuts, camera punches,
 *                              motion blur from the camera's own speed, RGB split, inverted impact frames, photo freeze frames, per-shot grade
 * Coordinates: world units = kit set units (floor at y 1400, character scale 1.55). A camera is {x, y, z, r}: the world point at the middle of the
 * screen, the zoom and the roll in degrees.
 */
export const FGROUND = 1400, FSCALE = 1.55;

// ---------------------------------------------------------------- time ----------------------------------------------------------------
/** [real time, rate, blend seconds]. From that real time on the action runs at `rate` (1 normal, 0.1 slow motion, 0 frozen), blended over `blend` s. */
export type Ramp = [t: number, rate: number, blend?: number];
export const timeWarp = (ramps: Ramp[], until = 90) => {
  const dt = 1 / 240, n = Math.ceil(until / dt) + 2, tab = new Float64Array(n);
  const rate = (t: number) => {
    let r = 1, prev = 1;
    for (const [at, v, b = 0] of ramps) { if (t < at) break; prev = r; r = b > 0 ? lerp(prev, v, smooth(seg(t, at, at + b))) : v; }
    return r;
  };
  for (let i = 1; i < n; i++) tab[i] = tab[i - 1] + rate((i - 0.5) * dt) * dt;
  return (t: number) => { const f = clamp(t / dt, 0, n - 1.001), i = Math.floor(f); return tab[i] + (tab[i + 1] - tab[i]) * (f - i); };
};

// ---------------------------------------------------------------- poses ----------------------------------------------------------------
/** Tracks for a fighter: the kit pose plus grip (deg, the blade's angle to the forearm) and spin (radians; 2 pi = one full turn on the spot). */
export const fighterTracks = (start: Pose = {}) => { const P = new Tracks({...DEF, grip: -60, spin: 0}); P.K(0, start, 'lin'); return P; };
const FEET = (hy: number, back = -62, front = 58) => ({hy, lfy: hy, rfy: hy, lfx: back, rfx: front});
const GRIM = {brow: 0, eo: 0.82, mo: 0, smile: -0.35, face: 1, lx: 0.6, ly: 0};   // narrowed eyes (the kit's brow -1 reads as worried, not fierce)
/** Sword poses, all facing right with the blade in the front hand (arm b). Mix with your own keys: P.K(t, {...FP.slash, px}). */
export const FP = {
  /** sword down by the side, standing */
  low: {a1: -0.25, a2: -0.1, b1: 0.35, b2: 0.7, grip: -25, ...FEET(142, -32, 32), lean: 0, kn: 0.3, face: 0.8},
  /** fighting stance: knees bent, blade up in front of the face */
  guard: {a1: 0.75, a2: 1.75, b1: 0.95, b2: 2.05, grip: -52, ...FEET(126), lean: 0.1, kn: 0.6, ...GRIM},
  /** wind-up: blade back over the head */
  raise: {a1: 2.6, a2: 3.2, b1: 2.9, b2: 3.55, grip: -40, ...FEET(134, -48, 56), lean: -0.12, kn: 0.6, ...GRIM, eo: 1.25},
  /** overhead strike landing at chest height in front */
  strike: {a1: 1.9, a2: 1.75, b1: 2.0, b2: 1.8, grip: -28, ...FEET(116, -86, 84), lean: 0.3, kn: 0.8, ...GRIM, mo: 0.55},
  /** follow-through of a downward slash: blade low in front */
  slash: {a1: 1.0, a2: 0.9, b1: 1.15, b2: 0.95, grip: -12, ...FEET(112, -92, 90), lean: 0.36, kn: 0.8, ...GRIM, mo: 0.5},
  /** rising slash finished: blade high */
  rise: {a1: 2.4, a2: 2.9, b1: 2.85, b2: 3.25, grip: -10, ...FEET(138, -60, 64), lean: -0.08, kn: 0.6, ...GRIM, mo: 0.4},
  /** straight thrust, lunging */
  thrust: {a1: -0.9, a2: -0.5, b1: 1.6, b2: 1.57, grip: 0, ...FEET(108, -104, 98), lean: 0.38, kn: 0.9, ...GRIM, mo: 0.45},
  /** high block: blade flat above the head */
  blockHigh: {a1: 2.4, a2: 1.9, b1: 2.75, b2: 2.25, grip: 34, ...FEET(112, -70, 60), lean: -0.06, kn: 0.6, ...GRIM, eo: 1.4, brow: 1},
  /** block in front: blade upright */
  blockMid: {a1: 0.9, a2: 1.9, b1: 1.15, b2: 1.75, grip: -82, ...FEET(120, -76, 52), lean: -0.12, kn: 0.6, ...GRIM, eo: 1.3},
  /** both pushing in a blade lock */
  lock: {a1: 1.35, a2: 2.15, b1: 1.45, b2: 2.0, grip: -48, ...FEET(110, -100, 64), lean: 0.34, kn: 0.9, ...GRIM, mo: 0.35, eo: 0.8},
  /** running in with the blade swept back low behind him (use with a run window) */
  charge: {a1: 0.6, a2: 1.3, b1: -0.42, b2: -0.25, grip: 75, ...FEET(126), lean: 0.3, kn: 0.8, ...GRIM},
  /** worn out: bent over, blade dragging */
  tired: {a1: -0.1, a2: 0.1, b1: 0.25, b2: 0.55, grip: 0, ...FEET(124, -40, 40), lean: 0.42, tilt: 0.25, kn: 0.4, brow: 0.4, eo: 0.45, mo: 0.65, smile: 0, lx: 0, ly: 0.6},
  /** flat on his back, arms out, sword dropped beside him (rot keeps him level: px = hip, head about 320 px towards -dir) */
  down: {rot: -1.45, hy: 18, lean: 0, tilt: 0.1, a1: 2.3, a2: 2.6, b1: 1.0, b2: 0.6, grip: 70, lfx: 75, lfy: 132, rfx: 105, rfy: 122, kn: 1, eo: 0.3, mo: 0.7, brow: 0.4, smile: 0, lx: 0, ly: -0.5},
} satisfies Record<string, Pose>;

/** Final pose at action time tau: legs run during each `runs` window [from, to] (the keyed arms keep the sword), plus breathing and blinks. */
export function fighterPose(P: Tracks, tau: number, o: {runs?: [number, number][]; cadence?: number; idle?: number; blinkEvery?: number; seed?: number; pant?: [number, number]} = {}) {
  const p = P.pose(tau);
  for (const [ra, rb] of o.runs ?? []) {
    const u = smooth(seg(tau, ra - 0.05, ra + 0.04)) * (1 - smooth(seg(tau, rb - 0.03, rb + 0.05)));
    if (u <= 0) continue;
    const r = runPose(tau * (o.cadence ?? 2.6));
    for (const k of ['hy', 'lfx', 'lfy', 'rfx', 'rfy', 'kn', 'sq']) p[k] = lerp(p[k], r[k], u);
    p.lean = lerp(p.lean, 0.42, u);
  }
  if (p.rot > -0.5) {
    const k = o.idle ?? 0.4, br = Math.sin(tau * 2.6 + (o.seed ?? 0));
    p.hy += 2.5 * k * br; p.lfy += 2.5 * k * br; p.rfy += 2.5 * k * br; p.tilt += 0.025 * k * Math.sin(tau * 1.7);
    const every = o.blinkEvery ?? 2.7, ph = (tau + 1.3 + (o.seed ?? 0)) % every;
    if (ph < 0.12 && p.eo > 0.3 && p.eo < 1.5) p.eo = 0.1;
  }
  if (o.pant && tau >= o.pant[0]) { const u = smooth(seg(tau, o.pant[0], o.pant[0] + 0.4)) * (o.pant[1] ?? 1), w = Math.sin(tau * 11); p.hy += 5 * u * w; p.lean += 0.03 * u * w; p.mo = Math.max(p.mo, 0.45 + 0.25 * u * w); }
  return p;
}

// ---------------------------------------------------------------- sword ----------------------------------------------------------------
export const SWORD_LEN = 172;
/** A straight sword along +x from the fist (0,0): handle behind the fist, gold guard, steel blade. glint 0..1 runs a highlight down the blade. */
export const Sword: React.FC<{len?: number; glint?: number; steel?: string; grip?: string}> = ({len = SWORD_LEN, glint = -1, steel = '#e9eef6', grip = '#3a2a2a'}) => {
  const b0 = 16, w = 9;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <rect x={-30} y={-6.5} width={44} height={13} rx={5} fill={grip} stroke={INK} strokeWidth={4} />
      <circle cx={-32} cy={0} r={7} fill="#e0b443" stroke={INK} strokeWidth={4} />
      <path d={`M${b0} ${-w} L${len - 26} ${-w} L${len} 0 L${len - 26} ${w} L${b0} ${w} Z`} fill={steel} stroke={INK} strokeWidth={5} />
      <path d={`M${b0 + 6} 0 L${len - 30} 0`} stroke="#aab6c8" strokeWidth={3} />
      <rect x={b0 - 7} y={-21} width={11} height={42} rx={4} fill="#e0b443" stroke={INK} strokeWidth={4.5} />
      {glint >= 0 && glint <= 1 && <g opacity={Math.sin(glint * Math.PI)}><path d={`M${lerp(b0, len - 20, glint) - 18} ${-w + 2} L${lerp(b0, len - 20, glint) + 8} ${w - 2}`} stroke="#fff" strokeWidth={6} /><circle cx={lerp(b0, len - 20, glint)} cy={-2} r={7} fill="#fff" /></g>}
    </g>
  );
};

type Pt = [number, number];
const W = (p: Pose, dir: number, x: number, y: number): Pt => [p.px + dir * FSCALE * x, FGROUND + FSCALE * y];
/** cos of the spin: the fighter is drawn squeezed by this sideways (a 2.5D turn); negative = seen from the back */
export const spinScale = (p: Pose) => Math.cos(p.spin ?? 0);
/** Hand, blade middle and tip of a fighter's sword in world coordinates (dir 1 faces right, -1 left). */
export const swordAt = (p: Pose, dir: number, len = SWORD_LEN) => {
  const R = rig(p, 0), s = dir * spinScale(p), f = Math.atan2(R.bh[1] - R.be[1], R.bh[0] - R.be[0]) + ((p.grip ?? 0) * Math.PI) / 180;
  const at = (l: number) => W(p, s, R.bh[0] + l * Math.cos(f), R.bh[1] + l * Math.sin(f));
  return {hand: at(0), base: at(18), mid: at(len * 0.55), tip: at(len), ang: Math.atan2(at(len)[1] - at(0)[1], at(len)[0] - at(0)[0])};
};
/** Centre of the head in world coordinates (eyes are about 15 px above it). */
export const headAt = (p: Pose, dir: number): Pt => { const R = rig(p, 0); return W(p, dir * spinScale(p), R.head[0], R.head[1]); };
export const hipAt = (p: Pose, dir: number): Pt => { const R = rig(p, 0); return W(p, dir * spinScale(p), R.hip[0], R.hip[1]); };

/** Where two blades cross; if they do not, the midpoint of their closest points (sampled). */
export const bladeHit = (a: {base: Pt; tip: Pt}, b: {base: Pt; tip: Pt}): Pt => {
  let best: [number, Pt] = [1e9, a.tip];
  for (let i = 0; i <= 16; i++) for (let j = 0; j <= 16; j++) {
    const p: Pt = [lerp(a.base[0], a.tip[0], i / 16), lerp(a.base[1], a.tip[1], i / 16)], q: Pt = [lerp(b.base[0], b.tip[0], j / 16), lerp(b.base[1], b.tip[1], j / 16)];
    const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]];
  }
  return best[1];
};

/** A stickman fighter. pose comes from fighterPose (keyed facing right); dir -1 mirrors him; his spin squeezes him sideways. */
export const Fighter: React.FC<{p: Pose; t: number; dir: number; outfit?: Outfit; glint?: number; sword?: boolean; mouth?: number}> = ({p, t, dir, outfit, glint, sword = true, mouth = 0}) => {
  const s = dir * spinScale(p), sx = Math.abs(s) < 0.06 ? 0.06 * Math.sign(s || 1) : s;
  return (
    <g transform={`translate(${p.px} 0) scale(${sx} 1) translate(${-p.px} 0)`}>
      <Stickman p={p} t={t} ground={FGROUND} scale={FSCALE} outfit={outfit} mouth={mouth} handB={sword ? <g transform={`rotate(${p.grip ?? 0})`}><Sword glint={glint} /></g> : undefined} />
    </g>
  );
};

// ---------------------------------------------------------------- effects (world) ----------------------------------------------------------------
/** Smear behind a fast blade: a white swath from the blade's inner third to its tip over the last `span` of action time, with an ink edge on the
 *  outside. Draws nothing while the tip moves less than `min` px over the span. */
export const Trail: React.FC<{at: (tau: number) => {hand: Pt; tip: Pt}; tau: number; span?: number; n?: number; min?: number; tint?: string}> = ({at, tau, span = 0.09, n = 10, min = 70, tint = '#bfe3ff'}) => {
  const S = Array.from({length: n + 1}, (_, i) => at(tau - (span * i) / n));
  let len = 0; for (let i = 1; i <= n; i++) len += Math.hypot(S[i].tip[0] - S[i - 1].tip[0], S[i].tip[1] - S[i - 1].tip[1]);
  if (len < min) return null;
  const inner = S.map((s) => [lerp(s.hand[0], s.tip[0], 0.38), lerp(s.hand[1], s.tip[1], 0.38)] as Pt);
  const k = clamp((len - min) / 140);
  return (
    <g>
      {S.slice(1).map((s, i) => {
        const a = S[i], q = `${a.tip[0]},${a.tip[1]} ${s.tip[0]},${s.tip[1]} ${inner[i + 1][0]},${inner[i + 1][1]} ${inner[i][0]},${inner[i][1]}`;
        return <polygon key={i} points={q} fill={i < 2 ? '#fff' : tint} opacity={k * 0.92 * (1 - i / n) ** 1.2} stroke="none" />;
      })}
      <path d={'M' + S.map((s) => `${s.tip[0]} ${s.tip[1]}`).join(' L')} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.75 * k} />
    </g>
  );
};

/** Clash sparks at (x, y) starting at action time `at`: a star flash, a shock ring and n streaks that fly out and fall. size scales it all. */
export const Sparks: React.FC<{tau: number; at: number; x: number; y: number; n?: number; seed?: string; size?: number; dir?: number}> = ({tau, at, x, y, n = 22, seed = 's', size = 1, dir = 0}) => {
  const u = tau - at; if (u < 0 || u > 0.7) return null;
  const fl = u < 0.1 ? 1 - u / 0.1 : 0, star = (r: number) => Array.from({length: 16}, (_, i) => { const a = (i * Math.PI) / 8 + rnd(seed + 'r', 0, 0.4), rr = (i % 2 ? 0.28 : 1) * r * (0.7 + 0.3 * rnd(seed + i)); return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`; }).join(' ');
  return (
    <g>
      {u < 0.24 && <circle cx={x} cy={y} r={size * (40 + 520 * Math.sqrt(u))} fill="none" stroke="#fff" strokeWidth={size * 14 * (1 - u / 0.24)} opacity={0.8 * (1 - u / 0.24)} />}
      {fl > 0 && <polygon points={star(size * 190 * (0.6 + 0.4 * fl))} fill="#fff7c2" stroke={INK} strokeWidth={6} strokeLinejoin="round" opacity={fl} />}
      {fl > 0 && <circle cx={x} cy={y} r={size * 46 * fl} fill="#fff" />}
      {Array.from({length: n}).map((_, i) => {
        const a = rnd(seed + 'a' + i, -Math.PI, Math.PI) + dir * 0.6, v = size * rnd(seed + 'v' + i, 700, 1700), life = rnd(seed + 'l' + i, 0.3, 0.7);
        if (u > life) return null;
        const px = x + Math.cos(a) * v * u, py = y + Math.sin(a) * v * u + 0.5 * 2600 * u * u;
        const vx = Math.cos(a) * v, vy = Math.sin(a) * v + 2600 * u, sp = Math.hypot(vx, vy), L = clamp(sp * 0.045, 10, 80) * size;
        return <line key={i} x1={px} y1={py} x2={px - (vx / sp) * L} y2={py - (vy / sp) * L} stroke={i % 3 ? '#ffd23f' : '#fff'} strokeWidth={size * (i % 4 ? 6 : 9)} strokeLinecap="round" opacity={1 - u / life} />;
      })}
    </g>
  );
};

/** Little drops of sweat flicked off a head at action time `at`. */
export const Sweat: React.FC<{tau: number; at: number; x: number; y: number; seed?: string; dir?: number}> = ({tau, at, x, y, seed = 'w', dir = 1}) => {
  const u = tau - at; if (u < 0 || u > 0.6) return null;
  return <g>{[0, 1, 2, 3].map((i) => { const a = -Math.PI / 2 + dir * rnd(seed + i, 0.3, 1.3), v = rnd(seed + 'v' + i, 380, 700), px = x + Math.cos(a) * v * u, py = y + Math.sin(a) * v * u + 1300 * u * u;
    return <path key={i} d={`M${px} ${py - 16} Q${px + 10} ${py} ${px} ${py + 8} Q${px - 10} ${py} ${px} ${py - 16}Z`} fill="#8fd3ff" stroke={INK} strokeWidth={3} opacity={1 - u / 0.6} />; })}</g>;
};

// ---------------------------------------------------------------- effects (screen) ----------------------------------------------------------------
/** Manga speed lines rushing towards (cx, cy) on screen, redrawn every frame, from `a` to `b` (real time). */
export const FocusLines: React.FC<{t: number; a: number; b: number; cx?: number; cy?: number; n?: number; color?: string; inner?: number}> = ({t, a, b, cx = 540, cy = 960, n = 46, color = '#fff', inner = 330}) => {
  if (t < a || t >= b) return null;
  const f = Math.floor(t * 30), k = 1 - seg(t, b - 0.12, b);
  return (
    <g opacity={0.85 * k}>
      {Array.from({length: n}).map((_, i) => {
        const ang = (i / n) * Math.PI * 2 + rnd(`fl${f}${i}`, -0.05, 0.05), r0 = inner * rnd(`fr${f}${i}`, 0.9, 1.5), w = rnd(`fw${f}${i}`, 0.008, 0.022);
        const p = (r: number, d: number): string => `${cx + Math.cos(ang + d) * r},${cy + Math.sin(ang + d) * r}`;
        return <polygon key={i} points={`${p(r0, 0)} ${p(2400, -w)} ${p(2400, w)}`} fill={color} />;
      })}
    </g>
  );
};

// ---------------------------------------------------------------- camera ----------------------------------------------------------------
export type Cam = {x: number; y: number; z: number; r?: number};
export type FTrans = 'cut' | 'whipL' | 'whipR' | 'whipU' | 'whipD' | 'zoom' | 'spin' | 'fade';
/** One camera shot from a to b (real seconds). cam(t) says where it looks. punches: [time, zoom factor, world point to punch towards] (crisp, like a
 *  camera click: they add no blur). mb scales the motion blur of this shot (0.5 for a camera riding a blade). */
export type FShot = {a: number; b: number; cam: (t: number) => Cam; inT?: FTrans; look?: string; punches?: [number, number, Pt?][]; photo?: [number, number]; mb?: number};
type View = Cam & {r: number; dx: number; dy: number};
const TI = 0.13, TO = 0.09;   // short: fight shots last 0.4 to 0.6 s, and the action has to stay readable

/** Camera of shot i at time t, with its punches and the transition offsets at its two ends. */
const viewOf = (shots: FShot[], i: number, t: number, tp = t): View => {
  const s = shots[i], c = s.cam(t), v: View = {x: c.x, y: c.y, z: c.z, r: c.r ?? 0, dx: 0, dy: 0};
  for (const [pt, pz, at] of s.punches ?? []) if (tp >= pt) { const k = clamp((tp - pt) / 0.06); v.z *= lerp(1, pz, k); if (at) { v.x = lerp(v.x, at[0], 0.6 * k); v.y = lerp(v.y, at[1], 0.6 * k); } }
  const io = (type: FTrans | undefined, k: number, side: 1 | -1) => {   // side 1 = arriving (k 0 -> 1 after the cut), -1 = leaving (k 0 -> 1 up to the cut)
    const p = side > 0 ? (1 - k) ** 3 : k ** 3;
    if (type === 'whipR') v.dx += -side * 1100 * p; else if (type === 'whipL') v.dx += side * 1100 * p;
    else if (type === 'whipU') v.dy += side * 1500 * p; else if (type === 'whipD') v.dy += -side * 1500 * p;
    else if (type === 'zoom') v.z *= side > 0 ? 1 + 1.2 * p : 1 + 1.8 * p;
    else if (type === 'spin') { v.r += side * 75 * p; v.z *= 1 + 0.3 * p; }
  };
  if (t < s.a + TI) io(s.inT, (t - s.a) / TI, 1);
  const nx = shots[i + 1];
  if (nx && t > s.b - TO && nx.inT && nx.inT !== 'cut' && nx.inT !== 'fade') io(nx.inT, (t - (s.b - TO)) / TO, -1);
  return v;
};
const camT = (v: View) => `translate(${540 + v.dx} ${960 + v.dy}) rotate(${v.r}) scale(${v.z}) translate(${-v.x} ${-v.y})`;
/** Screen position of world point w under view v. */
const toScreen = (v: View, w: Pt): Pt => { const a = (v.r * Math.PI) / 180, X = (w[0] - v.x) * v.z, Y = (w[1] - v.y) * v.z; return [540 + v.dx + X * Math.cos(a) - Y * Math.sin(a), 960 + v.dy + X * Math.sin(a) + Y * Math.cos(a)]; };
export const shotAt = (shots: FShot[], t: number) => { for (let i = shots.length - 1; i >= 0; i--) if (t >= shots[i].a) return t < shots[i].b ? i : -1; return -1; };
export const FLOOKS: Record<string, string> = {
  pop: 'contrast(1.08) saturate(1.2)',
  lead: 'grayscale(0.7) contrast(1.15) brightness(0.78)',
  slow: 'saturate(0.55) contrast(1.12) brightness(0.92) hue-rotate(-8deg)',
  bw: 'grayscale(1) contrast(1.4) brightness(0.95)',
  hot: 'contrast(1.18) saturate(1.45) brightness(1.02)',
};

/**
 * Draws world(t, view) through the shot list. Motion blur comes from how fast the camera moves on screen (direction-correct, via a rotated blur),
 * plus a little all-round blur for fast zooms and rolls. impacts: real times of single inverted 'impact frames' (2 frames each). rgb(t): colour split px.
 * photo: [from, to] on a shot freezes it as a tilted snapshot with a white border (the world must also be frozen in action time for that span).
 */
export const FightFrame: React.FC<{t: number; shots: FShot[]; world: (t: number, v: Cam) => React.ReactNode; impacts?: number[]; rgb?: (t: number) => number; blur?: number}> = ({t, shots, world, impacts = [], rgb = () => 0, blur = 1}) => {
  const i = shotAt(shots, t); if (i < 0) return null;
  const s = shots[i], v = viewOf(shots, i, t), vp = viewOf(shots, i, Math.max(s.a, t - 1 / 30), t);
  const c: Pt = [v.x, v.y], now = toScreen(v, c), was = toScreen(vp, c), d = Math.hypot(now[0] - was[0], now[1] - was[1]);
  const phi = (Math.atan2(now[1] - was[1], now[0] - was[0]) * 180) / Math.PI;
  const mb = blur * (s.mb ?? 1), along = Math.min(24, d * 0.22) * mb, iso = Math.min(5, Math.abs(Math.log(v.z / vp.z)) * 90 + Math.abs(v.r - vp.r) * 0.6) * mb;
  const split = rgb(t), fx = along > 0.6 || iso > 0.6 || split > 0.6;
  const inv = impacts.some((h) => t >= h && t < h + 2 / 30);
  const photo = s.photo && t >= s.photo[0] && t < s.photo[1];
  const fade = s.inT === 'fade' ? seg(t, s.a, s.a + 0.35) : 1;
  const filt = `${FLOOKS[s.look ?? 'pop'] ?? s.look}${inv ? ' invert(1) grayscale(1) contrast(2.2)' : ''}${photo ? ' grayscale(1) contrast(1.3)' : ''}`;
  const id = `ff${i}`;
  const body = <g transform={camT(v)}>{world(t, v)}</g>;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{filter: filt, opacity: fade}}>
        <svg viewBox="0 0 1080 1920" width="100%" height="100%">
          {fx && (
            <defs>
              <filter id={id} filterUnits="userSpaceOnUse" x={-700} y={-300} width={2480} height={2520} colorInterpolationFilters="sRGB">
                <feGaussianBlur in="SourceGraphic" stdDeviation={`${along + iso} ${iso}`} result="b" />
                <feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" /><feOffset in="r" dx={-split} dy={0} result="r2" />
                <feColorMatrix in="b" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
                <feColorMatrix in="b" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="bl" /><feOffset in="bl" dx={split} dy={0} result="b2" />
                <feBlend in="r2" in2="g" mode="screen" result="rg" /><feBlend in="rg" in2="b2" mode="screen" />
              </filter>
            </defs>
          )}
          {photo ? (
            <g>
              <rect x={-200} y={-200} width={1480} height={2320} fill="#121216" />
              <g transform="translate(540 930) rotate(-4) scale(0.84) translate(-540 -960)">
                <rect x={-34} y={-34} width={1148} height={2060} fill="#f6f3ea" stroke={INK} strokeWidth={8} />
                <svg x={0} y={0} width={1080} height={1920} viewBox="0 0 1080 1920" overflow="hidden">{body}</svg>
              </g>
            </g>
          ) : fx ? (
            <g transform={`rotate(${phi} 540 960)`}><g filter={`url(#${id})`}><g transform={`rotate(${-phi} 540 960)`}>{body}</g></g></g>
          ) : body}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Camera helpers. follow: a camera that looks at a moving world point with zoom z (and optional roll), with operator lag: it averages the target
 *  over the last `lag` seconds, so a camera riding a sword swings with it instead of jittering (and the motion blur stays readable). */
export const follow = (pt: (t: number) => Pt, z: number | ((t: number) => number), r: number | ((t: number) => number) = 0, off: Pt = [0, 0], lag = 0.14) => (t: number): Cam => {
  let x = 0, y = 0, rr = 0, wsum = 0;
  for (let i = 0; i < 8; i++) { const s = t - (lag * i) / 7, w = 1 - i / 9, p = pt(s); x += p[0] * w; y += p[1] * w; rr += (typeof r === 'number' ? r : r(s)) * w; wsum += w; }
  return {x: x / wsum + off[0], y: y / wsum + off[1], z: typeof z === 'number' ? z : z(t), r: rr / wsum};
};
export const mixPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
/** Ease from a to b over [t0, t1] (cubic in-out); 'in' accelerates (for the push into a drop), 'out' decelerates. */
export const ramp = (t: number, t0: number, t1: number, a: number, b: number, e: 'io' | 'in' | 'out' = 'io') => { const u = seg(t, t0, t1), k = e === 'in' ? u ** 3 : e === 'out' ? 1 - (1 - u) ** 3 : smooth(u); return a + (b - a) * k; };
