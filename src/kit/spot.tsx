import React from 'react';
import {clamp, ein, eout, pop, seg} from './anim';
import {INK} from './Stickman';
import {C, FONT} from './props';

/**
 * Spot the difference (added Dec 4, 2026 by spot-difference). One new set with three rooms, each drawn twice: the plain room and the
 * `alt` copy with three differences. Rooms are drawn in their own 960 x 540 box (origin top left); place one with
 * <g transform="translate(x y)">. Moving parts are driven by `t` and are the same in both copies, so they never count as a difference.
 *
 *   SpotRoom kind alt t id   'bedroom' (window with clouds and swaying curtains, desk lamp, goldfish, rocket poster, running clock, bed
 *                             with teddy, floor mess), 'classroom' (bunting that flutters, chalkboard, spinning globe, running clock,
 *                             window, teacher's desk, pupils' desks), 'kitchen' (fridge with magnets, cupboards, window with a bird,
 *                             dripping tap, steaming pot, swinging utensils, oven knobs, cat with a swaying tail). `id` must be unique per frame.
 *   SPOT_DIFFS[kind]          the three differences in room coordinates {x, y, r, what}; circle them with SpotCircle.
 *   SpotCircle t at r         red marker ring that pops in and draws itself round a difference
 *   SpotTimer t at dur r      countdown ring with whole seconds (green, yellow, red), pulse on each second
 *   SpotCounter n t at        "0/3" counter; `at` = times each find lands (it bumps)
 *   SpotBackdrop t spin       dark indigo game backdrop with turning rays and twinkling dots (fills 1080 x 1920)
 *   SpotFrame w h             ink frame and corner screws drawn over a room
 * Keep differences at x < 840 in the room: on the lower panel the Shorts buttons cover the right edge of the frame.
 */
export const SPOT_W = 960, SPOT_H = 540;
export type SpotKind = 'bedroom' | 'classroom' | 'kitchen';
export const SPOT_DIFFS: Record<SpotKind, {x: number; y: number; r: number; what: string}[]> = {
  bedroom: [
    {x: 110, y: 238, r: 58, what: 'desk lamp faces the other way'},
    {x: 355, y: 136, r: 82, what: 'poster is green, not yellow'},
    {x: 716, y: 468, r: 50, what: 'basketball missing'},
  ],
  classroom: [
    {x: 384, y: 46, r: 42, what: 'one flag is red, not blue'},
    {x: 701, y: 306, r: 40, what: 'apple missing from the desk'},
    {x: 438, y: 150, r: 48, what: '2 + 2 = 5 on the board'},
  ],
  kitchen: [
    {x: 152, y: 262, r: 38, what: 'heart magnet is green, not red'},
    {x: 846, y: 372, r: 34, what: 'one oven knob missing'},
    {x: 650, y: 308, r: 40, what: 'mug handle on the other side'},
  ],
};

const SW = 5;
const ink = {stroke: INK, strokeWidth: SW, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

const Clock: React.FC<{x: number; y: number; r: number; t: number; rim?: string; h?: number; m?: number}> = ({x, y, r, t, rim = C.red, h = 300, m = 60}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#fff" {...ink} stroke={INK} />
    <circle r={r - 6} fill="none" stroke={rim} strokeWidth={6} />
    {[0, 90, 180, 270].map((a) => <line key={a} x1={0} y1={-(r - 14)} x2={0} y2={-(r - 20)} stroke={INK} strokeWidth={4} transform={`rotate(${a})`} />)}
    <line x1={0} y1={0} x2={0} y2={-r * 0.45} stroke={INK} strokeWidth={6} strokeLinecap="round" transform={`rotate(${h})`} />
    <line x1={0} y1={0} x2={0} y2={-r * 0.68} stroke={INK} strokeWidth={4} strokeLinecap="round" transform={`rotate(${m})`} />
    <line x1={0} y1={6} x2={0} y2={-r * 0.74} stroke={C.red} strokeWidth={2.5} transform={`rotate(${(Math.floor(t * 2) / 2) * 36})`} />
    <circle r={4} fill={INK} />
  </g>
);

const Cloud: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-40 10 Q-44 -12 -20 -12 Q-14 -30 6 -24 Q22 -34 32 -16 Q48 -14 44 10 Z" fill="#fff" stroke={INK} strokeWidth={3} />
  </g>
);

