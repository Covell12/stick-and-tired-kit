import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, DEF, ein, eout, lerp, Pose, seg, smooth} from '../../kit/anim';
import {Stickman} from '../../kit/Stickman';
import {shake, Sfx} from '../../kit/props';
import {Grain} from '../../kit/EditFx';
import {SERIF} from '../../kit/EditRun';
import {BF, brightness, Cam, CarpetStain, CeilDoor, Doorway, dying, flicker, Lighting, Room, RoomSpec, Spill, Vent, View, WetStain} from '../../kit/backrooms';

// LOOP (no voice, music only): the host is stuck in the Backrooms. Camera behind him at eye level, handheld. Three rooms that repeat with
// wrong details (the same wet stain every time, a door on the ceiling), lights failing one by one, footsteps speeding up, a heartbeat; a
// corridor that is too long, an EXIT sign, he runs and bursts through the door into the corridor he started in: the last frame IS frame 0.
// Look: our own fake-3D Backrooms set (src/kit/backrooms.tsx) in sickly yellow, film grain, scanlines and tape tears at the hits.
// Music in the file: Kevin MacLeod, "Impact Prelude" (CC BY 3.0), 30.0 s to 52.5 s of the track, its last 0.6 s crossfaded into the
// 0.6 s before 30.0 s so the sound loops too (public/backrooms-loop/music.wav). The track's hits every 6 s land on the cuts.
//
// How the loop closes: the EXIT door at world z = 0 is the back wall of room A (the first room). After he crosses it, the camera follows him
// through and room A is drawn with room time tau = t - T_END, so at the last frame (t = T_END) every input equals frame 0's: his position,
// his gait phase, the camera sway, the flicker and the text.

export const FRAMES = 675;
const FPS = 30;
export const T_END = (FRAMES - 1) / FPS;
export const duration = FRAMES / FPS;

// ---------- times (s); music hits at 0.03, 6.03, 12.03, 18.04, 20.3 ----------
const CUT_AB = 6.03, CUT_BC = 12.03, CUT_CD = 15.7, SPOT = 16.05, RUN0 = 16.45, SNAP = 18.04, HIT = 20.3, WALK = 21.0;
const STRETCH0 = 16.55;

// ---------- his speed (m/s) and the integrals ----------
const vel = (t: number) => {
  if (t < CUT_AB) return 1.0;
  if (t < CUT_BC) {
    const b = t - CUT_AB;
    if (b < 2.3) return 1.0;
    if (b < 2.65) return lerp(1.0, 0.1, smooth(seg(b, 2.3, 2.65)));
    if (b < 3.7) return 0.1;
    return lerp(0.1, 1.3, smooth(seg(b, 3.7, 4.1)));
  }
  if (t < CUT_CD) return 1.6;
  if (t < SPOT + 0.05) return lerp(1.6, 0, smooth(seg(t, CUT_CD, SPOT + 0.05)));
  if (t < RUN0) return 0;
  if (t < HIT) return lerp(0, 3.6, smooth(seg(t, RUN0, RUN0 + 0.45)));
  if (t < WALK) return lerp(3.6, 1.0, smooth(seg(t, HIT, WALK)));
  return 1.0;
};
const stride = (v: number) => 0.75 + 0.45 * smooth(seg(v, 1.0, 3.6));
const runAmt = (v: number) => smooth(seg(v, 1.3, 3.4));
const DT = 1 / 600, NT = Math.ceil((T_END + 0.5) / DT);
const IZ = new Float64Array(NT + 1), IP = new Float64Array(NT + 1);   // integral of speed, integral of gait rate
for (let i = 0; i < NT; i++) { const v = vel((i + 0.5) * DT); IZ[i + 1] = IZ[i] + v * DT; IP[i + 1] = IP[i] + (v / (2 * stride(v))) * DT; }
const at = (A: Float64Array, t: number) => { const x = clamp(t / DT, 0, NT), i = Math.min(NT - 1, Math.floor(x)); return A[i] + (A[i + 1] - A[i]) * (x - i); };
const H0 = at(IZ, T_END) - at(IZ, HIT);   // his z in room A at frame 0 (the door is at z = 0)
const PH0 = 0.23;                          // gait phase at frame 0: left foot in the air (mid-step)
const GAP = 2.6;

