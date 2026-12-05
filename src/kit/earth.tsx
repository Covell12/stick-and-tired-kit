import React from 'react';
import {clamp, lerp, rnd, seg} from './anim';
import {INK} from './Stickman';
import {C, Pill, Txt} from './props';
import {mix} from './scale';
import {DView, niceStep} from './depth';

/**
 * EARTH pieces (added Dec 4, 2026 for earth-dig): the inside of the Earth, layer by layer, for a dig or a fall through the planet.
 * Depths are in KILOMETRES here (depth.tsx works in metres; its depthView / viewAt / DepthMark take any unit, so use them with km).
 *
 *   R_EARTH, MOHO, CMB, ICB   the layer depths drawn (6,371 / 30 / 2,900 / 5,150 km; sources in src/episodes/earth-dig/sources.md)
 *   layerAt(d), tempAt(d)     which layer is at depth d km, and the temperature the counter shows there (anchored figures, linear between)
 *                             d past the centre (6,371 to 12,742 km) mirrors to the far side
 *   <EarthColumn>             the set for the dig: a full-frame cross-section that a falling camera (`v`, a DView in km) travels through.
 *                             Sky, grass and a tree at the surface; brown crust with strata and pebbles; the Moho; dark red mantle with
 *                             slowly drifting flow bands and glowing cracks; the orange liquid outer core with waves and rising bubbles;
 *                             the white-hot inner core in crystal facets with a sweeping shine. A dug shaft at `shaftX` down to `dug` km
 *                             (none in the liquid), an optional thin borehole (`bore`), specks that streak with camera speed, heat haze.
 *   <EarthSlice>              the set for the pull-back: the whole Earth cut in half, layers at true scale (crust, mantle, outer core,
 *                             inner core), in space with twinkling stars; turning convection arrows in the mantle, swirls in the outer core,
 *                             a pulsing glow in the inner core; `hole` draws a shaft straight through from the top (0..1); rim coloured
 *                             land at the top and sea at the bottom.
 *   <FarSea>                  open sea under a bright sky: horizon, sun, drifting clouds, rolling wave rows, two gulls; water line `wl`.
 *                             Draw <SeaFront> after the host to put his legs under the water.
 *   <DigCounter>              distance in km with a temperature pill under it
 *   props                     Shovel (handB, along the forearm), Compass (handBUp, spinning needle), SunBall (small sun icon)
 * Content areas: EarthColumn is screen space, labels x 480-960 with the shaft and host at x 200-460; EarthSlice centre (540, 1000),
 * radius 420 leaves y 200-560 for text; FarSea sky above y 900 for chips.
 */
export const R_EARTH = 6371, MOHO = 30, CMB = 2900, ICB = 5150, KOLA_KM = 12.262, THROUGH = 2 * R_EARTH;
export type Layer = 'crust' | 'mantle' | 'outer' | 'inner';
/** depth below the nearer surface (the far side mirrors the near side) */
export const fromSurface = (d: number) => (d <= R_EARTH ? d : THROUGH - d);
export const layerAt = (d: number): Layer => { const u = fromSurface(d); return u < MOHO ? 'crust' : u < CMB ? 'mantle' : u < ICB ? 'outer' : 'inner'; };
/** temperature anchors [km, °C]: surface, Kola, Moho, base of mantle, top and base of outer core, inner core boundary, centre */
const TEMP: [number, number][] = [[0, 15], [KOLA_KM, 180], [MOHO, 1000], [CMB, 3700], [CMB + 20, 4500], [ICB, 5500], [ICB + 20, 6000], [R_EARTH, 6000]];
export const tempAt = (d: number) => {
  const u = clamp(fromSurface(d), 0, R_EARTH);
  for (let i = 1; i < TEMP.length; i++) if (u <= TEMP[i][0]) return lerp(TEMP[i - 1][1], TEMP[i][1], (u - TEMP[i - 1][0]) / (TEMP[i][0] - TEMP[i - 1][0]));
  return TEMP[TEMP.length - 1][1];
};
/** colour of the rock (or metal) at a depth: a gradient inside each layer, a clear step between layers */
const RANGE: Record<Layer, [number, number, string, string]> = {
  crust: [0, MOHO, '#c09062', '#8a5a3a'], mantle: [MOHO, CMB, '#9c3b2a', '#e2642f'], outer: [CMB, ICB, '#ff8a1e', '#ffb53a'], inner: [ICB, R_EARTH, '#ffe36a', '#fff6cf'],
};
export const colAt = (d: number) => { const L = layerAt(d), [a, b, c0, c1] = RANGE[L], u = fromSurface(d); return mix(c0, c1, clamp((u - a) / (b - a))); };
const SPECK: Record<Layer, string> = {crust: '#f0dcb8', mantle: '#ffcf6e', outer: '#fff2b0', inner: '#ffffff'};
/** boundaries in "distance dug" (km) along a straight line through the centre */
const BOUNDS = [MOHO, CMB, ICB, THROUGH - ICB, THROUGH - CMB, THROUGH - MOHO];

