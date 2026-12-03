import React from 'react';
import {clamp, ein, eout, pop, seg} from './anim';
import {INK} from './Stickman';
import {C, FONT, slam, Stamp, Txt} from './props';

/**
 * Quiz kit (added Dec 3, 2026 by myth-quiz): "one of these is fake".
 *   ClaimCard       a claim on a card (it bobs a little by itself, like <Float>) with an animal on the left; `hl` pulses it when the voice names it,
 *                   `fakeAt` cracks it and slams a FAKE stamp, `realAt` turns it green with a REAL badge, `note` shows a line in its bottom band
 *   CountdownRing   3, 2, 1 ring that empties over `dur` seconds (put a tick sound on each whole second)
 *   Animals         Shark, Snake, Starfish, Jellyfish, Turtle, Lizard: flat ink drawings about 170 px wide, centred on (0, 0)
 */

const K = {stroke: INK, strokeWidth: 7, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

export const Shark: React.FC<{t: number}> = ({t}) => { const s = Math.sin(t * 5) * 6; return (
  <g transform="translate(6 6)">
    <path d={`M-62 2 L-96 ${-34 + s} L-86 4 L-100 ${40 + s}Z`} fill="#7d93b2" {...K} />
    <path d="M0 -26 L14 -70 L38 -20Z" fill="#7d93b2" {...K} />
    <path d="M-70 4 Q-30 -40 46 -24 Q80 -16 94 4 Q64 30 0 30 Q-46 30 -70 4Z" fill="#7d93b2" {...K} />
    <path d="M-50 14 Q0 32 80 10 Q60 28 0 29 Q-36 29 -50 14Z" fill="#eef2f7" />
    <path d="M-4 22 L-22 50 L14 26Z" fill="#7d93b2" {...K} />
    <circle cx={60} cy={-8} r={6} fill={INK} />
    {[30, 40, 50].map((x) => <path key={x} d={`M${x} -2 q-4 10 0 20`} fill="none" stroke={INK} strokeWidth={4} />)}
    <path d="M70 14 L86 10" stroke={INK} strokeWidth={4} />
  </g>); };

export const Snake: React.FC<{t: number}> = ({t}) => { const w = Math.sin(t * 3) * 6; const d = `M-78 52 C-30 ${56 + w} -52 6 -6 ${4 - w} S30 -46 62 -40`; return (
  <g>
    <path d={d} fill="none" stroke={INK} strokeWidth={40} strokeLinecap="round" />
    <path d={d} fill="none" stroke="#5cc24a" strokeWidth={27} strokeLinecap="round" />
    <path d={d} fill="none" stroke="#3f9a33" strokeWidth={6} strokeDasharray="4 18" strokeLinecap="round" />
    <ellipse cx={70} cy={-42} rx={30} ry={22} fill="#5cc24a" {...K} />
    <circle cx={78} cy={-50} r={5} fill={INK} />
    {(t * 2) % 1 < 0.5 && <path d="M98 -38 L118 -34 M118 -34 l8 -6 M118 -34 l8 6" stroke={C.red} strokeWidth={4} fill="none" strokeLinecap="round" />}
  </g>); };

export const Starfish: React.FC<{t: number; eyes?: number}> = ({t, eyes = 0}) => {
  const pts = Array.from({length: 10}).map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 34 : 80; return [Math.cos(a) * r, Math.sin(a) * r]; });
  const tips = pts.filter((_, i) => i % 2 === 0);
  return (
    <g transform={`rotate(${4 * Math.sin(t * 1.5)})`}>
      <path d={`M${pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L')}Z`} fill="#ff8a3d" {...K} strokeWidth={8} />
      {[[0, -30], [-26, -6], [26, -6], [-14, 24], [14, 24], [0, 0]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill="#ffc48f" />)}
      {tips.map(([x, y], i) => <g key={i}>
        <circle cx={x * 0.9} cy={y * 0.9} r={6 + 5 * eyes} fill={C.red} stroke={INK} strokeWidth={eyes > 0.05 ? 3 : 0} />
        {eyes > 0.05 && <circle cx={x * 0.9} cy={y * 0.9} r={(16 + 6 * Math.sin(t * 6 + i)) * eyes} fill="none" stroke="#fff3a8" strokeWidth={4} opacity={0.8} />}
      </g>)}
    </g>); };