/** which room and his z in that room's coordinates */
const roomOf = (t: number) => (t < CUT_AB ? 'A' : t < CUT_BC ? 'B' : t < CUT_CD ? 'C' : 'D');
const zHim = (t: number) => {
  const r = roomOf(t);
  if (r === 'A') return H0 + at(IZ, t) - at(IZ, 0);
  if (r === 'B') return 3.0 + at(IZ, t) - at(IZ, CUT_AB);
  if (r === 'C') return 3.0 + at(IZ, t) - at(IZ, CUT_BC);
  return at(IZ, t) - at(IZ, HIT);
};
const phase = (t: number) => (t < CUT_CD ? PH0 + at(IP, t) : PH0 + at(IP, t) - at(IP, T_END));
/** loop time for everything periodic: frame 0 and the last frame share it */
const loopT = (t: number) => (t < CUT_CD ? t : t - T_END);

// ---------- rooms ----------
const LZ = [1.2, 3.6, 6.0, 8.4, 10.8, 13.2];
const LZ_D = [-15.6, -13.2, -10.8, -8.4, -6.0, -3.6, -1.2];
const DOOR = {x0: -0.6, x1: 0.5, h: 2.1};
const SPEC: Record<string, RoomSpec> = {
  A: {z0: 0, z1: 13.5, lightZ: LZ, openings: [{side: 1, z0: 8.9, z1: 10.4}]},
  B: {z0: 0, z1: 13.5, lightZ: LZ, openings: [{side: -1, z0: 9.0, z1: 10.5}]},
  C: {z0: 0, z1: 14.0, lightZ: LZ, openings: [{side: 1, z0: 8.6, z1: 10.1, lit: 1.05}]},
  D: {z0: -16.8, z1: 0, lightZ: LZ_D, openings: [{side: -1, z0: -16.4, z1: -14.9, lit: 0.5}]},
};
const doorOpen = (t: number) => (t < HIT - 0.12 ? 0 : Math.min(1.04, 1.04 * eout(seg(t, HIT - 0.12, HIT + 0.3))) - 0.04 * smooth(seg(t, HIT + 0.3, HIT + 0.6)));
const exitOn = (t: number) => (t < SNAP ? 1 : flicker(t, 21, 0.35) > 0.5 ? 1 : 0.2);
const lightA = (ta: number): Lighting => ({amb: 0.42, lights: LZ.map((z, i) => ({z, on: i === 1 ? flicker(ta, 7, 0.45) : i === 4 ? flicker(ta, 2, 0.12) : 1}))});
const lightB = (tb: number): Lighting => ({amb: 0.36, lights: LZ.map((z, i) => ({z, on: i === 2 ? dying(tb, 3.35, 5) : i === 3 ? flicker(tb, 9, 0.3) : 1}))});
const lightC = (tc: number): Lighting => ({amb: 0.28, lights: LZ.map((z, i) => ({z, on: i === 5 ? dying(tc, 0.9, 1) : i === 4 ? dying(tc, 1.55, 2) : i === 3 ? dying(tc, 2.2, 3) : i === 2 ? dying(tc, 2.85, 4) : i === 1 ? flicker(tc, 6, 0.4) : 1}))});
const lightD = (t: number): Lighting => {
  const open = doorOpen(t);
  return {
    amb: 0.15,
    lights: LZ_D.map((z, i) => ({z, on: i === 0 ? 0.9 * flicker(t, 11, 0.3) : i === 2 ? 0.85 * flicker(t, 12, 0.55) : i === 5 ? 0.7 * flicker(t, 13, 0.45) : 0})),
    red: {z: -0.5, k: 0.42 * exitOn(t)},
    spill: open > 0 ? {z: -0.4, k: 0.95 * Math.min(1, open)} : undefined,
  };
};

const DecalsA: React.FC<{v: View; L: Lighting}> = ({v, L}) => (<><CarpetStain v={v} L={L} x={0.6} z={5.2} /><Doorway v={v} L={L} side={-1} z={4.6} /><WetStain v={v} L={L} side={1} z={6.5} /><Vent v={v} L={L} side={-1} z={9.8} /></>);
const DecalsB: React.FC<{v: View; L: Lighting}> = ({v, L}) => (<><CarpetStain v={v} L={L} x={0.6} z={5.2} /><Doorway v={v} L={L} side={-1} z={4.6} /><WetStain v={v} L={L} side={1} z={6.5} /><Doorway v={v} L={L} side={1} z={10.6} /></>);
const DecalsC: React.FC<{v: View; L: Lighting}> = ({v, L}) => (<><CarpetStain v={v} L={L} x={0.6} z={5.2} /><Doorway v={v} L={L} side={-1} z={3.4} /><WetStain v={v} L={L} side={1} z={6.5} /><CeilDoor v={v} L={L} x={-0.05} z={5.0} /><Vent v={v} L={L} side={-1} z={11.6} /></>);
const DecalsD: React.FC<{v: View; L: Lighting; open: number}> = ({v, L, open}) => (<><Doorway v={v} L={L} side={-1} z={-11.2} /><Doorway v={v} L={L} side={1} z={-7.4} /><Doorway v={v} L={L} side={-1} z={-4.6} /><CarpetStain v={v} L={L} x={-0.4} z={-9} seed={3} /><WetStain v={v} L={L} side={1} z={-12.5} /><Spill v={v} x0={DOOR.x0} x1={DOOR.x1} z={0} k={open} /></>);

