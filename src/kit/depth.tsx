import React from 'react';
import {clamp, lerp, rnd, seg} from './anim';
import {INK} from './Stickman';
import {C, Pill, Txt} from './props';
import {mix} from './scale';

/**
 * DEPTH pieces (added Dec 3, 2026 for deep-countdown): a cross-section of the Earth below sea level that a falling camera can travel through,
 * from the surface to 12 km down, at any zoom. Depth is honest (every marker in a frame shares one metres-to-pixels factor); horizontal
 * positions are free (the sea is on the left, a cliff of rock on the right, both at fixed screen x), as in scale.tsx.
 *
 *   depthView(D, k, Y)  the camera: depth D metres sits at screen y Y, k px per metre; v.y(d) -> screen y of depth d
 *   viewAt(t, keys)     camera over time from [t, D, k, ease] keys, D and k interpolated in log space (a fall from 6 m to 12 km feels steady)
 *   <DepthWorld>        the set: sky and surface, water that darkens with depth, rock cliff on the right with strata, the sea floor at `floor`,
 *                       drifting specks that streak when the camera moves fast (`scroll` px, `speed` px/s), light rays near the surface,
 *                       an optional borehole in the rock (`hole`: x, bottom depth, how far it has been drawn, heat 0..1)
 *   <DepthRuler>        depth ticks up the left edge (10 m, 500 m, 2 km ...)
 *   <DepthMark>         a dashed line at a depth, an optional small tag (for pull-backs), and a label cluster (icon, pill, sub line) above it
 *   <DepthCounter>      the big depth number in metres with feet under it
 *   icons               PoolIcon, ScubaIcon, SpermWhale, WreckIcon, MineCart, DrillBit, Torch
 *   <HoleClose>         true-scale close-up of a narrow borehole in the ground (k px per metre), for comparing it with the host
 * Moving parts: specks and streaks, light rays, surface waves, the whale's tail, heat shimmer at the hole bottom.
 * Content area: everything is drawn in screen space; keep labels in x 120-930 and the host at x 200-460.
 */
export type DView = {D: number; k: number; Y: number; y: (d: number) => number; d: (y: number) => number};
export const depthView = (D: number, k: number, Y = 1300): DView => ({D, k, Y, y: (d) => Y + (d - D) * k, d: (y) => D + (y - Y) / k});

const EASE: Record<string, (u: number) => number> = {
  lin: (u) => u, out: (u) => 1 - (1 - u) ** 3, io: (u) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2),
  /** whoosh-stop: speeds up, then brakes hard into the stop */
  stop: (u) => 1 - (1 - u ** 1.6) ** 3,
};
export type DKey = [t: number, D: number, k: number, ease?: keyof typeof EASE];
export const viewAt = (t: number, keys: DKey[], Y = 1300): DView => {
  if (t <= keys[0][0]) return depthView(keys[0][1], keys[0][2], Y);
  for (let i = 1; i < keys.length; i++) {
    const [t1, D1, k1, e = 'stop'] = keys[i], [t0, D0, k0] = keys[i - 1];
    if (t < t1) { const u = EASE[e](seg(t, t0, t1)); return depthView(Math.exp(lerp(Math.log(D0), Math.log(D1), u)), Math.exp(lerp(Math.log(k0), Math.log(k1), u)), Y); }
  }
  const l = keys[keys.length - 1]; return depthView(l[1], l[2], Y);
};

