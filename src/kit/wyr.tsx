import React from 'react';
import {clamp, eback, lerp, pop, rnd, seg} from './anim';
import {INK} from './Stickman';
import {BigWord, C, slam, Txt} from './props';
import {GROUND} from './backgrounds';

/**
 * Would-you-rather kit (added Dec 4, 2026 by would-you-rather).
 *   VoteStudio   the set: a studio wall split red (left) and blue (right) with stripes running up and down, a lighting truss whose lamps chase,
 *                two sweeping spotlights, and light-grey bleachers with 36 small stick people holding vote paddles. Content area: the two
 *                option cards, x 40-1040, y 206-562 (children are drawn there, before the OR badge and the crowd). `votes` = share of the
 *                crowd on the BLUE side (0..1): paddles flip one by one, in a fixed random order, as it changes; `raise` 0..1 lifts the
 *                paddles. Host in front of the bleachers on GROUND; keep text above y 560 (the hat reaches y 640) or beside him.
 *   OptionCard   one option on its half: title, small sub line, an icon slot, a counter slot; `enter` pops it in, `win` slams a WINNER
 *                badge and makes it glow, `lose` dims it.
 *   VoteBar      the crowd's split as a bar (red from the left, blue from the right) with a crowd knob on the line. No numbers: the
 *                crowd is made up.
 *   TimerBar     a thinking-time bar that drains from `a` to `b`, yellow to red, with a stopwatch at the left end.
 *   ChipStack    a pill of one to three lines (screen facts beside the host).
 *   Icons        CashStack, PennyPile (coins by day), MercuryDay (sun creeping over a half-lit horizon, temperature tags), MercuryOrbit
 *                (Mercury lapping the Sun, `laps`), Sneaker (`step` 0..1 lifts it), BigEye (`lid` 0..1 closes it). About 220 px wide, centred.
 */

const mod = (x: number, m: number) => ((x % m) + m) % m;
export const WYR = {red: '#e8434b', redDark: '#b9262f', redCard: '#ff6f73', blue: '#3a74e8', blueDark: '#2152b8', blueCard: '#69a2ff', gold: '#ffc93c'};
const K = {stroke: INK, strokeWidth: 7, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

/** crowd seats: three tiers of 12, each with a fixed random rank (the order in which they switch to blue) */
const SEATS = (() => {
  const out: {x: number; y: number; tier: number; rank: number; hue: number}[] = [];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) out.push({x: 50 + i * 89 + (r % 2) * 40, y: 960 + r * 128, tier: r, rank: 0, hue: rnd('hue' + r + i)});
  const order = out.map((_, i) => i).sort((a, b) => rnd('rank' + a) - rnd('rank' + b));
  order.forEach((s, k) => { out[s].rank = k; });
  return out;
})();