const RoomA: React.FC<{v: View; ta: number}> = ({v, ta}) => { const L = lightA(ta); return <g><Room v={v} spec={SPEC.A} L={L} /><DecalsA v={v} L={L} /></g>; };

// ---------- camera ----------
const turnYaw = (t: number) => {
  const out = (a: number, cut: number) => 0.3 * smooth(seg(t, a, cut - 0.18)) + 1.0 * ein(seg(t, cut - 0.18, cut));
  const inn = (cut: number) => -0.85 * (1 - eout(seg(t, cut, cut + 0.32)));
  const r = roomOf(t);
  if (r === 'A') return out(5.35, CUT_AB);
  if (r === 'B') return inn(CUT_AB) - out(CUT_BC - 0.7, CUT_BC);
  if (r === 'C') return -inn(CUT_BC) + out(CUT_CD - 0.62, CUT_CD);
  return inn(CUT_CD);
};
const swayAmp = (t: number) => {
  const r = roomOf(t), v = vel(t);
  if (r === 'A' || r === 'B') return 1;
  if (r === 'C') return 1.35;
  return 1 + 1.3 * runAmt(v) + 0.8 * Math.exp(-(((t - SPOT) / 0.2) ** 2));
};
const camAt = (t: number): Cam => {
  const tl = loopT(t), A = swayAmp(t), ph = phase(t), run = runAmt(vel(t)), r = roomOf(t);
  const bob = Math.cos(4 * Math.PI * ph) * lerp(0.012, 0.04, run) * smooth(seg(vel(t), 0.05, 0.6));
  const look = r === 'C' ? 0.3 * smooth(seg(t - CUT_BC, 0.55, 1.2)) * (1 - smooth(seg(t - CUT_BC, 2.25, 2.9))) : 0;
  return {
    x: 0.3 + 0.025 * A * Math.sin(0.8 * tl + 0.4),
    y: 1.6 + bob,
    z: zHim(t) - GAP - (r === 'D' ? 0.35 * run : 0),
    yaw: turnYaw(t) + A * (0.012 * Math.sin(1.1 * tl) + 0.007 * Math.sin(2.3 * tl + 1)) - 0.035,
    pitch: -0.03 + look + A * (0.008 * Math.sin(1.7 * tl + 2) + 0.004 * Math.sin(3.1 * tl)),
    roll: A * (0.011 * Math.sin(0.9 * tl + 0.5) + 0.004 * Math.sin(2.1 * tl)) + (r === 'D' ? 0.02 * run * Math.sin(2 * Math.PI * ph) : 0),
  };
};
const stretchK = (t: number) => (t < STRETCH0 ? 1 : t < SNAP ? 1 + 2.3 * smooth(seg(t, STRETCH0, SNAP - 0.05)) : t < SNAP + 0.12 ? lerp(3.3, 0.9, eout(seg(t, SNAP, SNAP + 0.12))) : lerp(0.9, 1, smooth(seg(t, SNAP + 0.12, SNAP + 0.45))));