const WATER: [number, string][] = [[0, '#63c6ee'], [40, '#3fa6de'], [250, '#2a7cc0'], [1000, '#1f5a9c'], [3000, '#1a4683'], [11000, '#173a70']];
const ROCK: [number, string][] = [[0, '#b5875a'], [3000, '#9a6c45'], [8000, '#80573a'], [12500, '#6a4530']];
const pick = (tab: [number, string][], d: number, log: boolean) => {
  const f = (x: number) => (log ? Math.log10(Math.max(1, x)) : x);
  if (d <= tab[0][0]) return tab[0][1];
  for (let i = 1; i < tab.length; i++) if (d < tab[i][0]) return mix(tab[i - 1][1], tab[i][1], (f(d) - f(tab[i - 1][0])) / (f(tab[i][0]) - f(tab[i - 1][0])));
  return tab[tab.length - 1][1];
};
export const waterAt = (d: number) => pick(WATER, d, true);
export const rockAt = (d: number) => pick(ROCK, d, false);
/** a "nice" step (1, 2 or 5 x 10^n) at least `px` pixels apart at k px per metre */
export const niceStep = (px: number, k: number) => { const raw = px / k, p = 10 ** Math.floor(Math.log10(raw)); return raw <= p ? p : raw <= 2 * p ? 2 * p : raw <= 5 * p ? 5 * p : 10 * p; };
export const fmtDepth = (m: number) => (m >= 1000 ? `${+(m / 1000).toFixed(m % 1000 ? 1 : 0)} km` : `${Math.round(m)} m`);

/** a gradient down the screen that follows a colour-by-depth function */
const DepthGrad: React.FC<{id: string; v: DView; y0: number; y1: number; col: (d: number) => string}> = ({id, v, y0, y1, col}) => (
  <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={y0} y2={y1}>
    {Array.from({length: 13}).map((_, i) => <stop key={i} offset={i / 12} stopColor={col(Math.max(0, v.d(lerp(y0, y1, i / 12))))} />)}
  </linearGradient>
);

