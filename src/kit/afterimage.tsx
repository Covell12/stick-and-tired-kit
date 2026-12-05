import React from 'react';
import {INK} from './Stickman';
import {SERIF} from './EditRun';

/**
 * Afterimage kit (added Dec 4, 2026 by afterimage): a "stare at the dot" illusion you do with your own eyes.
 *
 *   SunnyHill  new set: a bright sunny hillside in big flat shapes and thick ink, made to be shown in negative (`Invert`): sky, sun with
 *              rays, two clouds, a kite on a string, a far hill with a red-roofed cottage, a tree, a near hill with flowers.
 *              Content area: sky x 120-960, y 220-720 (the sun sits right at 890, 455; the kite top left). Host at px 540, ground 1600,
 *              scale 2.4 (his head then fills the middle of the frame). `hand` = where the kite string ends (the host's back hand).
 *              Moving parts (sun rays turn, clouds bob, kite and tail flutter, flowers and tree sway) are periodic in `t` with `period`
 *              seconds, so t = 0 and t = period draw the same picture (a Short can loop back to its first frame). Pass a FIXED t
 *              wherever the picture must not move (the stare).
 *   Invert     wrapper: draws its children with every colour inverted exactly (255 minus each sRGB channel), the negative that makes
 *              the afterimage come out in the normal colours. `id` unique per frame.
 *   StareDot   red fixation dot with a thin countdown ring round it and the seconds left under it (`left` seconds, `frac` 0..1 done).
 *   Label      white serif line centred on any x (the kit's `Serif` is always centred on 540).
 */

const TAU = Math.PI * 2;

export const Invert: React.FC<{id: string; children: React.ReactNode}> = ({id, children}) => (
  <g>
    <defs>
      <filter id={id} filterUnits="userSpaceOnUse" x={-200} y={-200} width={1480} height={2320} colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="-1 0 0 0 1  0 -1 0 0 1  0 0 -1 0 1  0 0 0 1 0" />
      </filter>
    </defs>
    <g filter={`url(#${id})`}>{children}</g>
  </g>
);

const Cloud: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-150 40 Q-170 -20 -105 -30 Q-95 -95 -20 -85 Q30 -140 90 -75 Q160 -80 150 -10 Q190 30 140 50 Z" fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M-95 20 Q-60 30 -20 18" fill="none" stroke="#cfe6f5" strokeWidth={10} strokeLinecap="round" />
  </g>
);