// ---------------------------------------------------------------- bedroom
const Bedroom: React.FC<{t: number; alt: boolean; id: string}> = ({t, alt, id}) => {
  const sway = Math.sin(t * 1.6) * 7, fishX = 262 + 16 * Math.sin(t * 1.1), fishDir = Math.cos(t * 1.1) >= 0 ? 1 : -1;
  return (
    <g>
      {/* wall with stripes, skirting, floor */}
      <rect width={960} height={410} fill="#a9d8f5" />
      {Array.from({length: 17}).map((_, i) => <rect key={i} x={i * 60 + 18} y={0} width={22} height={400} fill="#97cdf0" />)}
      <rect y={400} width={960} height={140} fill="#d99a5b" />
      {[445, 495].map((y, i) => <line key={y} x1={0} y1={y} x2={960} y2={y} stroke="#b97a40" strokeWidth={4} />)}
      {[[120, 400, 445], [430, 400, 445], [760, 400, 445], [260, 445, 495], [600, 445, 495], [880, 445, 495], [150, 495, 540], [520, 495, 540]].map(([x, a, b], i) => <line key={i} x1={x} y1={a} x2={x} y2={b} stroke="#b97a40" strokeWidth={4} />)}
      <rect y={394} width={960} height={12} fill="#fff" stroke={INK} strokeWidth={3} />
      {/* window: sky, sun, drifting clouds, frame, curtains */}
      <clipPath id={`${id}-win`}><rect x={52} y={52} width={196} height={176} /></clipPath>
      <rect x={52} y={52} width={196} height={176} fill="#e6f7ff" />
      <g clipPath={`url(#${id}-win)`}>
        <circle cx={200} cy={92} r={24} fill="#ffd84a" stroke={INK} strokeWidth={3} />
        <Cloud x={((t * 14) % 300) + 10} y={110} />
        <Cloud x={((t * 14 + 150) % 300) + 10} y={170} s={0.8} />
      </g>
      <rect x={50} y={50} width={200} height={180} fill="none" stroke="#fff" strokeWidth={12} />
      <rect x={44} y={44} width={212} height={192} fill="none" {...ink} />
      <line x1={150} y1={52} x2={150} y2={228} stroke="#fff" strokeWidth={8} /><line x1={52} y1={140} x2={248} y2={140} stroke="#fff" strokeWidth={8} />
      <line x1={30} y1={40} x2={270} y2={40} {...ink} strokeWidth={7} />
      <path d={`M34 40 H86 Q${80 + sway} 140 ${92 + sway} 246 H${44 + sway * 0.6} Q${30 + sway * 0.3} 140 34 40Z`} fill="#ff8a65" {...ink} />
      <path d={`M266 40 H214 Q${220 + sway} 140 ${208 + sway} 246 H${256 + sway * 0.6} Q${270 + sway * 0.3} 140 266 40Z`} fill="#ff8a65" {...ink} />
      {/* desk with lamp, laptop, goldfish bowl */}
      <rect x={30} y={300} width={300} height={22} rx={4} fill="#a8673a" {...ink} />
      <rect x={46} y={322} width={18} height={84} fill="#8a5330" {...ink} /><rect x={296} y={322} width={18} height={84} fill="#8a5330" {...ink} />
      <rect x={210} y={322} width={86} height={50} fill="#b8784a" {...ink} /><circle cx={253} cy={347} r={5} fill={INK} />
      <g transform={`translate(110 0) scale(${alt ? -1 : 1} 1) translate(-110 0)`}>
        <ellipse cx={92} cy={296} rx={30} ry={8} fill="#3f7fd9" {...ink} />
        <path d="M92 292 L82 240 L112 214" fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M92 292 L82 240 L112 214" fill="none" stroke="#3f7fd9" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M104 200 L146 216 L132 248 L96 226Z" fill="#3f7fd9" {...ink} />
        <path d="M136 234 L160 264 L128 250" fill="#fff6b0" opacity={0.8} />
      </g>
      <rect x={150} y={262} width={74} height={38} rx={4} fill="#5d6577" {...ink} />
      <rect x={158} y={268} width={58} height={26} rx={2} fill="#9fe3c9" />
      <rect x={140} y={296} width={94} height={8} rx={3} fill="#c9ced8" {...ink} strokeWidth={3} />
      <circle cx={262} cy={270} r={30} fill="#cfefff" fillOpacity={0.9} {...ink} />
      <path d="M234 262 Q262 254 290 262" fill="none" stroke="#7fc6ee" strokeWidth={4} />
      <g transform={`translate(${fishX} 276) scale(${fishDir} 1)`}><ellipse rx={9} ry={6} fill="#ff8a3d" stroke={INK} strokeWidth={2} /><path d="M-8 0 L-16 -6 L-16 6Z" fill="#ff8a3d" stroke={INK} strokeWidth={2} /></g>
      {/* poster: rocket on yellow (green in the copy) */}
      <g transform="rotate(-3 355 136)">
        <rect x={300} y={62} width={110} height={148} fill={alt ? '#7ee08a' : '#ffd84a'} {...ink} />
        <path d="M355 82 Q378 112 372 152 L338 152 Q332 112 355 82Z" fill={C.red} {...ink} strokeWidth={4} />
        <circle cx={355} cy={118} r={9} fill="#cfefff" stroke={INK} strokeWidth={3} />
        <path d="M338 140 L324 164 L340 156Z M372 140 L386 164 L370 156Z" fill={C.blue} stroke={INK} strokeWidth={3} />
        <path d="M344 154 Q355 186 366 154Z" fill="#ff9f1c" stroke={INK} strokeWidth={3} />
        <circle cx={316} cy={74} r={4} fill={C.red} /><circle cx={394} cy={74} r={4} fill={C.red} />
      </g>
      <Clock x={486} y={110} r={42} t={t} />
      {/* shelf with books, trophy, plant */}
      <rect x={560} y={168} width={330} height={14} fill="#a8673a" {...ink} />
      {[[580, 20, 70, '#e23e3e'], [602, 18, 62, '#26a05a'], [622, 22, 76, '#4682eb'], [646, 16, 58, '#ffc93c'], [664, 20, 68, '#9b6bd8']].map(([x, w, h, c], i) =>
        <rect key={i} x={x as number} y={168 - (h as number)} width={w as number} height={h as number} fill={c as string} {...ink} strokeWidth={4} />)}
      <path d="M738 168 L746 146 L770 146 L778 168Z" fill="#c9952b" {...ink} strokeWidth={4} />
      <path d="M744 120 H772 L768 140 Q758 150 748 140Z" fill="#ffc93c" {...ink} strokeWidth={4} />
      <path d="M846 168 L840 140 H872 L866 168Z" fill="#c8643a" {...ink} strokeWidth={4} />
      {[-0.7, -0.2, 0.3, 0.8].map((a, i) => <ellipse key={i} cx={856 + 22 * Math.sin(a)} cy={120 - 10 * Math.cos(a)} rx={9} ry={20} fill={C.green} stroke={INK} strokeWidth={3} transform={`rotate(${a * 50 + Math.sin(t * 1.3 + i) * 3} ${856 + 22 * Math.sin(a)} ${120 - 10 * Math.cos(a)})`} />)}
      {/* bed: headboard, mattress, pillow, blanket, teddy, footboard */}
      <path d="M548 430 V248 Q548 222 574 222 Q600 222 600 248 V430Z" fill="#a8673a" {...ink} />
      <rect x={592} y={326} width={326} height={58} rx={10} fill="#fff" {...ink} />
      <rect x={600} y={290} width={86} height={44} rx={18} fill="#f4f1e8" {...ink} />
      <path d="M676 318 H914 V392 H676 Q664 352 676 318Z" fill={C.blue} {...ink} />
      {[[716, 340], [760, 372], [806, 338], [850, 370], [892, 344], [738, 360]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill="#fff" />)}
      <path d="M676 318 H914 V334 H676Z" fill="#7fa9f2" {...ink} strokeWidth={4} />
      <rect x={908} y={290} width={22} height={140} rx={6} fill="#a8673a" {...ink} />
      <rect x={604} y={384} width={14} height={40} fill="#8a5330" {...ink} strokeWidth={4} />
      <g transform="translate(720 298)">
        <circle cx={-16} cy={-34} r={9} fill="#b07a4a" stroke={INK} strokeWidth={3} /><circle cx={16} cy={-34} r={9} fill="#b07a4a" stroke={INK} strokeWidth={3} />
        <ellipse cx={0} cy={6} rx={22} ry={20} fill="#b07a4a" stroke={INK} strokeWidth={3} />
        <circle cx={0} cy={-22} r={18} fill="#b07a4a" stroke={INK} strokeWidth={3} />
        <ellipse cx={0} cy={-16} rx={8} ry={6} fill="#e9c9a3" /><circle cx={-6} cy={-26} r={2.5} fill={INK} /><circle cx={6} cy={-26} r={2.5} fill={INK} />
      </g>
      {/* rug and floor mess: socks, skateboard, pizza box, t-shirt, basketball (missing in the copy) */}
      <ellipse cx={470} cy={478} rx={210} ry={40} fill="#e86a8a" {...ink} />
      <ellipse cx={470} cy={478} rx={160} ry={26} fill="none" stroke="#f7a8bd" strokeWidth={8} />
      <path d="M396 462 h26 v16 h12 q8 0 8 9 v4 h-46Z" fill="#fff" {...ink} strokeWidth={4} /><line x1={396} y1={470} x2={422} y2={470} stroke={C.red} strokeWidth={4} />
      <path d="M520 500 h26 v16 h12 q8 0 8 9 v4 h-46Z" fill="#fff" {...ink} strokeWidth={4} /><line x1={520} y1={508} x2={546} y2={508} stroke={C.red} strokeWidth={4} />
      <rect x={180} y={488} width={150} height={14} rx={7} fill="#26a05a" {...ink} strokeWidth={4} />
      <circle cx={204} cy={510} r={8} fill="#fff" {...ink} strokeWidth={3} /><circle cx={306} cy={510} r={8} fill="#fff" {...ink} strokeWidth={3} />
      <path d="M780 440 h120 l12 40 h-144Z" fill="#e8d2a6" {...ink} strokeWidth={4} />
      <path d="M800 466 L860 452 L840 476Z" fill="#ffc93c" stroke={INK} strokeWidth={3} /><circle cx={828} cy={464} r={4} fill={C.red} /><circle cx={846} cy={462} r={3.5} fill={C.red} />
      <path d="M590 446 l30 -14 h40 l30 14 l-12 22 l-14 -6 v34 h-48 v-34 l-14 6Z" fill="#ffc93c" {...ink} strokeWidth={4} transform="rotate(8 640 470)" />
      {!alt && <g transform="translate(716 470)">
        <circle r={30} fill="#ff8a1f" {...ink} strokeWidth={4} />
        <path d="M-30 0 H30 M0 -30 V30 M-21 -21 Q-6 0 -21 21 M21 -21 Q6 0 21 21" fill="none" stroke={INK} strokeWidth={3} />
      </g>}
    </g>
  );
};

