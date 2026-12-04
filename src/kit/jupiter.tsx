import React from 'react';
import {clamp, lerp, rnd, seg} from './anim';
import {depthView, DView} from './depth';
import {INK} from './Stickman';
import {C, Txt} from './props';
import {mix} from './scale';

/**
 * JUPITER pieces (added Dec 4, 2026 for jupiter-fall): a cross-section of Jupiter from space above the cloud tops to the centre, for a
 * falling camera. Units are KILOMETRES below the visible cloud tops (the depth.tsx view works in any unit: depthView(D, k, Y) puts depth D
 * at screen y Y with k px per km). Layers are drawn as circles around the planet's centre (69,911 km down), so when the camera pulls far
 * back the planet turns round; close up the circles are drawn as flat bands.
 *
 *   jView(t, keys)        the camera: [t, D, k, ease?, Y?] keys, D (as D + 5 km) and k in log space, Y (screen y of depth D) linear. Ease 'stop' brakes into a stop.
 *   <JupiterDeep>         the set: starry space, the banded cloud deck with wind-blown cloud streaks (ammonia ice, cream and tan),
 *                         dark water clouds with lightning (`flashes` = times), hot rust haze with heat shimmer, the hydrogen ocean with
 *                         bubbles (no surface: the gas just thickens), silver metallic hydrogen with electric arcs, and a fuzzy glowing core
 *                         with no edge. Specks streak with the camera `speed` (px/s, `scroll` px). Moving parts: cloud streaks, lightning,
 *                         shimmer, bubbles, arcs, core glow, specks, twinkling stars, Io drifting.
 *   <JupiterCounter>      depth in km and pressure in "times Earth's" (pressureAt(km) gives the sourced anchors, interpolated between them)
 *   <GalileoProbe>        NASA's 1995 descent probe under a torn parachute (drawn from the public mission pictures, no logo)
 *   <Bolt>                a lightning bolt between two points, for a strike
 *   <JupiterIcon>         a small striped Jupiter with its red spot, for chips
 *   <CrumpleHat>          the host's hat (draw the host with hat={false}) that can lift, blow back and crumple with heat (`crumple` 0..1, `smoke`)
 *   <ChromeFilter id>     an SVG filter that turns whatever is inside it silver (metallic hydrogen gag)
 * Content area: screen space; labels in x 120-930 (DepthMark from depth.tsx works with km), the host at x 200-460, counter at the top.
 */
export const JR = 69911;   // km, mean radius (NASA)

const EASE: Record<string, (u: number) => number> = {
  lin: (u) => u, out: (u) => 1 - (1 - u) ** 3, io: (u) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2), stop: (u) => 1 - (1 - u ** 1.6) ** 3,
};
const OFF = 5;   // depth is interpolated as log(D + 5 km), so the first kilometres near the cloud tops still move quickly
export type JKey = [t: number, D: number, k: number, ease?: string, Y?: number];
export const jView = (t: number, keys: JKey[], Y0 = 1300): DView => {
  const Yof = (k: JKey) => k[4] ?? Y0;
  if (t <= keys[0][0]) return depthView(keys[0][1], keys[0][2], Yof(keys[0]));
  for (let i = 1; i < keys.length; i++) {
    const [t1, D1, k1, e = 'stop'] = keys[i], [t0, D0, k0] = keys[i - 1];
    if (t < t1) {
      const u = EASE[e](seg(t, t0, t1));
      return depthView(Math.exp(lerp(Math.log(D0 + OFF), Math.log(D1 + OFF), u)) - OFF, Math.exp(lerp(Math.log(k0), Math.log(k1), u)), lerp(Yof(keys[i - 1]), Yof(keys[i]), u));
    }
  }
  const l = keys[keys.length - 1]; return depthView(l[1], l[2], Yof(l));
};

