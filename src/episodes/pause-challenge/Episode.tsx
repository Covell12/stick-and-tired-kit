import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {clamp, eout, lerp, Pose, seg, smooth, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {INK, Stickman} from '../../kit/Stickman';
import {GROUND, QuizStage, Rays, Street} from '../../kit/backgrounds';
import {camTransform, Dust, Float, Pop, Sfx, shake, Wipe, Zzz} from '../../kit/props';
import {BigStopwatch, ChallengeHead, ClockShop, FreeHat, hatSeat, SerifChip, SerifText} from '../../kit/pause';

// PAUSE THE VIDEO CHALLENGE (no voice, music only). Three rounds that get harder, each with one target frame that really is in the file:
//   round 1  a big stopwatch races, brakes into a crawl near ten, shows 10.00 on exactly one frame (frame 132), then races on
//   round 2  close-up on the host staring, eyes watering; he blinks on exactly one frame (frame BLINK) and never closes his eyes otherwise
//   round 3  his hat flutters down, he shuffles under it; it sits exactly on his head for one frame (frame CONTACT), then bounces off
// Then "Comment your best try", he lies down and sleeps, and the last frame wipes back into frame 0 so the Short loops.
// Look: full-colour ink. Round 1 in the new ClockShop set (warm wood, teal wallpaper, clocks that tick and slow down with the stopwatch),
// round 2 on the QuizStage (cyan accent), round 3 on the Street, end card on dark Rays. Lettering: Instrument Serif (music-only rule).
// Every number a stopwatch shows is computed from the integer frame number, so each frame's readout is exact (no float rounding).

export const FRAMES = 920;
const FPS = 30;
export const duration = FRAMES / FPS;
const T_END = (FRAMES - 1) / FPS;
export const CUT1 = 246, CUT2 = 490, CUT3 = 770;            // frames where rounds 2, 3 and the end card start
const C1 = CUT1 / FPS, C2 = CUT2 / FPS, C3 = CUT3 / FPS;
const LOOP_WIPE = T_END - 0.3;                               // wipe back into round 1; frames after it are drawn from frame 0's inputs

// ---------- round 1: the stopwatch, in whole hundredths per frame ----------
// 8 hundredths a frame (2.4x real time), brakes 7..2, crawls 1 a frame through 9.96 .. 10.05, speeds up 2..7, then 8 again.
const step1 = (f: number) => (f <= 121 ? 8 : f <= 127 ? [7, 6, 5, 4, 3, 2][f - 122] : f <= 137 ? 1 : f <= 143 ? [2, 3, 4, 5, 6, 7][f - 138] : 8);
export const H1: number[] = [0];
for (let f = 1; f < FRAMES; f++) H1.push(H1[f - 1] + step1(f));
export const TARGET1 = H1.indexOf(1000);                     // = 132; asserted below
if (TARGET1 !== 132 || H1.filter((h) => h === 1000).length !== 1) throw new Error('round 1: 10.00 must be on exactly one frame');
const T_SLOW0 = 121 / FPS, T_SLOW1 = 143 / FPS;               // the crawl, for the slow-motion dressing
// the clocks in the shop slow down with the crawl (their own time, integrated per frame)
const slowK = (t: number) => smooth(seg(t, T_SLOW0 - 0.15, T_SLOW0 + 0.1)) * (1 - smooth(seg(t, T_SLOW1 - 0.1, T_SLOW1 + 0.15)));
const CT: number[] = [0];
for (let f = 1; f < FRAMES; f++) CT.push(CT[f - 1] + (1 - 0.85 * slowK(f / FPS)) / FPS);
const SMACK = 4.82;

// ---------- rounds 2 and 3: a small stopwatch at real speed, also from the frame number ----------
const hundSince = (f: number, f0: number) => Math.floor(((f - f0) * 100) / FPS);
export const BLINK = CUT1 + 152;                             // the one closed-eye frame of round 2 (13.27 s)
export const CONTACT = CUT2 + 170;                           // the one hat-on-head frame of round 3 (22.0 s)
const TB = BLINK / FPS, TC = CONTACT / FPS;

// ---------- performance ----------
const S1 = 1.3, S2 = 1.55, S3 = 1.55;
const BACK_ARMS = {a1: -0.6, a2: 0.4, b1: 0.6, b2: -0.4};
// round 1: beside the stopwatch, leaning in towards it (he faces left)
const P1 = new Tracks();
P1.K(0, {px: 900, face: -0.85, lx: -1, lean: -0.2, tilt: 0.1, eo: 1.4, mo: 0.15, smile: 0.2, ...BACK_ARMS}, 'lin');
act.bounce(P1, 0.85, 2, 16);
P1.H(1.75, 'face', 'lx', 'lean', 'tilt', 'a1', 'a2', 'b1', 'b2', 'eo');
P1.K(2.05, {...POSE.pointLeft, face: 0.05, lx: 0, lean: 0, tilt: 0.06, eo: 1.3, mo: 0.35}); P1.H(2.65);
P1.K(2.95, {face: -0.85, lx: -1, lean: -0.24, tilt: 0.1, eo: 1.42, mo: 0.1, ...BACK_ARMS}, 'io');
P1.K(3.55, {...POSE.ohNo, face: -0.7, lx: -1, eo: 1.42, mo: 0.5, lean: -0.12}); P1.H(SMACK - 0.18);
P1.K(SMACK, {a1: -1.95, a2: -1.5, b1: 0.9, b2: 0.4, lean: -0.3, face: -0.9, mo: 0.7, eo: 1.3}, 'out');   // smacks the watch: too late
act.shock(P1, SMACK + 0.3, {face: -0.6}); act.doubleTake(P1, SMACK + 0.62, {face: 0.1, ly: 0, lx: 0});
P1.K(6.05, {...POSE.shrug, face: 0.1}); P1.H(6.75);
act.stomp(P1, 6.8);
P1.K(7.55, {...POSE.weary, ...POSE.lookCam, eo: 0.6});
// round 2: close-up stare. Eyes never close except on frame BLINK (alive() blinks are off, see pose2)
const P2 = new Tracks();
const R2 = (u: number) => C1 + u;
P2.K(C1, {px: 540, face: 0, lx: 0, ly: 0, lean: 0, tilt: 0, eo: 1.32, mo: 0, smile: 0.25, brow: 0, a1: -0.22, a2: -0.08, b1: 0.22, b2: 0.08, hy: 142, lfy: 142, rfy: 142, lfx: -32, rfx: 32, kn: 0, rot: 0}, 'lin');
P2.H(R2(1.9), 'eo', 'brow', 'tilt');
P2.K(R2(2.05), {eo: 0.62, brow: -1, tilt: 0.05}, 'io'); P2.H(R2(2.32), 'eo', 'brow', 'tilt'); P2.K(R2(2.45), {eo: 1.34, brow: 0, tilt: 0}, 'out');   // fake: a squint
P2.H(R2(3.2), 'lx', 'face'); P2.K(R2(3.35), {lx: -1, face: -0.12}, 'io'); P2.H(R2(3.6), 'lx', 'face'); P2.K(R2(3.75), {lx: 1, face: 0.12}, 'io'); P2.H(R2(3.95), 'lx', 'face'); P2.K(R2(4.1), {lx: 0, face: 0}, 'io');
P2.H(R2(4.3), 'eo', 'mo'); P2.K(R2(4.42), {eo: 0.5, mo: 0.2}, 'io'); P2.H(R2(4.56), 'eo', 'mo'); P2.K(R2(4.66), {eo: 1.36, mo: 0}, 'out');   // fake: half shut
P2.H(R2(5.6));
P2.K(R2(5.95), {eo: 0.9, mo: 0.65, smile: 1, tilt: 0.12, lean: 0.05, a1: -0.4, a2: -0.2}, 'io');                // breathes out
P2.K(R2(6.25), {b1: 1.15, b2: 3.25, tilt: 0.16, eo: 0.8}, 'io'); P2.K(R2(6.55), {b2: 3.5}, 'io'); P2.K(R2(6.85), {b2: 3.15}, 'io');   // wipes his eyes (they stay open)
P2.K(R2(7.2), {...POSE.shrug, face: 0, eo: 0.85, mo: 0.2, smile: 0.6, brow: 0}); P2.H(R2(7.9));
// round 3: hatless, looking up, shuffling under the falling hat
const P3 = new Tracks();
P3.K(C2, {px: 520, face: 0.25, lx: 0, ly: -1, tilt: -0.14, lean: 0, eo: 1.3, mo: 0.3, smile: 0.2, brow: 1, a1: -0.7, a2: -0.5, b1: 0.7, b2: 0.5, hy: 142, lfy: 142, rfy: 142, lfx: -32, rfx: 32, kn: 0, rot: 0}, 'lin');

// ---------- round 3: the hat ----------
// It flutters down swaying, then drops and spins in the last 0.6 s, sits exactly on his head on frame CONTACT, and bounces off to the left.
const SWAY = (tau: number) => 210 * smooth(seg(tau, 0.25, 0.8)), OMEGA = 2.25;
const vFall = (tau: number) => (tau < 4.4 ? lerp(1250, 32, smooth(seg(tau, 0.07, 0.3))) : lerp(32, 650, smooth(seg(tau, 4.4, 4.9))));
const NI = 2000, TAU_MAX = 6.5, YI: number[] = [0];     // fallen distance above the seat, integrated in tau
for (let i = 1; i <= NI; i++) { const a = ((i - 0.5) * TAU_MAX) / NI; YI.push(YI[i - 1] + (vFall(a) * TAU_MAX) / NI); }
const above = (tau: number) => { const x = clamp((tau / TAU_MAX) * NI, 0, NI), i = Math.min(NI - 1, Math.floor(x)); return YI[i] + (YI[i + 1] - YI[i]) * (x - i); };
const hatAboveX = (tau: number) => SWAY(tau) * Math.sin(OMEGA * tau);
// his walks follow the hat (computed from the hat path relative to where he will be at contact)
const PX_C = 560;
const followAt = (u: number) => clamp(PX_C + hatAboveX(TC - (C2 + u + 0.35)), 330, 720);
const WALKS3 = [[0.5, 0.6], [1.6, 0.6], [2.7, 0.6], [3.7, 0.6]];
WALKS3.forEach(([u, d]) => act.walkTo(P3, C2 + u, Math.round(followAt(u + d)), d));
act.walkTo(P3, C2 + 4.6, PX_C, 0.4);
P3.K(TC - 0.35, {face: 0, lx: 0, ly: -1, tilt: -0.16, a1: -1.05, a2: -0.7, b1: 1.05, b2: 0.7, hy: 134, lfy: 134, rfy: 134, eo: 1.3, mo: 0.45, brow: 1}, 'io');   // braces, arms out
P3.H(TC);
P3.K(TC + 0.12, {hy: 150, lfy: 146, rfy: 146, eo: 1.75, mo: 0.9, brow: 1, ly: 0, a1: -1.9, a2: -2.6, b1: 1.9, b2: 2.6}, 'out');   // boing: flinches
P3.K(TC + 0.45, {face: -0.85, lx: -1, ly: 0.3, hy: 142, lfy: 142, rfy: 142, tilt: 0.05, a1: -0.4, a2: -0.2, b1: 0.4, b2: 0.2, eo: 1.4, mo: 0.4}, 'io');   // watches it go
P3.H(TC + 1.05);
act.slump(P3, TC + 1.1);
P3.K(TC + 1.95, {...POSE.lookCam, ...POSE.weary, hy: 142, lfy: 142, rfy: 142, lean: 0, eo: 0.6, ly: 0}, 'io');
act.headShake(P3, TC + 2.5, 2);
// end card: lies down and sleeps
const P4 = new Tracks();
P4.K(C3, {px: 640, face: 0.2, ...POSE.weary, eo: 0.5, hy: 142, lfy: 142, rfy: 142, lfx: -32, rfx: 32, kn: 0, rot: 0, ly: 0, lx: 0, brow: 0}, 'lin');
act.sleep(P4, C3 + 0.55, 640);
const T_ASLEEP = C3 + 0.55 + 0.38;

// the hat's world transform at time t (round 3 and after)
const seatC = hatSeat(alive(P3, TC, {blinkEvery: 1e9}), GROUND, S3);
const FLOOR_Y = GROUND + 40 * S3, BOUNCE = {vx: -340, vy: 950, g: 3400, spin: -620};
const T_LAND = (BOUNCE.vy + Math.sqrt(BOUNCE.vy ** 2 + 2 * BOUNCE.g * (FLOOR_Y - seatC.y))) / BOUNCE.g;
const LAND_X = seatC.x + BOUNCE.vx * T_LAND, LAND_SPIN = BOUNCE.spin * T_LAND, REST_SPIN = -14 - seatC.ang + 360 * Math.round((LAND_SPIN + 14 + seatC.ang) / 360);
const hatAt = (t: number) => {
  if (t <= TC) {
    const tau = TC - t;
    return {x: seatC.x + hatAboveX(tau), y: seatC.y - above(tau), ang: seatC.ang, spin: 26 * Math.sin(OMEGA * tau + 0.6) * smooth(seg(tau, 0.25, 0.8)) + 620 * Math.min(tau, 0.3)};
  }
  const v = t - TC;
  if (v < T_LAND) return {x: seatC.x + BOUNCE.vx * v, y: seatC.y - BOUNCE.vy * v + 0.5 * BOUNCE.g * v * v, ang: seatC.ang, spin: BOUNCE.spin * v};
  const w = v - T_LAND;
  return {x: LAND_X - 60 * eout(seg(w, 0, 0.3)), y: FLOOR_Y - 46 * Math.abs(Math.sin(Math.PI * seg(w, 0, 0.28))) * (1 - seg(w, 0, 0.28)), ang: seatC.ang, spin: lerp(LAND_SPIN, REST_SPIN, eout(seg(w, 0, 0.3)))};
};
export const HAT_LAND = TC + T_LAND;

// poses per frame
const pose1 = (t: number) => {
  const p = alive(P1, t);
  const tr = slowK(t); p.tilt += 0.02 * tr * Math.sin(t * 70); p.px += 2.5 * tr * Math.sin(t * 83);   // trembles in the crawl
  return p;
};
const pose2 = (f: number, t: number) => {
  const p = alive(P2, t, {blinkEvery: 1e9});
  p.lx += 0.12 * Math.sin(t * 23) * (1 - seg(t, R2(5.5), R2(5.9)));                                       // eyes quiver with the effort
  p.tilt += 0.012 * Math.sin(t * 5.1);
  if (f === BLINK) p.eo = 0.1;                                                                              // THE blink
  else p.eo = Math.max(0.45, p.eo);                                                                         // never closed otherwise
  return p;
};
const pose3 = (t: number) => alive(P3, t, {blinkEvery: 1e9});
const pose4 = (t: number) => alive(P4, t);

// ---------- cameras (z, cx, cy) with a slow drift per scene ----------
const CAM = new Tracks({z: 1, cx: 540, cy: 960});
// round 1: frame 0 is already pulling out from the readout; follows him when he points; slow punch into the crawl; pans to the chip
CAM.K(0, {z: 1.14, cx: 560, cy: 860}, 'lin').K(1.5, {z: 1.0, cx: 540, cy: 960}, 'io').K(2.5, {z: 1.09, cx: 610, cy: 930}, 'io')
  .K(T_SLOW0 - 0.2, {z: 1.04, cx: 560, cy: 900}, 'io').K(T_SLOW0 + 0.05, {z: 1.17, cx: 565, cy: 810}, 'out').H(SMACK - 0.03)
  .K(SMACK + 0.2, {z: 1.0, cx: 600, cy: 960}, 'out').K(6.3, {z: 1.13, cx: 430, cy: 1080}, 'io').K(7.3, {z: 1.0, cx: 600, cy: 960}, 'io').K(C1 - 0.01, {z: 1.1, cx: 700, cy: 980}, 'in')
// round 2: close-up that creeps in until the blink, then pulls out for the chips
  .K(C1, {z: 1.62, cx: 540, cy: 880}, 'lin').K(TB - 0.6, {z: 1.9, cx: 540, cy: 870}, 'io').H(R2(5.6)).K(R2(6.3), {z: 1.12, cx: 540, cy: 930}, 'io').K(C2 - 0.01, {z: 1.08, cx: 540, cy: 940}, 'lin')
// round 3: a camera that follows him as he shuffles under the hat, punch-in on the contact, push in on the slump
  .K(C2, {z: 1.16, cx: 520, cy: 900}, 'lin');
WALKS3.forEach(([u, d]) => CAM.K(C2 + u + d + 0.15, {z: 1.16, cx: Math.round(followAt(u + d)), cy: 900}, 'io'));
CAM.K(TC - 0.7, {z: 1.14, cx: PX_C, cy: 900}, 'io').K(TC - 0.4, {z: 1.22, cx: PX_C, cy: 880}, 'out').H(TC + 0.15).K(TC + 0.6, {z: 1.0, cx: 480, cy: 960}, 'io')
  .K(TC + 1.5, {z: 1.2, cx: PX_C, cy: 960}, 'io').K(TC + 2.4, {z: 1.08, cx: 520, cy: 940}, 'io').K(C3 - 0.01, {z: 1.15, cx: 560, cy: 900}, 'lin')
// end card: pushes in slowly
  .K(C3, {z: 1.0, cx: 540, cy: 960}, 'lin').K(T_END, {z: 1.12, cx: 540, cy: 900}, 'io');
const SCENES = [0, C1, C2, C3, T_END + 1 / FPS];
const camAt = (t: number) => {
  const c = CAM.pose(t), si = Math.max(0, SCENES.findIndex((b) => b > t) - 1), sa = SCENES[si], sb = SCENES[si + 1] ?? T_END;
  const du = clamp((t - sa) / (sb - sa)), dk = si % 2 ? 1 - du : du;
  return {z: c.z * (1 + 0.04 * dk), cx: c.cx + (si % 2 ? -1 : 1) * 16 * (du - 0.5), cy: c.cy};
};
const IMPACTS: [number, number][] = [[SMACK, 16], [SMACK + 0.32, 8], [6.8 + 0.27, 10], [TC, 9], [HAT_LAND, 6], [T_ASLEEP, 8]];

// ---------- little drawings ----------
const DropShape: React.FC<{x: number; y: number; s: number; fill?: string; o?: number}> = ({x, y, s, fill = '#8fdcff', o = 1}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -16 Q11 0 9 7 A9 9 0 0 1 -9 7 Q-11 0 0 -16Z" fill={fill} stroke={INK} strokeWidth={3.5 / s} opacity={o} />
);
/** sweat and tears drawn in the head's own frame (from hatSeat: head centre and angle) */
const HeadFx: React.FC<{p: Pose; scale: number; t: number; sweat?: number; tears?: number}> = ({p, scale, t, sweat = 0, tears = 0}) => {
  const h = hatSeat(p, GROUND, scale), fx = p.face * 19;
  return (
    <g transform={`translate(${h.x} ${h.y}) scale(${scale}) rotate(${h.ang})`}>
      {Array.from({length: sweat}).map((_, i) => { const u = ((t * 0.9 + i * 0.47) % 1); return <DropShape key={'s' + i} x={(i % 2 ? 1 : -1) * (58 + 6 * u)} y={-30 + 70 * u * u} s={0.9} o={clamp(4 * (1 - u))} />; })}
      {tears > 0 && [-1, 1].map((sd) => Array.from({length: 2}).map((_, i) => {
        const u = (t * 0.7 + i / 2 + (sd > 0 ? 0.23 : 0)) % 1, k = clamp(tears * 2 - i);
        return k > 0 ? <DropShape key={sd + '-' + i} x={fx + sd * (40 + 6 * u)} y={10 + 55 * u} s={0.42 + 0.18 * k} o={k * clamp(5 * (1 - u))} /> : null;
      }))}
    </g>
  );
};
const SmallWatch: React.FC<{t: number; f: number; f0: number; at: number}> = ({t, f, f0, at}) => (
  <Pop t={t} at={at} x={880} y={1235}><Float t={t} seed={3} amp={4}><BigStopwatch r={105} hund={Math.max(0, hundSince(f, f0))} accent="#4fd1ff" /></Float></Pop>
);
const Chip: React.FC<{t: number; at: number; y: number; text: string; size?: number; x?: number; seed?: number}> = ({t, at, y, text, size = 58, x = 540, seed = 1}) => (
  <Pop t={t} at={at} x={x} y={y}><Float t={t} seed={seed} amp={5}><SerifChip text={text} size={size} /></Float></Pop>
);

// ---------- the frame ----------
export const PauseChallengeEpisode: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const tail = t >= LOOP_WIPE;                              // last 0.3 s: back in round 1, drawn as "just before frame 0"
  const scene = tail ? 0 : t < C1 ? 0 : t < C2 ? 1 : t < C3 ? 2 : 3;
  const t1 = tail ? 0 : t;                                  // round-1 inputs for the loop tail are frame 0's
  const f1 = tail ? 0 : f;
  const cam = camAt(tail ? 0 : t);
  const [sx, sy] = shake(t, IMPACTS);

  let world: React.ReactNode = null, overlay: React.ReactNode = null;
  if (scene === 0) {
    const p = pose1(t1), knock = t1 > SMACK ? 9 * Math.exp(-(t1 - SMACK) * 5) * Math.sin((t1 - SMACK) * 32) : 0;
    world = (
      <g>
        <ClockShop t={t1} ct={CT[f1]} cuckoo={[1.4]} />
        <g transform="translate(540 770)"><Float t={t1} seed={2} amp={3} rot={0.4}><BigStopwatch r={270} hund={H1[f1]} knock={knock} /></Float></g>
        <Stickman p={p} t={t1} ground={GROUND} scale={S1} />
        <HeadFx p={p} scale={S1} t={t1} sweat={2} />
        <Dust t={t1} at={6.8 + 0.27} x={p.px + 40} y={GROUND} dir={-1} />
      </g>
    );
    overlay = (
      <g>
        <ChallengeHead t={t1} at={-1} round={1} text="Pause it on exactly 10.00" />
        <Chip t={t1} at={6.0} y={1195} x={350} text="One frame is 33 ms" size={64} />
      </g>
    );
  } else if (scene === 1) {
    const p = pose2(f, t), u = t - C1;
    world = (
      <g>
        <QuizStage t={t} round={2} accent="#4fd1ff" podiumX={900} />
        <Stickman p={p} t={t} ground={GROUND} scale={S2} />
        <HeadFx p={p} scale={S2} t={t} sweat={u > 1.2 ? 2 : 1} tears={clamp((u - 2.2) / 2.2) * (1 - seg(u, 6.2, 6.6))} />
      </g>
    );
    overlay = (
      <g>
        <ChallengeHead t={t} at={C1 + 0.05} round={2} text="Pause it when he blinks" accent="#4fd1ff" />
        <SmallWatch t={t} f={f} f0={CUT1 + 3} at={C1 + 0.1} />
        <Chip t={t} at={R2(6.1)} y={480} text="Real blinks last 100 to 400 ms" size={52} />
        <Chip t={t} at={R2(6.6)} y={600} text="His lasted one frame" size={52} seed={4} />
      </g>
    );
  } else if (scene === 2) {
    const p = pose3(t), h = hatAt(t);
    world = (
      <g>
        <Street t={t} />
        <Stickman p={p} t={t} ground={GROUND} scale={S3} hat={false} />
        <HeadFx p={p} scale={S3} t={t} sweat={t < TC ? 2 : 0} />
        <FreeHat x={h.x} y={h.y} ang={h.ang} spin={h.spin} scale={S3} />
        <Dust t={t} at={HAT_LAND} x={LAND_X} y={GROUND} dir={1} />
      </g>
    );
    overlay = (
      <g>
        <ChallengeHead t={t} at={C2 + 0.05} round={3} text="Pause it with his hat on" accent="#ff8a5c" />
        <SmallWatch t={t} f={f} f0={CUT2 + 3} at={C2 + 0.1} />
        <Chip t={t} at={TC + 1.25} y={480} text="Reaction time is about 200 ms" size={54} />
      </g>
    );
  } else {
    const p = pose4(t);
    world = (
      <g>
        <Rays t={t * 5} color="#251d5c" color2="#4a3aa8" />
        <ellipse cx={540} cy={GROUND + 10} rx={470} ry={62} fill="#1f184c" />
        <Stickman p={p} t={t} ground={GROUND} scale={S3} hat={false} />
        <FreeHat x={575} y={GROUND + 62 + (t > T_ASLEEP ? 3 * Math.sin(t * 2.2) : 0)} ang={-8} scale={S3 * 0.9} />
        <Zzz t={t} at={T_ASLEEP + 0.4} x={p.px - 330} y={GROUND - 130} />
      </g>
    );
    overlay = (
      <g>
        <Pop t={t} at={C3 + 0.15} x={540} y={470}><Float t={t} seed={5} amp={5}><SerifText size={150}>Comment your</SerifText></Float></Pop>
        <Pop t={t} at={C3 + 0.32} x={540} y={630}><Float t={t} seed={6} amp={5}><SerifText size={150}>best try</SerifText></Float></Pop>
        <Pop t={t} at={C3 + 0.6} x={540} y={760}><SerifText size={54} italic fill="#ffd75e">@stickandtiredtv</SerifText></Pop>
        <Pop t={t} at={C3 + 0.9} x={820} y={1040}><Float t={t} seed={7} amp={4}><BigStopwatch r={110} hund={999} accent="#ffd75e" /></Float></Pop>
      </g>
    );
  }

  const music = (fr: number) => {
    const tt = fr / FPS;
    const duck = 1 - 0.55 * slowK(tt);
    return 0.62 * duck * clamp((T_END + 1 / FPS - tt) / 0.25);
  };
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <g transform={camTransform(cam.z, cam.cx, cam.cy, [sx, sy])}>
          <rect x={-300} y={-300} width={1680} height={2520} fill={INK} />
          {world}
        </g>
        {scene === 0 && slowK(t1) > 0.01 && <rect width={1080} height={1920} fill="url(#pcVig)" opacity={slowK(t1)} />}
        <defs><radialGradient id="pcVig" cx="0.5" cy="0.45" r="0.75"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.55" /></radialGradient></defs>
        {overlay}
        {[C1, C2, C3].map((k, i) => <Wipe key={k} t={t} at={k} color={['#4fd1ff', '#ff8a5c', '#ffd75e'][i]} />)}
        <Wipe t={t} at={LOOP_WIPE} color="#ffd75e" />
      </svg>
      <Audio src={staticFile('pause-challenge/music.wav')} volume={music} />
      {/* round 1: the stopwatch ticks on every whole second it passes */}
      {H1.slice(1, CUT1).map((h, i) => (Math.floor(h / 100) > Math.floor(H1[i] / 100) ? <Sfx key={'tk' + i} name="tick" at={(i + 1) / FPS} vol={0.28} /> : null))}
      <Sequence from={Math.round((T_SLOW0 - 0.15) * FPS)} durationInFrames={16} layout="none"><Audio src={staticFile('sfx/heartbeat.wav')} volume={0.8} /></Sequence>
      <Sfx name="thud" at={SMACK - 0.02} vol={0.8} />
      <Sfx name="huh" at={SMACK + 0.36} vol={0.5} />
      <Sfx name="pop" at={6.0} vol={0.45} />
      <Sfx name="thud" at={6.8 + 0.27} vol={0.55} />
      {[C1, C2, C3].map((k) => <Sfx key={'w' + k} name="whoosh" at={k - 0.17} vol={0.45} />)}
      <Sfx name="whoosh" at={LOOP_WIPE - 0.17} vol={0.45} />
      {/* round 2 */}
      <Sfx name="drumroll" at={R2(1.0)} vol={0.3} />
      <Sfx name="sigh" at={R2(5.85)} vol={0.6} />
      <Sfx name="pop" at={R2(6.1)} vol={0.45} />
      <Sfx name="pop" at={R2(6.6)} vol={0.4} />
      {/* round 3 */}
      {[...WALKS3, [4.6, 0.4]].map(([u, d]) => [0, 1, 2].map((k) => (k * 0.2 < d ? <Sfx key={'st' + u + k} name={k % 2 ? 'step2' : 'step'} at={C2 + u + 0.1 + k * 0.2} vol={0.35} /> : null)))}
      <Sfx name="whoosh_down" at={TC - 0.4} vol={0.35} />
      <Sfx name="boing" at={TC} vol={0.7} />
      <Sfx name="thud" at={HAT_LAND} vol={0.55} />
      <Sfx name="pop" at={TC + 1.25} vol={0.45} />
      {/* end card */}
      <Sfx name="bell" at={C3 + 0.15} vol={0.25} />
      <Sfx name="slide_down" at={C3 + 0.55} vol={0.25} />
      <Sfx name="thud" at={T_ASLEEP} vol={0.5} />
      <Sfx name="snore" at={T_ASLEEP + 0.6} vol={0.3} />
    </AbsoluteFill>
  );
};