// ---------------------------------------------------------------- classroom
const FLAGS = ['#e23e3e', '#ffc93c', '#26a05a', '#9b6bd8', '#4682eb', '#ff8a3d', '#ffc93c', '#26a05a', '#e23e3e', '#4682eb', '#ff8a3d'];
const Classroom: React.FC<{t: number; alt: boolean; id: string}> = ({t, alt, id}) => {
  const spin = (t * 26) % 72;
  return (
    <g>
      <rect width={960} height={400} fill="#f8e9c8" />
      <rect y={300} width={960} height={100} fill="#e2c69a" />
      <line x1={0} y1={300} x2={960} y2={300} stroke={INK} strokeWidth={4} />
      <rect y={400} width={960} height={140} fill="#9cc0d4" />
      {[440, 490].map((y) => <line key={y} x1={0} y1={y} x2={960} y2={y} stroke="#82a9bf" strokeWidth={4} />)}
      {Array.from({length: 9}).map((_, i) => <line key={i} x1={i * 120 + 40} y1={400} x2={i * 120 + 10} y2={540} stroke="#82a9bf" strokeWidth={4} />)}
      <rect y={394} width={960} height={10} fill="#fff" stroke={INK} strokeWidth={3} />
      {/* bunting: 11 flags, the 5th is blue (red in the copy) */}
      <path d="M10 18 Q480 62 950 18" fill="none" stroke={INK} strokeWidth={4} />
      {FLAGS.map((c, i) => {
        const x = 40 + i * 86, y = 18 + 44 * (1 - ((x - 480) / 470) ** 2) * 0.62 + 6, fl = Math.sin(t * 3 + i * 0.9) * 4;
        return <path key={i} d={`M${x - 24} ${y - 6} L${x + 24} ${y - 6} L${x + fl} ${y + 46}Z`} fill={alt && i === 4 ? '#e23e3e' : c} {...ink} strokeWidth={4} />;
      })}
      {/* chalkboard with sums and a drawing */}
      <rect x={226} y={82} width={430} height={196} rx={6} fill="#a8673a" {...ink} />
      <rect x={240} y={96} width={402} height={168} fill="#2f6b4f" />
      <text x={270} y={170} fontFamily={FONT} fontWeight={500} fontSize={58} fill="#f3f3ea">2+2={alt ? '5' : '4'}</text>
      <text x={270} y={236} fontFamily={FONT} fontWeight={500} fontSize={40} fill="#f3f3ea" opacity={0.9}>abc</text>
      <path d="M540 236 L590 140 L630 236Z" fill="none" stroke="#f3f3ea" strokeWidth={5} strokeLinejoin="round" />
      <circle cx={560} cy={132} r={16} fill="none" stroke="#ffe27a" strokeWidth={5} />
      <rect x={226} y={274} width={430} height={14} fill="#8a5330" {...ink} strokeWidth={4} />
      <rect x={300} y={262} width={50} height={14} rx={3} fill="#d9d9d9" {...ink} strokeWidth={3} />
      <rect x={380} y={268} width={30} height={7} rx={3} fill="#fff" />
      {/* cubby shelf with books and a spinning globe */}
      <rect x={24} y={170} width={170} height={226} fill="#c98a52" {...ink} />
      {[240, 314].map((y) => <line key={y} x1={24} y1={y} x2={194} y2={y} {...ink} />)}
      {[[36, '#e23e3e', 54], [56, '#4682eb', 60], [78, '#ffc93c', 50], [98, '#26a05a', 58], [140, '#9b6bd8', 52], [160, '#ff8a3d', 56]].map(([x, c, h], i) =>
        <rect key={i} x={x as number} y={240 - (h as number)} width={18} height={h as number} fill={c as string} stroke={INK} strokeWidth={3} />)}
      <rect x={36} y={262} width={66} height={50} rx={6} fill="#ff8a3d" {...ink} strokeWidth={4} /><rect x={112} y={262} width={66} height={50} rx={6} fill="#4682eb" {...ink} strokeWidth={4} />
      <rect x={36} y={336} width={66} height={56} rx={6} fill="#26a05a" {...ink} strokeWidth={4} /><rect x={112} y={336} width={66} height={56} rx={6} fill="#ffc93c" {...ink} strokeWidth={4} />
      <clipPath id={`${id}-globe`}><circle cx={110} cy={124} r={34} /></clipPath>
      <path d="M100 170 L120 170 L114 160 L106 160Z" fill="#8a5330" {...ink} strokeWidth={3} />
      <circle cx={110} cy={124} r={34} fill="#62b6ff" />
      <g clipPath={`url(#${id}-globe)`}>
        {[-72, 0, 72].map((o) => <g key={o} transform={`translate(${o + spin} 0)`}>
          <path d="M62 108 Q76 96 92 108 Q100 124 88 136 Q74 132 68 120Z" fill="#5fc46b" stroke={INK} strokeWidth={2.5} />
          <path d="M108 128 Q122 118 128 132 Q124 150 112 148Z" fill="#5fc46b" stroke={INK} strokeWidth={2.5} />
        </g>)}
      </g>
      <circle cx={110} cy={124} r={34} fill="none" {...ink} />
      <path d="M68 124 A42 42 0 0 0 152 124" fill="none" stroke="#c9952b" strokeWidth={5} />
      {/* clock and window */}
      <Clock x={780} y={92} r={40} t={t} rim={C.blue} h={60} m={180} />
      <clipPath id={`${id}-win`}><rect x={714} y={150} width={196} height={124} /></clipPath>
      <rect x={714} y={150} width={196} height={124} fill="#e6f7ff" />
      <g clipPath={`url(#${id}-win)`}><Cloud x={((t * 12) % 280) + 690} y={196} s={0.9} /><Cloud x={((t * 12 + 140) % 280) + 690} y={244} s={0.7} /></g>
      <rect x={714} y={150} width={196} height={124} fill="none" stroke="#fff" strokeWidth={10} />
      <rect x={708} y={144} width={208} height={136} fill="none" {...ink} />
      <line x1={812} y1={150} x2={812} y2={274} stroke="#fff" strokeWidth={8} />
      <rect x={700} y={278} width={224} height={12} fill="#fff" {...ink} strokeWidth={3} />
      {/* teacher's desk: apple (missing in the copy), books, pencil cup */}
      <rect x={620} y={330} width={300} height={20} rx={4} fill="#a8673a" {...ink} />
      <rect x={636} y={350} width={268} height={70} fill="#b8784a" {...ink} />
      <line x1={770} y1={350} x2={770} y2={420} {...ink} strokeWidth={4} />
      {!alt && <g transform="translate(701 308)">
        <circle cx={-9} cy={4} r={16} fill={C.red} stroke={INK} strokeWidth={3.5} /><circle cx={9} cy={4} r={16} fill={C.red} stroke={INK} strokeWidth={3.5} />
        <rect x={-14} y={-10} width={28} height={20} fill={C.red} />
        <path d="M0 -10 L2 -22" stroke={INK} strokeWidth={4} strokeLinecap="round" /><path d="M3 -18 Q16 -26 20 -14 Q8 -10 3 -18Z" fill={C.green} stroke={INK} strokeWidth={2.5} />
      </g>}
      {[['#4682eb', 0], ['#ffc93c', -16], ['#26a05a', -32]].map(([c, dy], i) => <rect key={i} x={758 + i * 4} y={(312 as number) + (dy as number)} width={72} height={16} rx={3} fill={c as string} {...ink} strokeWidth={3.5} />)}
      <rect x={856} y={296} width={34} height={36} rx={4} fill="#ff8a3d" {...ink} strokeWidth={4} />
      <line x1={864} y1={296} x2={858} y2={268} stroke="#ffc93c" strokeWidth={7} strokeLinecap="round" /><line x1={878} y1={296} x2={886} y2={272} stroke={C.blue} strokeWidth={7} strokeLinecap="round" />
      {/* pupils' desks */}
      {[200, 430].map((x, i) => <g key={x}>
        <rect x={x} y={440} width={180} height={16} rx={4} fill="#d9a066" {...ink} />
        <line x1={x + 16} y1={456} x2={x + 16} y2={530} {...ink} strokeWidth={6} /><line x1={x + 164} y1={456} x2={x + 164} y2={530} {...ink} strokeWidth={6} />
        <rect x={x + 30} y={426} width={60} height={14} fill="#fff" stroke={INK} strokeWidth={3} transform={`rotate(${i ? 6 : -5} ${x + 60} 433)`} />
        <line x1={x + 110} y1={432} x2={x + 160} y2={426} stroke="#ffc93c" strokeWidth={7} strokeLinecap="round" />
      </g>)}
      <path d="M680 500 L750 470 L728 506Z M680 500 L728 506 L712 520Z" fill="#fff" {...ink} strokeWidth={3.5} />
      <path d="M800 450 h70 q14 0 14 14 v56 h-98 v-56 q0 -14 14 -14Z" fill="#9b6bd8" {...ink} strokeWidth={4} />
      <rect x={808} y={480} width={60} height={24} rx={6} fill="#b48ae6" stroke={INK} strokeWidth={3} />
    </g>
  );
};