const Flower: React.FC<{x: number; y: number; c: string; a: number; s?: number}> = ({x, y, c, a, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g transform={`rotate(${a})`}>
      <path d="M0 0 Q-6 -40 0 -78" stroke="#22803a" strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d="M-2 -34 Q-30 -48 -34 -30 Q-18 -22 -2 -34Z" fill="#2fa34a" stroke={INK} strokeWidth={4} />
      <g transform="translate(0 -84)">
        {[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx={0} cy={-17} rx={13} ry={18} transform={`rotate(${r})`} fill={c} stroke={INK} strokeWidth={4.5} />)}
        <circle r={11} fill="#ffb21f" stroke={INK} strokeWidth={4.5} />
      </g>
    </g>
  </g>
);

const FLOWERS: [number, number, string, number][] = [
  [110, 1560, '#ff5a7a', 1.1], [300, 1500, '#ffd02e', 0.95], [800, 1515, '#ffffff', 1], [960, 1590, '#ff5a7a', 1.15], [215, 1730, '#ffffff', 1.2],
  [880, 1745, '#ffd02e', 1.2], [400, 1820, '#ff5a7a', 1.1], [690, 1800, '#c77dff', 1.1], [60, 1830, '#ffd02e', 1.0], [1030, 1850, '#c77dff', 1.0],
];

export const SunnyHill: React.FC<{t: number; period?: number; hand?: [number, number]; id?: string}> = ({t, period = 10, hand, id = 'sh'}) => {
  const ph = (t / period) * TAU;                         // one full cycle per period: t = 0 and t = period give the same picture
  const rays = (t / period) * 30;                        // 12 rays: one ray spacing (30 degrees) per period
  const kx = 215 + 14 * Math.sin(ph), ky = 405 + 12 * Math.sin(2 * ph);
  const st = {stroke: INK, strokeWidth: 10, strokeLinejoin: 'round' as const};
  return (
    <g>
      <defs>
        <linearGradient id={`${id}Sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f97e6" /><stop offset="0.62" stopColor="#6cc0f5" /><stop offset="1" stopColor="#b5e3ff" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-200} width={1480} height={2320} fill={`url(#${id}Sky)`} />
      {/* sun */}
      <g transform={`translate(890 455) scale(0.78) rotate(${rays})`}>
        {Array.from({length: 12}).map((_, i) => <path key={i} d="M-22 -150 L0 -215 L22 -150Z" transform={`rotate(${i * 30})`} fill="#ffb21f" {...st} strokeWidth={9} />)}
        <circle r={125} fill="#ffd02e" {...st} strokeWidth={12} />
        <circle cx={-38} cy={-40} r={34} fill="#fff1a6" />
      </g>
      {/* clouds */}
      <Cloud x={250 + 30 * Math.sin(ph)} y={640} s={1.05} />
      <Cloud x={975 - 22 * Math.sin(ph)} y={800 + 6 * Math.sin(2 * ph)} s={0.7} />
      {/* far hill and cottage */}
      <path d="M-200 1230 Q200 1090 560 1170 Q860 1225 1280 1120 L1280 2120 L-200 2120Z" fill="#8ad86a" {...st} />
      <g transform="translate(870 1062)">
        <rect x={-78} y={0} width={156} height={112} fill="#fff2c4" {...st} strokeWidth={8} />
        <path d="M-102 6 L0 -78 L102 6Z" fill="#e8413a" {...st} strokeWidth={8} />
        <rect x={-18} y={46} width={40} height={66} fill="#8a5a2b" stroke={INK} strokeWidth={6} />
        <rect x={-62} y={30} width={34} height={32} fill="#6ecbff" stroke={INK} strokeWidth={6} />
        <rect x={40} y={30} width={30} height={32} fill="#6ecbff" stroke={INK} strokeWidth={6} />
      </g>
      {/* tree */}
      <g transform={`translate(165 1450)`}>
        <path d="M-28 0 L-20 -300 L20 -300 L28 0Z" fill="#8a5a2b" {...st} strokeWidth={9} />
        <g transform={`rotate(${2.2 * Math.sin(ph + 1)} 0 -300)`}>
          <circle cx={-80} cy={-360} r={95} fill="#2fa34a" {...st} />
          <circle cx={85} cy={-370} r={100} fill="#2fa34a" {...st} />
          <circle cx={0} cy={-450} r={120} fill="#2fa34a" {...st} />
          <path d="M-60 -470 Q-30 -520 20 -515" fill="none" stroke="#5cd16e" strokeWidth={16} strokeLinecap="round" />
          <circle cx={-45} cy={-380} r={14} fill="#e8413a" stroke={INK} strokeWidth={4} />
          <circle cx={60} cy={-410} r={14} fill="#e8413a" stroke={INK} strokeWidth={4} />
          <circle cx={20} cy={-330} r={14} fill="#e8413a" stroke={INK} strokeWidth={4} />
        </g>
      </g>
      {/* near hill */}
      <path d="M-200 1470 Q540 1300 1280 1450 L1280 2120 L-200 2120Z" fill="#46c35a" {...st} />
      <path d="M-200 1700 Q540 1600 1280 1720 L1280 2120 L-200 2120Z" fill="#3bb04f" />
      {FLOWERS.map(([x, y, c, s], i) => <Flower key={i} x={x} y={y} c={c} s={s} a={6 * Math.sin(3 * ph + i * 1.3)} />)}
      {/* kite: string to the host's hand */}
      {hand && <path d={`M${hand[0]} ${hand[1]} Q${(hand[0] + kx) / 2 - 60} ${(hand[1] + ky) / 2} ${kx} ${ky + 70}`} fill="none" stroke={INK} strokeWidth={4} />}
      <g transform={`translate(${kx} ${ky}) rotate(${-8 + 5 * Math.sin(2 * ph)})`}>
        <path d={`M0 70 Q${-30 + 14 * Math.sin(3 * ph)} 130 ${10 + 12 * Math.sin(3 * ph + 1)} 180 Q${40 + 14 * Math.sin(3 * ph + 2)} 230 ${10} 280`} fill="none" stroke={INK} strokeWidth={5} />
        {[0.3, 0.55, 0.8].map((u, i) => <path key={i} d="M-14 -8 L0 0 L-14 8 Z M14 -8 L0 0 L14 8Z" transform={`translate(${8 + 18 * Math.sin(3 * ph + i)} ${70 + u * 210})`} fill={i % 2 ? '#ffd02e' : '#2447d6'} stroke={INK} strokeWidth={3} />)}
        <path d="M0 -80 L58 0 L0 70 L-58 0Z" fill="#e8413a" {...st} strokeWidth={8} />
        <path d="M0 -80 L0 70 M-58 0 L58 0" stroke={INK} strokeWidth={5} />
        <path d="M0 -80 L58 0 L0 0Z" fill="#ffd02e" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M0 0 L-58 0 L0 70Z" fill="#ffd02e" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </g>
    </g>
  );
};

/** red fixation dot at (0,0) with a countdown ring (frac 0..1 done) and the whole seconds left under it */
export const StareDot: React.FC<{frac: number; left?: number; r?: number; opacity?: number}> = ({frac, left, r = 54, opacity = 1}) => {
  const a = Math.min(0.9999, Math.max(0, frac)) * TAU;
  const x = r * Math.sin(a), y = -r * Math.cos(a);
  return (
    <g opacity={opacity}>
      <circle r={r} fill="none" stroke="#fff" strokeOpacity={0.28} strokeWidth={8} />
      {frac > 0 && <path d={`M0 ${-r} A${r} ${r} 0 ${a > Math.PI ? 1 : 0} 1 ${x} ${y}`} fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" />}
      <circle r={15} fill="#ff2a2a" stroke="#fff" strokeWidth={3} />
      {left !== undefined && (
        <g transform={`translate(0 ${r + 64})`}>
          <text textAnchor="middle" fontFamily={SERIF} fontSize={60} fill="#000" opacity={0.5} transform="translate(0 3)" style={{filter: 'blur(6px)'}}>{left}</text>
          <text textAnchor="middle" fontFamily={SERIF} fontSize={60} fill="#fff">{left}</text>
        </g>
      )}
    </g>
  );
};

/** white serif line (edit lettering, GUIDE 2c) centred on x, cutting in with a short blur */
export const Label: React.FC<{t: number; at: number; out: number; x?: number; y: number; size: number; fill?: string; shadow?: number; children: string}> =({t, at, out, x = 540, y, size, fill = '#fff', shadow = 0.55, children}) => {
  if (t < at || t >= out) return null;
  const u = Math.min(1, (t - at) / 0.07), v = Math.min(1, (out - t) / 0.07);
  return (
    <g transform={`translate(${x} ${y})`} opacity={Math.min(u, v)}>
      {shadow > 0 && <text textAnchor="middle" fontFamily={SERIF} fontSize={size} fill="#000" opacity={shadow} transform="translate(0 4)" style={{filter: 'blur(10px)', whiteSpace: 'pre'}}>{children}</text>}
      <text textAnchor="middle" fontFamily={SERIF} fontSize={size} letterSpacing={-size * 0.01} fill={fill} style={{filter: u < 1 ? `blur(${(1 - u) * 6}px)` : undefined, whiteSpace: 'pre'}}>{children}</text>
    </g>
  );
};
