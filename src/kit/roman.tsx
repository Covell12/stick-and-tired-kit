import React from 'react';
import {clamp, lerp, rnd, seg} from './anim';
import {INK} from './Stickman';
import {C, Pill, Txt} from './props';

/**
 * ROMAN DAY (added Dec 4, 2026 by roman-day): one day of a Roman legionary, early Empire, from before dawn to night.
 *
 *   hour h                   every piece takes the hour of the day (0 to 24, any number: it wraps), so one number drives the whole look
 *   skyAt(h)                 [top, bottom, darkness 0..1] of the sky: navy night, pink dawn, blue day, orange dusk
 *   <RomanWorld t h kind>    the set, three views of the same day. Floor at 1400 (GROUND). Moving parts in every view.
 *       kind 'road'   a Roman road across open country: paving stones, kerbs, milestones, cypress trees and two rows of hills, all scrolled by
 *                     `scroll` px with parallax (use RUN_STRIDE * scale * cadence px a second while he marches); drifting clouds, birds by day.
 *                     Content area: sky x 120-960, y 220-720.
 *       kind 'camp'   a marching camp: rows of leather tents on the far side, a plain red flag (no emblem) flapping, a campfire at `fireX`
 *                     with flames and smoke (fire 0..1), and in front the defences being built: a ditch from x 600 to 840 (`ditch` 0..1 dug),
 *                     the earth rampart behind it from x 840 (`rampart` 0..1 height) with stakes on top (`stakes` 0..1, they drop in one by one).
 *                     Content area: sky x 120-960, y 220-700.
 *       kind 'tent'   inside the eight-man leather tent: stitched hide panels, ridge pole, a hanging oil lamp that flickers, the door flap on the
 *                     right showing the sky of the hour (a mule can put its head in there), straw floor, dust in the lamp light.
 *                     Content area: the back wall x 120-960, y 300-720.
 *   <DayClock t h x y r pill> the corner clock that runs from dawn to night: day half on top, night half below, a hand with the sun (day) or moon
 *                            (night) on its tip, a pill under it with the time of day in words; `spin` 0..1 adds a blur when it races
 *   dayWord(h)               'before dawn', 'dawn', 'morning', 'noon', 'afternoon', 'dusk', 'night'
 *   <Scutum>                 the curved oblong shield, red with a yellow rim and an iron boss, no emblem (for handA: it hangs at his side)
 *   <Furca load>             the marching pole: from the hand up over the shoulder, with the pack bundle, pot and net bag (`load` 0..1 pops them on)
 *   <HandMill turn>          a two-stone quern on a stand; `turn` in turns spins the top stone and its handle
 *   <Mule t x y s walk lie>  a cartoon mule, side view facing right; `walk` = gait phase in cycles (0 = standing), ears and tail move;
 *                            `lie` 0..1 folds the legs to lie down
 *   <Coin s>                 a plain silver coin (no portrait or lettering)
 *   <Cornu s>                the big round army horn
 */
