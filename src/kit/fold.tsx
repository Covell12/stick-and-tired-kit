import React from 'react';
import {clamp, lerp, rnd, seg} from './anim';
import {INK} from './Stickman';
import {C, Txt} from './props';

/**
 * FOLD pieces (added Dec 4, 2026 by paper-fold): one column of sky at TRUE HEIGHT from a back garden to the Moon, for "how tall is it"
 * stories where a number doubles past real landmarks.
 *
 *   fView(H, X0, G, top)   the vertical scale: H metres fit between the ground line G (default 1400) and `top` (260); v.x(m) and v.y(m) give
 *                          screen x (metres from X0) and screen y (metres above the ground); v.k is px per metre
 *   <FoldWorld t v>        THE SET. Content area: the sky, x 80-1000, y 440-1300 (the counter sits above, y 110-400). Close up it is a sunny
 *                          back garden at true size: two-storey house (roof peak 6.6 m) on the left, fence, swaying tree with a bird, grass.
 *                          Zooming out: a flock of birds (20-60 m), drifting clouds (about 2 km), a mountain range with Everest at its true
 *                          8,849 m, the sky darkening with altitude to black above about 60 km, stars, then the Earth turns round (the ground
 *                          becomes a disc once the camera is a few km up), the edge-of-space ring (100 km), the space station's orbit (400 km)
 *                          with the station gliding along it, and the Moon at its average distance (384,400 km; `moonAngle` in radians from
 *                          straight up, default -0.3 = up and to the left). Moving parts: clouds,
 *                          tree, chimney smoke, birds, twinkling stars, the station. Widths are free (the station and the Moon have a minimum
 *                          size so they can be seen); heights and distances are true.
 *   <PaperStack v h>       a stack of folded paper from the ground to h metres: layer lines every 1, 2 or 5 x 10^n metres, a minimum width
 *   <FoldCounter>          the live counter (screen space, top of the frame): fold number, thickness, layers; `gold` for the record
 *   fmtThick(m), fmtLayers(n), thick(folds)   0.1 mm x 2^n and its label (mm, then m, then km)
 *   earthAt(v)             where the Earth's centre is on screen and its drawn radius (for things that orbit or stand on it)
 */
export const SHEET = 1e-4, R_EARTH = 6371e3, KARMAN = 100e3, ISS_ALT = 400e3, MOON_D = 384400e3, R_MOON = 1737.4e3, EVEREST = 8848.86;
export const thick = (folds: number) => SHEET * 2 ** folds;
export const fmtThick = (m: number) => {
  if (m < 1) return `${(m * 1000).toFixed(1)} mm`;
  if (m < 10) return `${m.toFixed(2)} m`;
  if (m < 1000) return `${m.toFixed(1)} m`;
  const km = m / 1000;
  return km < 10000 ? `${km.toLocaleString('en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1})} km` : `${Math.round(km).toLocaleString('en-US')} km`;
};
export const fmtLayers = (folds: number) => `${(2 ** Math.max(0, Math.floor(folds))).toLocaleString('en-US')} ${folds < 1 ? 'layer' : 'layers'}`;

export type FView = {H: number; k: number; G: number; X0: number; x: (m: number) => number; y: (h: number) => number};
export const fView = (H: number, X0 = 700, G = 1400, top = 260): FView => { const k = (G - top) / H; return {H, k, G, X0, x: (m) => X0 + m * k, y: (h) => G - h * k}; };

const CURVE = 3e5;   // px: below this Earth radius on screen the ground is drawn as a disc
export const earthAt = (v: FView) => { const r = Math.max(R_EARTH * v.k, 34); return {cx: v.X0, cy: v.G + r, r, curved: R_EARTH * v.k < CURVE}; };

// sky colour by altitude (metres)
const SKY: [number, string][] = [[0, '#c6ecff'], [1500, '#8fd3ff'], [8000, '#5aa7f0'], [20000, '#2f63c4'], [40000, '#16296b'], [70000, '#070a1c'], [120000, '#020309']];