export type Hole = {x: number; bottom: number; drawn: number; heat?: number};
export const DepthWorld: React.FC<{t: number; v: DView; rockX?: number; floor?: number; scroll?: number; speed?: number; hole?: Hole; specks?: number}> =
  ({t, v, rockX = 840, floor = 10935, scroll = 0, speed = 0, hole, specks = 1}) => {
    const top = -300, bot = 2300;
    const yS = v.y(0), yF = v.y(floor);
    const wy0 = clamp(yS, top, bot), wy1 = clamp(yF, top, bot);
    const ry0 = clamp(yS, top, bot);
    // strata in the rock, every s metres (at least 70 px apart), a darker band every 5 s
    const s = niceStep(70, v.k), strata: React.ReactNode[] = [];
    for (let m = Math.max(s, Math.ceil(v.d(top) / s) * s), n = 0; v.y(m) < bot && n < 60; m += s, n++) {
      const y = v.y(m), band = Math.abs(m / (5 * s) - Math.round(m / (5 * s))) < 1e-6, under = m > floor;
      const x0 = under ? -200 : rockX + 6, w = (i: number) => rnd(`st${Math.round(m)}${i}`, -10, 10);
      strata.push(<path key={n} d={`M${x0} ${y + w(0)} L${lerp(x0, 1280, 0.25)} ${y + w(1)} L${lerp(x0, 1280, 0.5)} ${y + w(2)} L${lerp(x0, 1280, 0.75)} ${y + w(3)} L1280 ${y + w(4)}`}
        fill="none" stroke={band ? '#4a2f20' : '#6e4a33'} strokeWidth={band ? 7 : 4} opacity={band ? 0.55 : 0.4} />);
    }
    // pebbles in the rock (world-attached, so they scroll)
    const pebbles: React.ReactNode[] = [];
    const ps = niceStep(160, v.k);
    for (let m = Math.max(ps / 2, Math.floor(v.d(top) / ps) * ps + ps / 2), n = 0; v.y(m) < bot && n < 40; m += ps, n++) {
      const under = m > floor + ps / 2;
      for (let j = 0; j < (under ? 4 : 1); j++) {
        const x = under ? rnd(`pbx${Math.round(m)}${j}`, 0, 1080) : rnd(`pbx${Math.round(m)}`, rockX + 40, 1060), r = rnd(`pbr${Math.round(m)}${j}`, 9, 20);
        pebbles.push(<ellipse key={`${n}-${j}`} cx={x} cy={v.y(m) + rnd(`pby${m}${j}`, -30, 30)} rx={r * 1.4} ry={r} fill="#5c3c29" opacity={0.35} />);
      }
    }
    // specks: screen-space marine snow, streaked by the camera speed
    const streak = clamp(Math.abs(speed) * 0.045, 0, 340);
    const sp = Array.from({length: Math.round(80 * specks)}).map((_, i) => {
      const par = rnd(`spp${i}`, 0.5, 1.2), x = rnd(`spx${i}`, 0, 1080), y = ((rnd(`spy${i}`, 0, 2400) - scroll * par - t * 24 * par) % 2400 + 2400) % 2400 - 240;
      if (x > rockX - 10 && y < yF) return null; if (y < yS) return null;
      return streak > 10 ? <line key={i} x1={x} y1={y} x2={x} y2={y + streak * par} stroke="#e6f6ff" strokeWidth={3 + 2 * par} strokeLinecap="round" opacity={0.35} />
        : <circle key={i} cx={x + 14 * Math.sin(t * 1.3 + i)} cy={y} r={3 + 3 * par} fill="#e6f6ff" opacity={0.45} />;
    });
    const raysO = 1 - seg(v.d(960), 60, 400);
    return (
      <g>
        <defs>
          <DepthGrad id="dwWater" v={v} y0={wy0} y1={Math.max(wy0 + 1, wy1)} col={waterAt} />
          <DepthGrad id="dwRock" v={v} y0={ry0} y1={bot} col={rockAt} />
          <linearGradient id="dwRay" x1={0} x2={0} y1={0} y2={1}><stop offset={0} stopColor="#fff" stopOpacity={0.35} /><stop offset={1} stopColor="#fff" stopOpacity={0} /></linearGradient>
          <radialGradient id="dwHeat"><stop offset={0} stopColor="#ffdb6e" stopOpacity={0.95} /><stop offset={0.35} stopColor="#ff6a2a" stopOpacity={0.6} /><stop offset={1} stopColor="#ff3d1f" stopOpacity={0} /></radialGradient>
        </defs>
        {/* sky */}
        {yS > top && <g>
          <rect x={-200} y={top} width={1480} height={yS - top} fill="#a9defb" />
          {[0, 1, 2].map((i) => { const x = ((i * 430 + t * 22) % 1500) - 220, y = yS - 260 - i * 110; return <g key={i} opacity={0.9}><ellipse cx={x} cy={y} rx={110} ry={34} fill="#fff" /><ellipse cx={x + 50} cy={y - 22} rx={60} ry={30} fill="#fff" /></g>; })}
        </g>}
        {/* water */}
        {wy1 > wy0 && <rect x={-200} y={wy0} width={rockX + 200} height={wy1 - wy0} fill="url(#dwWater)" />}
        {raysO > 0.01 && yS < 1300 && [0, 1, 2, 3, 4].map((i) => {
          const x = 60 + i * 190 + 30 * Math.sin(t * 0.8 + i * 1.7), y0 = Math.max(yS, top), l = 900;
          return <polygon key={i} points={`${x},${y0} ${x + 70},${y0} ${x + 260},${y0 + l} ${x + 120},${y0 + l}`} fill="url(#dwRay)" opacity={raysO * (0.5 + 0.3 * Math.sin(t * 1.1 + i))} />;
        })}
        {/* surface waves */}
        {yS > top && yS < bot && <g>
          <path d={`M-200 ${yS} ${Array.from({length: 22}).map((_, i) => `Q${-200 + i * 50 + 25} ${yS + 12 * Math.sin(t * 3 + i)} ${-200 + (i + 1) * 50} ${yS}`).join(' ')}`} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.95} />
          <line x1={-200} y1={yS + 10} x2={rockX} y2={yS + 10} stroke={INK} strokeWidth={4} opacity={0.25} />
        </g>}
        {/* rock cliff on the right, and everything under the sea floor */}
        <rect x={rockX} y={ry0} width={1280 - rockX} height={bot - ry0} fill="url(#dwRock)" />
        {wy1 < bot && <rect x={-200} y={wy1} width={rockX + 210} height={bot - wy1} fill="url(#dwRock)" />}
        {strata}{pebbles}
        {yS > top && yS < bot && <g><rect x={rockX - 4} y={yS - 26} width={300} height={30} fill="#7cc25a" stroke={INK} strokeWidth={6} /></g>}
        <line x1={rockX} y1={ry0} x2={rockX} y2={wy1} stroke={INK} strokeWidth={8} />
        {wy1 > top && wy1 < bot && <path d={`M-200 ${wy1} ${Array.from({length: 13}).map((_, i) => `L${-200 + (i + 1) * 80} ${wy1 + (i % 2 ? -14 : 6) + rnd('fl' + i, -6, 6)}`).join(' ')} L${rockX} ${wy1}`} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />}
        {sp}
        {hole && hole.drawn > 0 && (() => {
          const yb = v.y(hole.bottom * clamp(hole.drawn)), y0 = Math.max(yS, top), w = 9, heat = hole.heat ?? 0;
          if (yb < top) return null;
          return (
            <g>
              {heat > 0 && <ellipse cx={hole.x} cy={yb} rx={(190 + 50 * Math.sin(t * 7)) * heat} ry={(170 + 40 * Math.sin(t * 5 + 1)) * heat} fill="url(#dwHeat)" opacity={heat} />}
              <rect x={hole.x - w / 2} y={y0} width={w} height={yb - y0} fill="#140d09" />
              <rect x={hole.x - w / 2 - 3} y={y0} width={w + 6} height={yb - y0} fill="none" stroke="#ffd36e" strokeWidth={3} opacity={0.75} />
            </g>
          );
        })()}
      </g>
    );
  };

