import React from 'react';
import {clamp, seg} from './anim';

/* Battlefield set and props (added Dec 2, 2026 for gettysburg-edit, a stickman edit about the Battle of Gettysburg).
 * Painted style with no ink outlines, made to sit inside <OldFilm><Painted>...</Painted></OldFilm> like WheatField; stickmen are drawn after it.
 *   <Ridge t kind time haze>  the set. kind:
 *       'wall'  open field rising gently to a ridge on the right with a low stone wall (x 700-830) and a copse of trees behind it: Pickett's Charge
 *       'hill'  a rocky wooded hill rising on the right (summit x 760-1080 at y about 990): Little Round Top
 *       'field' flat open farmland with a rail fence, a far stone wall and a lone tree: a quiet field, a speaker's platform, a gun line
 *     time 'day' | 'dusk' | 'smoke' (grey-orange battle haze). haze 0..1 adds drifting low smoke banks. Moving parts: clouds, grass, haze, trees.
 *     Content area: the sky above y 800 is free for lettering. Stand figures on ridgeGround(kind, x) (it returns the ground y at x).
 *   <Smoke t puffs>      gun smoke: each puff [x, y, at, size] grows, rises, drifts right with the wind and fades over about 3 s (drawn shapes, no photos)
 *   <Cannon t dir fire>  a field gun on its carriage, side view, dir 1 = muzzle to the right. fire = times it fires: recoil, muzzle flash, smoke
 *   <Musket flash>       a rifle-musket for handB (drawn along +x, so it follows the forearm); flash 0..1 draws the muzzle flash
 *   <MapArrow d t a b>   a campaign-map arrow that draws itself along an SVG path between t = a and t = b, with a head that rides the tip
 * All original drawings. No flags, insignia or emblems of either side are drawn. */
const G = 1400;
const r = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; };
const m = (a: number, n: number) => ((a % n) + n) % n;
const sm = (u: number) => { u = clamp(u); return u * u * (3 - 2 * u); };

export type RidgeKind = 'wall' | 'hill' | 'field';
/** Ground height (y) of the set at x, for standing figures on it. */
export const ridgeGround = (kind: RidgeKind, x: number) =>
  kind === 'wall' ? 1430 - 70 * sm((x - 420) / 520) : kind === 'hill' ? 1560 - 560 * sm((x - 180) / 640) : G;

const SKY = {
  day: ['#7fa8cf', '#c9dbe6', '#efe6cf'], dusk: ['#3d3f63', '#c9786a', '#f4c48a'], smoke: ['#8f877c', '#d2c2a6', '#efdcb8'],
};
const Puff: React.FC<{x: number; y: number; rr: number; c: string; o: number}> = ({x, y, rr, c, o}) => (
  <g opacity={o}>{[[-0.55, 0.12, 0.62], [0, -0.18, 0.8], [0.55, 0.1, 0.6], [0.2, 0.32, 0.55], [-0.3, 0.38, 0.5]].map(([dx, dy, k], i) => <circle key={i} cx={x + dx * rr} cy={y + dy * rr} r={rr * k} fill={c} />)}</g>
);