export const VoteStudio: React.FC<{t: number; votes?: number; raise?: number; children?: React.ReactNode}> = ({t, votes = 0.5, raise = 0.3, children}) => {
  const N = SEATS.length;
  return (
    <g>
      {/* split wall with stripes running up on the red half and down on the blue half */}
      <rect width={540} height={1400} fill={WYR.red} />
      <rect x={540} width={540} height={1400} fill={WYR.blue} />
      {Array.from({length: 12}).map((_, i) => { const y = mod(i * 150 - t * 70, 1800) - 200; return <polygon key={'r' + i} points={`0,${y} 540,${y - 260} 540,${y - 200} 0,${y + 60}`} fill={WYR.redDark} opacity={0.35} />; })}
      {Array.from({length: 12}).map((_, i) => { const y = mod(i * 150 + t * 70, 1800) - 200; return <polygon key={'b' + i} points={`540,${y - 260} 1080,${y} 1080,${y + 60} 540,${y - 200}`} fill={WYR.blueDark} opacity={0.35} />; })}
      <line x1={540} y1={0} x2={540} y2={1400} stroke={INK} strokeWidth={10} />
      {/* lighting truss with chasing lamps */}
      <rect x={-10} y={-10} width={1100} height={44} fill="#3a3550" stroke={INK} strokeWidth={6} />
      {Array.from({length: 18}).map((_, i) => <line key={'tr' + i} x1={i * 62} y1={0} x2={i * 62 + 31} y2={30} stroke="#5b5578" strokeWidth={5} />)}
      {Array.from({length: 9}).map((_, i) => { const on = (i + Math.floor(t * 6)) % 3 === 0; return (
        <g key={'lamp' + i} transform={`translate(${60 + i * 120} 36)`}><rect x={-16} y={0} width={32} height={22} rx={6} fill="#2a2638" stroke={INK} strokeWidth={4} /><circle cy={26} r={on ? 11 : 9} fill={on ? '#fff3a8' : '#8f7a3e'} stroke={INK} strokeWidth={3.5} /></g>); })}
      {children}
      {/* bleachers */}
      {[0, 1, 2].map((r) => <g key={'tier' + r}>
        <rect x={-10} y={990 + r * 128} width={1100} height={128 + (2 - r) * 0} fill={r % 2 ? '#e3dff0' : '#eeebf7'} stroke={INK} strokeWidth={6} />
        <rect x={-10} y={990 + r * 128} width={1100} height={14} fill="#c9c3de" />
      </g>)}
      {SEATS.map((s, i) => {
        const v = votes * N - s.rank, blue = v > 0, flip = clamp(Math.abs(v) * 1.6, 0.08, 1);   // edge-on while it switches
        const bob = 5 * Math.sin(t * 3.1 + i * 1.7), up = lerp(0, 1, clamp(raise)) * (0.85 + 0.15 * Math.sin(t * 4 + i)), hx = s.x, hy = s.y + bob;
        const handY = hy + 52 - up * 96, px = hx + 30, py = handY - 34;
        const skin = ['#fff', '#fff', '#fff3e0', '#ffe9d6'][Math.floor(s.hue * 4)];
        return (
          <g key={'seat' + i}>
            <path d={`M${hx} ${hy + 24} L${hx} ${hy + 76}`} {...K} strokeWidth={6} />
            <path d={`M${hx} ${hy + 40} L${hx - 22} ${hy + 66}`} {...K} strokeWidth={6} fill="none" />
            <path d={`M${hx} ${hy + 40} L${px} ${handY}`} {...K} strokeWidth={6} fill="none" />
            <line x1={px} y1={handY} x2={px} y2={py} stroke="#7a5a3a" strokeWidth={6} strokeLinecap="round" />
            <ellipse cx={px} cy={py - 18} rx={24 * flip} ry={24} fill={blue ? WYR.blue : WYR.red} stroke={INK} strokeWidth={5} />
            <circle cx={hx} cy={hy} r={21} fill={skin} stroke={INK} strokeWidth={5} />
            <circle cx={hx - 7} cy={hy - 2} r={3} fill={INK} /><circle cx={hx + 7} cy={hy - 2} r={3} fill={INK} />
          </g>
        );
      })}
      {/* stage lip and floor, split too */}
      <rect x={-10} y={1330} width={1100} height={70} fill="#4b4566" stroke={INK} strokeWidth={6} />
      {Array.from({length: 18}).map((_, i) => { const on = (i + Math.floor(t * 8)) % 4 === 0; return <circle key={'sl' + i} cx={30 + i * 60} cy={1365} r={8} fill={on ? '#fff3a8' : (i < 9 ? '#ff9aa0' : '#9cc0ff')} stroke={INK} strokeWidth={3} />; })}
      <rect y={GROUND} width={540} height={520} fill="#8f2a33" /><rect x={540} y={GROUND} width={540} height={520} fill="#23428f" />
      {Array.from({length: 6}).map((_, i) => <line key={'fl' + i} x1={0} y1={GROUND + 40 + i * i * 14} x2={1080} y2={GROUND + 40 + i * i * 14} stroke="#00000022" strokeWidth={6} />)}
      {[0, 1].map((i) => <ellipse key={'pool' + i} cx={540 + 320 * Math.sin(t * 1.2 + i * 2)} cy={GROUND + 80 + i * 110} rx={200} ry={34} fill="#fff6c8" opacity={0.15} />)}
      <line x1={0} y1={GROUND} x2={1080} y2={GROUND} stroke={INK} strokeWidth={9} />
      {/* two spotlights sweeping from the truss */}
      {[[160, 1, 0], [920, -1, 1.9]].map(([x0, dir, ph]) => { const a = dir * (14 + 14 * Math.sin(t * 1.1 + ph)) * Math.PI / 180, L = 1500, tx = x0 + Math.sin(a) * L, ty = 40 + Math.cos(a) * L;
        return <polygon key={'beam' + x0} points={`${x0 - 16},40 ${x0 + 16},40 ${tx + 240},${ty} ${tx - 240},${ty}`} fill="#fff6c8" opacity={0.1} />; })}
    </g>
  );
};