const mod = (x: number, m: number) => ((x % m) + m) % m;
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a: string, b: string, u: number) => { const A = hex(a), B = hex(b), k = clamp(u); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
const mixHex = (a: string, b: string, u: number) => { const A = hex(a), B = hex(b), k = clamp(u); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };

// [hour, top, bottom, darkness]
const SKY: [number, string, string, number][] = [
  [0, '#0d1433', '#273163', 1], [4.4, '#0d1433', '#273163', 1], [5.4, '#343a78', '#e9876c', 0.6], [6.6, '#7db2ea', '#ffd2a2', 0.18], [8.2, '#4fa3f0', '#c4e9ff', 0],
  [16, '#4fa3f0', '#c4e9ff', 0], [17.6, '#5b78cf', '#ffb36b', 0.15], [19, '#39367a', '#f0695a', 0.5], [20.4, '#0d1433', '#273163', 1], [24, '#0d1433', '#273163', 1],
];
export const skyAt = (h: number): [string, string, number] => {
  const x = mod(h, 24);
  for (let i = 1; i < SKY.length; i++) if (x <= SKY[i][0]) { const [h0, t0, b0, d0] = SKY[i - 1], [h1, t1, b1, d1] = SKY[i], u = (x - h0) / (h1 - h0); return [mixHex(t0, t1, u), mixHex(b0, b1, u), lerp(d0, d1, u)]; }
  return [SKY[0][1], SKY[0][2], 1];
};
export const dayWord = (h: number) => { const x = mod(h, 24); return x < 4.9 ? 'before dawn' : x < 6.8 ? 'dawn' : x < 11.3 ? 'morning' : x < 13.2 ? 'noon' : x < 17 ? 'afternoon' : x < 19.6 ? 'dusk' : 'night'; };
const sunPos = (h: number) => { const u = (mod(h, 24) - 5) / 14; return [lerp(-60, 1140, u), 860 - 640 * Math.sin(Math.PI * clamp(u))] as const; };
const moonPos = (h: number) => { const u = mod(mod(h, 24) - 19, 24) / 10; return [lerp(-60, 1140, u), 820 - 560 * Math.sin(Math.PI * clamp(u))] as const; };

const K = {stroke: INK, strokeWidth: 7, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

const Sky: React.FC<{t: number; h: number; id: string; bottom?: number}> = ({t, h, id, bottom = 1400}) => {
  const [top, bot, dark] = skyAt(h), [sx, sy] = sunPos(h), [mx, my] = moonPos(h), sunUp = mod(h, 24) > 4.8 && mod(h, 24) < 19.3, moonUp = mod(h, 24) > 18.8 || mod(h, 24) < 5.6;
  return (
    <g>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={bot} /></linearGradient></defs>
      <rect x={-300} y={-300} width={1680} height={bottom + 300} fill={`url(#${id})`} />
      {dark > 0.3 && Array.from({length: 46}).map((_, i) => { const x = rnd('sx' + i, -100, 1180), y = rnd('sy' + i, 80, 900), tw = 0.55 + 0.45 * Math.sin(t * 3 + i * 1.7);
        return <circle key={i} cx={x} cy={y} r={rnd('sr' + i, 2, 4.5)} fill="#fff" opacity={(dark - 0.3) / 0.7 * tw} />; })}
      {sunUp && <g transform={`translate(${sx} ${sy})`}>
        <circle r={150} fill="#fff2b0" opacity={0.25} />
        <g transform={`rotate(${t * 14})`}>{Array.from({length: 12}).map((_, i) => <line key={i} x1={0} y1={-96} x2={0} y2={-122} stroke="#ffd34a" strokeWidth={12} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}</g>
        <circle r={74} fill={mix('#ff9a4a', '#ffd84a', 1 - dark * 1.5)} stroke={INK} strokeWidth={7} />
      </g>}
      {moonUp && <g transform={`translate(${mx} ${my})`}>
        <circle r={110} fill="#dfe6ff" opacity={0.12} />
        <path d="M30 -62 A66 66 0 1 0 30 62 A52 52 0 1 1 30 -62Z" fill="#f4f1d8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </g>}
    </g>
  );
};
const CloudsBand: React.FC<{t: number; h: number; ys: number[]; pan?: number}> = ({t, h, ys, pan = 0}) => {
  const [, , dark] = skyAt(h), fill = mix('#ffffff', '#5a6090', dark), warm = mod(h, 24) > 16.5 && mod(h, 24) < 20 ? mix('#ffffff', '#ffc9a8', 0.8) : fill;
  return <g>{ys.map((y, i) => { const x = mod(i * 470 + 160 + t * (16 + i * 5) - pan * 0.08, 1560) - 240, s = 0.7 + (i % 3) * 0.2;
    return <g key={i} transform={`translate(${x} ${y}) scale(${s})`} fill={warm} stroke={INK} strokeWidth={6 / s} strokeLinejoin="round"><path d="M-110 30 Q-140 30 -135 0 Q-130 -30 -95 -25 Q-85 -70 -35 -62 Q-5 -100 45 -72 Q95 -80 105 -35 Q145 -30 138 5 Q135 30 105 30Z" /></g>; })}</g>;
};
const Birds: React.FC<{t: number; h: number}> = ({t, h}) => {
  const x = mod(h, 24); if (x < 6.5 || x > 18) return null;
  return <g fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round">{[0, 1, 2].map((i) => { const bx = mod(t * 70 + i * 90, 1500) - 200, by = 420 + i * 36 + 10 * Math.sin(t * 2 + i), f = 10 * Math.sin(t * 9 + i * 2);
    return <path key={i} d={`M${bx - 18} ${by - f} Q${bx - 8} ${by - 8} ${bx} ${by} Q${bx + 8} ${by - 8} ${bx + 18} ${by - f}`} />; })}</g>;
};
/** darkens what is drawn before it for the hour (night blue) */
const NightWash: React.FC<{h: number; y0?: number}> = ({h, y0 = 0}) => { const d = skyAt(h)[2]; return d > 0.01 ? <rect x={-300} y={y0} width={1680} height={2400} fill="#0b1238" opacity={0.42 * d} /> : null; };
const Hills: React.FC<{pan: number; y: number; color: string; amp: number; wl: number; seed: number}> = ({pan, y, color, amp, wl, seed}) => {
  const off = mod(pan, wl * 2), pts: string[] = [];
  for (let x = -300 - off; x <= 1400 + wl * 2; x += wl / 2) { const i = Math.round((x + off) / (wl / 2)); pts.push(`${x} ${y - amp * (0.6 + 0.4 * Math.sin(i * 1.7 + seed)) * (i % 2 ? 1 : 0.55)}`); }
  let d = `M${-300 - off} 2000 L${pts[0]}`;
  for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1].split(' ').map(Number), [x1, y1] = pts[i].split(' ').map(Number); d += ` Q${(x0 + x1) / 2} ${Math.min(y0, y1) - amp * 0.25} ${x1} ${y1}`; }
  d += ` L${pts[pts.length - 1].split(' ')[0]} 2000Z`;
  return <path d={d} fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
};
const Cypress: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${1.5 * Math.sin(t * 1.3 + x * 0.01)})`}>
    <rect x={-7} y={-30} width={14} height={34} fill="#6b4a2e" stroke={INK} strokeWidth={5} />
    <path d="M0 -250 Q34 -170 30 -80 Q26 -30 0 -24 Q-26 -30 -30 -80 Q-34 -170 0 -250Z" fill="#2f6b3a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-8 -200 Q-16 -140 -14 -80" stroke="#4f9a52" strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>
);
const Milestone: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-26} y={-150} width={52} height={150} rx={20} fill="#e8dfc8" stroke={INK} strokeWidth={6} />
    <rect x={-34} y={-10} width={68} height={16} rx={4} fill="#cfc4a8" stroke={INK} strokeWidth={5} />
    <path d="M-14 -120 L14 -120 M-14 -100 L14 -100 M-14 -80 L6 -80" stroke="#a89c80" strokeWidth={5} strokeLinecap="round" />
  </g>
);
const Tent: React.FC<{x: number; y: number; s?: number; h: number}> = ({x, y, s = 1, h}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round">
    <path d="M-90 0 L-60 -96 L60 -96 L90 0Z" fill="#c79a62" stroke={INK} strokeWidth={6} />
    <path d="M-60 -96 L-40 0 M60 -96 L40 0" stroke="#9c7444" strokeWidth={4} />
    <path d="M-18 0 L0 -70 L18 0Z" fill={mod(h, 24) > 19 || mod(h, 24) < 5 ? '#ffb347' : '#5a3d22'} stroke={INK} strokeWidth={5} />
    <path d="M-60 -96 L60 -96" stroke={INK} strokeWidth={7} />
  </g>
);
const Flag: React.FC<{t: number; x: number; y: number}> = ({t, x, y}) => {
  const w = (k: number) => 10 * Math.sin(t * 5 - k * 1.6);
  return (
    <g>
      <line x1={x} y1={y} x2={x} y2={y - 300} stroke={INK} strokeWidth={14} strokeLinecap="round" /><line x1={x} y1={y} x2={x} y2={y - 300} stroke="#8a6238" strokeWidth={7} strokeLinecap="round" />
      <line x1={x - 70} y1={y - 270} x2={x + 70} y2={y - 270} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <path d={`M${x - 62} ${y - 268} L${x + 62} ${y - 268} L${x + 62 + w(3) * 0.4} ${y - 150 + w(3)} Q${x} ${y - 140 + w(2)} ${x - 62 + w(1) * 0.4} ${y - 150 + w(1)}Z`} fill="#d23a2e" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {[-40, 0, 40].map((dx, i) => <line key={i} x1={x + dx} y1={y - 150 + w(i + 1)} x2={x + dx + w(i) * 0.3} y2={y - 118 + w(i + 1)} stroke="#d9b450" strokeWidth={5} strokeLinecap="round" />)}
    </g>
  );
};
export const Fire: React.FC<{t: number; x: number; y: number; s?: number; o?: number}> = ({t, x, y, s = 1, o = 1}) => o <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <ellipse cx={0} cy={-30} rx={160} ry={110} fill="#ffb347" opacity={0.18 + 0.05 * Math.sin(t * 13)} />
    {[0, 1, 2, 3, 4].map((i) => { const a = mod(t * 0.7 + i * 0.2, 1); return <circle key={'s' + i} cx={10 * Math.sin(i * 3 + t * 2) + a * 30} cy={-80 - a * 260} r={14 + a * 26} fill="#9aa0ad" opacity={0.45 * (1 - a)} />; })}
    <path d="M-60 6 L60 -6 M-60 -6 L60 6" stroke={INK} strokeWidth={22} strokeLinecap="round" /><path d="M-60 6 L60 -6 M-60 -6 L60 6" stroke="#7a4a26" strokeWidth={13} strokeLinecap="round" />
    {[[-24, 1.0, '#ff7a2e'], [18, 0.85, '#ff9a3c'], [0, 1.25, '#ffcf4a']].map(([dx, k, c], i) => { const f = 1 + 0.18 * Math.sin(t * (11 + i * 3) + i), hgt = 90 * (k as number) * f;
      return <path key={i} d={`M${(dx as number) - 30} 0 Q${(dx as number) - 34} ${-hgt * 0.5} ${(dx as number) + 6 * Math.sin(t * 9 + i)} ${-hgt} Q${(dx as number) + 34} ${-hgt * 0.5} ${(dx as number) + 30} 0Z`} fill={c as string} stroke={INK} strokeWidth={5} strokeLinejoin="round" />; })}
  </g>
);

/** the set: see the header. scroll in px (road), ditch/rampart/stakes 0..1 (camp), fireX/fire (camp) */
export const RomanWorld: React.FC<{t: number; h: number; kind: 'road' | 'camp' | 'tent'; scroll?: number; ditch?: number; rampart?: number; stakes?: number; fireX?: number; fire?: number; children?: React.ReactNode}> =
({t, h, kind, scroll = 0, ditch = 1, rampart = 1, stakes = 1, fireX = 860, fire = 0, children}) => {
  const [, , dark] = skyAt(h);
  if (kind === 'tent') {
    const lamp = 0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 7.3), [top, bot] = skyAt(h);
    return (
      <g>
        <rect x={-300} y={-300} width={1680} height={2520} fill="#8a5f36" />
        {/* hide panels, stitched */}
        {Array.from({length: 7}).map((_, i) => <path key={i} d={`M${-160 + i * 230} 110 L${-120 + i * 230} 1400`} stroke="#6a4626" strokeWidth={5} strokeDasharray="14 12" />)}
        {Array.from({length: 6}).map((_, i) => <path key={'h' + i} d={`M-300 ${300 + i * 200} Q540 ${320 + i * 200} 1380 ${300 + i * 200}`} stroke="#6a4626" strokeWidth={5} strokeDasharray="14 12" fill="none" />)}
        <path d="M-300 -300 L1380 -300 L1380 130 Q540 60 -300 130Z" fill="#6d4826" stroke={INK} strokeWidth={8} />
        <line x1={-300} y1={112} x2={1380} y2={112} stroke={INK} strokeWidth={26} /><line x1={-300} y1={112} x2={1380} y2={112} stroke="#a0703e" strokeWidth={14} />
        {/* door flap with the sky outside */}
        <defs><linearGradient id="tentSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={bot} /></linearGradient></defs>
        <path d="M900 1400 L960 430 L1100 430 L1100 1400Z" fill="url(#tentSky)" stroke={INK} strokeWidth={8} />
        {dark > 0.3 && [0, 1, 2, 3].map((i) => <circle key={i} cx={990 + i * 25} cy={520 + (i % 2) * 60} r={3} fill="#fff" opacity={dark} />)}
        <path d={`M900 1400 L960 430 Q${930 + 8 * Math.sin(t * 1.6)} 900 ${870 + 6 * Math.sin(t * 1.6)} 1400Z`} fill="#a77a48" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        {/* floor */}
        <rect x={-300} y={1400} width={1680} height={700} fill="#b48a52" />
        <line x1={-300} y1={1400} x2={1380} y2={1400} stroke={INK} strokeWidth={8} />
        {Array.from({length: 40}).map((_, i) => { const x = rnd('st' + i, -60, 1140), y = rnd('sty' + i, 1420, 1900); return <line key={i} x1={x} y1={y} x2={x + rnd('stl' + i, -40, 40)} y2={y + rnd('stv' + i, -8, 8)} stroke="#e0bd78" strokeWidth={5} strokeLinecap="round" />; })}
        {/* hanging oil lamp */}
        <g transform={`translate(300 112) rotate(${4 * Math.sin(t * 1.4)})`}>
          <line x1={0} y1={0} x2={0} y2={150} stroke={INK} strokeWidth={5} />
          <circle cx={0} cy={186} r={150 * lamp} fill="#ffd27a" opacity={0.22 * (0.4 + 0.6 * dark)} />
          <path d="M-46 160 Q0 196 46 160 L36 150 L-36 150Z" fill="#c8833a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d={`M30 152 Q${38 + 3 * Math.sin(t * 15)} ${126 - 8 * lamp} 40 148Z`} fill="#ffcf4a" stroke={INK} strokeWidth={4} />
        </g>
        {Array.from({length: 14}).map((_, i) => { const a = mod(t * 0.08 + i * 0.07, 1); return <circle key={'m' + i} cx={300 + 180 * Math.sin(i * 2.1 + t * 0.4)} cy={380 + a * 600} r={3.5} fill="#fff3c4" opacity={0.6 * Math.sin(Math.PI * a)} />; })}
        <rect x={-300} y={-300} width={1680} height={2520} fill="#0b1238" opacity={0.25 * dark} />
        {children}
      </g>
    );
  }
  if (kind === 'road') {
    const rs = mod(scroll, 2400);
    return (
      <g>
        <Sky t={t} h={h} id="romanSkyR" />
        <CloudsBand t={t} h={h} ys={[250, 390, 520]} pan={scroll} />
        <Birds t={t} h={h} />
        <Hills pan={scroll * 0.12} y={1050} color="#7fae6a" amp={170} wl={520} seed={1} />
        <Hills pan={scroll * 0.3} y={1180} color="#5e9a4e" amp={110} wl={380} seed={4} />
        {Array.from({length: 4}).map((_, i) => <Cypress key={i} t={t} x={mod(i * 420 + 130 - scroll * 0.6, 1680) - 300} y={1290} s={0.8 + (i % 2) * 0.18} />)}
        <rect x={-300} y={1290} width={1680} height={800} fill="#6fae55" />
        {/* the road: kerb, paving, kerb */}
        <rect x={-300} y={1310} width={1680} height={210} fill="#a9a39a" stroke={INK} strokeWidth={7} />
        {Array.from({length: 26}).map((_, i) => { const row = i % 3, x = mod(i * 113 + row * 47 - scroll, 1680) - 300, y = 1318 + row * 68;
          return <path key={i} d={`M${x} ${y} L${x + 100} ${y + 4} L${x + 104} ${y + 62} L${x - 4} ${y + 60}Z`} fill={['#c2bcb2', '#b5afa4', '#cbc5ba'][i % 3]} stroke={INK} strokeWidth={4} strokeLinejoin="round" />; })}
        <rect x={-300} y={1296} width={1680} height={22} fill="#d8d2c4" stroke={INK} strokeWidth={6} />
        <rect x={-300} y={1514} width={1680} height={22} fill="#d8d2c4" stroke={INK} strokeWidth={6} />
        {Array.from({length: 2}).map((_, i) => <Milestone key={i} x={mod(i * 1200 + 900 - rs * 0.999, 2400) - 300} y={1300} />)}
        <NightWash h={h} />
        {children}
      </g>
    );
  }
  // camp
  const dD = clamp(ditch), rH = 150 * clamp(rampart), nS = 9;
  return (
    <g>
      <Sky t={t} h={h} id="romanSkyC" />
      <CloudsBand t={t} h={h} ys={[240, 380]} />
      <Birds t={t} h={h} />
      <Hills pan={0} y={1060} color="#7fae6a" amp={140} wl={560} seed={2} />
      <rect x={-300} y={1150} width={1680} height={900} fill="#8fbf62" />
      {[0, 1].map((r) => Array.from({length: 7}).map((_, i) => <Tent key={r + '-' + i} x={-40 + i * 190 + r * 95} y={1170 + r * 70} s={0.62 + r * 0.14} h={h} />))}
      <Flag t={t} x={150} y={1330} />
      <rect x={-300} y={1300} width={1680} height={800} fill="#9ccc6a" />
      <line x1={-300} y1={1300} x2={1380} y2={1300} stroke="#7aa94e" strokeWidth={6} />
      <Fire t={t} x={fireX} y={1395} o={fire} />
      {/* the ditch, dug from the top down */}
      <path d={`M590 1400 L${640 + 20 * (1 - dD)} ${1400 + 150 * dD} L${790 - 20 * (1 - dD)} ${1400 + 150 * dD} L840 1400Z`} fill="#6b4a2e" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {/* the rampart, piled up from the ditch earth */}
      {rH > 2 && <path d={`M820 1400 Q850 ${1400 - rH} 900 ${1400 - rH} L1380 ${1400 - rH} L1380 1400Z`} fill="#9a7048" stroke={INK} strokeWidth={7} strokeLinejoin="round" />}
      {rH > 2 && <path d={`M870 ${1400 - rH + 30} L1380 ${1400 - rH + 30}`} stroke="#7d5838" strokeWidth={5} strokeDasharray="30 22" />}
      {Array.from({length: nS}).map((_, i) => { const a = seg(stakes, i / nS, (i + 1) / nS); if (a <= 0) return null; const x = 905 + i * 60, y = 1400 - rH - 120 * (1 - a) ** 2;
        return <g key={i} opacity={Math.min(1, a * 3)}><path d={`M${x - 11} ${y + 10} L${x - 11} ${y - 120} L${x} ${y - 142} L${x + 11} ${y - 120} L${x + 11} ${y + 10}Z`} fill="#b07a46" stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>; })}
      <NightWash h={h} y0={-300} />
      {children}
    </g>
  );
};

/** the corner clock: day half on top, night half below; the hand carries the sun or the moon */
export const DayClock: React.FC<{t: number; h: number; x: number; y: number; r?: number; spin?: number; word?: boolean; pill?: number}> = ({t, h, x, y, r = 110, spin = 0, word = true, pill = 34}) => {
  const rot = (mod(h, 24) - 12) * 15, sunUp = mod(h, 24) > 5 && mod(h, 24) < 19, [top] = skyAt(h);
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 16} fill="#fff" stroke={INK} strokeWidth={8} />
      <path d={`M${-r} 0 A${r} ${r} 0 0 1 ${r} 0Z`} fill="#8fd0ff" />
      <path d={`M${-r} 0 A${r} ${r} 0 0 0 ${r} 0Z`} fill="#1c2452" />
      {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={-r * 0.55 + i * r * 0.27} cy={r * (0.35 + 0.18 * (i % 2))} r={3.5} fill="#fff" />)}
      <path d={`M${-r} 0 L${r} 0`} stroke={INK} strokeWidth={4} />
      {Array.from({length: 24}).map((_, i) => { const a = (i * 15 * Math.PI) / 180; return <line key={i} x1={Math.sin(a) * r * 0.86} y1={-Math.cos(a) * r * 0.86} x2={Math.sin(a) * r} y2={-Math.cos(a) * r} stroke={i % 6 ? '#ffffffaa' : '#fff'} strokeWidth={i % 6 ? 3 : 6} />; })}
      <circle r={r} fill="none" stroke={INK} strokeWidth={7} />
      {spin > 0.05 && <circle r={r * 0.7} fill="none" stroke="#fff" strokeWidth={r * 0.5} opacity={0.35 * spin} />}
      <g transform={`rotate(${rot})`}>
        <line x1={0} y1={14} x2={0} y2={-r * 0.62} stroke={INK} strokeWidth={10} strokeLinecap="round" />
        <g transform={`translate(0 ${-r * 0.7}) rotate(${-rot})`}>
          {sunUp ? <g><g transform={`rotate(${t * 40})`}>{Array.from({length: 8}).map((_, i) => <line key={i} x1={0} y1={-24} x2={0} y2={-34} stroke="#ffb53a" strokeWidth={6} strokeLinecap="round" transform={`rotate(${i * 45})`} />)}</g><circle r={20} fill="#ffd84a" stroke={INK} strokeWidth={5} /></g>
            : <path d="M8 -20 A21 21 0 1 0 8 20 A16 16 0 1 1 8 -20Z" fill="#f4f1d8" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />}
        </g>
      </g>
      <circle r={10} fill={INK} />
      {word && <g transform={`translate(0 ${r + 20 + pill * 1.2})`}><Pill text={dayWord(h)} size={pill} fill={mix(top, '#ffffff', 0.55)} /></g>}
    </g>
  );
};

/** the shield, for handA (it hangs at his side, behind the body) */
export const Scutum: React.FC<{s?: number; rot?: number}> = ({s = 1, rot = 0}) => (
  <g transform={`scale(${s}) rotate(${rot})`} strokeLinejoin="round">
    <path d="M-62 -130 Q0 -146 62 -130 L66 130 Q0 146 -66 130Z" fill="#c8322b" stroke={INK} strokeWidth={8} />
    <path d="M-50 -118 Q0 -132 50 -118 L53 118 Q0 132 -53 118Z" fill="none" stroke="#e8b84a" strokeWidth={7} />
    <path d="M-54 0 L54 0 M0 -120 L0 120" stroke="#a8261f" strokeWidth={6} />
    <circle r={30} fill="#b8c0cb" stroke={INK} strokeWidth={7} />
    <circle cx={-8} cy={-8} r={9} fill="#fff" opacity={0.55} />
  </g>
);
/** the marching pole with the pack, held in the front hand (handB-free: draw it at the hand point yourself, in character space) */
export const Furca: React.FC<{load?: number; t?: number}> = ({load = 1, t = 0}) => {
  const L = 300, ex = -0.5 * L, ey = -0.86 * L, sw = 4 * Math.sin(t * 5.5), it = (i: number) => clamp((load * 4 - i) * 1.4);
  return (
    <g strokeLinejoin="round">
      <line x1={30} y1={50} x2={ex} y2={ey} stroke={INK} strokeWidth={15} strokeLinecap="round" /><line x1={30} y1={50} x2={ex} y2={ey} stroke="#a0703e" strokeWidth={8} strokeLinecap="round" />
      <line x1={ex - 50} y1={ey + 26} x2={ex + 40} y2={ey - 26} stroke={INK} strokeWidth={12} strokeLinecap="round" /><line x1={ex - 50} y1={ey + 26} x2={ex + 40} y2={ey - 26} stroke="#a0703e" strokeWidth={6} strokeLinecap="round" />
      {it(0) > 0 && <g transform={`translate(${ex - 10} ${ey + 22}) rotate(${sw}) scale(${it(0)})`}><path d="M-50 0 Q-60 70 -10 82 Q60 86 54 10 Q20 -12 -50 0Z" fill="#c99a5e" stroke={INK} strokeWidth={6} /><path d="M-40 18 Q0 30 44 20" stroke="#8a6238" strokeWidth={5} fill="none" /></g>}
      {it(1) > 0 && <g transform={`translate(${ex + 38} ${ey - 8}) rotate(${sw * 1.4}) scale(${it(1)})`}><line x1={0} y1={0} x2={0} y2={30} stroke={INK} strokeWidth={4} /><path d="M-26 30 L26 30 L20 62 Q0 70 -20 62Z" fill="#c8833a" stroke={INK} strokeWidth={5} /></g>}
      {it(2) > 0 && <g transform={`translate(${ex - 52} ${ey + 34}) rotate(${sw * 1.2}) scale(${it(2)})`}><line x1={0} y1={0} x2={0} y2={18} stroke={INK} strokeWidth={4} /><circle cx={0} cy={46} r={28} fill="#e4d6a8" stroke={INK} strokeWidth={5} /><path d="M-26 40 L26 52 M-24 56 L24 34 M-10 20 L-6 72 M10 20 L6 72" stroke="#a89060" strokeWidth={3} /></g>}
      {it(3) > 0 && <g transform={`translate(${ex + 8} ${ey - 18}) scale(${it(3)})`}><path d="M-34 0 L34 -14 L36 0 L-32 14Z" fill="#7a5a3a" stroke={INK} strokeWidth={5} /></g>}
    </g>
  );
};
/** a two-stone hand mill (quern) on a low stand; turn = turns of the top stone */
export const HandMill: React.FC<{turn?: number}> = ({turn = 0}) => {
  const a = turn * Math.PI * 2, hx = 62 * Math.cos(a), back = Math.sin(a) < 0;
  const handle = <g><line x1={hx} y1={-74} x2={hx} y2={-128} stroke={INK} strokeWidth={14} strokeLinecap="round" /><line x1={hx} y1={-74} x2={hx} y2={-128} stroke="#a0703e" strokeWidth={7} strokeLinecap="round" /></g>;
  return (
    <g strokeLinejoin="round">
      <rect x={-110} y={-30} width={220} height={30} rx={6} fill="#8a6238" stroke={INK} strokeWidth={6} />
      <path d="M-92 -30 L-92 -62 Q0 -76 92 -62 L92 -30 Q0 -20 -92 -30Z" fill="#9b9790" stroke={INK} strokeWidth={6} />
      {back && handle}
      <path d="M-86 -62 L-86 -94 Q0 -110 86 -94 L86 -62 Q0 -50 -86 -62Z" fill="#b3aea5" stroke={INK} strokeWidth={6} />
      <ellipse cx={0} cy={-98} rx={84} ry={14} fill="#c9c4bb" stroke={INK} strokeWidth={5} />
      <ellipse cx={0} cy={-98} rx={18} ry={6} fill="#5a544c" />
      {[0, 1, 2].map((i) => { const q = a + i * 2.1; return Math.sin(q) > 0 ? null : <line key={i} x1={70 * Math.cos(q)} y1={-90} x2={70 * Math.cos(q)} y2={-68} stroke="#8e8a83" strokeWidth={4} />; })}
      {!back && handle}
      <path d="M-100 -30 Q-120 -26 -126 -14 Q-110 -12 -96 -18Z" fill="#f4ecd6" stroke={INK} strokeWidth={4} />
    </g>
  );
};
/** cartoon mule, side view facing right, feet on y = 0 */
export const Mule: React.FC<{t: number; x: number; y: number; s?: number; walk?: number; lie?: number; flip?: boolean}> = ({t, x, y, s = 1, walk = 0, lie = 0, flip = false}) => {
  const ph = walk * Math.PI * 2, L = 120 * (1 - 0.72 * clamp(lie)), body = -L - 40, tail = 14 * Math.sin(t * 3.1), ear = 8 * Math.sin(t * 2.3) * (Math.sin(t * 0.9) > 0.6 ? 1 : 0.2);
  const leg = (lx: number, k: number) => { const sw = walk ? 22 * Math.sin(ph + k) : 0, lift = walk ? Math.max(0, 14 * Math.sin(ph + k + 1.57)) : 0;
    return lie > 0.5 ? <path key={lx} d={`M${lx} ${body + 30} Q${lx + 40} ${-14} ${lx + 70} -8`} stroke={INK} strokeWidth={15} fill="none" strokeLinecap="round" /> :
      <g key={lx}><path d={`M${lx} ${body + 30} L${lx + sw * 0.5} ${-L * 0.45 - lift} L${lx + sw} ${-lift}`} stroke={INK} strokeWidth={15} fill="none" strokeLinecap="round" strokeLinejoin="round" /><rect x={lx + sw - 11} y={-12 - lift} width={22} height={14} rx={4} fill="#3a2a1e" /></g>; };
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} strokeLinejoin="round">
      {leg(-70, Math.PI)}{leg(60, 0)}
      <path d={`M-108 ${body - 10} Q${-150 + tail} ${body + 30} ${-140 + tail * 1.4} ${body + 80}`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
      <ellipse cx={-140 + tail * 1.4} cy={body + 92} rx={12} ry={20} fill="#3a2a1e" />
      <ellipse cx={0} cy={body} rx={120} ry={62} fill="#8c7b6a" stroke={INK} strokeWidth={7} />
      <ellipse cx={0} cy={body + 28} rx={84} ry={24} fill="#b9a995" />
      {leg(-40, Math.PI * 0.5)}{leg(84, Math.PI * 1.5)}
      <g transform={`translate(96 ${body - 30}) rotate(${-28 + 4 * Math.sin(t * 1.7)})`}>
        <path d="M-10 26 L40 -70 L82 -50 L30 40Z" fill="#8c7b6a" stroke={INK} strokeWidth={7} />
        <path d="M-6 20 L36 -66" stroke="#3a2a1e" strokeWidth={10} strokeLinecap="round" />
        <g transform={`translate(62 -70) rotate(${ear})`}><path d="M-14 0 Q-30 -70 -12 -96 Q4 -70 6 0Z" fill="#8c7b6a" stroke={INK} strokeWidth={6} /></g>
        <g transform={`translate(44 -76) rotate(${-14 + ear})`}><path d="M-12 0 Q-28 -66 -12 -92 Q4 -66 6 0Z" fill="#7a6a5a" stroke={INK} strokeWidth={6} /></g>
        <path d="M40 -66 Q76 -30 112 -14 Q126 4 108 18 Q84 22 58 8Z" fill="#8c7b6a" stroke={INK} strokeWidth={7} />
        <path d="M92 -8 Q122 -6 118 12 Q100 22 84 12Z" fill="#c9b8a4" stroke={INK} strokeWidth={5} />
        <circle cx={62} cy={-40} r={7} fill={INK} /><circle cx={64} cy={-42} r={2.4} fill="#fff" />
        <circle cx={108} cy={2} r={3.5} fill={INK} />
      </g>
    </g>
  );
};
export const Coin: React.FC<{s?: number; spin?: number}> = ({s = 1, spin = 0}) => (
  <g transform={`scale(${s * Math.max(0.12, Math.abs(Math.cos(spin)))} ${s})`}>
    <circle r={40} fill="#d7dbe2" stroke={INK} strokeWidth={6} />
    <circle r={30} fill="none" stroke="#9aa1ad" strokeWidth={4} strokeDasharray="5 5" />
    <path d="M-18 -16 Q-6 -24 6 -20" stroke="#fff" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.8} />
  </g>
);
export const Cornu: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`} strokeLinecap="round">
    <path d="M-60 60 A80 80 0 1 1 60 50" fill="none" stroke={INK} strokeWidth={26} /><path d="M-60 60 A80 80 0 1 1 60 50" fill="none" stroke="#e0a83a" strokeWidth={15} />
    <line x1={-50} y1={-20} x2={60} y2={20} stroke={INK} strokeWidth={14} /><line x1={-50} y1={-20} x2={60} y2={20} stroke="#a0703e" strokeWidth={7} />
    <path d="M52 30 L100 40 L96 84 Z" fill="#e0a83a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  </g>
);
/** a short line of sticker text for this set (white with ink edge) */
export const RomanLabel: React.FC<{text: string; size?: number; fill?: string}> = ({text, size = 64, fill = '#fff'}) => <Txt size={size} fill={fill} stroke={INK} sw={size * 0.24}>{text}</Txt>;
export const ROMAN_C = {...C, red: '#c8322b', gold: '#e8b84a', iron: '#b8c0cb'};