/** colour of the inside of Jupiter at depth d km (cartoon palette, not a measurement) */
const LAYERS: [number, string][] = [[0, '#f7e8c9'], [8, '#f0d3a0'], [25, '#e2b47c'], [42, '#c9a487'], [52, '#6d7f9e'], [64, '#5b6d8c'], [80, '#8d6450'],
  [120, '#b5562f'], [160, '#a63a20'], [300, '#742437'], [480, '#4a2860'], [700, '#33307e'], [3000, '#273a8a'], [12000, '#2c4596'], [17500, '#7d8aa6'],
  [23000, '#c3ccda'], [33000, '#a2abc0'], [45000, '#b88a6a'], [58000, '#ffae58'], [66000, '#ffd889'], [JR, '#fff3cf']];
export const layerAt = (d: number) => {
  d = clamp(JR - Math.abs(JR - d), 0, JR);
  const f = (x: number) => Math.log10(1 + x);
  for (let i = 1; i < LAYERS.length; i++) if (d < LAYERS[i][0]) return mix(LAYERS[i - 1][1], LAYERS[i][1], (f(d) - f(LAYERS[i - 1][0])) / (f(LAYERS[i][0]) - f(LAYERS[i - 1][0])));
  return LAYERS[LAYERS.length - 1][1];
};

/** pressure in Earth atmospheres at depth d km: lands on the sourced anchors (sources.md of jupiter-fall), log-interpolated between them */
const PRESS: [number, number][] = [[0, 0.5], [160, 23], [700, 1000], [20000, 2e6], [JR, 45e6]];
export const pressureAt = (d: number) => {
  d = clamp(d, 0, JR);
  const f = (x: number) => Math.log10(10 + x);
  for (let i = 1; i < PRESS.length; i++) if (d <= PRESS[i][0]) {
    const [d0, p0] = PRESS[i - 1], [d1, p1] = PRESS[i], u = (f(d) - f(d0)) / (f(d1) - f(d0));
    return 10 ** lerp(Math.log10(p0), Math.log10(p1), u);
  }
  return PRESS[PRESS.length - 1][1];
};
export const fmtKm = (km: number) => (km < 10 ? km.toFixed(1) : Math.round(km).toLocaleString('en-US'));
export const fmtAtm = (x: number) => (x < 10 ? x.toFixed(1) : x < 1e6 ? Math.round(x).toLocaleString('en-US') : `${(x / 1e6).toFixed(x < 1e7 ? 1 : 0)} million`);

/** sagitta: how far below the top of a circle of radius r a point dx to the side sits (0 for a flat band) */
const sag = (r: number, dx: number) => (r <= Math.abs(dx) ? 4000 : (dx * dx) / (r + Math.sqrt(r * r - dx * dx)));