export const Ridge: React.FC<{t: number; kind?: RidgeKind; time?: 'day' | 'dusk' | 'smoke'; haze?: number; children?: React.ReactNode}> = ({t, kind = 'wall', time = 'day', haze = 0, children}) => {
  const [s0, s1, s2] = SKY[time], dusk = time === 'dusk';
  const grass = dusk ? ['#6f7346', '#4c5233'] : time === 'smoke' ? ['#6a6a3c', '#3f4025'] : ['#9aa45a', '#69753a'];
  const pts = (k: RidgeKind) => Array.from({length: 28}, (_, i) => { const x = -40 + i * 43; return `${x},${ridgeGround(k, x)}`; }).join(' ');
  return (
    <g>
      <defs>
        <linearGradient id="rgSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s0} /><stop offset="0.62" stopColor={s1} /><stop offset="1" stopColor={s2} /></linearGradient>
        <linearGradient id="rgGr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={grass[0]} /><stop offset="1" stopColor={grass[1]} /></linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#rgSky)" />
      {dusk && <><circle cx={300} cy={930} r={190} fill="#ffd9a0" opacity={0.28} /><circle cx={300} cy={930} r={96} fill="#ffe7bf" opacity={0.85} /></>}
      {[[80, 260, 1.2, 7], [640, 470, 0.9, 10], [300, 700, 0.65, 14]].map(([x, y, s, v], i) => (
        <g key={i} transform={`translate(${m(x + t * v, 1500) - 250} ${y}) scale(${s})`} opacity={time === 'smoke' ? 0.5 : 0.85}>
          {[[-120, 20, 70], [-40, -14, 96], [60, -30, 110], [160, 6, 80], [20, 34, 100]].map(([cx, cy, rr], k) => <circle key={k} cx={cx} cy={cy} r={rr} fill={dusk ? '#e8a98a' : '#f6f1e4'} />)}
        </g>
      ))}
      {/* South Mountain on the horizon */}
      <path d={`M0 930 Q160 880 330 905 T640 890 T1080 900 V1100 H0Z`} fill={dusk ? '#5b5a7a' : '#8b9bb0'} opacity={0.9} />
      {/* farm strips and a rail fence in the distance */}
      <path d="M0 1000 Q300 975 600 992 T1080 985 V1200 H0Z" fill={dusk ? '#857a52' : '#c2b27a'} />
      <path d="M0 1040 Q360 1018 700 1036 T1080 1030 V1200 H0Z" fill={dusk ? '#6d7046' : '#a3a862'} />
      <path d={`M0 1056 ${Array.from({length: 26}, (_, i) => `L${i * 44} ${1050 + (i % 2) * 12}`).join(' ')}`} stroke={dusk ? '#4a3c2a' : '#7a6447'} strokeWidth={3} fill="none" opacity={0.8} />
      {kind === 'field' && <g>
        <path d="M640 1062 Q820 1056 1080 1062" stroke="#8d8478" strokeWidth={12} strokeLinecap="round" opacity={0.9} />
        <g transform={`translate(190 1080) rotate(${1.2 * Math.sin(t * 0.9)})`}><rect x={-9} y={-150} width={18} height={150} fill="#4d3a28" />{[[0, -190, 70], [-52, -150, 52], [54, -152, 56], [8, -132, 60]].map(([x, y, rr], i) => <circle key={i} cx={x} cy={y} r={rr} fill={i % 2 ? '#56603a' : '#4a5233'} />)}</g>
      </g>}
      {kind === 'wall' && <g>
        {/* copse of trees on the ridge, behind the wall */}
        <g transform={`translate(900 1120) rotate(${1.1 * Math.sin(t * 0.8)})`}>{[[-70, -60, 70], [0, -90, 90], [80, -55, 72], [30, -20, 80], [-40, -10, 66]].map(([x, y, rr], i) => <circle key={i} cx={x} cy={y} r={rr} fill={i % 2 ? '#52603a' : '#45512f'} />)}<rect x={-8} y={-10} width={16} height={70} fill="#4a3826" /></g>
      </g>}
      {kind === 'hill' && <g>
        {/* the hill's wooded far shoulder */}
        <path d="M540 1150 Q760 860 1080 900 V1300 H540Z" fill={dusk ? '#3c4428' : '#46522f'} />
        {Array.from({length: 9}).map((_, i) => { const x = 640 + i * 52, y = 935 + Math.abs(i - 5) * 14 + (i < 3 ? 60 - i * 16 : 0); return <g key={i} transform={`translate(${x} ${y}) rotate(${1.4 * Math.sin(t * 0.9 + i)})`}><rect x={-5} y={-8} width={10} height={50} fill="#3d2f20" /><circle cx={0} cy={-34} r={34 + (i % 3) * 8} fill={i % 2 ? '#3f4b2a' : '#4a5833'} /></g>; })}
      </g>}
      {/* main ground */}
      <polygon points={`-40,1920 ${pts(kind)} 1120,1920`} fill="url(#rgGr)" />
      {kind === 'hill' && Array.from({length: 13}).map((_, i) => {   // boulders on the slope and summit
        const x = 300 + r('bx' + i) * 760, y = ridgeGround('hill', x) + 10 + r('by' + i) * 60, w = 40 + r('bw' + i) * 70;
        return <g key={i}><ellipse cx={x + 6} cy={y + 8} rx={w} ry={w * 0.55} fill="#3a3628" opacity={0.5} /><ellipse cx={x} cy={y} rx={w} ry={w * 0.58} fill={i % 2 ? '#9a978a' : '#86837a'} /><ellipse cx={x - w * 0.25} cy={y - w * 0.2} rx={w * 0.45} ry={w * 0.22} fill="#c4c0b2" opacity={0.6} /></g>;
      })}
      {kind === 'wall' && <g>
        {/* the low stone wall along the ridge: stacked fieldstones */}
        {Array.from({length: 26}).map((_, i) => { const row = i % 3, k = Math.floor(i / 3), x = 690 + k * 18 + row * 9, gy = ridgeGround('wall', x), y = gy - 16 - row * 24; return <ellipse key={i} cx={x + r('wx' + i) * 6} cy={y} rx={22 + r('ww' + i) * 10} ry={15} fill={['#8f8b80', '#a19c90', '#7d7a70'][i % 3]} stroke="#4c483f" strokeWidth={2} />; })}
        {Array.from({length: 14}).map((_, i) => { const x = 860 + i * 18, gy = ridgeGround('wall', x); return <ellipse key={'b' + i} cx={x} cy={gy - 10} rx={16} ry={11} fill="#8f8b80" stroke="#4c483f" strokeWidth={2} opacity={0.7} />; })}
      </g>}
      {children}
      {/* grass tufts that sway in the wind */}
      {Array.from({length: 40}).map((_, i) => { const x = r('gx' + kind + i) * 1080, y = ridgeGround(kind, x) + 30 + r('gy' + i) * 440, h = 22 + r('gh' + i) * 26, sw = 8 * Math.sin(t * 1.5 + x * 0.013 + i);
        return <path key={i} d={`M${x - 6} ${y} Q${x - 4 + sw * 0.5} ${y - h * 0.6} ${x - 8 + sw} ${y - h} M${x + 4} ${y} Q${x + 5 + sw * 0.5} ${y - h * 0.7} ${x + 8 + sw} ${y - h * 1.15}`} stroke={grass[1]} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.85} />; })}
      {/* low smoke banks drifting across */}
      {haze > 0 && Array.from({length: 7}).map((_, i) => { const x = m(r('hx' + i) * 1500 + t * (30 + i * 6), 1500) - 250, y = 1060 + r('hy' + i) * 260; return <Puff key={i} x={x} y={y} rr={130 + r('hr' + i) * 90} c={time === 'dusk' ? '#d9c3b0' : '#e9e2d4'} o={0.22 * haze} />; })}
    </g>
  );
};