// ---------------------------------------------------------------- kitchen
const Kitchen: React.FC<{t: number; alt: boolean; id: string}> = ({t, alt, id}) => {
  const drip = (t * 1.4) % 1, sw = Math.sin(t * 2.2);
  return (
    <g>
      <rect width={960} height={340} fill="#e9f7f1" />
      {Array.from({length: 24}).map((_, i) => <line key={'v' + i} x1={i * 42} y1={120} x2={i * 42} y2={340} stroke="#c3e3d6" strokeWidth={3} />)}
      {Array.from({length: 6}).map((_, i) => <line key={'h' + i} x1={0} y1={130 + i * 42} x2={960} y2={130 + i * 42} stroke="#c3e3d6" strokeWidth={3} />)}
      {/* checked floor */}
      {Array.from({length: 48}).map((_, i) => { const c = i % 24, r = Math.floor(i / 24); return <rect key={i} x={c * 40} y={478 + r * 31} width={40} height={31} fill={(c + r) % 2 ? '#f4f1ea' : '#e8604c'} />; })}
      <line x1={0} y1={478} x2={960} y2={478} {...ink} />
      {/* upper cupboards */}
      <rect x={300} y={0} width={650} height={116} fill="#ff9a62" {...ink} />
      {[300, 462, 624, 786].map((x, i) => <g key={x}><rect x={x + 10} y={8} width={142} height={98} rx={6} fill="#ffb07f" {...ink} strokeWidth={4} /><circle cx={i % 2 ? x + 26 : x + 136} cy={92} r={6} fill="#fff" stroke={INK} strokeWidth={3} /></g>)}
      <Clock x={254} y={64} r={36} t={t} rim={C.green} h={120} m={300} />
      {/* fridge with magnets and a drawing */}
      <rect x={26} y={92} width={188} height={388} rx={16} fill="#e3ecf5" {...ink} />
      <line x1={26} y1={214} x2={214} y2={214} {...ink} />
      <rect x={190} y={128} width={10} height={58} rx={5} fill="#9aa7b6" {...ink} strokeWidth={3} /><rect x={190} y={240} width={10} height={96} rx={5} fill="#9aa7b6" {...ink} strokeWidth={3} />
      <path d="M78 112 l7 15 16 2 -12 11 3 16 -14 -8 -14 8 3 -16 -12 -11 16 -2Z" fill="#ffc93c" stroke={INK} strokeWidth={3} />
      <path d="M152 254 q-14 -16 -26 -4 q-10 12 26 34 q36 -22 26 -34 q-12 -12 -26 4Z" fill={alt ? '#3cbf6a' : C.red} stroke={INK} strokeWidth={3} />
      <circle cx={70} cy={330} r={13} fill={C.blue} stroke={INK} strokeWidth={3} />
      <rect x={56} y={244} width={56} height={70} fill="#fff" stroke={INK} strokeWidth={3} transform="rotate(-4 84 279)" />
      <circle cx={84} cy={268} r={9} fill="#ffd84a" /><path d="M64 302 Q84 284 104 302" fill="none" stroke={C.green} strokeWidth={4} />
      <rect x={116} y={380} width={60} height={30} fill="#fff" stroke={INK} strokeWidth={3} /><line x1={124} y1={390} x2={168} y2={390} stroke={C.grey} strokeWidth={3} /><line x1={124} y1={400} x2={156} y2={400} stroke={C.grey} strokeWidth={3} />
      {/* window over the sink: clouds and a bird crossing */}
      <clipPath id={`${id}-win`}><rect x={420} y={140} width={200} height={130} /></clipPath>
      <rect x={420} y={140} width={200} height={130} fill="#dff3ff" />
      <g clipPath={`url(#${id}-win)`}>
        <Cloud x={((t * 10) % 300) + 380} y={180} />
        {(() => { const bx = ((t * 55) % 340) + 380, flap = Math.sin(t * 14) * 8; return <path d={`M${bx - 14} ${226 - flap} Q${bx - 6} 222 ${bx} 228 Q${bx + 6} 222 ${bx + 14} ${226 - flap}`} fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />; })()}
      </g>
      <rect x={420} y={140} width={200} height={130} fill="none" stroke="#fff" strokeWidth={10} />
      <rect x={414} y={134} width={212} height={142} fill="none" {...ink} />
      <line x1={520} y1={140} x2={520} y2={270} stroke="#fff" strokeWidth={8} />
      {/* utensils hanging from a rail, swinging */}
      <line x1={680} y1={134} x2={920} y2={134} {...ink} strokeWidth={7} />
      <g transform={`rotate(${sw * 4} 720 134)`}><line x1={720} y1={134} x2={720} y2={210} {...ink} strokeWidth={6} /><ellipse cx={720} cy={218} rx={16} ry={12} fill="#c9ced8" {...ink} strokeWidth={4} /></g>
      <g transform={`rotate(${-sw * 3} 790 134)`}><line x1={790} y1={134} x2={790} y2={196} {...ink} strokeWidth={6} /><rect x={776} y={196} width={28} height={34} rx={4} fill={C.red} {...ink} strokeWidth={4} /></g>
      <g transform={`rotate(${sw * 5} 860 134)`}><line x1={860} y1={134} x2={860} y2={180} {...ink} strokeWidth={6} /><path d="M860 180 Q840 214 860 236 Q880 214 860 180Z M860 180 Q852 212 860 236 Q868 212 860 180" fill="none" {...ink} strokeWidth={4} /></g>
      {/* counter, lower cupboards, sink and tap, stove and oven */}
      <rect x={214} y={330} width={746} height={20} fill="#7a5a3c" {...ink} />
      <rect x={214} y={350} width={746} height={128} fill="#ffcf70" {...ink} />
      {[230, 340, 450, 560].map((x) => <g key={x}><rect x={x} y={362} width={100} height={104} rx={6} fill="#ffdc94" {...ink} strokeWidth={4} /><rect x={x + 40} y={372} width={20} height={6} rx={3} fill={INK} /></g>)}
      <path d="M450 330 Q450 352 470 352 H570 Q590 352 590 330" fill="#c9ced8" {...ink} strokeWidth={4} />
      <path d="M520 330 V290 Q520 276 534 276 H552 V288" fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M520 330 V290 Q520 276 534 276 H552 V288" fill="none" stroke="#c9ced8" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M552 ${296 + drip * 30} q-5 8 0 12 q5 -4 0 -12Z`} fill="#5ab8f0" stroke={INK} strokeWidth={2} opacity={1 - drip * 0.6} />
      {/* bowl of fruit */}
      <path d="M276 304 Q276 334 330 334 Q384 334 384 304Z" fill="#4682eb" {...ink} strokeWidth={4} />
      <circle cx={306} cy={298} r={14} fill={C.red} stroke={INK} strokeWidth={3} /><circle cx={352} cy={296} r={14} fill="#7ccf4a" stroke={INK} strokeWidth={3} />
      <path d="M312 292 Q330 270 362 284 Q336 282 318 300Z" fill="#ffd84a" stroke={INK} strokeWidth={3} />
      {/* mug: handle on the right (left in the copy) */}
      <g transform={`translate(650 0) scale(${alt ? -1 : 1} 1) translate(-650 0)`}>
        <path d="M660 300 q18 0 18 14 q0 14 -18 14" fill="none" stroke={INK} strokeWidth={7} />
        <rect x={634} y={292} width={30} height={38} rx={5} fill="#9b6bd8" {...ink} strokeWidth={4} />
        <rect x={639} y={302} width={20} height={8} rx={3} fill="#fff" opacity={0.8} />
      </g>
      {/* stove top, pot with steam; oven door and knobs (one missing in the copy) */}
      <rect x={700} y={322} width={240} height={10} fill="#3c4050" {...ink} strokeWidth={4} />
      <path d="M730 320 V282 H820 V320Z" fill="#c9ced8" {...ink} strokeWidth={4} />
      <rect x={722} y={276} width={106} height={10} rx={5} fill="#9aa7b6" {...ink} strokeWidth={3} />
      <rect x={765} y={264} width={20} height={10} rx={4} fill={INK} />
      {[0, 1, 2].map((i) => { const u = ((t * 0.7 + i / 3) % 1); return <path key={i} d={`M${760 + i * 14} ${258 - u * 70} q${8 + 6 * Math.sin(t * 3 + i)} -12 0 -24`} fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.9 * Math.sin(Math.PI * u)} />; })}
      <ellipse cx={880} cy={320} rx={34} ry={6} fill="#3c4050" />
      <rect x={700} y={350} width={240} height={128} fill="#dfe6ee" {...ink} />
      {[720, 774, 828, 882].map((x, i) => (alt && i === 2 ? <circle key={x} cx={x + 18} cy={372} r={3} fill={INK} /> : <g key={x}><circle cx={x + 18} cy={372} r={11} fill="#3c4050" {...ink} strokeWidth={3} /><line x1={x + 18} y1={372} x2={x + 18} y2={364} stroke="#fff" strokeWidth={3} /></g>))}
      <rect x={720} y={392} width={200} height={76} rx={8} fill="#3c4050" {...ink} strokeWidth={4} />
      <rect x={736} y={406} width={168} height={46} rx={6} fill="#ff9f4a" opacity={0.55 + 0.15 * Math.sin(t * 5)} />
      {/* cat with a swaying tail */}
      <g transform="translate(620 500)">
        <path d={`M24 26 Q${56 + sw * 12} ${10 - Math.abs(sw) * 10} ${44 + sw * 18} ${-28}`} fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" />
        <path d={`M24 26 Q${56 + sw * 12} ${10 - Math.abs(sw) * 10} ${44 + sw * 18} ${-28}`} fill="none" stroke="#9aa7b6" strokeWidth={6} strokeLinecap="round" />
        <path d="M-28 36 Q-34 -6 0 -10 Q34 -6 28 36Z" fill="#9aa7b6" stroke={INK} strokeWidth={4} />
        <path d="M-22 -34 L-20 -52 L-6 -42 Z M22 -34 L20 -52 L6 -42Z" fill="#9aa7b6" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <circle cx={0} cy={-30} r={20} fill="#9aa7b6" stroke={INK} strokeWidth={4} />
        <circle cx={-7} cy={-32} r={3} fill={INK} /><circle cx={7} cy={-32} r={3} fill={INK} /><path d="M-4 -24 Q0 -20 4 -24" fill="none" stroke={INK} strokeWidth={2.5} />
      </g>
    </g>
  );
};

