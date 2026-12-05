import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {eout, lerp, seg, smooth, STAND, REST, Tracks, Pose} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {INK, rig, Stickman} from '../../kit/Stickman';
import {camTransform, Sfx} from '../../kit/props';
import {Invert, Label, StareDot, SunnyHill} from '../../kit/afterimage';

// AFTERIMAGE (no voice, music only, loops). The classic negative afterimage: the host waving on a sunny hillside, drawn in exact negative
// (every colour inverted), with a red dot on his chest and a 20 s countdown ring. Then ONE cut to plain white with "Now look here" for 7 s,
// where the viewer sees the picture in its normal colours. Then the real picture rises in, a slider compares the negative with the real
// colours, the host gets tired (the cells did), asks for a comment, and the negative slides back over everything so the last frame leads
// into frame 0.
// Look: our own new set (SunnyHill, src/kit/afterimage.tsx), full-colour ink in big flat shapes so the afterimage is strong; lettering in
// the edit serif (music-only videos, GUIDE 2c).
// SAFETY: no flashing, no strobing, no rapid colour changes. Nothing in the picture moves during the stare (breathing, blinks, clouds and
// the camera are all frozen); the white hold is still too. The only sudden change is the single cut to white at 20 s. Motion lives only in
// the reveal (from 27 s). tools/motion_check.py excuses the two still windows listed in edit.json ("still_ok").

const FPS = 30;
export const FRAMES = 1110;
export const DUR = FRAMES / FPS;            // 37.0 s
export const duration = DUR;

// ---------- timeline ----------
const STARE = 20.0;                          // stare ends: cut to white
const WHITE_END = 27.0;                      // white hold ends: the real picture rises in
const IN_END = 27.8;
const WIPE = [30.4, 31.2], SWAY_END = 33.2, BACK = [36.35, 36.95];
const L = {
  dot: 6.6, eyes: 13.4,                                   // stare lines change
  real: [27.6, 30.45], labels: [31.0, 33.3], tired: [33.4, 35.2], comment: [35.25, 36.4], again: 36.72,
};
const PERIOD = DUR - WHITE_END;             // 10 s: the set's moving parts run on tau = t - 27 and come full circle on the last frame

// ---------- layout ----------
const GROUND = 1600, SCALE = 2.4, PX = 540;
const DOT: [number, number] = [540, 1030];
const TOP_Y = 245;

// ---------- the host (one pose track; drawn twice in the comparison, once in negative) ----------
const KITE_ARM = {a1: -1.05, a2: -1.75};
const STARE_POSE: Pose = {px: PX, ...STAND, ...REST, ...POSE.waveHi, ...KITE_ARM, face: 0, tilt: 0.06, eo: 1.1, smile: 1.6, mo: 0.45, lx: 0, ly: 0, brow: 0};
const P = new Tracks();
P.K(0, STARE_POSE, 'lin');
P.H(IN_END + 0.05);
act.wave(P, IN_END + 0.1, 1.3);
P.K(29.7, {...STARE_POSE, b2: 2.6}, 'io');
act.bounce(P, 29.75, 2, 16);
P.K(30.9, {...STARE_POSE, face: -0.45, lx: -1, eo: 1.55, mo: 0.6, smile: 0.4, brow: 1, b1: 1.2, b2: 1.6}, 'back');
act.lookAround(P, 31.6, 1);
P.K(32.8, {...STARE_POSE, face: 0.4, lx: 1, eo: 1.4, brow: 1, mo: 0.3, smile: 0.8, b1: 0.6, b2: 0.3}, 'io');
P.K(L.tired[0] + 0.35, {...STARE_POSE, ...POSE.weary, ...KITE_ARM, hy: 130, lfy: 130, rfy: 130, lean: 0.05, tilt: 0.24, eo: 0.45, ly: 1, face: 0}, 'io');
P.K(34.1, {mo: 1, eo: 0.12, tilt: 0.4, b1: 2.0, b2: 2.9}, 'io');     // a big yawn, hand up by his mouth
P.H(34.4);
P.K(34.85, {mo: 0, eo: 0.45, tilt: 0.26, b1: 0.15, b2: 0.05}, 'io');
P.K(35.5, {...STARE_POSE, ...POSE.pointRight, ...KITE_ARM, b1: 2.35, b2: 2.6, face: 0.3, lx: 0.6, ly: -1, eo: 1.25, smile: 1.5, mo: 0.45}, 'back');
act.nod(P, 35.75, 2, 0.26);
P.K(BACK[1] - 0.05, STARE_POSE, 'io');
P.H(DUR);

/** live pose: perfectly still (no breathing, no blinks) during the stare, the white hold and the last frames; alive in between */
const hostPose = (t: number): Pose => {
  const raw = P.pose(t), w = smooth(seg(t, IN_END, IN_END + 0.3)) * (1 - smooth(seg(t, BACK[0], BACK[1] - 0.1)));
  if (w <= 0) return raw;
  const live = alive(P, t, {idle: 0.4}), out: Pose = {...raw};
  for (const k in live) out[k] = lerp(raw[k] ?? live[k], live[k], w);
  return out;
};

/** the picture: set + host. `tau` = the set's own clock (0 = the stare picture) */
const Picture: React.FC<{p: Pose; tau: number; id: string}> = ({p, tau, id}) => {
  const R = rig(p, 0);
  const hand: [number, number] = [p.px + R.ah[0] * SCALE, GROUND + R.ah[1] * SCALE];
  return (
    <g>
      <SunnyHill t={tau} period={PERIOD} hand={hand} id={id} />
      <Stickman p={p} t={0} ground={GROUND} scale={SCALE} />
    </g>
  );
};