export const JupiterDeep: React.FC<{t: number; v: DView; scroll?: number; speed?: number; flashes?: number[]; cx?: number}> =
  ({t, v, scroll = 0, speed = 0, flashes = [], cx = 540}) => {
    const top = -300, bot = 2300;
    const R = JR * v.k, cy = v.y(JR);                     // planet centre on screen and its radius in px
    const yAt = (d: number, x: number) => v.y(d) + sag(Math.max(0, (JR - d) * v.k), x - cx);
    const flat = R > 30000;
    const yTop = v.y(0);
    // fill: flat bands (a gradient down the screen) close up, concentric circles when zoomed out
    const stops = flat
      ? Array.from({length: 25}).map((_, i) => { const y = lerp(Math.max(top, yTop), bot, i / 24); return [i / 24, layerAt(v.d(y))] as [number, string]; })
      : [0, 0.02, 0.05, 0.1, 0.2, 0.3, 0.37, 0.45, 0.6, 0.68, 0.74, 0.8, 0.9, 0.96, 0.985, 0.993, 0.996, 0.998, 0.99905, 0.99935, 0.9997, 1].map((o) => [o, layerAt(JR * (1 - o))] as [number, string]);
    // things attached to depths: only those near the screen are drawn
    const vis = (d: number, m = 200) => { const y = v.y(d); return y > top - m && y < bot + m; };
    const cloudO = clamp((v.k - 1.2) / 3);
    const flashA = flashes.reduce((a, f) => Math.max(a, t >= f && t < f + 0.35 ? (1 - (t - f) / 0.35) * (Math.floor((t - f) * 30) % 3 === 1 ? 0.4 : 1) : 0), 0);
    const streak = clamp(Math.abs(speed) * 0.04, 0, 320);
    return (
      <g>
        <defs>
          {flat ? <linearGradient id="jdFill" gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={Math.max(top, yTop)} y2={bot}>{stops.map(([o, c], i) => <stop key={i} offset={o} stopColor={c} />)}</linearGradient>
            : <radialGradient id="jdFill" gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r={R}>{stops.map(([o, c], i) => <stop key={i} offset={o} stopColor={c} />)}</radialGradient>}
          <radialGradient id="jdCore"><stop offset={0} stopColor="#fffbe8" stopOpacity={1} /><stop offset={0.35} stopColor="#ffd27a" stopOpacity={0.85} /><stop offset={1} stopColor="#ff9a3c" stopOpacity={0} /></radialGradient>
          <radialGradient id="jdIo"><stop offset={0} stopColor="#fff38a" /><stop offset={1} stopColor="#e0a93a" /></radialGradient>
          <linearGradient id="jdLimb" x1={0} x2={0} y1={0} y2={1}><stop offset={0} stopColor="#ffe9b8" stopOpacity={0} /><stop offset={1} stopColor="#ffe9b8" stopOpacity={0.55} /></linearGradient>
        </defs>
        {/* space */}
        <rect x={-300} y={top} width={1680} height={bot - top} fill="#0c0f2b" />
        {yTop > top && Array.from({length: 70}).map((_, i) => {
          const x = ((rnd(`js${i}`, 0, 1300) - scroll * 0.01 * rnd(`jp${i}`, 0.3, 1)) % 1300 + 1300) % 1300 - 110, y = rnd(`jy${i}`, top, 1900);
          if (y > yTop - 10) return null;
          return <circle key={i} cx={x} cy={y} r={rnd(`jr${i}`, 2, 5.5)} fill="#fff" opacity={0.45 + 0.4 * Math.sin(t * rnd(`jt${i}`, 1, 4) + i)} />;
        })}
        {yTop > 1050 && <g opacity={seg(yTop, 1050, 1150)} transform={`translate(${910 - t * 6} ${yTop - 700})`}><circle r={46} fill="url(#jdIo)" stroke={INK} strokeWidth={6} /><circle cx={-12} cy={-8} r={9} fill="#d9822b" opacity={0.7} /><circle cx={14} cy={12} r={6} fill="#b5532a" opacity={0.6} /></g>}
        {/* the planet */}
        {flat ? <rect x={-300} y={Math.max(top, yTop)} width={1680} height={bot - Math.max(top, yTop)} fill="url(#jdFill)" /> : <circle cx={cx} cy={cy} r={R} fill="url(#jdFill)" />}
        {/* zoomed out, the thin cloud deck is drawn thicker than true so the planet still looks like Jupiter from outside */}
        {!flat && <g><circle cx={cx} cy={cy} r={R - 9} fill="none" stroke="#d99a5e" strokeWidth={18} /><circle cx={cx} cy={cy} r={R - 4} fill="none" stroke="#f7e8c9" strokeWidth={6} /><circle cx={cx} cy={cy} r={R} fill="none" stroke={INK} strokeWidth={8} /></g>}
        {/* limb haze along the cloud tops */}
        {yTop > top && yTop < bot && flat && <rect x={-300} y={yTop - 60} width={1680} height={60} fill="url(#jdLimb)" />}
        {yTop > top && yTop < bot && flat && <line x1={-300} y1={yTop} x2={1380} y2={yTop} stroke={INK} strokeWidth={7} />}
        {/* ammonia ice cloud deck: streaks that the wind drags sideways (fast at the top, slower lower down) */}
        {cloudO > 0.01 && Array.from({length: 26}).map((_, i) => {
          const d = 0.6 + (i / 26) * 41 + rnd(`cd${i}`, -0.6, 0.6); if (!vis(d)) return null;
          const w = rnd(`cw${i}`, 150, 300), sp = lerp(520, 140, i / 26), x = ((rnd(`cx${i}`, 0, 1700) + t * sp) % 1700) - 300, y = yAt(d, x);
          const col = i % 3 === 1 ? '#d99a5e' : i % 3 === 2 ? '#f3dcb0' : '#fff6e2';
          return <g key={i} opacity={cloudO}><rect x={x - w / 2} y={y - 18} width={w} height={36} rx={18} fill={col} stroke={INK} strokeWidth={5} /><line x1={x - w / 2 - 40} y1={y} x2={x - w / 2 - 140} y2={y} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.6} /></g>;
        })}
        {/* water clouds 45 to 65 km: dark puffs, lit from inside by lightning */}
        {cloudO > 0.01 && Array.from({length: 9}).map((_, i) => {
          const d = 47 + (i / 9) * 16; if (!vis(d, 400)) return null;
          const x = ((rnd(`wx${i}`, 0, 1500) + t * 60) % 1500) - 210, y = yAt(d, x), s = rnd(`ws${i}`, 0.8, 1.3), lit = flashA * (i % 2 ? 1 : 0.6);
          return <g key={i} transform={`translate(${x} ${y}) scale(${s})`} opacity={cloudO}>
            {[[-90, 10, 60], [-30, -20, 80], [50, -5, 70], [110, 15, 50]].map(([a, b, r], j) => <circle key={j} cx={a} cy={b} r={r} fill={mix('#4f5f7d', '#e9f1ff', lit)} stroke={INK} strokeWidth={5} />)}
            <rect x={-150} y={10} width={300} height={56} fill={mix('#4f5f7d', '#e9f1ff', lit)} />
          </g>;
        })}
        {/* heat shimmer 90 to 400 km */}
        {v.k > 0.05 && Array.from({length: 14}).map((_, i) => {
          const d = 90 + (i / 14) * 310; if (!vis(d)) return null;
          const x0 = rnd(`hx${i}`, -100, 900), y = yAt(d, x0) - ((t * 40) % 60);
          return <path key={i} d={`M${x0} ${y} q30 -16 60 0 t60 0 t60 0`} fill="none" stroke="#ffcf8a" strokeWidth={5} strokeLinecap="round" opacity={0.35 * clamp((v.k - 0.2) / 0.6)} />;
        })}
        {/* hydrogen ocean: bubbles rising, ripples (no surface: the colour just thickens) */}
        {v.k > 0.04 && Array.from({length: 30}).map((_, i) => {
          const d = Math.exp(lerp(Math.log(420), Math.log(16000), i / 30)); if (!vis(d, 300)) return null;
          const x = rnd(`bx${i}`, 40, 1040) + 20 * Math.sin(t * 2 + i), y = yAt(d, x) - ((t * 90 + i * 37) % 160), r = rnd(`br${i}`, 8, 22);
          return <circle key={i} cx={x} cy={y} r={r} fill="#9db4ff" fillOpacity={0.25} stroke="#d6e0ff" strokeWidth={4} opacity={0.8} />;
        })}
        {/* metallic hydrogen 17,500 to 30,000 km: electric arcs that flicker */}
        {v.k > 0.04 && Array.from({length: 8}).map((_, i) => {
          const d = 18500 + i * 1500; if (!vis(d, 300)) return null;
          const ph = Math.floor(t * 12 + i * 3), x0 = rnd(`ax${i}`, 60, 600), y0 = yAt(d, x0);
          const pts = Array.from({length: 7}).map((_, j) => `${x0 + j * 70},${y0 + rnd(`ay${i}${ph}${j}`, -30, 30)}`).join(' ');
          return ph % 4 === 0 ? null : <polyline key={i} points={pts} fill="none" stroke="#bff6ff" strokeWidth={6} strokeLinejoin="round" opacity={0.85} />;
        })}
        {/* the core: a fuzzy glow with no edge */}
        {(() => {
          const r = 26000 * v.k; if (cy - r > bot + 400 || r < 2) return null;
          return <g>{[0, 1, 2].map((j) => <circle key={j} cx={cx + 0.04 * r * Math.sin(t * 1.3 + j * 2)} cy={cy + 0.04 * r * Math.cos(t * 1.1 + j)} r={r * (1 - j * 0.22) * (1 + 0.03 * Math.sin(t * 3 + j))} fill="url(#jdCore)" opacity={0.55} />)}</g>;
        })()}
        {/* specks: screen-space haze particles, streaked by the camera speed */}
        {Array.from({length: 70}).map((_, i) => {
          const par = rnd(`jsp${i}`, 0.5, 1.2), x = rnd(`jsx${i}`, 0, 1080), y = ((rnd(`jsy${i}`, 0, 2400) - scroll * par - t * 24 * par) % 2400 + 2400) % 2400 - 240;
          if (y < yTop + sag(R, x - cx)) return null;
          return streak > 10 ? <line key={i} x1={x} y1={y} x2={x} y2={y + streak * par} stroke="#fff6e6" strokeWidth={3 + 2 * par} strokeLinecap="round" opacity={0.35} />
            : <circle key={i} cx={x + 14 * Math.sin(t * 1.3 + i)} cy={y} r={3 + 3 * par} fill="#fff6e6" opacity={0.4} />;
        })}
        {flashA > 0 && <rect x={-300} y={top} width={1680} height={bot - top} fill="#eaf2ff" opacity={0.35 * flashA} />}
      </g>
    );
  };