/** depth ticks down the left edge, about 150 px apart at any zoom */
export const DepthRuler: React.FC<{v: DView; x?: number; opacity?: number; floor?: number}> = ({v, x = 26, opacity = 1}) => {
  const s = niceStep(150, v.k), out: React.ReactNode[] = [];
  for (let m = Math.max(s, Math.ceil(v.d(380) / s) * s), n = 0; n < 16; m += s, n++) {
    const y = v.y(m); if (y > 1420) break;
    out.push(<g key={n}><line x1={x} y1={y} x2={x + 22} y2={y} stroke="#fff" strokeWidth={4} opacity={0.75} /><Txt x={x + 30} y={y + 10} size={28} weight={600} fill="#fff" anchor="start" opacity={0.75}>{fmtDepth(m)}</Txt></g>);
  }
  return <g opacity={opacity}>{out}</g>;
};

/** A marker at depth d: dashed line from x0 to x1, a small tag with the depth, and (above the line, at lx) an icon, a label pill and a sub line.
 *  at = when the label pops in; lo = label opacity (fade labels out on a pull-back), lineO = line opacity. */
export const DepthMark: React.FC<{t: number; v: DView; d: number; at: number; x0?: number; x1?: number; lx?: number; label?: string; sub?: string; icon?: React.ReactNode; lo?: number; lineO?: number; color?: string;
  tag?: string; tx?: number; tagO?: number; tagBelow?: boolean; small?: boolean}> =
  ({t, v, d, at, x0 = 0, x1 = 1080, lx = 660, label, sub, icon, lo = 1, lineO = 1, color = C.yel, tag, tx = 40, tagO = 1, tagBelow, small}) => {
    const y = v.y(d); if (y < -300 || y > 2300) return null;
    const u = clamp((t - at) / 0.3), s = u <= 0 ? 0 : 1 + 0.7 * (1 - u) ** 2 * Math.sin(u * 9) * (u < 1 ? 1 : 0);
    const ls = small ? 34 : 40;
    return (
      <g>
        {lineO > 0.01 && <line x1={x0} y1={y} x2={x1} y2={y} stroke="#fff" strokeWidth={6} strokeDasharray="22 16" strokeDashoffset={-t * 30} opacity={0.85 * lineO} />}
        {tag && tagO > 0.01 && <Txt x={tx} y={tagBelow ? y + 40 : y - 14} size={30} weight={700} fill="#fff" stroke={INK} sw={8} anchor="start" opacity={tagO}>{tag}</Txt>}
        {lo > 0.01 && u > 0 && (
          <g opacity={lo} transform={`translate(${lx} ${y}) scale(${Math.min(1.2, s)}) translate(${-lx} ${-y})`}>
            {icon && <g transform={`translate(${lx} ${y - 250})`}>{icon}</g>}
            {label && <g transform={`translate(${lx} ${y - (sub ? 128 : 60)})`}><Pill text={label} size={ls} fill={color} /></g>}
            {sub && <g transform={`translate(${lx} ${y - 48})`}><Pill text={sub} size={30} fill="#fff" /></g>}
          </g>
        )}
      </g>
    );
  };