// ---------- his performance ----------
const xHim = (t: number) => {
  const r = roomOf(t);
  if (r === 'A') return -0.35 + 1.9 * ein(seg(t, 5.35, CUT_AB));
  if (r === 'B') return -0.35 - 1.9 * ein(seg(t, CUT_BC - 0.7, CUT_BC));
  if (r === 'C') return -0.35 + 1.9 * ein(seg(t, CUT_CD - 0.62, CUT_CD));
  return -0.35;
};
const gait = (ph: number, run: number, amp: number): Pose => {
  const s = Math.sin(2 * Math.PI * ph), lift = amp * lerp(30, 66, run), hy = lerp(141, 128, run) + amp * lerp(4, 10, run) * Math.abs(s);
  return {
    hy, lfx: -27 - 4 * run, rfx: 27 + 4 * run, lfy: hy - lift * Math.max(0, s), rfy: hy - lift * Math.max(0, -s), kn: 0, lean: 0,
    rot: amp * lerp(0.035, 0.06, run) * s,
    a1: lerp(-0.2 - 0.1 * s * amp, -0.8 - 0.35 * s * amp, run), a2: lerp(-0.08 - 0.16 * s * amp, -2.45 - 0.5 * s * amp, run),
    b1: lerp(0.2 - 0.1 * s * amp, 0.8 - 0.35 * s * amp, run), b2: lerp(0.08 - 0.16 * s * amp, 2.45 - 0.5 * s * amp, run),
  };
};
const poseAt = (t: number): Pose => {
  const v = vel(t), run = runAmt(v), amp = smooth(seg(v, 0.05, 0.55)), ph = phase(t), r = roomOf(t);
  const p: Pose = {...DEF, ...gait(ph, run, amp), face: 0, lx: 0, ly: 0, eo: 1, mo: 0, tilt: 0.02 * Math.sin(2 * Math.PI * ph) * amp, px: 6 * Math.sin(2 * Math.PI * ph) * amp};
  // head turns into each corner
  if (r === 'A') p.face = 0.92 * smooth(seg(t, 5.15, 5.45));
  if (r === 'B') {
    const b = t - CUT_AB;
    // the stain again: looks, looks away, looks back (hat hops)
    p.face = 0.88 * smooth(seg(b, 2.35, 2.6)) - 0.7 * smooth(seg(b, 2.85, 3.0)) + 0.78 * smooth(seg(b, 3.12, 3.22)) - 0.96 * smooth(seg(b, 3.7, 3.95)) - 0.92 * smooth(seg(t, CUT_BC - 0.88, CUT_BC - 0.6));
    p.eo = 1 + 0.85 * Math.exp(-(((b - 3.24) / 0.12) ** 2));
    p.hy -= 4 * smooth(seg(b, 2.5, 2.7)) * (1 - smooth(seg(b, 3.6, 3.9)));
  }
  if (r === 'C') {
    const c = t - CUT_BC;
    p.face = 0.72 * smooth(seg(c, 0.7, 0.95)) * (1 - smooth(seg(c, 2.3, 2.55))) + 0.92 * smooth(seg(t, CUT_CD - 0.8, CUT_CD - 0.55));
    p.ly = -smooth(seg(c, 0.7, 0.95)) * (1 - smooth(seg(c, 2.3, 2.55)));
  }
  if (r === 'D') {
    // spots the EXIT sign: jolts, hat hops
    const j = Math.exp(-(((t - SPOT - 0.12) / 0.13) ** 2));
    p.eo = 1 + 0.95 * j; p.hy += 16 * j; p.lfy += 4 * j; p.rfy += 4 * j;
    p.a1 -= 0.5 * j; p.b1 += 0.5 * j; p.a2 -= 0.9 * j; p.b2 += 0.9 * j;
    // arms out to shove the door
    const push = smooth(seg(t, HIT - 0.3, HIT - 0.08)) * (1 - smooth(seg(t, HIT + 0.15, WALK - 0.05)));
    p.a1 = lerp(p.a1, -2.2, push); p.a2 = lerp(p.a2, -2.75, push); p.b1 = lerp(p.b1, 2.2, push); p.b2 = lerp(p.b2, 2.75, push);
  }
  return p;
};

// ---------- sound ----------
const FOOTSTEPS: [number, number][] = (() => {
  const out: [number, number][] = [];
  let prev = Math.floor(2 * phase(0));
  for (let t = 1 / 120; t < T_END; t += 1 / 120) {
    if (Math.abs(t - CUT_CD) < 1 / 120) { prev = Math.floor(2 * phase(t)); continue; }
    const k = Math.floor(2 * phase(t)), v = vel(t);
    if (k !== prev && v > 0.3) out.push([t, lerp(0.32, 0.6, runAmt(v))]);
    prev = k;
  }
  return out;
})();
const HEART: number[] = (() => { const out: number[] = []; let t = 12.9; while (t < 20.9) { out.push(t); t += lerp(0.95, 0.42, seg(t, 12.9, 18.5)); } return out; })();
const CLICKS = [CUT_AB + 3.35, CUT_BC + 0.9, CUT_BC + 1.55, CUT_BC + 2.2, CUT_BC + 2.85];
const IMPACTS: [number, number][] = [[SPOT + 0.05, 7], [SNAP, 26], [HIT, 22]];
const TEARS = [CUT_AB - 0.08, CUT_BC - 0.08, CUT_CD - 0.08, SNAP - 0.02, HIT - 0.02];