export const Jellyfish: React.FC<{t: number}> = ({t}) => (
  <g transform={`translate(0 ${-6 + 6 * Math.sin(t * 2.2)})`}>
    {[-36, -12, 12, 36].map((x, i) => <path key={x} d={`M${x} 0 q${10 * Math.sin(t * 3 + i)} 22 0 40 q${-10 * Math.sin(t * 3 + i)} 22 0 44`} fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" />)}
    {[-36, -12, 12, 36].map((x, i) => <path key={'c' + x} d={`M${x} 0 q${10 * Math.sin(t * 3 + i)} 22 0 40 q${-10 * Math.sin(t * 3 + i)} 22 0 44`} fill="none" stroke="#c77dff" strokeWidth={6} strokeLinecap="round" />)}
    <path d="M-62 4 Q-62 -70 0 -70 Q62 -70 62 4 Q46 -6 31 4 Q16 -6 0 4 Q-16 -6 -31 4 Q-46 -6 -62 4Z" fill="#ff9ad5" {...K} />
    <path d="M-36 -36 Q-26 -54 -6 -56" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.8} />
    <circle cx={-16} cy={-22} r={5} fill={INK} /><circle cx={16} cy={-22} r={5} fill={INK} />
  </g>
);

/** side view, facing right; `bubbles` 0..1 lets bubbles out of its back end */
export const Turtle: React.FC<{t: number; bubbles?: number}> = ({t, bubbles = 0}) => (
  <g transform="translate(0 10)">
    {bubbles > 0 && [0, 1, 2, 3].map((i) => { const u = ((t * 0.9 + i / 4) % 1); return <circle key={i} cx={-92 - u * 40 + 6 * Math.sin(u * 12 + i)} cy={10 - u * 80} r={5 + 7 * u} fill="#bfe9ff" stroke={INK} strokeWidth={3} opacity={bubbles * clamp(3 * (1 - u))} />; })}
    {[-44, 34].map((x, i) => <path key={x} d={`M${x} 14 l${-6 + 6 * Math.sin(t * 4 + i * 2)} 30`} stroke={INK} strokeWidth={20} strokeLinecap="round" />)}
    {[-44, 34].map((x, i) => <path key={'l' + x} d={`M${x} 14 l${-6 + 6 * Math.sin(t * 4 + i * 2)} 30`} stroke="#9ad36b" strokeWidth={10} strokeLinecap="round" />)}
    <path d="M-70 14 L-92 8" stroke={INK} strokeWidth={14} strokeLinecap="round" /><path d="M-70 14 L-90 9" stroke="#9ad36b" strokeWidth={6} strokeLinecap="round" />
    <ellipse cx={78} cy={-4} rx={26} ry={20} fill="#9ad36b" {...K} /><circle cx={88} cy={-10} r={5} fill={INK} /><path d="M92 4 q6 2 10 -2" stroke={INK} strokeWidth={3.5} fill="none" />
    <path d="M-78 18 Q-78 -62 0 -62 Q78 -62 78 18Z" fill="#3fae5a" {...K} strokeWidth={8} />
    <path d="M-30 -48 L-14 -24 L14 -24 L30 -48 M-14 -24 L-24 8 M14 -24 L24 8 M-54 -20 L-24 8 L24 8 L54 -20" stroke="#2c7d40" strokeWidth={5} fill="none" />
    <rect x={-84} y={12} width={168} height={14} rx={7} fill="#e9d48a" {...K} strokeWidth={5} />
  </g>
);

export const Lizard: React.FC<{t: number}> = ({t}) => { const w = 8 * Math.sin(t * 3); return (
  <g transform="translate(6 -4)">
    <path d={`M-30 12 Q-70 ${20 + w} -84 -10 Q-92 -34 -70 -36 Q-56 -36 -60 -22`} fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round" />
    <path d={`M-30 12 Q-70 ${20 + w} -84 -10 Q-92 -34 -70 -36 Q-56 -36 -60 -22`} fill="none" stroke="#7fd36b" strokeWidth={9} strokeLinecap="round" />
    {[[-14, 20, -26, 40], [28, 20, 40, 40], [-10, 4, -24, -16], [30, 4, 44, -14]].map(([a, b, c, d], i) => <path key={i} d={`M${a} ${b} L${c} ${d}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />)}
    <ellipse cx={8} cy={12} rx={46} ry={20} fill="#7fd36b" {...K} />
    <path d="M44 6 Q66 -14 92 4 Q70 24 44 18Z" fill="#7fd36b" {...K} />
    <circle cx={70} cy={0} r={5} fill={INK} />
    {[-20, -4, 12, 28].map((x) => <circle key={x} cx={x} cy={8} r={4} fill="#4fa83f" />)}
  </g>); };

/** A claim card, top-left corner at (x, y), w x h (225 tall fits two lines and the bottom band). */
export const ClaimCard: React.FC<{t: number; x: number; y: number; w?: number; h?: number; lines: [string, string]; icon: React.ReactNode; color: string;
  hl?: number; fakeAt?: number; realAt?: number; note?: string; noteAt?: number; enter?: number; from?: number}> =
  ({t, x, y, w = 940, h = 225, lines, icon, color, hl, fakeAt, realAt, note, noteAt, enter, from = -1}) => {
  const ent = enter === undefined ? 1 : eout(seg(t, enter, enter + 0.35));
  if (ent <= 0) return null;
  const fk = fakeAt === undefined ? 0 : seg(t, fakeAt, fakeAt + 0.12), rl = realAt === undefined ? 0 : seg(t, realAt, realAt + 0.2);
  const pulse = hl === undefined || t < hl ? 0 : Math.max(0, 1 - (t - hl) / 0.45);
  const sc = 1 + 0.05 * Math.sin(pulse * Math.PI) + (rl > 0 ? 0.03 * pop(t, realAt!, 0.3) * (1 - seg(t, realAt! + 0.3, realAt! + 0.8)) : 0);
  const cx = x + w / 2, cy = y + h / 2, dx = (1 - ent) * from * 1200;
  const size = Math.min(58, 700 / (Math.max(lines[0].length, lines[1].length) * 0.66));
  const tx = x + 200 + (w - 200) / 2;
  const st = fakeAt !== undefined && t >= fakeAt - 0.13 ? slam(t, fakeAt) : null;
  const edge = rl > 0 ? C.green : INK;
  return (
    <g transform={`translate(${dx + 6 * fk + 3 * Math.sin(t * 1.3 + y)} ${10 * fk + 5 * Math.sin(t * 2.1 + y)}) translate(${cx} ${cy}) rotate(${-2.2 * fk + 0.6 * Math.sin(t * 1.7 + y)}) scale(${sc}) translate(${-cx} ${-cy})`}>
      {rl > 0 && <rect x={x - 14} y={y - 14} width={w + 28} height={h + 28} rx={36} fill="#7dff9f" opacity={0.35 * rl * (0.75 + 0.25 * Math.sin(t * 7))} />}
      <rect x={x} y={y} width={w} height={h} rx={26} fill="#fff" stroke={edge} strokeWidth={rl > 0 ? 12 : 9} />
      <path d={`M${x + 26} ${y} H${x + 190} V${y + h} H${x + 26} Q${x} ${y + h} ${x} ${y + h - 26} V${y + 26} Q${x} ${y} ${x + 26} ${y}Z`} fill={color} stroke={edge} strokeWidth={rl > 0 ? 12 : 9} />
      <g transform={`translate(${x + 95} ${y + h / 2})`}>{icon}</g>
      <Txt x={tx} y={y + 82} size={size} anchor="middle">{lines[0]}</Txt>
      <Txt x={tx} y={y + 82 + size * 1.12} size={size} anchor="middle">{lines[1]}</Txt>
      {fk > 0 && <rect x={x} y={y} width={w} height={h} rx={26} fill="#3b3550" opacity={0.42 * fk} />}
      {fk > 0 && <path d={`M${x + 300} ${y} L${x + 360} ${y + 70} L${x + 330} ${y + 110} L${x + 420} ${y + 160} L${x + 400} ${y + h} M${x + 360} ${y + 70} L${x + 470} ${y + 50} M${x + 420} ${y + 160} L${x + 540} ${y + 190} M${x + 720} ${y} L${x + 690} ${y + 90} L${x + 760} ${y + 150} L${x + 740} ${y + h}`}
        stroke="#fff" strokeWidth={7} fill="none" strokeLinejoin="round" opacity={fk} strokeDasharray="900" strokeDashoffset={900 * (1 - fk)} />}
      {st && <g transform={`translate(${x + w * 0.64} ${y + h * 0.4}) rotate(-9) scale(${st.s})`} opacity={st.o}><rect x={-190} y={-84} width={380} height={150} rx={20} fill="#fff" opacity={0.85} /><Stamp text="FAKE" color={C.red} size={104} /></g>}
      {note && noteAt !== undefined && t >= noteAt && (
        <g opacity={seg(t, noteAt, noteAt + 0.15)} transform={`translate(${tx} ${y + h - 24}) scale(${0.7 + 0.3 * pop(t, noteAt, 0.3)})`}>
          <rect x={-(note.length * 34 * 0.62 + 40) / 2} y={-31} width={note.length * 34 * 0.62 + 40} height={48} rx={14} fill={rl > 0 ? C.green : '#5b5f6e'} stroke={INK} strokeWidth={4} />
          <text textAnchor="middle" y={5} fontFamily={FONT} fontWeight={700} fontSize={34} fill="#fff">{note}</text>
        </g>
      )}
      {rl > 0 && <g transform={`translate(${x + 110} ${y - 10}) rotate(-6) scale(${pop(t, realAt!, 0.3)})`}>
        <rect x={-110} y={-40} width={190} height={74} rx={22} fill={C.green} stroke={INK} strokeWidth={7} />
        <path d="M-88 -4 L-72 12 L-48 -18" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <text x={0} y={14} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={42} fill="#fff">REAL</text>
      </g>}
    </g>
  );
};

/** 3, 2, 1 countdown ring centred on (x, y). Starts at `at`, empties over `dur` seconds, then bursts away. */
export const CountdownRing: React.FC<{t: number; at: number; dur?: number; x: number; y: number; r?: number}> = ({t, at, dur = 3, x, y, r = 110}) => {
  if (t < at - 0.25 || t > at + dur + 0.3) return null;
  const u = clamp((t - at) / dur), left = Math.max(1, Math.ceil(dur - (t - at) - 1e-6)), sinceTick = (t - at) - Math.floor(t - at);
  const s = pop(t, at - 0.25, 0.3) * (1 - ein(seg(t, at + dur + 0.05, at + dur + 0.3))) * (1 + 0.08 * (1 - clamp(sinceTick / 0.2)));
  const col = u < 0.34 ? C.green : u < 0.67 ? C.yel : C.red;
  const circ = 2 * Math.PI * (r - 16);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={r + 10} fill="#fff3a8" opacity={0.25 + 0.15 * Math.sin(t * 9)} />
      <circle r={r} fill="#fff" stroke={INK} strokeWidth={10} />
      <circle r={r - 16} fill="none" stroke="#e6e3f2" strokeWidth={22} />
      <circle r={r - 16} fill="none" stroke={col} strokeWidth={22} strokeDasharray={`${circ * (1 - u)} ${circ}`} transform="rotate(-90)" strokeLinecap="round" />
      <Txt y={r * 0.36} size={r * 1.05} fill={INK} scale={1 + 0.25 * (1 - clamp(sinceTick / 0.18))}>{t < at ? '3' : String(left)}</Txt>
    </g>
  );
};