/** One room of the spot-the-difference set, in a 960 x 540 box. `alt` draws the copy with the three differences. */
export const SpotRoom: React.FC<{kind: SpotKind; t: number; alt?: boolean; id: string}> = ({kind, t, alt = false, id}) => (
  <g>
    <clipPath id={`${id}-clip`}><rect width={SPOT_W} height={SPOT_H} rx={22} /></clipPath>
    <g clipPath={`url(#${id}-clip)`}>
      {kind === 'bedroom' ? <Bedroom t={t} alt={alt} id={id} /> : kind === 'classroom' ? <Classroom t={t} alt={alt} id={id} /> : <Kitchen t={t} alt={alt} id={id} />}
    </g>
    <SpotFrame />
  </g>
);

/** thick ink frame with a white edge and four screws, drawn over a room */
export const SpotFrame: React.FC<{w?: number; h?: number}> = ({w = SPOT_W, h = SPOT_H}) => (
  <g>
    <rect x={-4} y={-4} width={w + 8} height={h + 8} rx={26} fill="none" stroke="#fff" strokeWidth={8} />
    <rect x={-9} y={-9} width={w + 18} height={h + 18} rx={30} fill="none" stroke={INK} strokeWidth={7} />
  </g>
);

/** red marker ring that pops in round a difference at time `at` and draws itself */
export const SpotCircle: React.FC<{t: number; at: number; r: number}> = ({t, at, r}) => {
  if (t < at) return null;
  const s = pop(t, at, 0.3), draw = eout(seg(t, at, at + 0.22)), circ = 2 * Math.PI * r, flash = 1 - seg(t, at, at + 0.35);
  return (
    <g transform={`scale(${0.6 + 0.4 * s})`}>
      {flash > 0 && <circle r={r * (1 + 0.6 * (1 - flash))} fill="none" stroke="#fff" strokeWidth={10 * flash} opacity={flash} />}
      <circle r={r} fill="none" stroke="#fff" strokeWidth={17} strokeDasharray={`${circ * draw} ${circ}`} transform="rotate(-80)" strokeLinecap="round" />
      <circle r={r} fill="none" stroke="#ff2d3a" strokeWidth={9} strokeDasharray={`${circ * draw} ${circ}`} transform="rotate(-80)" strokeLinecap="round" />
    </g>
  );
};