export const EarthColumn: React.FC<{t: number; v: DView; shaftX?: number; shaftW?: number; dug?: number; scroll?: number; speed?: number; bore?: {x: number; bottom: number; o?: number}; haze?: number}> =
  ({t, v, shaftX = 330, shaftW = 250, dug = 0, scroll = 0, speed = 0, bore, haze = 1}) => {
    const top = -300, bot = 2300, yS = v.y(0), dTop = Math.max(0, v.d(top)), dBot = Math.min(THROUGH, v.d(bot));
    // layer slabs: cut the visible range at every boundary and give each piece its own vertical gradient
    const cuts = [dTop, ...BOUNDS.filter((b) => b > dTop && b < dBot), dBot];
    const slabs = cuts.slice(0, -1).map((d0, i) => {
      const d1 = cuts[i + 1], y0 = v.y(d0), y1 = v.y(d1), id = `ecS${i}`;
      if (y1 - y0 < 0.5) return null;
      return (
        <g key={i}>
          <defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={y0} y2={y1}>
            {[0, 0.5, 1].map((u) => <stop key={u} offset={u} stopColor={colAt(lerp(d0, d1, u) + (u === 1 ? -1e-6 : u === 0 ? 1e-6 : 0))} />)}
          </linearGradient></defs>
          <rect x={-200} y={y0} width={1480} height={y1 - y0 + 1} fill={`url(#${id})`} />
        </g>
      );
    });
    // textures, attached to the world (they scroll with depth)
    const tex: React.ReactNode[] = [];
    const s = niceStep(80, v.k);
    for (let m = Math.max(s, Math.ceil(dTop / s) * s), n = 0; v.y(m) < bot && n < 70; m += s, n++) {
      const y = v.y(m), L = layerAt(m), key = Math.round(m * 1000), w = (i: number) => rnd(`ec${key}${i}`, -10, 10);
      if (L === 'crust') {
        const band = Math.abs(m / (5 * s) - Math.round(m / (5 * s))) < 1e-6;
        tex.push(<path key={'s' + n} d={`M-200 ${y + w(0)} L180 ${y + w(1)} L540 ${y + w(2)} L900 ${y + w(3)} L1280 ${y + w(4)}`} fill="none" stroke={band ? '#4a2f20' : '#6e4a33'} strokeWidth={band ? 7 : 4} opacity={band ? 0.5 : 0.35} />);
        tex.push(<ellipse key={'p' + n} cx={rnd(`ecpx${key}`, 40, 1040)} cy={y + 40} rx={rnd(`ecpr${key}`, 14, 26)} ry={rnd(`ecpr${key}`, 10, 18)} fill="#5c3c29" opacity={0.3} />);
      } else if (L === 'mantle') {
        // flow bands: long soft waves that drift sideways (the mantle creeps), alternate bands go opposite ways
        const dir = n % 2 ? 1 : -1, ph = (t * 18 * dir + rnd(`ecm${key}`, 0, 400)) % 400;
        tex.push(<path key={'m' + n} d={`M${-400 + ph} ${y} ${Array.from({length: 9}).map((_, i) => `q100 ${i % 2 ? 30 : -30} 200 0`).join(' ')}`} fill="none" stroke="#6e1f17" strokeWidth={14} opacity={0.28} strokeLinecap="round" />);
        if (n % 3 === 0) tex.push(<path key={'c' + n} d={`M${rnd(`eccx${key}`, 520, 980)} ${y + 20} l${w(5) * 3} 26 l${18 + w(6)} 18 l${-10 + w(7)} 30`} fill="none" stroke="#ffd36e" strokeWidth={5} strokeLinecap="round" opacity={0.55 + 0.35 * Math.sin(t * 3 + n)} />);
      } else if (L === 'outer') {
        // liquid: waves that run sideways fast
        const ph = (t * 140 * (n % 2 ? 1 : -0.7) + rnd(`eco${key}`, 0, 300)) % 300;
        tex.push(<path key={'o' + n} d={`M${-600 + ph} ${y} ${Array.from({length: 12}).map((_, i) => `q75 ${i % 2 ? 22 : -22} 150 0`).join(' ')}`} fill="none" stroke="#fff1b8" strokeWidth={7} opacity={0.4} strokeLinecap="round" />);
      } else {
        // crystal facets: a row of hexagons per step
        const r = 70, row = Math.round(m / s);
        for (let j = 0; j < 9; j++) {
          const cx = j * r * 1.75 + (row % 2 ? r * 0.87 : 0) - 60, cy = y, sh = 0.5 + 0.5 * Math.sin(t * 2.2 - cx * 0.006 - cy * 0.004);
          tex.push(<polygon key={`h${n}-${j}`} points={Array.from({length: 6}).map((_, k) => `${cx + r * Math.cos(k * Math.PI / 3 + Math.PI / 6)},${cy + r * 0.62 * Math.sin(k * Math.PI / 3 + Math.PI / 6)}`).join(' ')}
            fill="#fff" fillOpacity={0.08 + 0.22 * sh * sh} stroke="#d9a72e" strokeWidth={4} opacity={0.7} />);
        }
      }
    }
    // boundary lines (the liquid top of the outer core ripples)
    const lines = BOUNDS.map((b, i) => {
      const y = v.y(b); if (y < top || y > bot) return null;
      const liquid = b === CMB || b === THROUGH - CMB;
      const d = liquid ? `M-200 ${y} ${Array.from({length: 24}).map((_, j) => `Q${-200 + j * 62 + 31} ${y + 12 * Math.sin(t * 4 + j)} ${-200 + (j + 1) * 62} ${y}`).join(' ')}` : `M-200 ${y} H1280`;
      return <g key={i}><path d={d} fill="none" stroke={INK} strokeWidth={12} /><path d={d} fill="none" stroke={b === MOHO || b === THROUGH - MOHO ? '#ffb070' : '#fff3b0'} strokeWidth={4} opacity={0.8} /></g>;
    });
    // the shaft he has dug: solid layers only (the liquid closes behind him)
    const shaft: React.ReactNode[] = [];
    const segs: [number, number][] = [[0, Math.min(dug, CMB)], [ICB, Math.min(dug, R_EARTH + 1)]];
    segs.forEach(([a, b], i) => {
      if (b <= a) return;
      const y0 = Math.max(top, v.y(a)), y1 = Math.min(bot, v.y(b)); if (y1 <= y0) return;
      shaft.push(<g key={i}>
        <rect x={shaftX - shaftW / 2} y={y0} width={shaftW} height={y1 - y0} fill="#120a06" opacity={0.62} />
        <rect x={shaftX - shaftW / 2} y={y0} width={30} height={y1 - y0} fill="#000" opacity={0.25} />
        <line x1={shaftX - shaftW / 2} y1={y0} x2={shaftX - shaftW / 2} y2={y1} stroke={INK} strokeWidth={9} />
        <line x1={shaftX + shaftW / 2} y1={y0} x2={shaftX + shaftW / 2} y2={y1} stroke={INK} strokeWidth={9} />
      </g>);
    });
    // specks in screen space, streaked by the camera speed, coloured by the layer they are in
    const streak = clamp(Math.abs(speed) * 0.04, 0, 360);
    const sp = Array.from({length: 70}).map((_, i) => {
      const par = rnd(`ecp${i}`, 0.5, 1.2), x = rnd(`ecx${i}`, 0, 1080), y = ((rnd(`ecy${i}`, 0, 2400) - scroll * par - t * 30 * par) % 2400 + 2400) % 2400 - 240;
      if (y < yS) return null;
      const col = SPECK[layerAt(v.d(y))];
      return streak > 10 ? <line key={i} x1={x} y1={y} x2={x} y2={y + streak * par} stroke={col} strokeWidth={3 + 2 * par} strokeLinecap="round" opacity={0.4} />
        : <circle key={i} cx={x + 12 * Math.sin(t * 1.3 + i)} cy={y} r={3 + 3 * par} fill={col} opacity={0.5} />;
    });
    // bubbles rising in the liquid outer core
    const yc0 = v.y(CMB), yc1 = v.y(ICB);
    const bubbles = yc1 > top && yc0 < bot ? Array.from({length: 26}).map((_, i) => {
      const x = rnd(`ecbx${i}`, 0, 1080), u = (t * rnd(`ecbv${i}`, 0.25, 0.6) + rnd(`ecbp${i}`, 0, 1)) % 1, y = lerp(Math.min(bot, yc1), Math.max(top, yc0), u);
      return <circle key={i} cx={x + 16 * Math.sin(t * 2 + i)} cy={y} r={rnd(`ecbr${i}`, 6, 16)} fill="#fff6c8" stroke="#ffb53a" strokeWidth={3} opacity={0.55} />;
    }) : null;
    const T = tempAt(v.D), heat = haze * clamp((T - 300) / 5000);
    return (
      <g>
        <defs>
          <radialGradient id="ecHaze" cx="50%" cy="55%" r="70%"><stop offset={0.55} stopColor="#ff5a1f" stopOpacity={0} /><stop offset={1} stopColor="#ff3d10" stopOpacity={0.55} /></radialGradient>
        </defs>
        {yS > top && <g>
          <rect x={-200} y={top} width={1480} height={yS - top} fill="#a9defb" />
          <circle cx={880} cy={yS - 420} r={70} fill="#ffe27a" stroke="#fff3b8" strokeWidth={14} />
          {[0, 1].map((i) => { const x = ((i * 640 + t * 26) % 1500) - 220, y = yS - 300 - i * 140; return <g key={i} opacity={0.92}><ellipse cx={x} cy={y} rx={120} ry={36} fill="#fff" /><ellipse cx={x + 54} cy={y - 24} rx={64} ry={32} fill="#fff" /></g>; })}
        </g>}
        {slabs}{tex}{bubbles}{lines}
        {yS > top && yS < bot && <g>
          <rect x={-200} y={yS - 22} width={1480} height={30} fill="#7cc25a" stroke={INK} strokeWidth={6} />
          {/* a tree on the right and the dirt pile he throws up beside the hole */}
          <g transform={`translate(860 ${yS - 18})`}>
            <rect x={-16} y={-170} width={32} height={170} fill="#8a5a3a" stroke={INK} strokeWidth={6} />
            <g transform={`rotate(${2 * Math.sin(t * 1.4)} 0 -170)`}><circle cx={0} cy={-230} r={92} fill="#4fae4a" stroke={INK} strokeWidth={7} /><circle cx={-60} cy={-180} r={56} fill="#5cbd55" stroke={INK} strokeWidth={7} /><circle cx={60} cy={-185} r={60} fill="#5cbd55" stroke={INK} strokeWidth={7} /></g>
          </g>
          <path d={`M${shaftX + shaftW / 2 + 10} ${yS - 16} Q${shaftX + shaftW / 2 + 90} ${yS - 16 - clamp(dug * 40000, 0, 110)} ${shaftX + shaftW / 2 + 190} ${yS - 16}Z`} fill="#8a5a3a" stroke={INK} strokeWidth={6} />
          <path d={`M${shaftX - shaftW / 2 - 10} ${yS - 16} Q${shaftX - shaftW / 2 - 70} ${yS - 16 - clamp(dug * 30000, 0, 80)} ${shaftX - shaftW / 2 - 150} ${yS - 16}Z`} fill="#8a5a3a" stroke={INK} strokeWidth={6} />
        </g>}
        {shaft}
        {bore && (bore.o ?? 1) > 0.01 && (() => {
          const y0 = Math.max(top, yS), y1 = v.y(bore.bottom); if (y1 < top) return null;
          return <g opacity={bore.o ?? 1}>
            <ellipse cx={bore.x} cy={y1} rx={90 + 14 * Math.sin(t * 6)} ry={70 + 10 * Math.sin(t * 5)} fill="#ff7a2a" opacity={0.35} />
            <rect x={bore.x - 6} y={y0} width={12} height={y1 - y0} fill="#140d09" /><rect x={bore.x - 9} y={y0} width={18} height={y1 - y0} fill="none" stroke="#ffd36e" strokeWidth={3} opacity={0.8} />
          </g>;
        })()}
        {sp}
        {heat > 0.01 && <rect x={-200} y={-300} width={1480} height={2600} fill="url(#ecHaze)" opacity={heat} />}
      </g>
    );
  };