/** big depth number (metres) with the same depth in feet under it. bump 0..1 makes it swell (on a stop). */
export const DepthCounter: React.FC<{m: number; x?: number; y?: number; bump?: number; dim?: number}> = ({m, x = 540, y = 250, bump = 0, dim = 1}) => {
  const ft = Math.round(m * 3.28084).toLocaleString('en-US'), mm = Math.round(m).toLocaleString('en-US');
  return (
    <g transform={`translate(${x} ${y}) scale(${1 + 0.12 * bump})`} opacity={dim}>
      <Txt size={132} fill="#fff" stroke={INK} sw={26}>{`${mm} m`}</Txt>
      <Txt y={78} size={52} fill={C.yel} stroke={INK} sw={14}>{`${ft} ft`}</Txt>
    </g>
  );
};

const K = {stroke: INK, strokeWidth: 8, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
/** deep diving pool: a tiled tank with a ladder, about 220 px */
export const PoolIcon: React.FC = () => (
  <g>
    <path d="M-110 -70 V80 H110 V-70" fill="#7fd8f5" {...K} />
    {[-55, 0, 55].map((x) => <line key={x} x1={x} y1={-40} x2={x} y2={80} stroke="#fff" strokeWidth={4} opacity={0.6} />)}
    {[-10, 35].map((y) => <line key={y} x1={-110} y1={y} x2={110} y2={y} stroke="#fff" strokeWidth={4} opacity={0.6} />)}
    <path d="M-80 -110 V20 M-50 -110 V20 M-80 -70 H-50 M-80 -40 H-50 M-80 -10 H-50" fill="none" stroke="#d9dde4" strokeWidth={9} strokeLinecap="round" />
    <path d="M-80 -110 V20 M-50 -110 V20" fill="none" stroke={INK} strokeWidth={3} opacity={0.5} />
  </g>
);
/** scuba tank and mask */
export const ScubaIcon: React.FC = () => (
  <g>
    <rect x={-40} y={-90} width={80} height={190} rx={36} fill={C.yel} {...K} />
    <rect x={-16} y={-122} width={32} height={34} rx={6} fill="#555b6e" {...K} />
    <path d="M16 -110 Q70 -130 78 -60" fill="none" stroke={INK} strokeWidth={10} />
    <rect x={30} y={-40} width={120} height={70} rx={30} fill="#bfeaff" {...K} transform="rotate(-8 90 -5)" />
    <path d="M60 -20 L80 -30" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
  </g>
);
/** sperm whale, side view facing left, about 440 px long; flap = tail beat phase */
export const SpermWhale: React.FC<{flap?: number}> = ({flap = 0}) => (
  <g>
    <path d={`M-220 -40 Q-224 -78 -150 -82 L90 -60 Q160 -50 200 -14 L230 ${-6 + 30 * Math.sin(flap)} L262 ${-40 + 34 * Math.sin(flap)} L250 ${4 + 30 * Math.sin(flap)} L262 ${44 + 34 * Math.sin(flap)} L222 ${12 + 30 * Math.sin(flap)} Q150 40 40 44 L-150 46 Q-226 40 -220 -40Z`}
      fill="#6b7a90" {...K} />
    <path d="M-212 20 Q-120 50 0 40" fill="none" stroke="#8d9bb0" strokeWidth={10} opacity={0.8} />
    <path d="M-205 30 L-120 34" stroke={INK} strokeWidth={6} />
    <circle cx={-120} cy={6} r={7} fill={INK} />
    <path d="M-20 40 Q0 80 40 76 Q30 56 30 42" fill="#5b697e" {...K} />
  </g>
);
/** a wreck's bow, tilted, with portholes and a railing, about 280 px */
export const WreckIcon: React.FC = () => (
  <g transform="rotate(-6)">
    <path d="M-150 -20 L130 -20 L170 -95 L170 70 L-150 70Z" fill="#3c3533" {...K} />
    <path d="M-150 30 L170 30" stroke="#b33b2e" strokeWidth={16} />
    {[-110, -60, -10, 40, 90].map((x) => <circle key={x} cx={x} cy={2} r={9} fill="#d8b46a" stroke={INK} strokeWidth={4} />)}
    <path d="M-150 -20 V-50 M-100 -20 V-50 M-50 -20 V-50 M0 -20 V-50 M50 -20 V-50 M100 -20 V-50 M-150 -50 H120" fill="none" stroke="#8b7f74" strokeWidth={5} />
    <path d="M60 -20 L60 -150" stroke="#8b7f74" strokeWidth={9} />
    <ellipse cx={20} cy={78} rx={190} ry={16} fill="#2a2320" opacity={0.6} />
  </g>
);
/** mine cart with gold, about 200 px */
export const MineCart: React.FC = () => (
  <g>
    <line x1={-140} y1={70} x2={140} y2={70} stroke="#6b6f78" strokeWidth={10} />
    {[-50, -20, 20, 50].map((x) => <circle key={x} cx={x - 40} cy={-46} r={0} />)}
    {[[-40, -52], [0, -64], [36, -54], [-12, -48], [18, -44]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={20} fill="#ffd24a" stroke={INK} strokeWidth={5} />)}
    <path d="M-90 -40 L90 -40 L70 40 L-70 40Z" fill="#7a7f8c" {...K} />
    <line x1={-80} y1={-10} x2={80} y2={-10} stroke={INK} strokeWidth={4} opacity={0.4} />
    {[-48, 48].map((x) => <circle key={x} cx={x} cy={50} r={20} fill="#3b3f49" {...K} />)}
  </g>
);
/** drill bit pointing down, spinning (spin in radians) */
export const DrillBit: React.FC<{spin?: number; s?: number}> = ({spin = 0, s = 1}) => (
  <g transform={`scale(${s})`}>
    <rect x={-10} y={-120} width={20} height={70} fill="#9aa1ad" {...K} strokeWidth={5} />
    <path d="M-26 -52 L26 -52 L0 10Z" fill="#c9ced6" {...K} strokeWidth={5} />
    {[0, 1, 2].map((i) => { const ph = (spin + i * 2.1) % (Math.PI * 2), x = 22 * Math.cos(ph); return <line key={i} x1={x * 1} y1={-50 + i * 4} x2={x * 0.2} y2={0} stroke={INK} strokeWidth={4} opacity={0.5 + 0.5 * Math.sin(ph)} />; })}
  </g>
);
/** torch for handB, with a soft beam along the forearm (beam 0..1) */
export const Torch: React.FC<{beam?: number}> = ({beam = 1}) => (
  <g>
    {beam > 0 && <polygon points="70,-14 560,-150 560,150 70,14" fill="#fff6c4" opacity={0.3 * beam} />}
    <rect x={0} y={-14} width={70} height={28} rx={6} fill="#3d4352" {...K} strokeWidth={6} />
    <rect x={56} y={-20} width={22} height={40} rx={6} fill="#ffe9a0" {...K} strokeWidth={6} />
  </g>
);

/** True-scale close-up of a borehole at the surface: ground line at gl, k px per metre, hole of width w metres at x. A rusty cap ring around it.
 *  The shaft runs to the bottom of the frame. Moving parts: grass and a faint draught of steam out of the hole. */
export const HoleClose: React.FC<{t: number; k: number; x: number; gl?: number; w?: number}> = ({t, k, x, gl = 1250, w = 0.23}) => {
  const hw = (w * k) / 2, cap = hw + 0.12 * k;
  return (
    <g>
      <defs><linearGradient id="hcSky" x1={0} x2={0} y1={0} y2={1}><stop offset={0} stopColor="#8fb6dc" /><stop offset={1} stopColor="#d9e8f2" /></linearGradient></defs>
      <rect x={-200} y={-300} width={1480} height={gl + 300} fill="url(#hcSky)" />
      {[0, 1].map((i) => { const cx = ((i * 700 + t * 16) % 1600) - 260; return <ellipse key={i} cx={cx} cy={300 + i * 160} rx={170} ry={44} fill="#fff" opacity={0.75} />; })}
      <path d={`M-200 ${gl - 140} Q200 ${gl - 230} 520 ${gl - 150} T1280 ${gl - 160} V${gl} H-200Z`} fill="#9fb59b" opacity={0.8} />
      <rect x={-200} y={gl} width={1480} height={1200} fill="#8a6142" />
      {Array.from({length: 6}).map((_, i) => <path key={i} d={`M-200 ${gl + 90 + i * 85} Q300 ${gl + 70 + i * 85 + rnd('hs' + i, -20, 20)} 700 ${gl + 95 + i * 85} T1280 ${gl + 85 + i * 85}`} fill="none" stroke="#5f412c" strokeWidth={5} opacity={0.5} />)}
      <rect x={-200} y={gl - 8} width={1480} height={22} fill="#6aa84f" stroke={INK} strokeWidth={6} />
      {Array.from({length: 18}).map((_, i) => { const gx = i * 70 - 20 + rnd('gx' + i, -10, 10); if (Math.abs(gx - x) < cap + 20) return null; return <path key={i} d={`M${gx} ${gl - 4} l${-8 + 4 * Math.sin(t * 2 + i)} -26 M${gx + 10} ${gl - 4} l${6 + 4 * Math.sin(t * 2 + i + 1)} -30`} stroke="#3f7a2e" strokeWidth={5} strokeLinecap="round" />; })}
      <rect x={x - hw} y={gl} width={hw * 2} height={900} fill="#120c08" />
      <rect x={x - hw} y={gl} width={hw * 2} height={900} fill="none" stroke={INK} strokeWidth={5} />
      <rect x={x - cap} y={gl - 18} width={cap - hw} height={30} rx={6} fill="#a35a2c" stroke={INK} strokeWidth={6} />
      <rect x={x + hw} y={gl - 18} width={cap - hw} height={30} rx={6} fill="#a35a2c" stroke={INK} strokeWidth={6} />
      {[0, 1, 2].map((i) => { const u = ((t * 0.5 + i / 3) % 1); return <ellipse key={i} cx={x + 14 * Math.sin(u * 6 + i)} cy={gl - 30 - u * 220} rx={16 + u * 30} ry={10 + u * 16} fill="#fff" opacity={0.25 * (1 - u)} />; })}
    </g>
  );
};