// ---------- lettering: the same two lines open and close the loop ----------
const Title: React.FC<{t: number}> = ({t}) => {
  const outK = seg(t, 2.45, 2.75), inK = seg(t, T_END - 0.42, T_END - 0.2);
  const k = t < 3 ? 1 - outK : inK;
  if (k <= 0) return null;
  const blur = (1 - k) * 10, line = (y: number, s: string) => (
    <g>
      <text x={540} y={y + 4} textAnchor="middle" fontFamily={SERIF} fontSize={112} fill="#000" opacity={0.55} style={{filter: 'blur(10px)'}}>{s}</text>
      <text x={540} y={y} textAnchor="middle" fontFamily={SERIF} fontSize={112} letterSpacing={-1} fill="#fff" style={blur > 0.2 ? {filter: `blur(${blur}px)`} : undefined}>{s}</text>
    </g>
  );
  return (
    <g opacity={k}>
      <ellipse cx={540} cy={360} rx={520} ry={170} fill="url(#brTitlePad)" />
      {line(338, 'You clipped')}
      {line(452, 'through the floor')}
    </g>
  );
};

const HeartBeat: React.FC<{at: number; vol: number}> = ({at, vol}) => (
  <Sequence from={Math.round(at * FPS)} durationInFrames={14} layout="none"><Audio src={staticFile('sfx/heartbeat.wav')} volume={vol} /></Sequence>
);