// ---------- camera ----------
const zoomAt = (t: number) => 1 + 0.05 * smooth(seg(t, IN_END, BACK[0])) * (1 - smooth(seg(t, BACK[0], BACK[1])));
const cyAt = (t: number) => 960 - 40 * smooth(seg(t, IN_END, BACK[0])) * (1 - smooth(seg(t, BACK[0], BACK[1])));

/** slider between negative (left) and real colours (right) */
const divider = (t: number) => {
  if (t < WIPE[0]) return -40;
  if (t < WIPE[1]) return lerp(-40, 540, eout(seg(t, WIPE[0], WIPE[1])));
  if (t < SWAY_END) return 540 + 150 * Math.sin((2 * Math.PI * (t - WIPE[1])) / (SWAY_END - WIPE[1]));
  if (t < BACK[0]) return 540;
  return lerp(540, 1140, smooth(seg(t, BACK[0], BACK[1])));
};

// ---------- sound ----------
const SFX: [string, number, number][] = [
  ...[15, 16, 17, 18, 19].map((s): [string, number, number] => ['tick', s, 0.22]),
  ['bell', STARE, 0.3],
  ['whoosh', WHITE_END, 0.25], ['pop', L.real[0], 0.2],
  ['whoosh', WIPE[0], 0.25], ['pop', L.labels[0], 0.2],
  ['sigh', L.tired[0] + 0.05, 0.55],
  ['pop', L.comment[0], 0.22],
  ['whoosh', BACK[0], 0.22],
];

export const AfterimageEpisode: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const p = hostPose(t);
  const rise = t < WHITE_END ? 1920 : 1920 * (1 - eout(seg(t, WHITE_END, IN_END)));
  const tau = t < WHITE_END ? 0 : t - WHITE_END;                 // set clock: frozen at 0 during the stare
  const d = divider(t);
  const showNeg = t < STARE || d > -30;
  const dotOn = t < STARE || t >= L.again - 0.15;
  const dotOp = t < STARE ? 1 : eout(seg(t, L.again - 0.15, L.again + 0.1));
  const frac = t < STARE ? t / STARE : 0, left = t < STARE ? Math.max(1, Math.ceil(STARE - t - 1e-6)) : 20;
  return (
    <AbsoluteFill style={{background: '#fff'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <defs>
          <clipPath id="negClip"><rect x={-200} y={-200} width={Math.max(0, d + 200)} height={2320} /></clipPath>
        </defs>
        <g transform={camTransform(zoomAt(t), 540, cyAt(t))}>
          {/* the real picture (reveal) */}
          {t >= WHITE_END && <g transform={`translate(0 ${rise})`}><Picture p={p} tau={tau} id="real" /></g>}
          {/* white hold: one small line and a mark where the dot was */}
          {t >= STARE && t < WHITE_END && (
            <g>
              <circle cx={DOT[0]} cy={DOT[1]} r={8} fill="#3a3a3a" />
              <Label t={t} at={STARE} out={WHITE_END} y={DOT[1] - 70} size={50} fill="#3a3a3a" shadow={0}>Now look here</Label>
            </g>
          )}
          {/* the negative: whole frame during the stare, left of the slider in the comparison */}
          {showNeg && (t < STARE || t >= WIPE[0]) && (
            <g clipPath={t < STARE ? undefined : 'url(#negClip)'}>
              <Invert id="neg"><Picture p={p} tau={tau} id="negSet" /></Invert>
            </g>
          )}
          {/* slider */}
          {t >= WIPE[0] && d < 1100 && (
            <g transform={`translate(${d} 0)`}>
              <rect x={-6} y={-200} width={12} height={2320} fill="#fff" stroke={INK} strokeWidth={4} />
              <g transform="translate(0 1290)">
                <circle r={40} fill="#fff" stroke={INK} strokeWidth={6} />
                <path d="M-12 -14 L-26 0 L-12 14 M12 -14 L26 0 L12 14" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </g>
          )}
          {/* red dot and countdown */}
          {dotOn && <g transform={`translate(${DOT[0]} ${DOT[1]})`}><StareDot frac={frac} left={left} opacity={dotOp} /></g>}
        </g>
        {/* lettering (outside the camera so it never moves) */}
        <Label t={t} at={-1} out={L.dot} y={TOP_Y} size={84}>Stare at the red dot</Label>
        <Label t={t} at={L.dot} out={L.eyes} y={TOP_Y} size={84}>Don't move your eyes</Label>
        <Label t={t} at={L.eyes} out={STARE} y={TOP_Y} size={80}>Keep looking at the dot</Label>
        <Label t={t} at={L.real[0]} out={L.real[1]} y={TOP_Y} size={88}>The real colours</Label>
        <Label t={t} at={L.labels[0]} out={L.labels[1]} x={275} y={TOP_Y} size={72}>On screen</Label>
        <Label t={t} at={L.labels[0] + 0.25} out={L.labels[1]} x={790} y={TOP_Y} size={72}>In your eyes</Label>
        <Label t={t} at={L.tired[0]} out={L.tired[1]} y={TOP_Y} size={80}>Your colour cells got tired</Label>
        <Label t={t} at={L.comment[0]} out={L.comment[1]} y={TOP_Y} size={84}>Comment if it worked</Label>
        {t >= L.again && <Label t={t} at={L.again} out={DUR + 1} y={TOP_Y} size={84}>Stare at the red dot</Label>}
      </svg>
      <Audio src={staticFile('afterimage/music.wav')} volume={(f) => 0.9 * interpolate(f / FPS, [0, 0.4, DUR - 0.6, DUR], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
      {SFX.map(([name, at, vol], i) => <Sfx key={i} name={name} at={at} vol={vol} />)}
    </AbsoluteFill>
  );
};