const Cloud: React.FC<{x: number; y: number; s: number; o: number}> = ({x, y, s, o}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill="#fff" stroke={INK} strokeWidth={Math.min(30, 6 / s)} strokeLinejoin="round">
    <path d="M-110 30 Q-140 30 -135 0 Q-130 -30 -95 -25 Q-85 -70 -35 -62 Q-5 -100 45 -72 Q95 -80 105 -35 Q145 -30 138 5 Q135 30 105 30Z" />
  </g>
);
const Bird: React.FC<{x: number; y: number; s: number; t: number; seed: number}> = ({x, y, s, t, seed}) => {
  const f = Math.sin(t * 11 + seed * 2.1);
  return <path d={`M${x - 22 * s} ${y - 10 * s * f} Q${x - 10 * s} ${y - 4 * s} ${x} ${y + 4 * s} Q${x + 10 * s} ${y - 4 * s} ${x + 22 * s} ${y - 10 * s * f}`} fill="none" stroke={INK} strokeWidth={Math.max(3, 5 * s)} strokeLinecap="round" strokeLinejoin="round" />;
};
/** the space station, drawn at a fixed readable size (w px wide) */
export const Station: React.FC<{w?: number}> = ({w = 130}) => {
  const s = w / 130;
  return (
    <g transform={`scale(${s})`} stroke={INK} strokeWidth={4} strokeLinejoin="round">
      <rect x={-62} y={-3} width={124} height={6} fill="#c9ccd6" />
      {[-52, -30, 30, 52].map((x) => <g key={x}><rect x={x - 9} y={-34} width={18} height={30} fill="#e0a72e" /><rect x={x - 9} y={4} width={18} height={30} fill="#e0a72e" /></g>)}
      <rect x={-14} y={-9} width={28} height={18} rx={5} fill="#eef0f5" /><rect x={-4} y={-16} width={8} height={32} rx={3} fill="#eef0f5" />
    </g>
  );
};

