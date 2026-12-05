import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {clamp, eback, ein, eout, seg, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {INK, Stickman} from '../../kit/Stickman';
import {camTransform, Magnifier, Sfx, shake} from '../../kit/props';
import {SERIF, Serif} from '../../kit/EditRun';
import {SPOT_DIFFS, SpotBackdrop, SpotCircle, SpotCounter, SpotKind, SpotRoom, SpotTimer} from '../../kit/spot';

// SPOT THE DIFFERENCE (no voice, music only, loops). Two copies of a busy room stacked, three rounds that get harder (bedroom 10 s,
// classroom 8 s, kitchen 6 s), a countdown ring and a "0/3" counter; when the time runs out red rings pop onto the differences one by one.
// The host plays along in the bottom-left corner with a magnifier. End card asks how many you found, then round one slides back in:
// the last frame leads straight into frame 0.
// Look: our own new set (src/kit/spot.tsx), full-colour ink rooms on a dark indigo game backdrop with turning rays; lettering in the edit
// serif (music-only videos, GUIDE 2c), digits on the timer and counter in the kit's bold face.
// Music in the file: Kevin MacLeod, "Funk Game Loop" (CC BY 3.0), 2.39 s to 39.56 s of the track (16 bars at about 103.4 BPM), its last
// 0.6 s crossfaded into the 0.6 s before 2.39 s so the sound loops too (public/spot-difference/music.wav).

export const FRAMES = 1115;
const FPS = 30;
export const DUR = FRAMES / FPS;           // 37.17 s
export const duration = DUR;

// ---------- layout ----------
const PX = 60, PA = 246, PB = 810;          // panels: x, top of the upper (plain) and lower (copy) panel
const BAR_Y = 798, TIMER: [number, number] = [560, 1490], COUNTER: [number, number] = [806, 1490];
const HOST_X = 190, GROUND = 1640, SCALE = 0.72;

// ---------- rounds ----------
type Round = {kind: SpotKind; start: number; dur: number; line: string; exit: [number, number]};
const ROUNDS: Round[] = [
  {kind: 'bedroom', start: 0, dur: 10, line: '3 differences. 10 seconds.', exit: [12.9, 13.4]},
  {kind: 'classroom', start: 13.4, dur: 8, line: '3 differences. 8 seconds.', exit: [24.2, 24.7]},
  {kind: 'kitchen', start: 24.7, dur: 6, line: '3 differences. 6 seconds.', exit: [DUR - 0.5, DUR]},
];
const reveals = (r: Round) => [0.3, 0.95, 1.6].map((d) => r.start + r.dur + d);
const END_CARD = 33.0, END_OUT = DUR - 0.55;

// ---------- the host ----------
const MAG = {...POSE.magnifyUp, face: 0.55, lx: 0.6, ly: -1, b1: 2.3, b2: 2.75, tilt: -0.22, lean: 0.12, brow: -1, eo: 1.15, smile: 0.4};
const P = new Tracks();
P.K(0, {px: HOST_X, ...MAG}, 'lin');
// round 1
P.K(1.6, {lean: 0.26, tilt: -0.3, b1: 2.05, b2: 2.45, lx: 1}, 'io');
P.K(3.0, {lean: -0.04, tilt: -0.1, b1: 2.6, b2: 3.05, face: 0.3, lx: 0.2}, 'io');
act.scratch(P, 4.2, 1.1);
P.K(6.0, {...MAG, a1: -0.4, a2: 0.5, lean: 0.2}, 'back');
act.walkTo(P, 7.0, 300, 0.8);
P.K(8.1, {...MAG, lean: 0.28, eo: 1.4, brow: 1}, 'io');
act.bounce(P, 8.5, 4, 18);
act.shock(P, 10.0, {px: 300});
P.K(10.7, {...MAG, eo: 1.3, brow: 1, smile: 0, mo: 0.4}, 'io');
act.nod(P, 11.0, 2, 0.3);
P.K(12.3, {...POSE.facepalm, b1: 1.0, b2: 3.3}, 'io');
act.walkTo(P, 12.8, HOST_X, 0.55);
// round 2
P.K(13.6, {...MAG}, 'back');
P.K(14.7, {lean: 0.3, tilt: -0.3, eo: 1.5, brow: -1, lx: 1}, 'out');
act.lookAround(P, 15.6, 1);
P.K(17.0, {...MAG, lean: -0.06, b1: 2.6, b2: 3.0}, 'io');
act.walkTo(P, 18.0, 320, 0.8);
P.K(19.1, {...MAG, lean: 0.3, eo: 1.4}, 'io');
act.bounce(P, 20.0, 4, 18);
act.recoil(P, 21.4, 60);
P.K(22.0, {...MAG, eo: 1.3, mo: 0.3, smile: 0.3}, 'io');
act.nod(P, 22.4, 2, 0.32);
P.K(23.4, {...POSE.shrug, b1: 1.25, b2: 2.1, face: 0.2}, 'back');
act.walkTo(P, 24.1, HOST_X, 0.55);
// round 3
P.K(24.9, {...MAG, eo: 1.4, brow: 1}, 'back');
P.K(25.6, {lean: 0.32, tilt: -0.32, lx: 1}, 'io');
P.K(26.3, {lean: -0.08, tilt: -0.1, lx: 0}, 'io');
act.lookAround(P, 26.9, 2);
act.walkTo(P, 28.2, 310, 0.6);
P.K(29.0, {...MAG, lean: 0.3, eo: 1.45, brow: 1}, 'io');
act.bounce(P, 29.3, 5, 16);
P.K(30.95, {...POSE.ohNo, eo: 1.7, mo: 0.7, brow: 1, lean: 0, tilt: 0}, 'back');
P.H(31.9);
act.slump(P, 32.2);
// end card: points at the comments, then back to the frame-0 pose
act.getUp(P, 33.0, 310, {...POSE.neutralFace, face: 0.8});
P.K(33.6, {...POSE.pointRight, b1: 1.55, b2: 1.3, face: 0.85, lx: 1, eo: 1.2, smile: 1.4, mo: 0.4}, 'back');
act.nod(P, 34.3, 2, 0.28);
P.K(35.6, {...POSE.waveHi, face: 0.4}, 'back');
act.walkTo(P, 36.0, HOST_X, 0.5);
P.K(DUR, {...MAG}, 'io');
const holdsMagnifier = (t: number) => t < 32.9 || t > 36.15;

// ---------- camera ----------
const bump = (t: number, at: number, k: number) => (t < at ? 0 : k * eout(seg(t, at, at + 0.08)) * (1 - seg(t, at + 0.08, at + 0.45)));
const zoomAt = (t: number) => {
  let z = 1;
  for (const r of ROUNDS) { z += bump(t, r.start + r.dur, 0.06); for (const a of reveals(r)) z += bump(t, a, 0.035); }
  return z + bump(t, END_CARD, 0.04);
};
const IMPACTS: [number, number][] = [...ROUNDS.map((r): [number, number] => [r.start + r.dur, 12]), ...ROUNDS.flatMap((r) => reveals(r).map((a): [number, number] => [a, 5]))];

// ---------- sound ----------
const SFX: [string, number, number][] = [];
ROUNDS.forEach((r, i) => {
  for (let k = 0; k < r.dur; k++) SFX.push(['tick', r.start + k, r.dur - k <= 3 ? 0.85 : 0.55]);
  SFX.push(['bell', r.start + r.dur, 0.75]);
  reveals(r).forEach((a) => SFX.push(['pop', a, 1.0]));
  if (i === 0) SFX.push(['fanfare', reveals(r)[2] + 0.3, 0.35]);
  if (i === 1) SFX.push(['rimshot', reveals(r)[2] + 0.35, 0.5]);
  SFX.push(['whoosh', r.exit[0] - 0.05, 0.4]);
});
SFX.push(['boing', 10.05, 0.35], ['huh', 21.45, 0.45], ['sigh', 32.2, 0.55], ['pop_lo', END_CARD, 0.6], ['applause', END_CARD + 0.1, 0.25]);
for (const [a, b] of [[7.0, 0.8], [12.8, 0.55], [18.0, 0.8], [24.1, 0.55], [28.2, 0.6], [36.0, 0.5]]) for (let k = 0; k < Math.round(b / 0.2); k++) SFX.push([k % 2 ? 'step2' : 'step', a + (k + 0.5) * 0.2, 0.18]);

// ---------- pieces ----------
/** where a round's panels sit: slide in from the right before it starts, out to the left at its exit */
const panelDx = (r: Round, t: number) => 1100 * (1 - eout(seg(t, r.start - 0.5, r.start))) - 1100 * eout(seg(t, r.exit[0], r.exit[1]));   // same ease both ways: the pairs move together like a carousel, and the last frame is 0.3 px from frame 0
/** the round on screen at time t, with its own clock (round 1 runs again on the loop's own clock in the last half second) */
const shown = (t: number): {r: Round; tau: number}[] => {
  const out: {r: Round; tau: number}[] = [];
  ROUNDS.forEach((r, i) => {
    if (i === 0) { if (t < r.exit[1]) out.push({r, tau: t}); if (t >= DUR - 0.5) out.push({r, tau: t - DUR}); return; }
    if (t >= r.start - 0.5 && t < r.exit[1]) out.push({r, tau: t});
  });
  return out;
};

const Panels: React.FC<{r: Round; tau: number; t: number; i: number}> = ({r, tau, t, i}) => {
  const dx = panelDx(r, tau), D = SPOT_DIFFS[r.kind], rv = reveals(r);
  return (
    <g transform={`translate(${PX + dx} 0)`}>
      {[PA, PB].map((y, k) => (
        <g key={k} transform={`translate(0 ${y})`}>
          <SpotRoom kind={r.kind} t={t} alt={k === 1} id={`r${i}p${k}`} />
          {D.map((d, j) => <g key={j} transform={`translate(${d.x} ${d.y})`}><SpotCircle t={tau} at={rv[j]} r={d.r} /></g>)}
        </g>
      ))}
    </g>
  );
};

/** draining bar in the gap between the two panels */
const Bar: React.FC<{r: Round; tau: number}> = ({r, tau}) => {
  const u = clamp((tau - r.start) / r.dur), col = u < 0.5 ? '#3cc86b' : u < 0.75 ? '#ffc93c' : '#ff3b3b';
  return (
    <g>
      <rect x={PX} y={BAR_Y - 7} width={960} height={14} rx={7} fill="#15173d" />
      <rect x={PX} y={BAR_Y - 7} width={Math.max(14, 960 * (1 - u))} height={14} rx={7} fill={col} />
    </g>
  );
};

export const SpotDifferenceEpisode: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const loopTau = t >= DUR - 0.5 ? t - DUR : t;   // clock for everything that must match frame 0 at the loop
  const now = shown(t);
  const cur = t >= DUR - 0.5 ? {r: ROUNDS[0], tau: loopTau} : now[now.length - 1];
  const p = alive(P, t, {idle: 0.4});
  const spin = (t * 720) / DUR;                     // two turns per loop (a whole number of 18-degree ray periods), so frame 0 follows the last frame
  const z = zoomAt(t), endCard = t >= END_CARD && t < END_OUT + 0.16;
  const cardS = eback(seg(t, END_CARD, END_CARD + 0.35)) * (1 - ein(seg(t, END_OUT, END_OUT + 0.16)));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <g transform={camTransform(z, 540, 960, shake(t, IMPACTS))}>
          <SpotBackdrop t={t} spin={spin} loop={DUR} />
          {now.map(({r, tau}, k) => <Panels key={k + r.kind + (tau < 0 ? 'loop' : '')} r={r} tau={tau} t={tau} i={ROUNDS.indexOf(r) + (tau < 0 ? 3 : 0)} />)}
          <Bar r={cur.r} tau={cur.tau} />
          {endCard && <rect x={0} y={0} width={1080} height={1920} fill="#0b0c24" opacity={0.2 * cardS} />}
          {/* top line per round; round one's line cuts back in for the loop */}
          {ROUNDS.map((r, i) => <Serif key={i} t={t} at={i === 0 ? -1 : r.start - 0.25} out={i === 2 ? END_CARD : r.exit[0] + 0.25} y={212} size={78}>{r.line}</Serif>)}
          {t >= DUR - 0.45 && <Serif t={t} at={DUR - 0.45} out={DUR + 1} y={212} size={78}>{ROUNDS[0].line}</Serif>}
          {/* timer and counter */}
          <g transform={`translate(${TIMER[0]} ${TIMER[1]})`}><SpotTimer t={cur.tau} at={cur.r.start} dur={cur.r.dur} r={96} /></g>
          <g transform={`translate(${COUNTER[0]} ${COUNTER[1]})`}><SpotCounter t={cur.tau} at={reveals(cur.r)} size={62} /></g>
          {/* host in the corner */}
          <Stickman p={p} t={t} ground={GROUND} scale={SCALE} handB={holdsMagnifier(t) ? <Magnifier /> : undefined} />
          {/* end card */}
          {cardS > 0.01 && (
            <g transform={`translate(540 798) scale(${cardS}) rotate(${-1.5 + 0.6 * Math.sin(t * 2)})`}>
              <rect x={-420} y={-150} width={840} height={300} rx={36} fill="#15173d" stroke="#fff" strokeWidth={8} />
              <rect x={-432} y={-162} width={864} height={324} rx={44} fill="none" stroke={INK} strokeWidth={8} />
              {[['Comment how many', -26, END_CARD + 0.15], ['you found', 82, END_CARD + 0.45]].map(([line, y, at]) => {
                const u = seg(t, at as number, (at as number) + 0.07);
                return u <= 0 ? null : (
                  <g key={line as string} opacity={u}>
                    <text x={0} y={(y as number) + 4} textAnchor="middle" fontFamily={SERIF} fontSize={104} fill="#000" opacity={0.55} style={{filter: 'blur(10px)'}}>{line}</text>
                    <text x={0} y={y as number} textAnchor="middle" fontFamily={SERIF} fontSize={104} letterSpacing={-1} fill="#fff" style={u < 1 ? {filter: `blur(${(1 - u) * 6}px)`} : undefined}>{line}</text>
                  </g>
                );
              })}
            </g>
          )}
        </g>
      </svg>
      <Audio src={staticFile('spot-difference/music.wav')} volume={0.9} />
      {SFX.map(([name, at, vol], i) => <Sfx key={i} name={name} at={at} vol={vol * 0.7} />)}
    </AbsoluteFill>
  );
};