/** countdown ring: whole seconds left in the middle, the ring empties, green then yellow then red, pulse on each second */
export const SpotTimer: React.FC<{t: number; at: number; dur: number; r?: number}> = ({t, at, dur, r = 96}) => {
  const e = t - at, u = clamp(e / dur), left = Math.min(dur, Math.max(0, Math.ceil(dur - e - 1e-6))), since = e - Math.floor(e);
  const col = u < 0.5 ? '#3cc86b' : u < 0.75 ? C.yel : '#ff3b3b';
  const circ = 2 * Math.PI * (r - 18), done = e >= dur;
  const beat = e >= 0 && !done ? 1 - clamp(since / 0.2) : 0;
  const shake = done ? 6 * (1 - seg(e, dur, dur + 0.5)) * Math.sin(t * 70) : 0;
  return (
    <g transform={`translate(${shake} 0) scale(${1 + 0.07 * beat * (u > 0.65 ? 1.6 : 1)})`}>
      <circle r={r + 12} fill={col} opacity={0.22 + 0.2 * beat} />
      <circle r={r} fill="#fff" stroke={INK} strokeWidth={9} />
      <circle r={r - 18} fill="none" stroke="#e6e3f2" strokeWidth={20} />
      <circle r={r - 18} fill="none" stroke={col} strokeWidth={20} strokeDasharray={`${circ * (1 - u)} ${circ}`} transform="rotate(-90)" strokeLinecap="round" />
      <text y={r * 0.34} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={r * (left >= 10 ? 0.82 : 0.98)} fill={done ? '#ff3b3b' : INK}>{left}</text>
    </g>
  );
};