/** THE SET (see the header). */
export const FoldWorld: React.FC<{t: number; v: FView; moonAngle?: number}> = ({t, v, moonAngle = -0.3}) => {
  const E = earthAt(v), k = v.k, g = v.G;
  const near = seg(k, 3, 12);   // the garden fades out between 12 and 3 px per metre
  const stops = SKY.map(([h, c]) => <stop key={h} offset={h / 120000} stopColor={c} />);
  // altitude of a screen point (metres)
  const altAt = (x: number, y: number) => (E.curved ? (Math.hypot(x - E.cx, y - E.cy) - E.r) / k : (g - y) / k);
  const ring = (alt: number) => E.r + alt * k;
  // ISS: screen x glides right to left; its y follows the orbit
  const ix = 1250 - ((t * 240) % 1600), ir = ring(ISS_ALT), iy = Math.abs(ix - E.cx) < ir ? E.cy - Math.sqrt(ir * ir - (ix - E.cx) ** 2) : -999;
  const issO = seg(ir, 3e5, 1.2e5) * (1 - seg(ir, 25, 12));
  // the Moon, beside the column at its average distance from the Earth's centre
  const ma = moonAngle, md = MOON_D * k, mx = E.cx + md * Math.sin(ma), my = E.cy - md * Math.cos(ma), mr = Math.max(R_MOON * k, 90);
  // mountains: true heights, fixed screen column
  const evH = EVEREST * k, evO = seg(evH, 10, 30) * (1 - seg(evH, 2600, 4000));
  const PEAKS: [number, number][] = [[-1.0, 0], [-0.82, 0.38], [-0.7, 0.3], [-0.5, 0.62], [-0.36, 0.55], [-0.18, 0.86], [0, 1], [0.14, 0.9], [0.3, 0.7], [0.45, 0.76], [0.62, 0.45], [0.8, 0.52], [1.0, 0]];
  const evX = 330, evW = evH * 1.15;
  return (
    <g>
      <defs>
        <linearGradient id="fwSky" gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={g} y2={g - 120000 * k}>{stops}</linearGradient>
        <radialGradient id="fwAir" gradientUnits="userSpaceOnUse" cx={E.cx} cy={E.cy} r={E.r + 120000 * k}>
          {SKY.map(([h, c]) => <stop key={h} offset={(E.r + h * k) / (E.r + 120000 * k)} stopColor={c} />)}
        </radialGradient>
        <radialGradient id="fwGlow"><stop offset={0.55} stopColor="#fff6d8" stopOpacity={0.35} /><stop offset={1} stopColor="#fff6d8" stopOpacity={0} /></radialGradient>
        <radialGradient id="fwMoon" cx="0.4" cy="0.35" r="0.75"><stop offset={0} stopColor="#fbf7ea" /><stop offset={1} stopColor="#c9c2ad" /></radialGradient>
      </defs>
      {/* sky */}
      <rect x={-300} y={-400} width={1680} height={2800} fill={E.curved ? '#020309' : 'url(#fwSky)'} />
      {E.curved && <circle cx={E.cx} cy={E.cy} r={E.r + 120000 * k} fill="url(#fwAir)" />}
      {/* stars */}
      {Array.from({length: 110}).map((_, i) => {
        const x = rnd(`fs${i}`, -40, 1120), y = rnd(`fy${i}`, -60, 1500), o = seg(altAt(x, y), 30000, 80000) * (0.55 + 0.45 * Math.sin(t * (2 + (i % 5)) + i));
        return o > 0.03 ? <circle key={i} cx={x} cy={y} r={1.6 + (i % 3) * 1.1} fill="#fff" opacity={o} /> : null;
      })}
      {/* the Moon */}
      {my > -300 && my < 2200 && <g>
        <circle cx={mx} cy={my} r={mr * 1.6} fill="url(#fwGlow)" />
        <circle cx={mx} cy={my} r={mr} fill="url(#fwMoon)" stroke={INK} strokeWidth={6} />
        {[[-0.35, -0.2, 0.22], [0.3, 0.25, 0.16], [0.05, -0.5, 0.12], [-0.2, 0.45, 0.1], [0.5, -0.2, 0.09]].map(([a, b, r], i) => <circle key={i} cx={mx + a * mr} cy={my + b * mr} r={r * mr} fill="#bdb49b" stroke="#a59c82" strokeWidth={2} />)}
      </g>}
      {/* clouds near 1.5 to 2.5 km */}
      {!E.curved || E.r > 2e5 ? [0, 1, 2, 3, 4].map((i) => {
        const h = 1500 + i * 260, s = (700 * k) / 250, x = ((i * 430 + t * 26 * (1 + i * 0.25)) % 1700) - 300 + (i % 2) * 200;
        const o = seg(s, 0.12, 0.3) * (1 - seg(s, 5, 9));
        return o > 0.01 ? <Cloud key={i} x={x} y={v.y(h)} s={s} o={o} /> : null;
      }) : null}
      {/* mountains with Everest at its true height */}
      {evO > 0.01 && <g opacity={evO}>
        <polygon points={PEAKS.map(([u, q]) => `${evX + u * evW},${g - q * evH}`).join(' ')} fill="#6f7fa6" stroke={INK} strokeWidth={clamp(evH * 0.008, 2, 6)} strokeLinejoin="round" />
        <polygon points={[[-0.2, 0.84], [-0.18, 0.86], [0, 1], [0.14, 0.9], [0.2, 0.84], [0.08, 0.87], [-0.05, 0.83]].map(([u, q]) => `${evX + u * evW},${g - q * evH}`).join(' ')} fill="#eef3fb" opacity={0.95} />
        <polygon points={[[-0.7, 0], [-0.45, 0.22], [-0.25, 0.18], [0, 0.3], [0.3, 0.2], [0.6, 0.26], [0.9, 0]].map(([u, q]) => `${evX + 200 + u * evW * 1.3},${g - q * evH}`).join(' ')} fill="#8e9cc0" stroke={INK} strokeWidth={clamp(evH * 0.006, 2, 5)} strokeLinejoin="round" />
      </g>}
      {/* ground: flat grass close up, a disc further out */}
      {E.curved ? (
        <g>
          <circle cx={E.cx} cy={E.cy} r={E.r} fill={E.r > 2e4 ? '#6cc062' : '#3f86d8'} stroke={INK} strokeWidth={6} />
          {E.r <= 2e4 && <g opacity={seg(E.r, 2e4, 4e3)}>
            {[[-0.45, -0.55, 0.32, 0.2], [0.3, -0.7, 0.25, 0.15], [0.55, -0.1, 0.2, 0.3], [-0.6, 0.2, 0.22, 0.18], [0.05, -0.85, 0.18, 0.08]].map(([a, b, rx, ry], i) => <ellipse key={i} cx={E.cx + a * E.r} cy={E.cy + b * E.r} rx={rx * E.r} ry={ry * E.r} fill="#5cb85c" />)}
            <circle cx={E.cx} cy={E.cy} r={E.r} fill="none" stroke={INK} strokeWidth={5} />
          </g>}
        </g>
      ) : (
        <g>
          <rect x={-300} y={g} width={1680} height={900} fill="#6cc062" />
          <rect x={-300} y={g} width={1680} height={Math.max(4, 0.25 * k)} fill="#86d46f" />
          <line x1={-300} y1={g} x2={1380} y2={g} stroke={INK} strokeWidth={6} />
        </g>
      )}
      {/* edge of space and the space station's orbit */}
      {E.curved && ring(KARMAN) < 2.5e6 && <circle cx={E.cx} cy={E.cy} r={ring(KARMAN)} fill="none" stroke="#9fd0ff" strokeWidth={4} strokeDasharray="18 14" opacity={0.7 * (1 - seg(KARMAN * k, 30, 8))} />}
      {issO > 0.01 && <g opacity={issO}>
        <circle cx={E.cx} cy={E.cy} r={ir} fill="none" stroke="#ffe08a" strokeWidth={3} strokeDasharray="10 12" opacity={0.6} />
        {iy > -200 && <g transform={`translate(${ix} ${iy}) rotate(${Math.atan2(ix - E.cx, E.cy - iy) * 57.3})`}><Station w={120} /></g>}
      </g>}
      {/* the garden (true size) */}
      {near > 0.01 && <g opacity={near}>
        {/* fence */}
        {Array.from({length: 24}).map((_, i) => { const x = v.x(-12 + i), w = 0.16 * k; return <rect key={i} x={x - w / 2} y={v.y(1.1)} width={w} height={1.1 * k} fill="#f4e1c1" stroke={INK} strokeWidth={Math.min(5, 0.03 * k + 1)} />; })}
        <rect x={v.x(-12)} y={v.y(0.85)} width={24 * k} height={0.1 * k} fill="#e8cfa6" stroke={INK} strokeWidth={Math.min(5, 0.03 * k + 1)} />
        {/* house: walls to 5.0 m, roof peak 6.6 m (a two-storey house is about 5.5 to 7.6 m) */}
        <g strokeLinejoin="round">
          <rect x={v.x(-3.9)} y={v.y(6.6)} width={0.6 * k} height={1.4 * k} fill="#b5523b" stroke={INK} strokeWidth={Math.min(7, 0.04 * k + 1)} />
          {[0, 1, 2].map((i) => { const a = (t * 0.5 + i / 3) % 1; return <circle key={i} cx={v.x(-3.6 + a * 0.8)} cy={v.y(6.9 + a * 2)} r={(0.25 + a * 0.4) * k} fill="#fff" opacity={0.55 * (1 - a)} />; })}
          <rect x={v.x(-7.8)} y={v.y(5.0)} width={6.2 * k} height={5.0 * k} fill="#f6d36b" stroke={INK} strokeWidth={Math.min(7, 0.04 * k + 1)} />
          <polygon points={`${v.x(-8.3)},${v.y(4.9)} ${v.x(-4.7)},${v.y(6.6)} ${v.x(-1.1)},${v.y(4.9)}`} fill="#e2574c" stroke={INK} strokeWidth={Math.min(7, 0.04 * k + 1)} />
          {[[-7.2, 3.1], [-5.3, 3.1], [-3.3, 3.1], [-7.2, 0.9], [-5.3, 0.9]].map(([x, y], i) => <rect key={i} x={v.x(x)} y={v.y(y + 1.1)} width={1.1 * k} height={1.1 * k} fill="#bfe6ff" stroke={INK} strokeWidth={Math.min(6, 0.03 * k + 1)} />)}
          <rect x={v.x(-3.2)} y={v.y(2.1)} width={1.0 * k} height={2.1 * k} fill="#8a5a3c" stroke={INK} strokeWidth={Math.min(6, 0.03 * k + 1)} />
          <circle cx={v.x(-2.35)} cy={v.y(1.05)} r={0.06 * k} fill={C.yel} />
        </g>
        {/* tree, swaying */}
        <g transform={`rotate(${1.5 * Math.sin(t * 1.3)} ${v.x(2.9)} ${v.y(0)})`}>
          <rect x={v.x(2.75)} y={v.y(2.8)} width={0.3 * k} height={2.8 * k} fill="#8a5a3c" stroke={INK} strokeWidth={Math.min(6, 0.03 * k + 1)} />
          <circle cx={v.x(2.9)} cy={v.y(3.9)} r={1.5 * k} fill="#4caf6e" stroke={INK} strokeWidth={Math.min(7, 0.04 * k + 1)} />
          <circle cx={v.x(2.1)} cy={v.y(3.4)} r={0.9 * k} fill="#5cc47f" stroke={INK} strokeWidth={Math.min(7, 0.04 * k + 1)} />
          <Bird x={v.x(3.2)} y={v.y(5.45)} s={0.012 * k} t={t * 0.3} seed={3} />
        </g>
        {/* grass tufts */}
        {Array.from({length: 26}).map((_, i) => { const x = v.x(-13 + i * 1.07 + (i % 3) * 0.2), s = 0.12 * k; return <path key={i} d={`M${x - s} ${g} L${x - s * 0.4} ${g - s * 1.3} L${x} ${g} L${x + s * 0.5} ${g - s * 1.6} L${x + s} ${g}`} fill="#4fa84a" stroke={INK} strokeWidth={Math.min(4, 0.02 * k + 1)} strokeLinejoin="round" />; })}
      </g>}
      {/* a flock of birds 20 to 60 m up, crossing */}
      {k > 0.6 && k < 80 && [0, 1, 2, 3].map((i) => { const h = 22 + i * 9, x = 1200 - ((t * 120 + i * 60) % 1500); const y = v.y(h); return y > 380 && y < g - 20 ? <Bird key={i} x={x + (i % 2) * 40} y={y} s={clamp(0.6 * k / 8, 0.5, 1.4)} t={t} seed={i} /> : null; })}
    </g>
  );
};