export const BackroomsLoopEpisode: React.FC = () => {
  const {fps} = useVideoConfig();
  const f = useCurrentFrame(), t = f / fps, r = roomOf(t);
  const cam = camAt(t);
  // horizontal blur from how fast the camera turns (the whips at the corners)
  const yawSpeed = Math.abs(turnYaw(t + 1 / 60) - turnYaw(t - 1 / 60)) * 30 * BF / 30;
  const blur = clamp((yawSpeed - 6) * 0.45, 0, 48);
  const zh = zHim(t), k = r === 'D' ? stretchK(t) : 1, zs = zh + 1.2;
  const v = new View(cam, k === 1 ? undefined : (z) => (z <= zs ? z : zs + (z - zs) * k));
  const open = doorOpen(t);

  let world: React.ReactNode, L: Lighting, clipHim: string | null = null;
  if (r === 'A') { L = lightA(t); world = <RoomA v={v} ta={t} />; }
  else if (r === 'B') { L = lightB(t - CUT_AB); world = <g><Room v={v} spec={SPEC.B} L={L} /><DecalsB v={v} L={L} /></g>; }
  else if (r === 'C') { L = lightC(t - CUT_BC); world = <g><Room v={v} spec={SPEC.C} L={L} /><DecalsC v={v} L={L} /></g>; }
  else if (cam.z > 0.0) { L = lightA(t - T_END); world = <RoomA v={v} ta={t - T_END} />; }
  else {
    const LD = lightD(t);
    L = zh > 0 ? lightA(t - T_END) : LD;
    world = (
      <g>
        <Room v={v} spec={{...SPEC.D, endDoor: {...DOOR, open, exit: true, exitOn: exitOn(t)}}} L={LD} beyond={<RoomA v={v} ta={t - T_END} />} />
        <DecalsD v={v} L={LD} open={open} />
      </g>
    );
    // once the camera is within 0.35 m of the doorway its frame is outside the picture, and the clip would degenerate at the near plane
    if (zh > -0.05 && cam.z < -0.35) clipHim = v.poly([[DOOR.x0, 0, 0], [DOOR.x1, 0, 0], [DOOR.x1, DOOR.h, 0], [DOOR.x0, DOOR.h, 0]]);
  }

  // the host, placed by perspective, lit like the carpet he stands on
  const foot = v.pt([xHim(t), 0, zh]);
  const lum = clamp(brightness(L, zh), 0, 1.1), m = 0.28 + 0.72 * Math.min(1, lum + 0.15), red = r === 'D' && zh < 0 ? 0.16 * Math.exp(-(((zh + 0.5) / 4) ** 2)) * exitOn(t) : 0;
  const host = foot && (
    <g clipPath={clipHim ? 'url(#brHole)' : undefined}>
      {clipHim && <clipPath id="brHole"><path d={clipHim} /></clipPath>}
      <g filter="url(#brHostLight)" transform={`translate(${foot.x} ${foot.y})`}>
        <Stickman p={poseAt(t)} t={t} ground={0} scale={(BF * (1.75 / 476)) / Math.max(0.3, v.flat([xHim(t), 0, zh]))} back />
      </g>
    </g>
  );

  const [sx, sy] = shake(t, IMPACTS);
  const roll = ((cam.roll ?? 0) * 180) / Math.PI;
  const flash = Math.max(t >= HIT - 0.05 && t < HIT + 0.25 ? 0.55 * (1 - seg(t, HIT - 0.05, HIT + 0.25)) ** 2 : 0, t >= SNAP && t < SNAP + 0.15 ? 0.35 * (1 - seg(t, SNAP, SNAP + 0.15)) : 0);
  const tear = TEARS.reduce((a, x) => (t >= x && t < x + 0.2 ? Math.max(a, 1 - (t - x) / 0.2) : a), 0);
  const tg = f === FRAMES - 1 ? 0 : t;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{filter: 'saturate(1.08) contrast(1.05)'}}>
        <defs>
          <radialGradient id="brTitlePad"><stop offset="0" stopColor="#000" stopOpacity="0.5" /><stop offset="0.6" stopColor="#000" stopOpacity="0.28" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
          <filter id="brHostLight" x="-30%" y="-20%" width="160%" height="140%"><feColorMatrix type="matrix" values={`${m + red} 0 0 0 0  0 ${m * (1 - red)} 0 0 0  0 0 ${m * (1 - red * 1.2)} 0 0  0 0 0 1 0`} /></filter>
          {blur > 0.5 && <filter id="brWhip" filterUnits="userSpaceOnUse" x={-300} y={-300} width={1680} height={2520}><feGaussianBlur stdDeviation={`${blur} ${blur * 0.08}`} /></filter>}
        </defs>
        <g id="brScene" transform={`translate(${sx} ${sy}) rotate(${roll} 540 ${960})`} filter={blur > 0.5 ? 'url(#brWhip)' : undefined}>
          <rect x={-400} y={-400} width={1880} height={2720} fill="#1d180a" />
          {world}
          {host}
        </g>
        {tear > 0 && [0, 1, 2].map((i) => {
          const y0 = [520, 1130, 1500][i] + 40 * Math.sin(t * 50 + i), h = [70, 34, 110][i], dx = (i % 2 ? -1 : 1) * 46 * tear * (1 + i * 0.4);
          return (
            <g key={i}>
              <clipPath id={`brTear${i}`}><rect x={0} y={y0} width={1080} height={h} /></clipPath>
              <g clipPath={`url(#brTear${i})`}><use href="#brScene" x={dx} /><rect x={0} y={y0} width={1080} height={h} fill={i === 1 ? '#ff2a5a' : '#2affff'} opacity={0.12 * tear} /></g>
              <rect x={0} y={y0 + h - 3} width={1080} height={3} fill="#fff" opacity={0.5 * tear} />
            </g>
          );
        })}
        {flash > 0 && <rect width={1080} height={1920} fill="#fff6d6" opacity={flash} />}
        <Title t={t} />
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.5) 100%)'}} />
      <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.09) 0px, rgba(0,0,0,0.09) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 5px)'}} />
      <Grain t={tg} amount={0.12} />
      <Audio src={staticFile('backrooms-loop/music.wav')} volume={0.9} />
      {FOOTSTEPS.map(([a, vol], i) => <Sfx key={'s' + i} name={i % 2 ? 'step2' : 'step'} at={a} vol={vol} />)}
      {HEART.map((a, i) => <HeartBeat key={'h' + i} at={a} vol={lerp(0.45, 0.95, seg(a, 12.9, 18))} />)}
      {CLICKS.map((a, i) => <Sfx key={'c' + i} name="click" at={a} vol={0.35} />)}
      {[CUT_AB, CUT_BC, CUT_CD].map((a) => <Sfx key={'w' + a} name="whoosh" at={a - 0.2} vol={0.32} />)}
      <Sfx name="slide_down" at={STRETCH0} vol={0.2} />
      <Sfx name="thud" at={SNAP} vol={0.75} />
      <Sfx name="thud" at={HIT - 0.06} vol={0.8} />
      <Sfx name="lib/rpg/door_open_1.ogg" at={HIT - 0.1} vol={0.9} />
    </AbsoluteFill>
  );
};