/** the whole Earth cut in half, to scale: r px for 6,371 km */
export const EarthSlice: React.FC<{t: number; cx?: number; cy?: number; r?: number; hole?: number; labels?: number; spin?: number}> = ({t, cx = 540, cy = 1000, r = 420, hole = 0, labels = 1, spin = 0}) => {
  const rm = r * (R_EARTH - CMB) / R_EARTH, ri = r * (R_EARTH - ICB) / R_EARTH, rc = r * (R_EARTH - MOHO) / R_EARTH;
  const arc = (rr: number, a0: number, a1: number) => `M${cx + rr * Math.cos(a0)} ${cy + rr * Math.sin(a0)} A${rr} ${rr} 0 0 1 ${cx + rr * Math.cos(a1)} ${cy + rr * Math.sin(a1)}`;
  const stars = Array.from({length: 46}).map((_, i) => { const x = ((rnd(`esx${i}`, 0, 1180) - t * rnd(`esd${i}`, 8, 30)) % 1180 + 1180) % 1180 - 50, y = rnd(`esy${i}`, 0, 1920), tw = 0.5 + 0.5 * Math.sin(t * rnd(`esw${i}`, 1.5, 4) + i); return <circle key={i} cx={x} cy={y} r={rnd(`esr${i}`, 2, 5) * (0.6 + 0.4 * tw)} fill="#fff" opacity={0.35 + 0.6 * tw} />; });
  // convection: arrows chasing round the mantle in two counter-turning rings; swirls in the outer core
  const conv = Array.from({length: 8}).map((_, i) => { const rr = lerp(rm, rc, i % 2 ? 0.32 : 0.7), dir = i % 2 ? -1 : 1, a = (i * Math.PI) / 4 + dir * t * 0.7 + spin;
    return <g key={i}><path d={dir > 0 ? arc(rr, a, a + 0.42) : arc(rr, a - 0.42, a)} fill="none" stroke="#ffcf9a" strokeWidth={7} strokeLinecap="round" opacity={0.6} />
      <circle cx={cx + rr * Math.cos(dir > 0 ? a + 0.42 : a - 0.42)} cy={cy + rr * Math.sin(dir > 0 ? a + 0.42 : a - 0.42)} r={9} fill="#ffcf9a" opacity={0.7} /></g>; });
  const swirl = Array.from({length: 6}).map((_, i) => { const rr = lerp(ri, rm, 0.25 + 0.12 * (i % 4)), a = (i * Math.PI) / 3 + t * 1.8 + spin; return <path key={i} d={arc(rr, a, a + 0.9)} fill="none" stroke="#fff1b8" strokeWidth={6} strokeLinecap="round" opacity={0.55} />; });
  const glow = 1 + 0.06 * Math.sin(t * 4);
  const hy = cy - r + 2 * r * clamp(hole);
  return (
    <g>
      <defs>
        <radialGradient id="esMantle"><stop offset={rm / r} stopColor="#e2642f" /><stop offset={1} stopColor="#9c3b2a" /></radialGradient>
        <radialGradient id="esOuter"><stop offset={0.35} stopColor="#ffb53a" /><stop offset={1} stopColor="#ff8a1e" /></radialGradient>
        <radialGradient id="esInner"><stop offset={0} stopColor="#fffbe6" /><stop offset={1} stopColor="#ffe36a" /></radialGradient>
        <radialGradient id="esGlow"><stop offset={0} stopColor="#fff2a8" stopOpacity={0.9} /><stop offset={1} stopColor="#ffb53a" stopOpacity={0} /></radialGradient>
        <radialGradient id="esSpace" cx="50%" cy="50%" r="75%"><stop offset={0} stopColor="#24346e" /><stop offset={1} stopColor="#0c1230" /></radialGradient>
      </defs>
      <rect x={-200} y={-300} width={1480} height={2600} fill="url(#esSpace)" />
      {stars}
      <circle cx={cx} cy={cy} r={r + 40} fill="#6fb6ff" opacity={0.18} />
      {/* the surface: land at the top half of the rim, sea round the bottom */}
      <circle cx={cx} cy={cy} r={r} fill="url(#esMantle)" />
      <path d={arc(r - 4, Math.PI, Math.PI * 2)} fill="none" stroke="#5cbd55" strokeWidth={16} />
      <path d={arc(r - 4, 0, Math.PI)} fill="none" stroke="#3b8fe0" strokeWidth={16} />
      <circle cx={cx} cy={cy} r={rc} fill="none" stroke="#8a5a3a" strokeWidth={5} />
      {conv}
      <circle cx={cx} cy={cy} r={rm} fill="url(#esOuter)" stroke={INK} strokeWidth={7} />
      {swirl}
      <circle cx={cx} cy={cy} r={ri * 1.7 * glow} fill="url(#esGlow)" />
      <circle cx={cx} cy={cy} r={ri} fill="url(#esInner)" stroke={INK} strokeWidth={7} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={INK} strokeWidth={10} />
      {hole > 0 && <g>
        <line x1={cx} y1={cy - r - 10} x2={cx} y2={hy} stroke="#120a06" strokeWidth={14} strokeLinecap="round" />
        <line x1={cx} y1={cy - r - 10} x2={cx} y2={hy} stroke="#ffd36e" strokeWidth={3} strokeDasharray="14 10" strokeDashoffset={-t * 60} />
      </g>}
      {labels > 0.01 && <g opacity={labels}>
        {([['crust', r - 2, -0.62, 300, '#c09062'], ['mantle', lerp(rm, r, 0.5), -0.2, 200, '#e2642f'], ['outer core', lerp(ri, rm, 0.6), 0.3, 120, '#ffb53a'], ['inner core', ri * 0.5, 0.75, 80, '#ffe36a']] as const).map(([name, rr, a, , fill], i) => {
          const px = cx + rr * Math.cos(a), py = cy + rr * Math.sin(a), lx = 905 - (name.length * 32 * 0.62 + 56) / 2, ly = cy - 330 + i * 200;
          return <g key={name}><line x1={px} y1={py} x2={lx - 40} y2={ly} stroke="#fff" strokeWidth={5} /><circle cx={px} cy={py} r={9} fill="#fff" stroke={INK} strokeWidth={4} /><g transform={`translate(${lx + 30} ${ly})`}><Pill text={name} size={32} fill={fill} /></g></g>;
        })}
      </g>}
    </g>
  );
};