/** A stack of folded paper standing on the ground (or the Earth's disc) at metre x, h metres tall. Width is free: w metres, but at least minW px. */
export const PaperStack: React.FC<{v: FView; h: number; x?: number; w?: number; minW?: number; maxW?: number; glow?: number}> = ({v, h, x = 0, w = 0.3, minW = 46, maxW = 150, glow = 0}) => {
  if (h <= 0) return null;
  const k = v.k, cx = v.x(x), W = clamp(w * k, minW, maxW), yb = v.G, yt = Math.max(v.y(h), -400), side = W * 0.22;
  const s = (() => { const raw = 16 / k, p = 10 ** Math.floor(Math.log10(raw)); return raw <= p ? p : raw <= 2 * p ? 2 * p : raw <= 5 * p ? 5 * p : 10 * p; })();
  const lines: React.ReactNode[] = [];
  const from = Math.max(0, (v.G - 2000) / k), to = Math.min(h, (v.G + 400) / k);
  for (let m = Math.ceil(from / s) * s, n = 0; m < to && n < 140; m += s, n++) {
    const y = v.y(m), strap = Math.abs(m / (s * 10) - Math.round(m / (s * 10))) < 1e-6;
    lines.push(<line key={n} x1={cx - W / 2} y1={y} x2={cx + W / 2} y2={y} stroke={strap ? '#b9ad8c' : '#d8cfb6'} strokeWidth={strap ? 4 : 2} />);
  }
  return (
    <g>
      {glow > 0 && <rect x={cx - W / 2 - 20} y={yt - 20} width={W + 40} height={yb - yt + 20} rx={20} fill="#fff6c8" opacity={0.35 * glow} style={{filter: 'blur(12px)'}} />}
      <rect x={cx - W / 2} y={yt} width={W} height={yb - yt} fill="#fbf6ea" />
      <rect x={cx + W / 2 - side} y={yt} width={side} height={yb - yt} fill="#e3dac2" />
      {lines}
      <rect x={cx - W / 2} y={yt} width={W} height={Math.min(7, yb - yt)} fill="#ffffff" />
      <rect x={cx - W / 2} y={yt} width={W} height={yb - yt} fill="none" stroke={INK} strokeWidth={Math.min(6, Math.max(3, W * 0.06))} strokeLinejoin="round" />
    </g>
  );
};