/** depth in km (big) and pressure in times Earth's (yellow) under it. bump 0..1 swells it on a stop. */
export const JupiterCounter: React.FC<{km: number; atm: number; x?: number; y?: number; bump?: number}> = ({km, atm, x = 540, y = 232, bump = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${1 + 0.12 * bump})`}>
    <Txt size={124} fill="#fff" stroke={INK} sw={26}>{`${fmtKm(km)} km`}</Txt>
    <Txt y={76} size={50} fill={C.yel} stroke={INK} sw={14}>{`${fmtAtm(atm)}× Earth's pressure`}</Txt>
  </g>
);

const K = {stroke: INK, strokeWidth: 7, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
/** Galileo's descent probe under a torn parachute, about 300 px tall; sway in radians, chute 0..1 how open */
export const GalileoProbe: React.FC<{sway?: number; chute?: number}> = ({sway = 0, chute = 1}) => (
  <g transform={`rotate(${(sway * 180) / Math.PI})`}>
    <g transform={`scale(${0.4 + 0.6 * chute} 1)`}>
      <path d="M-120 -170 Q0 -280 120 -170 L80 -150 L40 -175 L0 -150 L-40 -175 L-80 -150Z" fill="#ff8a3c" {...K} />
      <path d="M-40 -175 L-20 -205 M40 -175 L60 -200" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
    </g>
    {[-110, -40, 40, 110].map((x) => <line key={x} x1={x * (0.4 + 0.6 * chute)} y1={-160} x2={x * 0.2} y2={-30} stroke={INK} strokeWidth={3} />)}
    <rect x={-34} y={-34} width={68} height={56} rx={8} fill="#c9ced6" {...K} />
    <path d="M-70 20 L70 20 L44 62 L-44 62Z" fill="#8a5a3c" {...K} />
    <line x1={20} y1={-34} x2={52} y2={-66} stroke={INK} strokeWidth={5} />
    <circle cx={52} cy={-66} r={7} fill="#e23e3e" stroke={INK} strokeWidth={3} />
  </g>
);

/** zigzag lightning bolt from a to b (screen points); seed changes the zigzag */
export const Bolt: React.FC<{a: [number, number]; b: [number, number]; seed?: string; w?: number}> = ({a, b, seed = 'b', w = 16}) => {
  const n = 7, pts = Array.from({length: n + 1}).map((_, i) => {
    const u = i / n, x = lerp(a[0], b[0], u) + (i && i < n ? rnd(seed + i, -45, 45) : 0), y = lerp(a[1], b[1], u);
    return `${x},${y}`;
  }).join(' ');
  return <g><polyline points={pts} fill="none" stroke={INK} strokeWidth={w + 12} strokeLinejoin="round" /><polyline points={pts} fill="none" stroke="#fff36b" strokeWidth={w} strokeLinejoin="round" /></g>;
};

/** small striped Jupiter, about 120 px wide */
export const JupiterIcon: React.FC<{r?: number}> = ({r = 60}) => (
  <g>
    <defs><clipPath id="jiClip"><circle r={r} /></clipPath></defs>
    <circle r={r} fill="#f3dcb0" />
    <g clipPath="url(#jiClip)">
      {[-0.62, -0.3, 0.12, 0.45].map((f, i) => <rect key={i} x={-r} y={f * r} width={2 * r} height={r * (i % 2 ? 0.16 : 0.22)} fill={i % 2 ? '#c9874f' : '#b56a3c'} />)}
      <ellipse cx={r * 0.3} cy={r * 0.3} rx={r * 0.24} ry={r * 0.13} fill="#d2452e" stroke={INK} strokeWidth={3} />
    </g>
    <circle r={r} fill="none" stroke={INK} strokeWidth={7} />
  </g>
);

/** The host's hat, drawn by the episode (Stickman hat={false}) so it can crumple. Place at the head with the same transform the Stickman uses:
 *  translate(head) rotate(angle) scale(scale). lift = hop off the head, blow = extra tilt (degrees), crumple 0..1, smoke 0..1. */
export const CrumpleHat: React.FC<{t: number; lift?: number; blow?: number; crumple?: number; smoke?: number}> = ({t, lift = 0, blow = 0, crumple = 0, smoke = 0}) => {
  const c = clamp(crumple);
  // crown outline: [x, y] points of the fresh hat, then the crumpled one
  const A = [[-42, 0], [-40, -33], [-37, -66], [-12, -74], [12, -74], [37, -66], [40, -33], [42, 0]];
  const B = [[-50, 0], [-30, -20], [-36, -40], [-8, -28], [10, -44], [30, -30], [40, -14], [50, 0]];
  const P = A.map(([x, y], i) => [lerp(x, B[i][0], c), lerp(y, B[i][1], c)]);
  const crown = `M${P.map(([x, y]) => `${x} ${y}`).join(' L')}Z`;
  return (
    <g transform={`translate(6 ${-50 - lift}) rotate(${-9 - lift * 0.25 + blow})`} stroke={INK} strokeLinejoin="round">
      <path d={crown} fill={mix('#2447d6', '#3a3f5a', c * 0.6)} strokeWidth={8} />
      <path d={`M${lerp(-41, -46, c)} -8 L${lerp(-39, -36, c)} ${lerp(-30, -18, c)} Q0 ${lerp(-22, -14, c)} ${lerp(39, 36, c)} ${lerp(-30, -18, c)} L${lerp(41, 46, c)} -8 Q0 0 ${lerp(-41, -46, c)} -8Z`} fill={mix('#f5c236', '#8a6a30', c * 0.6)} strokeWidth={5} />
      <ellipse cy={0} rx={lerp(64, 70, c)} ry={lerp(13, 9, c)} fill={mix('#2447d6', '#3a3f5a', c * 0.6)} strokeWidth={8} transform={`rotate(${8 * c})`} />
      {smoke > 0.01 && [0, 1, 2].map((i) => { const u = (t * 0.9 + i / 3) % 1; return <circle key={i} cx={10 * Math.sin(u * 7 + i) + (i - 1) * 16} cy={-40 - u * 160} r={14 + u * 24} fill="#6c6c74" opacity={0.5 * smoke * (1 - u)} stroke="none" />; })}
    </g>
  );
};

/** Whatever is drawn inside <g filter="url(#id)"> turns silver: ink becomes steel grey, white becomes bright silver with a blue tint. */
export const ChromeFilter: React.FC<{id: string}> = ({id}) => (
  <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
    <feColorMatrix type="matrix" values="0.15 0.5 0.05 0 0.33  0.15 0.5 0.05 0 0.36  0.15 0.5 0.05 0 0.42  0 0 0 1 0" />
  </filter>
);