/** open sea under a bright sky, water line at wl */
export const FarSea: React.FC<{t: number; wl?: number}> = ({t, wl = 1180}) => (
  <g>
    <defs>
      <linearGradient id="fsSky" x1={0} x2={0} y1={0} y2={1}><stop offset={0} stopColor="#5fb6f0" /><stop offset={1} stopColor="#cdeeff" /></linearGradient>
      <linearGradient id="fsSea" x1={0} x2={0} y1={0} y2={1}><stop offset={0} stopColor="#2f8fd6" /><stop offset={1} stopColor="#16508f" /></linearGradient>
    </defs>
    <rect x={-200} y={-300} width={1480} height={1300} fill="url(#fsSky)" />
    <circle cx={830} cy={330} r={86} fill="#ffe27a" stroke="#fff3b8" strokeWidth={18} />
    {[0, 1, 2].map((i) => { const x = ((i * 520 + t * 30) % 1600) - 260, y = 560 + i * 120; return <g key={i} opacity={0.95}><ellipse cx={x} cy={y} rx={130} ry={38} fill="#fff" /><ellipse cx={x + 60} cy={y - 26} rx={70} ry={34} fill="#fff" /></g>; })}
    {/* two gulls */}
    {[0, 1].map((i) => { const x = ((t * (70 + 30 * i) + i * 500) % 1500) - 200, y = 720 + i * 90 + 20 * Math.sin(t * 1.5 + i), f = 18 * Math.sin(t * 9 + i * 2);
      return <path key={i} d={`M${x - 40} ${y - f} Q${x - 20} ${y - 22} ${x} ${y} Q${x + 20} ${y - 22} ${x + 40} ${y - f}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />; })}
    <rect x={-200} y={960} width={1480} height={1400} fill="url(#fsSea)" />
    <line x1={-200} y1={960} x2={1280} y2={960} stroke="#e8f7ff" strokeWidth={6} opacity={0.8} />
    {Array.from({length: 7}).map((_, r) => { const y = 1000 + r * r * 14 + r * 30, amp = 6 + r * 3, len = 60 + r * 18, ph = (t * (40 + r * 18) * (r % 2 ? 1 : -1)) % (2 * len);
      return <path key={r} d={`M${-400 + ph} ${y} ${Array.from({length: Math.ceil(1900 / len)}).map((_, j) => `q${len / 2} ${j % 2 ? amp : -amp} ${len} 0`).join(' ')}`} fill="none" stroke="#bfe6ff" strokeWidth={4 + r} opacity={0.5} strokeLinecap="round" />; })}
    <path d={`M-200 ${wl} ${Array.from({length: 24}).map((_, j) => `Q${-200 + j * 62 + 31} ${wl + 14 * Math.sin(t * 3 + j)} ${-200 + (j + 1) * 62} ${wl}`).join(' ')}`} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" />
  </g>
);
/** the water in front of the host: draw after him so his legs are under the sea */
export const SeaFront: React.FC<{t: number; wl?: number}> = ({t, wl = 1180}) => (
  <g>
    <path d={`M-200 ${wl} ${Array.from({length: 24}).map((_, j) => `Q${-200 + j * 62 + 31} ${wl + 14 * Math.sin(t * 3 + j)} ${-200 + (j + 1) * 62} ${wl}`).join(' ')} V2300 H-200Z`} fill="#1f6fb8" opacity={0.82} />
    <path d={`M-200 ${wl} ${Array.from({length: 24}).map((_, j) => `Q${-200 + j * 62 + 31} ${wl + 14 * Math.sin(t * 3 + j)} ${-200 + (j + 1) * 62} ${wl}`).join(' ')}`} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" />
  </g>
);

/** distance dug in km (metres under 1 km) with the temperature in a pill under it. bump 0..1 swells it on a stop. */
export const fmtKm = (d: number) => (d < 1 ? `${Math.round(d * 1000)} m` : d < 100 ? `${d.toFixed(1)} km` : `${Math.round(d).toLocaleString('en-US')} km`);
export const fmtC = (T: number) => (T >= 1000 ? (Math.round(T / 10) * 10).toLocaleString('en-US') : String(Math.round(T)));
export const DigCounter: React.FC<{d: number; temp?: number; x?: number; y?: number; bump?: number; hot?: number}> = ({d, temp, x = 540, y = 235, bump = 0, hot = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${1 + 0.12 * bump})`}>
    <Txt size={128} fill="#fff" stroke={INK} sw={26}>{fmtKm(d)}</Txt>
    {temp !== undefined && <g transform="translate(0 92)"><Pill text={`${fmtC(temp)} °C`} size={54} fill={mix('#ffe08a', '#ff5a2a', clamp(hot))} /></g>}
  </g>
);

const K = {stroke: INK, strokeWidth: 7, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
/** shovel for handB: the shaft runs along the forearm, blade out past the hand. glow 0..1 heats the blade. */
export const Shovel: React.FC<{glow?: number}> = ({glow = 0}) => (
  <g>
    <line x1={-70} y1={0} x2={150} y2={0} stroke={INK} strokeWidth={17} strokeLinecap="round" />
    <line x1={-70} y1={0} x2={150} y2={0} stroke="#b07a46" strokeWidth={8} strokeLinecap="round" />
    <path d="M-70 -16 L-92 -16 L-92 16 L-70 16" fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M140 -28 L210 -32 Q248 0 210 32 L140 28Z" fill={mix('#b9c0cc', '#ffb03a', clamp(glow))} {...K} />
    {glow > 0.05 && <path d="M150 -18 L205 -20 Q228 0 205 20 L150 18Z" fill="#fff3b0" opacity={glow * 0.8} />}
  </g>
);
/** compass for handBUp: the needle spins (spin in radians) */
export const Compass: React.FC<{spin?: number}> = ({spin = 0}) => (
  <g transform="translate(0 -46)">
    <circle r={46} fill="#f4efe2" {...K} strokeWidth={8} />
    <circle r={36} fill="none" stroke="#c9c0a8" strokeWidth={3} />
    <g transform={`rotate(${(spin * 180) / Math.PI})`}><path d="M0 -32 L9 0 L0 32 L-9 0Z" fill="#fff" stroke={INK} strokeWidth={3} /><path d="M0 -32 L9 0 L-9 0Z" fill={C.red} stroke={INK} strokeWidth={3} /></g>
    <circle r={5} fill={INK} />
    <Txt y={-50} size={22} fill={INK}>N</Txt>
  </g>
);
/** a small cartoon sun (about 120 px across) */
export const SunBall: React.FC<{t: number}> = ({t}) => (
  <g>
    {Array.from({length: 10}).map((_, i) => { const a = (i * Math.PI) / 5 + t * 0.8; return <line key={i} x1={58 * Math.cos(a)} y1={58 * Math.sin(a)} x2={84 * Math.cos(a)} y2={84 * Math.sin(a)} stroke="#ffb53a" strokeWidth={10} strokeLinecap="round" />; })}
    <circle r={48} fill="#ffd84a" stroke={INK} strokeWidth={7} />
    <path d="M-16 6 Q0 20 16 6" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
  </g>
);