/** OR medallion between the cards, with a ring of chasing bulbs */
export const OrBadge: React.FC<{t: number; x?: number; y?: number; at?: number}> = ({t, x = 540, y = 384, at = -1}) => {
  const s = at < 0 ? 1 : pop(t, at, 0.35);
  if (s <= 0.01) return null;
  const chase = Math.floor(t * 10);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (1 + 0.04 * Math.sin(t * 5))})`}>
      <circle r={74} fill={INK} />
      <circle r={66} fill={WYR.gold} stroke={INK} strokeWidth={6} />
      {Array.from({length: 14}).map((_, i) => { const a = (i / 14) * Math.PI * 2, on = (i + chase) % 2 === 0; return <circle key={i} cx={Math.cos(a) * 56} cy={Math.sin(a) * 56} r={5.5} fill={on ? '#fff' : '#c98a12'} />; })}
      <circle r={44} fill="#fff" stroke={INK} strokeWidth={6} />
      <Txt y={17} size={46} fill={INK}>OR</Txt>
    </g>
  );
};

/** One option card. side -1 = red (left), 1 = blue (right). Icon and counter are drawn by the episode at the card's local (0, 0) = top centre. */
export const OptionCard: React.FC<{t: number; side: -1 | 1; x: number; y?: number; w?: number; h?: number; title: string; sub?: string; titleSize?: number;
  enter?: number; win?: number; lose?: number; children?: React.ReactNode}> = ({t, side, x, y = 206, w = 480, h = 356, title, sub, titleSize, enter = -1, win, lose, children}) => {
  const e = enter < 0 ? 1 : eback(seg(t, enter, enter + 0.32)), dx = (1 - e) * side * 620;
  if (e <= 0.001) return null;
  const won = win !== undefined && t >= win, gl = won ? 0.5 + 0.5 * Math.sin((t - win) * 8) : 0;
  const lost = lose !== undefined ? clamp((t - lose) / 0.25) : 0;
  const ts = titleSize ?? Math.min(58, (w - 60) / (title.length * 0.7));
  const bob = 4 * Math.sin(t * 2 + side);
  const st = won ? slam(t, win) : {s: 1, o: 0};
  return (
    <g transform={`translate(${x + w / 2 + dx} ${y + bob})`}>
      {won && <rect x={-w / 2 - 14} y={-14} width={w + 28} height={h + 28} rx={40} fill="none" stroke="#fff3a8" strokeWidth={10 + 8 * gl} opacity={0.7 + 0.3 * gl} />}
      <rect x={-w / 2} y={0} width={w} height={h} rx={30} fill={side < 0 ? WYR.redCard : WYR.blueCard} stroke={INK} strokeWidth={9} />
      <rect x={-w / 2 + 14} y={14} width={w - 28} height={h - 28} rx={20} fill="none" stroke="#ffffff88" strokeWidth={5} />
      <g transform={`translate(0 ${sub ? 62 : 72})`}><BigWord size={ts} fill="#fff">{title}</BigWord></g>
      {sub && <Txt y={102} size={28} fill={INK}>{sub}</Txt>}
      {children}
      {lost > 0 && <rect x={-w / 2} y={0} width={w} height={h} rx={30} fill={INK} opacity={0.45 * lost} />}
      {won && st.o > 0 && <g transform={`translate(0 66) rotate(${-6 * side}) scale(${st.s})`} opacity={st.o}>
        <rect x={-150} y={-44} width={300} height={78} rx={22} fill={WYR.gold} stroke={INK} strokeWidth={8} />
        <Txt y={12} size={50} fill={INK}>WINNER</Txt>
      </g>}
    </g>
  );
};

/** share = blue part 0..1 */
export const VoteBar: React.FC<{t: number; share: number; x?: number; y?: number; w?: number; h?: number; at?: number}> = ({t, share, x = 70, y = 606, w = 940, h = 44, at = -1}) => {
  const s = at < 0 ? 1 : pop(t, at, 0.3);
  if (s <= 0.01) return null;
  const xr = x + w * (1 - share);
  return (
    <g transform={`translate(540 ${y}) scale(${s}) translate(-540 ${-y})`}>
      <rect x={x} y={y - h / 2} width={w} height={h} rx={h / 2} fill={INK} />
      <clipPath id="vbClip"><rect x={x + 6} y={y - h / 2 + 6} width={w - 12} height={h - 12} rx={h / 2 - 6} /></clipPath>
      <g clipPath="url(#vbClip)">
        <rect x={x} y={y - h / 2} width={xr - x} height={h} fill={WYR.red} />
        <rect x={xr} y={y - h / 2} width={x + w - xr} height={h} fill={WYR.blue} />
        {Array.from({length: 16}).map((_, i) => { const sx = x + mod(i * 70 + t * 90, 1120) - 60; return <polygon key={i} points={`${sx},${y + h / 2} ${sx + 22},${y + h / 2} ${sx + 52},${y - h / 2} ${sx + 30},${y - h / 2}`} fill="#ffffff" opacity={0.16} />; })}
      </g>
      <g transform={`translate(${clamp(xr, x + 40, x + w - 40)} ${y})`}>
        <circle r={36} fill="#fff" stroke={INK} strokeWidth={7} />
        {[-14, 0, 14].map((dx, i) => <g key={i}><circle cx={dx} cy={i === 1 ? -6 : -1} r={8} fill="#fff" stroke={INK} strokeWidth={4} /><path d={`M${dx - 9} ${i === 1 ? 16 : 20} Q${dx} ${i === 1 ? 2 : 7} ${dx + 9} ${i === 1 ? 16 : 20}`} fill="none" stroke={INK} strokeWidth={4} /></g>)}
      </g>
    </g>
  );
};

/** drains from a to b; frame-1 safe (pass a < 0 to start part-drained) */
export const TimerBar: React.FC<{t: number; a: number; b: number; x?: number; y?: number; w?: number}> = ({t, a, b, x = 120, y = 168, w = 860}) => {
  const u = 1 - seg(t, a, b), hot = u < 0.35, flash = t > b && t < b + 0.3 && Math.floor((t - b) * 20) % 2 === 0;
  const col = u > 0.6 ? WYR.gold : u > 0.3 ? '#ff9b3d' : WYR.red;
  return (
    <g>
      <rect x={x} y={y - 15} width={w} height={30} rx={15} fill="#2a2638" stroke={INK} strokeWidth={6} />
      {u > 0.005 && <rect x={x + 5} y={y - 10} width={(w - 10) * u} height={20} rx={10} fill={col} />}
      {flash && <rect x={x} y={y - 15} width={w} height={30} rx={15} fill="#fff" opacity={0.7} />}
      <g transform={`translate(${x - 34} ${y}) rotate(${hot && t < b ? 8 * Math.sin(t * 40) : 0})`}>
        <rect x={-8} y={-38} width={16} height={12} rx={3} fill="#c8c8d4" stroke={INK} strokeWidth={4} />
        <circle r={30} fill="#fff" stroke={INK} strokeWidth={6} />
        <line x1={0} y1={0} x2={0} y2={-20} stroke={WYR.red} strokeWidth={5} strokeLinecap="round" transform={`rotate(${(1 - u) * 360})`} />
        <circle r={4} fill={INK} />
      </g>
    </g>
  );
};

/** pill with one to three lines, centred on (0, 0) */
export const ChipStack: React.FC<{lines: string[]; size?: number; fill?: string; color?: string}> = ({lines, size = 36, fill = '#fff', color = INK}) => {
  const w = Math.max(...lines.map((l) => l.length)) * size * 0.62 + 50, lh = size * 1.18, h = lines.length * lh + size * 0.55;
  return (
    <g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={Math.min(30, h / 2)} fill={fill} stroke={INK} strokeWidth={7} />
      {lines.map((l, i) => <Txt key={i} y={-h / 2 + size * 0.28 + lh * (i + 0.5) + size * 0.34} size={size} fill={color}>{l}</Txt>)}
    </g>
  );
};

// ---------- icons (about 220 px wide, centred on 0, 0) ----------
export const CashStack: React.FC<{t: number; glow?: number}> = ({t, glow = 0}) => (
  <g>
    {glow > 0 && <circle r={110} fill="#fff3a8" opacity={0.35 * glow} />}
    {[3, 2, 1, 0].map((i) => (
      <g key={i} transform={`translate(${(i % 2 ? -8 : 8) + 2 * Math.sin(t * 2 + i)} ${30 - i * 26})`}>
        <rect x={-104} y={-26} width={208} height={52} rx={8} fill="#7fd08a" stroke={INK} strokeWidth={6} />
        <rect x={-88} y={-16} width={176} height={32} rx={6} fill="none" stroke="#3f8f4b" strokeWidth={4} />
        <circle r={14} fill="#bfeac4" stroke="#3f8f4b" strokeWidth={4} />
      </g>
    ))}
    <rect x={-22} y={-70} width={44} height={128} fill="#ffe28a" stroke={INK} strokeWidth={5} />
    <Txt y={8} size={40} fill={INK}>$</Txt>
  </g>
);

/** coins: one per day up to 30, piled up; `rich` 0..1 adds a glow and floating bills */
export const PennyPile: React.FC<{t: number; day: number; rich?: number}> = ({t, day, rich = 0}) => {
  const n = clamp(Math.floor(day), 1, 30), pos: [number, number][] = [];
  let k = 0; for (let row = 0; k < 30; row++) { const m = 8 - row; if (m <= 0) break; for (let i = 0; i < m && k < 30; i++, k++) pos.push([(i - (m - 1) / 2) * 30, 40 - row * 19]); }
  return (
    <g>
      {rich > 0 && <circle cy={10} r={120} fill="#fff3a8" opacity={0.45 * rich} />}
      {pos.slice(0, n).map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><ellipse rx={22} ry={11} fill="#d9824b" stroke={INK} strokeWidth={4} /><ellipse rx={13} ry={5} fill="#f0a774" /></g>)}
      {n === 1 && <g><circle r={44} fill="#d9824b" stroke={INK} strokeWidth={7} /><circle r={33} fill="none" stroke="#a85a2c" strokeWidth={4} /><Txt y={14} size={38} fill="#5a2e12">1¢</Txt></g>}
      {rich > 0 && [0, 1, 2, 3].map((i) => { const u = mod(t * 0.7 + i * 0.25, 1); return <g key={'bill' + i} transform={`translate(${-90 + i * 60 + 18 * Math.sin(t * 3 + i)} ${-30 - u * 90}) rotate(${20 * Math.sin(t * 4 + i)})`} opacity={rich * clamp(3 * (1 - u))}><rect x={-26} y={-13} width={52} height={26} rx={4} fill="#7fd08a" stroke={INK} strokeWidth={4} /></g>; })}
    </g>
  );
};

/** a Mercury horizon, half in sunlight, half in night; the sun creeps along at `sun` 0..1. temps 0..1 shows the temperature tags */
export const MercuryDay: React.FC<{t: number; sun: number; temps?: number; at?: number}> = ({t, sun, temps = 0}) => {
  const sx = lerp(-110, 110, sun), sy = -50 - 40 * Math.sin(Math.PI * sun);
  return (
    <g>
      <clipPath id="mdClip"><rect x={-180} y={-110} width={360} height={170} rx={22} /></clipPath>
      <g clipPath="url(#mdClip)">
        <rect x={-180} y={-110} width={180} height={170} fill="#ffd27a" />
        <rect x={0} y={-110} width={180} height={170} fill="#1d1a3a" />
        {[[40, -80], [90, -60], [150, -90], [120, -30]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3 + (Math.sin(t * 3 + i) > 0 ? 1.5 : 0)} fill="#fff" />)}
        <g transform={`translate(${sx} ${sy})`}><circle r={30} fill="#fff6b0" opacity={0.6} /><circle r={22} fill="#ffb13d" stroke={INK} strokeWidth={5} /></g>
        <path d="M-180 20 Q-120 0 -60 14 Q0 26 60 10 Q120 -4 180 18 V60 H-180Z" fill="#a9a6ad" stroke={INK} strokeWidth={6} />
        {[[-120, 34, 12], [-20, 40, 9], [90, 30, 14]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.45} fill="#8d8a92" stroke={INK} strokeWidth={3} />)}
      </g>
      <rect x={-180} y={-110} width={360} height={170} rx={22} fill="none" stroke={INK} strokeWidth={7} />
      {temps > 0 && <g opacity={temps}>
        <g transform={`translate(-92 ${34 + 8 * (1 - temps)})`}><rect x={-72} y={-21} width={144} height={40} rx={13} fill="#fff" stroke={INK} strokeWidth={5} /><Txt y={10} size={28} fill="#c2410c">430°C</Txt></g>
        <g transform={`translate(92 ${34 + 8 * (1 - temps)})`}><rect x={-80} y={-21} width={160} height={40} rx={13} fill="#fff" stroke={INK} strokeWidth={5} /><Txt y={10} size={28} fill="#1d4ed8">−180°C</Txt></g>
      </g>}
    </g>
  );
};

/** Mercury going round the Sun; `laps` = how many orbits so far (it can run fast for the reveal) */
export const MercuryOrbit: React.FC<{t: number; laps: number}> = ({t, laps}) => {
  const a = -Math.PI / 2 + laps * Math.PI * 2, mx = Math.cos(a) * 150, my = Math.sin(a) * 62;
  return (
    <g>
      <ellipse rx={150} ry={62} fill="none" stroke="#ffffffaa" strokeWidth={5} strokeDasharray="12 12" />
      {my < 0 && <g transform={`translate(${mx} ${my})`}><circle r={20} fill="#a9a6ad" stroke={INK} strokeWidth={5} /></g>}
      <g transform={`rotate(${t * 30})`}>{Array.from({length: 10}).map((_, i) => <line key={i} x1={0} y1={-40} x2={0} y2={-52} stroke="#ffb13d" strokeWidth={7} strokeLinecap="round" transform={`rotate(${i * 36})`} />)}</g>
      <circle r={34} fill="#ffc93c" stroke={INK} strokeWidth={6} />
      {my >= 0 && <g transform={`translate(${mx} ${my})`}><circle r={20} fill="#a9a6ad" stroke={INK} strokeWidth={5} /><circle cx={-6} cy={-4} r={4} fill="#8d8a92" /></g>}
    </g>
  );
};

/** sneaker; step 0..1 lifts the toe */
export const Sneaker: React.FC<{step?: number}> = ({step = 0}) => (
  <g transform={`rotate(${-14 * step}) translate(0 ${-12 * step})`}>
    <path d="M-110 30 L-104 -24 Q-100 -46 -74 -44 L-30 -40 Q-10 -8 30 -4 Q86 0 104 20 Q112 34 100 44 L-104 44 Q-114 42 -110 30Z" fill="#fff" {...K} />
    <path d="M-110 30 L104 30 Q112 38 100 44 L-104 44 Q-114 42 -110 30Z" fill={C.red} {...K} strokeWidth={6} />
    <path d="M-40 -34 Q-36 -12 -20 -8 M-56 -38 L-46 -14" stroke={INK} strokeWidth={5} fill="none" />
    <path d="M-2 -6 L10 -18 M14 -4 L26 -16 M30 -2 L40 -12" stroke={INK} strokeWidth={5} />
    <path d="M-100 -10 Q-70 6 -40 4" stroke="#3a74e8" strokeWidth={9} fill="none" strokeLinecap="round" />
  </g>
);

/** a big eye; lid 0 open, 1 closed */
export const BigEye: React.FC<{t: number; lid: number}> = ({t, lid}) => {
  const L = clamp(lid), lx = 10 * Math.sin(t * 1.3);
  return (
    <g>
      <clipPath id="eyeClip"><path d="M-120 0 Q0 -100 120 0 Q0 100 -120 0Z" /></clipPath>
      <path d="M-120 0 Q0 -100 120 0 Q0 100 -120 0Z" fill="#fff" />
      <g clipPath="url(#eyeClip)">
        <circle cx={lx} r={44} fill="#3a74e8" stroke={INK} strokeWidth={5} /><circle cx={lx} r={20} fill={INK} /><circle cx={lx + 12} cy={-14} r={8} fill="#fff" />
        <rect x={-130} y={-100} width={260} height={100 * L * 2} fill="#ffd9c2" />
        {L > 0.02 && <path d={`M-120 0 Q0 ${-100 + 200 * L} 120 0`} fill="none" stroke={INK} strokeWidth={6} />}
      </g>
      <path d="M-120 0 Q0 -100 120 0 Q0 100 -120 0Z" fill="none" stroke={INK} strokeWidth={8} />
      {[-70, -30, 10, 50].map((x, i) => <line key={i} x1={x} y1={-58 + Math.abs(x + 10) * 0.18} x2={x - 8} y2={-84 + Math.abs(x + 10) * 0.18} stroke={INK} strokeWidth={6} strokeLinecap="round" />)}
    </g>
  );
};

/** a round coin to hold in handBUp */
export const Coin: React.FC<{r?: number}> = ({r = 34}) => (
  <g><circle r={r} fill="#d9824b" stroke={INK} strokeWidth={6} /><circle r={r * 0.72} fill="none" stroke="#a85a2c" strokeWidth={4} /><Txt y={r * 0.32} size={r * 0.9} fill="#5a2e12">1¢</Txt></g>
);

export const fmtMoney = (v: number) => '$' + v.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
export const fmtInt = (v: number) => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