/** Gun smoke. puffs: [x, y, at, size]. Each grows from a burst into a soft cloud, rises, drifts right and fades over `life` seconds. */
export const Smoke: React.FC<{t: number; puffs: [number, number, number, number][]; life?: number; color?: string; wind?: number}> = ({t, puffs, life = 3, color = '#efe9dd', wind = 40}) => (
  <g>{puffs.map(([x, y, at, size], i) => {
    const u = (t - at) / life; if (u < 0 || u > 1) return null;
    const g = 1 - (1 - Math.min(1, u * 3)) ** 3;
    return <Puff key={i} x={x + wind * (t - at) + 30 * g * (r('sx' + i) - 0.3)} y={y - 40 * (t - at) - 20 * g} rr={size * (0.35 + 0.75 * g + 0.25 * u)} c={color} o={0.85 * (1 - u) ** 1.4} />;
  })}</g>
);

/** Muzzle flash: a hot star that lasts 0.12 s. */
const Flash: React.FC<{k: number; s?: number}> = ({k, s = 1}) => (k <= 0 ? null : (
  <g transform={`scale(${s * (0.7 + 0.5 * k)})`} opacity={Math.min(1, k * 1.4)}>
    <path d="M0 -26 L22 -8 L70 0 L22 8 L0 26 L8 0Z" fill="#ffd27a" /><path d="M0 -12 L14 -4 L44 0 L14 4 L0 12 L4 0Z" fill="#fff6d8" /><circle r={16} fill="#fff1c0" />
  </g>
));
const flashK = (t: number, times: number[], d = 0.12) => times.reduce((v, at) => (t >= at && t < at + d ? Math.max(v, 1 - (t - at) / d) : v), 0);