/** "0/3" found counter; bumps and turns green on each time in `at` */
export const SpotCounter: React.FC<{t: number; at: number[]; size?: number}> = ({t, at, size = 64}) => {
  const n = at.filter((a) => t >= a).length, last = n ? at[n - 1] : -9, b = n ? 1 - clamp((t - last) / 0.3) : 0;
  const w = size * 3.2, h = size * 1.45, full = n === at.length;
  return (
    <g transform={`scale(${1 + 0.22 * b})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={full ? '#3cc86b' : '#fff'} stroke={INK} strokeWidth={8} />
      <circle cx={-w / 2 + h * 0.45} cy={0} r={h * 0.26} fill="none" stroke="#ff2d3a" strokeWidth={7} />
      <text x={size * 0.36} y={size * 0.35} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={size} fill={INK}>{n}/{at.length}</text>
    </g>
  );
};

/** dark indigo game backdrop: turning rays (20, so the picture repeats every 18 degrees) and twinkling dots. `spin` in degrees.
 *  `loop` = the video's length in s: the twinkle then runs a whole number of cycles per loop, so the last frame leads into frame 0. */
export const SpotBackdrop: React.FC<{t: number; spin: number; loop?: number}> = ({t, spin, loop}) => {
  const w = loop ? (2 * Math.PI * Math.max(1, Math.round((2.4 * loop) / (2 * Math.PI)))) / loop : 2.4;
  return (
  <g>
    <rect x={-300} y={-300} width={1680} height={2520} fill="#23265c" />
    <g transform={`translate(540 960) rotate(${spin})`}>{Array.from({length: 20}).map((_, i) => <polygon key={i} points="0,0 -150,-1700 150,-1700" fill="#3b43ad" transform={`rotate(${i * 18})`} />)}</g>
    <circle cx={540} cy={960} r={380} fill="#23265c" opacity={0.35} />
    {Array.from({length: 26}).map((_, i) => {
      const x = (i * 197) % 1080, y = 60 + ((i * 331) % 1800), k = 0.5 + 0.5 * Math.sin(t * w + i * 1.7);
      return <circle key={i} cx={x} cy={y} r={3 + 4 * k} fill="#fff" opacity={0.25 + 0.5 * k} />;
    })}
  </g>
  );
};

/** ease used for the panels sliding between rounds */
export const slideX = (t: number, a: number, b: number) => ein(seg(t, a, b));