/** The live counter at the top of the frame: fold number (left), layers (right), the thickness big in the middle. */
export const FoldCounter: React.FC<{t: number; fold: string; value: string; sub: string; gold?: number; red?: number; bump?: number; y?: number; o?: number; valueSize?: number}> =
  ({t, fold, value, sub, gold = 0, red = 0, bump = 0, y = 280, o = 1, valueSize = 112}) => {
    if (o <= 0.01) return null;
    const w = 880, h = 250, frame = red > 0.5 ? '#c83a32' : gold > 0.5 ? '#c99a1e' : '#2a3550';
    const vs = Math.min(valueSize, (w - 60) / (value.length * 0.66));
    return (
      <g transform={`translate(540 ${y}) scale(${(1 + 0.08 * bump) * o})`}>
        <rect x={-w / 2 - 12} y={-h / 2 - 12} width={w + 24} height={h + 24} rx={34} fill={frame} stroke={INK} strokeWidth={9} />
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={24} fill="#141925" stroke={INK} strokeWidth={6} />
        {/* paper-edge stripes along the bottom, moving */}
        {Array.from({length: 14}).map((_, i) => { const x = -w / 2 + 30 + ((i * 64 + t * 90) % (w - 60)); return <rect key={i} x={x} y={h / 2 - 22} width={34} height={8} rx={4} fill={gold > 0.5 ? '#ffd75e' : '#fbf6ea'} opacity={0.25} />; })}
        <Txt x={-w / 2 + 34} y={-h / 2 + 64} size={52} fill={red > 0.5 ? '#ff8a80' : '#ffcf5a'} anchor="start">{fold}</Txt>
        <Txt x={w / 2 - 34} y={-h / 2 + 58} size={34} fill="#bfe6ff" anchor="end">{sub}</Txt>
        <Txt y={h / 2 - 44} size={vs} fill={gold > 0.5 ? '#ffd75e' : '#ffffff'} stroke={INK} sw={8}>{value}</Txt>
      </g>
    );
  };