/** A field gun, side view, wheels on the ground at (x, y). dir 1 = muzzle to the right. fire = times it fires. */
export const Cannon: React.FC<{t: number; x: number; y: number; dir?: number; scale?: number; fire?: number[]}> = ({t, x, y, dir = 1, scale = 1, fire = []}) => {
  const last = fire.filter((f) => t >= f).pop(), rc = last === undefined ? 0 : (t - last < 0.06 ? (t - last) / 0.06 : Math.max(0, 1 - (t - last - 0.06) / 0.5)) * 22;
  return (
    <g transform={`translate(${x} ${y}) scale(${dir * scale} ${scale})`}>
      <g transform={`translate(${-rc} 0)`}>
        <path d="M-150 -6 L-20 -70 L-6 -58 L-130 6Z" fill="#5a4630" stroke="#2a2118" strokeWidth={5} strokeLinejoin="round" />
        <path d="M-60 -92 L120 -104 Q132 -104 132 -94 L132 -84 Q132 -76 120 -76 L-60 -64 Q-80 -66 -80 -78 Q-80 -90 -60 -92Z" fill="#2c2e2b" stroke="#141512" strokeWidth={5} />
        <path d="M-50 -88 L110 -98" stroke="#6b6e66" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
        <g transform="translate(-10 -40)"><circle r={50} fill="none" stroke="#3b2d1f" strokeWidth={10} />{[0, 1, 2, 3, 4, 5, 6].map((k) => <line key={k} x1={0} y1={0} x2={50 * Math.cos(k * 0.9 + 0.3)} y2={50 * Math.sin(k * 0.9 + 0.3)} stroke="#3b2d1f" strokeWidth={5} />)}<circle r={9} fill="#2a2118" /></g>
      </g>
      <g transform="translate(150 -90)"><Flash k={flashK(t, fire)} s={1.5} /></g>
    </g>
  );
};

/** A rifle-musket held in handB: stock towards the shoulder (-x), barrel along +x. flash 0..1 = muzzle flash. */
export const Musket: React.FC<{flash?: number}> = ({flash = 0}) => (
  <g>
    <path d="M-46 -4 L-6 -7 L118 -4 L118 1 L-6 4 L-48 10 Q-54 4 -46 -4Z" fill="#6b4a2c" stroke="#24190f" strokeWidth={3} strokeLinejoin="round" />
    <path d="M10 -6 L124 -5" stroke="#3a3c3a" strokeWidth={4} strokeLinecap="round" />
    <g transform="translate(128 -4)"><Flash k={flash} s={0.7} /></g>
  </g>
);
export const musketFlash = flashK;

/** A map arrow that draws itself along path d between t = a and t = b (pathLength-normalised), then stays. Head rides the tip. */
export const MapArrow: React.FC<{t: number; d: string; a: number; b: number; color: string; w?: number; dashed?: boolean; out?: number}> = ({t, d, a, b, color, w = 22, dashed, out = 1e9}) => {
  if (t < a || t >= out) return null;
  const u = sm(seg(t, a, b)), id = `ma${Math.round(a * 1000)}${d.length}`;
  return (
    <g>
      <mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}><path d={d} fill="none" stroke="#fff" strokeWidth={w + 16} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${u} 1`} /></mask>
      <g mask={`url(#${id})`}>
        <path d={d} fill="none" stroke="#fff8e6" strokeOpacity={0.9} strokeWidth={w + 12} strokeLinecap={dashed ? 'butt' : 'round'} strokeLinejoin="round" pathLength={1} strokeDasharray={dashed ? '0.05 0.035' : undefined} />
        <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap={dashed ? 'butt' : 'round'} strokeLinejoin="round" pathLength={1} strokeDasharray={dashed ? '0.05 0.035' : undefined} />
      </g>
      <ArrowHead d={d} u={u} color={color} w={w} />
    </g>
  );
};
/** The arrow head at fraction u along path d, pointing along the path (uses a hidden path to measure). */
const ArrowHead: React.FC<{d: string; u: number; color: string; w: number}> = ({d, u, color, w}) => {
  if (typeof document === 'undefined') return null;
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d);
  const L = p.getTotalLength(), q = p.getPointAtLength(L * u), q0 = p.getPointAtLength(Math.max(0, L * u - 6));
  const ang = (Math.atan2(q.y - q0.y, q.x - q0.x) * 180) / Math.PI, s = w / 22;
  return <g transform={`translate(${q.x} ${q.y}) rotate(${ang}) scale(${s})`}><path d="M-8 -30 L40 0 L-8 30Z" fill={color} stroke="#fff8e6" strokeWidth={6} strokeLinejoin="round" /></g>;
};
