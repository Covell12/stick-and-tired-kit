import React from 'react';
import {clamp, lerp, rnd, seg} from './anim';
import {INK} from './Stickman';
import {C, Txt} from './props';
import {mix} from './scale';

/**
 * MICRO pieces (added Dec 4, 2026 for atom-zoom): one continuous zoom from a hand down to a carbon nucleus, every layer at true size.
 * The world is in metres around one fixed point, the ORIGIN (the centre of the carbon atom, and of its nucleus). Each layer is drawn
 * so that the thing the camera dives into next sits at the origin, so a zoom keyed only by view width W is always a straight dive.
 *
 *   mView(W, ax, ay)    the camera: W metres across the 1080 px frame, the origin drawn at screen (ax, ay); v.x(m), v.y(m) -> screen px
 *   zoomAt(t, keys)     camera over time from [t, W, ease, ax, ay] keys; W in log space, so ten times closer always takes the same time
 *   <MicroWorld>        the set. Layers, each faded in and out by W (cross-scale dissolves):
 *                         hand (cartoon open hand, palm 8.9 cm, index fingertip at the origin) on a light backdrop with turning rays
 *                         fingerprint ridges (0.46 mm apart, a whorl, sweat pores) on the fingertip
 *                         dead skin cells (corneocytes, 40 um plates with lifted flakes)
 *                         Staphylococcus clusters (1 um spheres; one cluster under the origin, a few others on the skin)
 *                         phage K standing on the top sphere (70 nm head, 210 nm tail, legs that flex), DNA coiled in its head
 *                         DNA double helix (2 nm wide, 10 rungs per 3.4 nm) that turns until `dnaFreeze`, packed helices behind it
 *                         a chain of backbone atoms, the carbon atom as an electron cloud with six electrons (van der Waals 170 pm)
 *                         inside the atom: shells rushing past, then the nucleus (6 protons, 6 neutrons, about 5 fm) jiggling
 *                       Background colour follows W. Moving parts: rays, sweat-pore shimmer, phage legs, turning helix, electrons,
 *                       tunnel rings inside the atom, nucleon jiggle.
 *   <MicroCounter>      view width with the unit switching cm, mm, um, nm, pm, fm, and how many times closer than the start
 *   <AtomStadium>       the payoff picture: a stadium seen from the stands, the nucleus as a grain of rice on the centre spot, a lens
 *                       inset that shows the grain; crowd that flickers, floodlights. Screen space, field centre at (cx, cy).
 *   fmtWidth(m)         "4.0 mm", "450 nm", "15 fm"
 * Content area: labels x 120-960 at y 330-520, the object being looked at around the anchor, the host bottom left (x 140-360).
 */
export type MView = {W: number; s: number; ax: number; ay: number; x: (m: number) => number; y: (m: number) => number};
export const mView = (W: number, ax = 540, ay = 820): MView => {
  const s = 1080 / W;
  return {W, s, ax, ay, x: (m) => ax + m * s, y: (m) => ay + m * s};
};
const EASE: Record<string, (u: number) => number> = {
  lin: (u) => u, out: (u) => 1 - (1 - u) ** 3, in: (u) => u ** 3, io: (u) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2),
  /** dive: gets going at once, then brakes hard into the stop */
  stop: (u) => 1 - (1 - u ** 1.3) ** 3,
  /** like io, but already moving at the start (for frame 1) */
  dive: (u) => 0.15 * u + 0.85 * (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2),
};
export type MKey = [t: number, W: number, ease?: string, ax?: number, ay?: number];
export const zoomAt = (t: number, keys: MKey[]): MView => {
  const ax = (i: number): number => keys[i][3] ?? (i ? ax(i - 1) : 540), ay = (i: number): number => keys[i][4] ?? (i ? ay(i - 1) : 820);
  if (t <= keys[0][0]) return mView(keys[0][1], ax(0), ay(0));
  for (let i = 1; i < keys.length; i++) {
    const [t1, W1, e = 'stop'] = keys[i], [t0, W0] = keys[i - 1];
    if (t < t1) {
      const u = EASE[e](seg(t, t0, t1)), au = EASE.io(seg(t, t0, t1));
      return mView(Math.exp(lerp(Math.log(W0), Math.log(W1), u)), lerp(ax(i - 1), ax(i), au), lerp(ay(i - 1), ay(i), au));
    }
  }
  const l = keys.length - 1; return mView(keys[l][1], ax(l), ay(l));
};

const UNITS: [number, string][] = [[1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm'], [1e-12, 'pm'], [1e-15, 'fm']];
export const fmtWidth = (W: number) => {
  for (const [u, n] of UNITS) if (W >= u * 0.9995) { const v = W / u; return `${v >= 99.5 ? Math.round(v) : v >= 9.995 ? v.toFixed(1) : v.toFixed(2)} ${n}`; }
  return `${(W / 1e-15).toFixed(2)} fm`;
};
export const fmtTimes = (k: number) => {
  if (k < 1e6) return Math.round(k).toLocaleString('en-US');
  const [d, n] = k < 1e9 ? [1e6, 'million'] : k < 1e12 ? [1e9, 'billion'] : [1e12, 'trillion'];
  const v = k / d; return `${v >= 99.5 ? Math.round(v) : v.toPrecision(2)} ${n}`;
};

/** log10 fade: 0 when W is at `from`, 1 when W is at `to` (either direction) */
const lf = (W: number, from: number, to: number) => seg(Math.log10(W), Math.log10(from), Math.log10(to));
const BG: [number, string][] = [[-0.8, '#a9dcf5'], [-1.6, '#9fd3ef'], [-2.2, '#e8a283'], [-3.2, '#e29b7d'], [-4.4, '#dda189'], [-5.4, '#b9788a'], [-6.2, '#4a3266'], [-7.3, '#2c2255'],
  [-8.1, '#1f2350'], [-9.2, '#172043'], [-10.4, '#0d1634'], [-11.5, '#080d22'], [-14, '#070915']];
export const bgAt = (W: number) => {
  const l = Math.log10(W);
  if (l >= BG[0][0]) return BG[0][1];
  for (let i = 1; i < BG.length; i++) if (l > BG[i][0]) return mix(BG[i - 1][1], BG[i][1], (BG[i - 1][0] - l) / (BG[i - 1][0] - BG[i][0]));
  return BG[BG.length - 1][1];
};
const inView = (v: MView, x: number, y: number, r: number) => { const X = v.x(x), Y = v.y(y), R = r * v.s; return X + R > -60 && X - R < 1140 && Y + R > -60 && Y - R < 1980; };

// ---------------- hand ----------------
const CM = 0.01;
type Cap = {x: number; y0: number; y1: number; w: number; rot?: number};
/** capsules in cm, origin = centre of the index fingertip pad, fingers point up */
const FINGERS: Cap[] = [
  {x: 0, y0: -1.25, y1: 7.6, w: 1.9},
  {x: 2.1, y0: -2.0, y1: 7.4, w: 1.95},
  {x: 4.15, y0: -1.3, y1: 7.8, w: 1.85},
  {x: 6.05, y0: 0.9, y1: 8.6, w: 1.6, rot: 7},
];
const capPath = (v: MView, c: Cap) => {
  const r = (c.w / 2) * CM * v.s, x0 = v.x((c.x - c.w / 2) * CM), y0 = v.y(c.y0 * CM), y1 = v.y(c.y1 * CM), w = c.w * CM * v.s;
  return {x: x0, y: y0, w, h: y1 - y0, r, rot: c.rot ?? 0, cx: v.x(c.x * CM), cy: v.y(((c.y0 + c.y1) / 2) * CM)};
};
const Hand: React.FC<{v: MView; t: number}> = ({v, t}) => {
  const k = CM * v.s, P = (x: number, y: number) => `${v.x(x * CM)} ${v.y(y * CM)}`;
  const parts = FINGERS.map((f) => capPath(v, f));
  const palm = {x: v.x(-1.15 * CM), y: v.y(5.8 * CM), w: 8.3 * k, h: 9.8 * k, r: 2.3 * k};
  const thumb = {cx: v.x(-2.2 * CM), cy: v.y(8.6 * CM), w: 2.3 * k, h: 6.4 * k, rot: -38};
  const ink = 13, inner = (
    <g>
      {parts.map((p, i) => <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} rx={p.r} transform={`rotate(${p.rot} ${p.cx} ${p.cy})`} />)}
      <rect x={palm.x} y={palm.y} width={palm.w} height={palm.h} rx={palm.r} />
      <rect x={thumb.cx - thumb.w / 2} y={thumb.cy - thumb.h / 2} width={thumb.w} height={thumb.h} rx={thumb.w / 2} transform={`rotate(${thumb.rot} ${thumb.cx} ${thumb.cy})`} />
    </g>
  );
  return (
    <g>
      {/* the stick arm, then the hand: ink outline under, white fill over, so the shapes read as one hand */}
      <path d={`M${P(3.1, 14)} L${P(2.4, 40)}`} stroke={INK} strokeWidth={2.2 * k} strokeLinecap="round" />
      <g fill={INK} stroke={INK} strokeWidth={ink * 2} strokeLinejoin="round">{inner}</g>
      <g fill="#fff">{inner}</g>
      {/* creases: two joints per finger, palm lines */}
      <g fill="none" stroke={INK} strokeWidth={Math.max(4, 0.12 * k)} strokeLinecap="round" opacity={0.55}>
        {FINGERS.slice(0, 3).map((f, i) => [2.6, 5.0].map((d) => <path key={`${i}${d}`} d={`M${P(f.x - f.w * 0.28, f.y0 + d + 0.5)} Q${P(f.x, f.y0 + d + 0.75)} ${P(f.x + f.w * 0.28, f.y0 + d + 0.5)}`} />))}
        <path d={`M${P(-0.6, 9.2)} Q${P(2.6, 8.0)} ${P(6.6, 8.8)}`} />
        <path d={`M${P(-0.4, 10.8)} Q${P(1.2, 12.4)} ${P(2.2, 15.0)}`} />
      </g>
      {/* fingerprint whorls on the other fingertips (the index one is the ridge layer) */}
      <g fill="none" stroke="#c9c9cf" strokeWidth={Math.max(2, 0.05 * k)} opacity={clamp((k - 30) / 40)}>
        {FINGERS.slice(1).map((f, i) => [0.25, 0.45, 0.65].map((r) => <ellipse key={`${i}${r}`} cx={v.x(f.x * CM)} cy={v.y((f.y0 + 1.25) * CM)} rx={r * k} ry={r * 1.25 * k} />))}
      </g>
    </g>
  );
};

// ---------------- skin: ridges, cells ----------------
const RIDGE = 0.46e-3, K0 = 6;            // ridge spacing (sources.md); the origin sits on ring K0 of the whorl
const WX = -K0 * RIDGE;                   // whorl centre x (y = 0)
const Ridges: React.FC<{v: MView; t: number; o: number}> = ({v, t, o}) => {
  const sp = RIDGE * v.s; if (sp < 4 || o < 0.01) return null;
  const cx = v.x(WX), cy = v.y(0), d = Math.hypot(v.ax - cx, v.ay - cy), diag = 1500;
  const e = clamp(0.012e-3 * v.s, 1.5, 6), rw = 0.28e-3 * v.s;
  const rings: React.ReactNode[] = [], pores: React.ReactNode[] = [];
  for (let k = 1; k <= 44; k++) {
    const r = k * sp; if (r + rw < d - diag || r - rw > d + diag) continue;
    rings.push(<g key={k}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={INK} strokeWidth={rw + 2 * e} opacity={0.85} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f7c6a4" strokeWidth={rw} />
      <circle cx={cx} cy={cy - rw * 0.12} r={r} fill="none" stroke="#fff1e2" strokeWidth={rw * 0.16} opacity={0.75} />
    </g>);
    if (sp > 70 && Math.abs(k - K0) < 5) {
      const a = Math.min(Math.PI, (1.3 * 1100) / r);
      for (let j = Math.ceil(-a * r / sp); j <= a * r / sp; j++) {
        const th = (j * sp * 1.05) / r, px = cx + r * Math.cos(th), py = cy + r * Math.sin(th);
        if (px < -40 || px > 1120 || py < -40 || py > 1960) continue;
        pores.push(<circle key={`${k}_${j}`} cx={px} cy={py} r={0.045e-3 * v.s * (1 + 0.08 * Math.sin(t * 3 + j))} fill="#b5654f" stroke={INK} strokeWidth={e * 0.7} />);
      }
    }
  }
  return <g opacity={o}>{rings}{pores}</g>;
};

const CELL = 40e-6;
/** jittered hexagon tiling of dead skin cells around the origin (the cell at the origin is cell 0,0) */
const Cells: React.FC<{v: MView; o: number; deep: number}> = ({v, o, deep}) => {
  const cp = CELL * v.s; if (cp < 10 || o < 0.01) return null;
  const hx = CELL, hy = CELL * 0.866, out: React.ReactNode[] = [];
  const x0 = (0 - v.ax) / v.s, x1 = (1080 - v.ax) / v.s, y0 = (0 - v.ay) / v.s, y1 = (1920 - v.ay) / v.s;
  const j0 = Math.floor(y0 / hy) - 1, j1 = Math.ceil(y1 / hy) + 1, e = clamp(0.6e-6 * v.s, 1.5, 7);
  const vert = (i: number, j: number, c: number) => { const a = (c / 6) * Math.PI * 2 + Math.PI / 6, R = CELL * 0.6; return [i * hx + (j & 1) * hx / 2 + R * Math.cos(a) + rnd(`cv${i}_${j}_${c}`, -0.06, 0.06) * CELL, j * hy + R * Math.sin(a) + rnd(`cw${i}_${j}_${c}`, -0.06, 0.06) * CELL]; };
  for (let j = j0; j <= j1; j++) {
    const i0 = Math.floor(x0 / hx) - 1, i1 = Math.ceil(x1 / hx) + 1;
    for (let i = i0; i <= i1; i++) {
      const pts = [0, 1, 2, 3, 4, 5].map((c) => vert(i, j, c));
      const d = pts.map(([x, y]) => `${v.x(x)},${v.y(y)}`).join(' ');
      const sh = pts.map(([x, y]) => `${v.x(x + 2.2e-6)},${v.y(y + 3e-6)}`).join(' ');
      const tint = mix(mix('#f7d6bf', '#ecb59a', rnd(`ct${i}_${j}`)), '#8a5470', deep);
      out.push(<g key={`${i}_${j}`}>
        <polygon points={sh} fill={mix('#c98a6f', '#4b2d48', deep)} />
        <polygon points={d} fill={tint} stroke={INK} strokeWidth={e} strokeLinejoin="round" />
        {rnd(`cf${i}_${j}`) < 0.18 && (() => { const [ax, ay] = pts[1], [bx, by] = pts[2], mx = (ax + bx) / 2 - (ay - by) * 0.35, my = (ay + by) / 2 + (ax - bx) * 0.35;
          return <path d={`M${v.x(ax)} ${v.y(ay)} Q${v.x(mx)} ${v.y(my)} ${v.x(bx)} ${v.y(by)} Z`} fill={mix('#fff0e2', '#b98aa0', deep)} stroke={INK} strokeWidth={e * 0.8} />; })()}
      </g>);
    }
  }
  return <g opacity={o}>{out}</g>;
};

// ---------------- bacteria ----------------
const UM = 1e-6, NM = 1e-9;
const R_STAPH = 0.5 * UM, A_Y = 0.245 * UM + R_STAPH;   // sphere A's top is where the phage's legs stand, 245 nm below the origin
/** sphere centres in um (sphere A first), drawn back to front from the last */
const CLUSTER: [number, number][] = [[0, A_Y / UM], [-0.92, 1.0], [0.9, 1.12], [-0.25, 1.82], [0.72, 2.08], [-1.05, 2.02], [0.1, 2.78]];
const OTHER: [number, number, number][] = [[-48, 30, 5], [37, -52, 4], [62, 41, 6], [-30, -70, 4], [-70, -20, 3], [20, 75, 5]];   // other clusters on the skin (um, n spheres)
const Sphere: React.FC<{v: MView; x: number; y: number; r: number; id: string; t: number; bumps?: boolean}> = ({v, x, y, r, id, bumps}) => {
  const X = v.x(x), Y = v.y(y), R = r * v.s, e = clamp(0.035 * UM * v.s, 2, 10);
  if (R < 1.5) return null;
  return (
    <g>
      <circle cx={X} cy={Y} r={R} fill="#f2c230" stroke={INK} strokeWidth={e} />
      <path d={`M${X + R * 0.98} ${Y + R * 0.15} A${R} ${R} 0 0 1 ${X - R * 0.3} ${Y + R * 0.95} A${R * 1.05} ${R * 1.05} 0 0 0 ${X + R * 0.98} ${Y + R * 0.15}Z`} fill="#d79615" opacity={0.8} />
      <ellipse cx={X - R * 0.36} cy={Y - R * 0.38} rx={R * 0.3} ry={R * 0.18} transform={`rotate(-35 ${X - R * 0.36} ${Y - R * 0.38})`} fill="#fff6c8" opacity={0.85} />
      {bumps && R > 120 && Array.from({length: 46}).map((_, i) => {
        const a = rnd(`${id}a${i}`, 0, Math.PI * 2), d = Math.sqrt(rnd(`${id}d${i}`)) * 0.9, bx = X + R * d * Math.cos(a), by = Y + R * d * Math.sin(a);
        if (bx < -30 || bx > 1110 || by < -30 || by > 1950) return null;
        return <circle key={i} cx={bx} cy={by} r={Math.min(18, 0.018 * UM * v.s)} fill="#e7ad22" stroke={INK} strokeWidth={e * 0.4} opacity={0.7} />;
      })}
      {/* rim bumps on the edge of the cell wall, so the phage's legs have something to grip */}
      {bumps && R > 600 && Array.from({length: 180}).map((_, i) => {
        const a = (i / 180) * Math.PI * 2, bx = X + R * Math.cos(a), by = Y + R * Math.sin(a);
        if (bx < -30 || bx > 1110 || by < -30 || by > 1950) return null;
        return <circle key={'r' + i} cx={bx} cy={by} r={Math.min(26, 0.012 * UM * v.s)} fill="#f2c230" stroke={INK} strokeWidth={e * 0.5} />;
      })}
    </g>
  );
};
const Staph: React.FC<{v: MView; t: number; o: number}> = ({v, t, o}) => {
  if (o < 0.01 || R_STAPH * v.s < 1.5) return null;
  const main = [...CLUSTER].reverse().map(([x, y], i) => <Sphere key={i} v={v} x={x * UM} y={y * UM} r={R_STAPH} id={'s' + i} t={t} bumps={i === CLUSTER.length - 1} />);
  const others = OTHER.map(([x, y, n], j) => (
    <g key={j}>{Array.from({length: n}).map((_, i) => { const a = i * 2.3 + j, d = i ? 0.95 : 0; const sx = x * UM + d * Math.cos(a) * UM, sy = y * UM + d * Math.sin(a) * UM;
      return inView(v, sx, sy, R_STAPH) ? <Sphere key={i} v={v} x={sx} y={sy} r={R_STAPH} id={`o${j}${i}`} t={t} /> : null; })}</g>
  ));
  return <g opacity={o}>{others}{main}</g>;
};

// ---------------- phage K ----------------
const HEAD = 70 * NM, TAIL = 210 * NM, TW = 15 * NM;
const Phage: React.FC<{v: MView; t: number; o: number; capsid: number; flex?: number}> = ({v, t, o, capsid, flex = 0}) => {
  const s = v.s; if (o < 0.01 || (HEAD + TAIL) * s < 6) return null;
  const X = (x: number) => v.x(x * NM), Y = (y: number) => v.y(y * NM), e = clamp(1.2 * NM * s, 1.5, 9);
  const hex = [0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; return [38 * Math.cos(a), 38 * Math.sin(a) * 0.95]; });
  const hexPts = hex.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ');
  const legs = [-1, 1].flatMap((sd) => [0, 1, 2].map((i) => {
    const w = 3 * Math.sin(t * 2.2 + i + sd) + 6 * flex, kx = sd * (40 + i * 9), ky = 222 - i * 5 - w, fx = sd * (56 + i * 12);
    return `M${X(sd * 14)} ${Y(243)} L${X(kx)} ${Y(ky)} L${X(fx)} ${Y(245 + (fx * fx) / (2 * 500) + 2)}`;
  }));
  return (
    <g opacity={o}>
      {/* tail fibres (legs) */}
      <g fill="none" stroke={INK} strokeWidth={clamp(3.2 * NM * s, 1.5, 20)} strokeLinecap="round" strokeLinejoin="round">{legs.map((d, i) => <path key={i} d={d} />)}</g>
      {/* tail: sheath with rings, baseplate */}
      <rect x={X(-TW / NM / 2)} y={Y(40)} width={TW * s} height={(TAIL - 7 * NM) * s} rx={3 * NM * s} fill="#8fa6cf" stroke={INK} strokeWidth={e} />
      {TW * s > 14 && Array.from({length: 24}).map((_, i) => <line key={i} x1={X(-7.5)} x2={X(7.5)} y1={Y(48 + i * 8.2)} y2={Y(48 + i * 8.2)} stroke={INK} strokeWidth={e * 0.6} opacity={0.6} />)}
      <rect x={X(-19)} y={Y(236)} width={38 * NM * s} height={10 * NM * s} rx={3 * NM * s} fill="#6c7fa8" stroke={INK} strokeWidth={e} />
      <rect x={X(-11)} y={Y(33)} width={22 * NM * s} height={9 * NM * s} rx={2 * NM * s} fill="#6c7fa8" stroke={INK} strokeWidth={e} />
      {/* head: an icosahedron seen as a hexagon with facets; DNA coiled inside shows as it gets closer */}
      <g opacity={capsid}>
        <polygon points={hexPts} fill="#b9a6ff" stroke={INK} strokeWidth={e * 1.2} strokeLinejoin="round" />
        {[0, 2, 4].map((i) => <line key={i} x1={X(0)} y1={Y(0)} x2={X(hex[i][0])} y2={Y(hex[i][1])} stroke={INK} strokeWidth={e * 0.6} opacity={0.45} />)}
        <polygon points={hex.slice(3).concat([[0, 0]]).map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')} fill="#9480e6" opacity={0.6} />
        {HEAD * s > 160 && <g fill="none" stroke="#ffd36e" strokeWidth={clamp(2 * NM * s, 1.5, 60)} opacity={clamp((HEAD * s - 160) / 300) * 0.8}>
          {[26, 19, 12, 6].map((r, i) => <ellipse key={i} cx={X(0)} cy={Y(1)} rx={r * NM * s} ry={r * 0.92 * NM * s} transform={`rotate(${i * 25 + t * 6} ${X(0)} ${Y(1)})`} strokeDasharray={`${r * 2 * NM * s} ${r * 0.4 * NM * s}`} />)}
        </g>}
      </g>
    </g>
  );
};

// ---------------- DNA ----------------
const DR = 1 * NM, PITCH = 3.4 * NM, DA = -0.62;           // radius, rise per turn (10 rungs), axis angle
const BASES = ['#e85b4a', '#4a8ff0', '#ffcf3d', '#37b26c'];
type Helix = {off: number; ang: number; len: number; phase: number; dim: number};
/** one helix: axis through (off along the normal of the main axis), angle ang; strand 1 passes through the origin when off = 0 and phase = pi/2 */
const HelixG: React.FC<{v: MView; h: Helix; main?: boolean; atoms?: number}> = ({v, h, main, atoms = 0}) => {
  const s = v.s, w = 2 * DR * s; if (w < 3 || h.dim < 0.01) return null;
  const ux = Math.cos(h.ang), uy = Math.sin(h.ang), nx = -uy, ny = ux;
  const c0 = main ? -DR : h.off;                               // the main axis sits 1 nm off the origin so strand 1 touches it
  const ax = c0 * Math.cos(DA + Math.PI / 2), ay = c0 * Math.sin(DA + Math.PI / 2);
  // visible range along the axis
  const cxm = (540 - v.ax) / v.s, cym = (960 - v.ay) / v.s, along = (cxm - ax) * ux + (cym - ay) * uy, half = (1250 / v.s);
  const a0 = Math.max(-h.len / 2, along - half), a1 = Math.min(h.len / 2, along + half);
  if (a1 <= a0) return null;
  const step = PITCH / clamp(w / 2, 8, 24), n = Math.min(900, Math.ceil((a1 - a0) / step));
  const pt = (x: number, ph: number) => { const o = DR * Math.sin((2 * Math.PI * x) / PITCH + ph); return [v.x(ax + x * ux + o * nx), v.y(ay + x * uy + o * ny), Math.cos((2 * Math.PI * x) / PITCH + ph)]; };
  const e = clamp(0.06 * NM * s, 1.5, 8), sw = clamp(0.42 * NM * s, 2, 400);
  const back: React.ReactNode[] = [], front: React.ReactNode[] = [], rungs: React.ReactNode[] = [];
  // each strand is cut into runs that stay on one side (front or back), each run one smooth path: ink under, colour over
  for (const [k, ph] of [[0, h.phase], [1, h.phase + 2.4]] as const) {
    let run: number[][] = [], side = 0;
    const flush = () => {
      if (run.length > 1) {
        const d = 'M' + run.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L'), fr = side > 0;
        (fr ? front : back).push(<g key={`${k}_${run[0][0].toFixed(1)}_${run.length}`}>
          <path d={d} fill="none" stroke={INK} strokeWidth={sw + 2 * e} strokeLinecap="round" strokeLinejoin="round" />
          <path d={d} fill="none" stroke={fr ? (k ? '#7aa7ff' : '#ff9e5e') : (k ? '#3e5fa8' : '#b0603a')} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </g>);
      }
    };
    for (let i = 0; i <= n; i++) {
      const p = pt(Math.min(a1, a0 + i * step), ph), sd = p[2] > 0 ? 1 : -1;
      if (sd !== side && run.length) { run.push(p); flush(); run = [run[run.length - 1]]; }
      side = sd; run.push(p);
    }
    flush();
  }
  const r0 = Math.ceil(a0 / (PITCH / 10)), r1 = Math.floor(a1 / (PITCH / 10));
  for (let r = r0; r <= r1; r++) {
    const x = (r * PITCH) / 10, [x1, y1] = pt(x, h.phase), [x2, y2] = pt(x, h.phase + 2.4), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, b = Math.abs(r * 7 + 3) % 4;
    rungs.push(<g key={r}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={sw * 0.55 + 2 * e} /><line x1={x1} y1={y1} x2={mx} y2={my} stroke={BASES[b]} strokeWidth={sw * 0.55} /><line x1={mx} y1={my} x2={x2} y2={y2} stroke={BASES[(b + 2) % 4]} strokeWidth={sw * 0.55} /></g>);
  }
  return <g opacity={h.dim * (1 - (main ? atoms : 0))}>{back}{rungs}{front}</g>;
};
/** packed neighbours inside the phage head: [offset nm, angle, length nm] */
const PACK: [number, number, number][] = [[-6.5, DA + 0.08, 64], [6.2, DA - 0.05, 60], [-13, DA + 0.2, 56], [12.5, DA - 0.15, 58], [-19, DA + 0.32, 44], [19, DA - 0.3, 46], [-25, DA + 0.5, 30], [25, DA - 0.45, 30]];

// ---------------- atoms ----------------
const RC = 170e-12;   // carbon, van der Waals radius (sources.md)
const ELEM: Record<string, [string, number]> = {C: ['#59606c', 170], O: ['#e2504c', 152], P: ['#f29a3a', 180], N: ['#4a7ff0', 155], H: ['#f4f4f4', 110]};
const CHAIN = ['O', 'C', 'C', 'O', 'P', 'O', 'C', 'C', 'C', 'O', 'P', 'O', 'C'];   // backbone near the origin; index 6 is our carbon
/** the backbone as balls along strand 1 near the origin (fades in as the ribbon fades out) */
const AtomChain: React.FC<{v: MView; o: number; others: number}> = ({v, o, others}) => {
  if (o < 0.01) return null;
  const ux = Math.cos(DA), uy = Math.sin(DA), e = clamp(0.012 * NM * v.s, 2, 8);
  const balls = CHAIN.map((el, i) => {
    const d = (i - 6) * 0.25 * NM, bend = 0.05 * NM * Math.sin(i * 1.7);
    const x = d * ux - bend * uy, y = d * uy + bend * ux, [col, r] = ELEM[el];
    if (i === 6 || !inView(v, x, y, r * 1e-12)) return null;
    const X = v.x(x), Y = v.y(y), R = r * 1e-12 * v.s * 0.85;
    return <g key={i} opacity={others}><circle cx={X} cy={Y} r={R} fill={col} stroke={INK} strokeWidth={e} /><ellipse cx={X - R * 0.35} cy={Y - R * 0.35} rx={R * 0.28} ry={R * 0.18} fill="#fff" opacity={0.45} /></g>;
  });
  return <g opacity={o}>{balls}</g>;
};
/** the carbon atom at the origin: a solid ball at a distance, an electron cloud close up, six electrons, shells, the nucleus */
const Carbon: React.FC<{v: MView; t: number; o: number; cloud: number}> = ({v, t, o, cloud}) => {
  if (o < 0.01) return null;
  const X = v.x(0), Y = v.y(0), R = RC * v.s, e = clamp(0.012 * NM * v.s, 2, 8);
  const ball = 1 - cloud;
  const els = Array.from({length: 6}).map((_, i) => {
    const rr = (i < 2 ? 0.05 : 0.11 + 0.025 * (i % 3)) * NM, w = (i < 2 ? 2.6 : 1.5) * (i % 2 ? 1 : -1), a = t * w + i * 1.9;
    const ex = X + rr * v.s * Math.cos(a), ey = Y + rr * v.s * Math.sin(a) * (0.6 + 0.4 * Math.sin(i));
    if (ex < -40 || ex > 1120 || ey < -40 || ey > 1960) return null;
    return <g key={i}><circle cx={ex} cy={ey} r={20} fill="#9fd0ff" opacity={0.35} /><circle cx={ex} cy={ey} r={9} fill="#e8f6ff" stroke={INK} strokeWidth={3} /></g>;
  });
  return (
    <g opacity={o}>
      <defs><radialGradient id="mcCloud"><stop offset={0} stopColor="#9fd0ff" stopOpacity={0.75} /><stop offset={0.6} stopColor="#5d93f0" stopOpacity={0.42} /><stop offset={1} stopColor="#3a6fd8" stopOpacity={0} /></radialGradient></defs>
      {R < 6e4 && <circle cx={X} cy={Y} r={R * 1.25} fill="url(#mcCloud)" opacity={cloud * (1 - lf(v.W, 300e-12, 60e-12))} />}
      {R < 6e4 && <circle cx={X} cy={Y} r={R} fill="none" stroke="#bfe0ff" strokeWidth={4} strokeDasharray="14 18" strokeDashoffset={-t * 20} opacity={cloud * 0.7 * (1 - clamp((R - 900) / 600))} />}
      {ball > 0.01 && <g opacity={ball}><circle cx={X} cy={Y} r={R * 0.85} fill={ELEM.C[0]} stroke={INK} strokeWidth={e} /><ellipse cx={X - R * 0.3} cy={Y - R * 0.3} rx={R * 0.24} ry={R * 0.15} fill="#fff" opacity={0.45} /></g>}
      {cloud > 0.01 && <g opacity={cloud}>{els}</g>}
    </g>
  );
};
/** rings at log-spaced radii inside the atom: they rush outwards while the camera dives, so empty space still reads as moving */
const Tunnel: React.FC<{v: MView; o: number}> = ({v, o}) => {
  if (o < 0.01) return null;
  const out: React.ReactNode[] = [];
  for (let k = 0; k < 40; k++) {
    const r = 1.2e-10 * 10 ** (-k / 4), R = r * v.s; if (R < 30 || R > 1600) continue;
    const a = clamp((R - 30) / 200) * (1 - clamp((R - 900) / 700));
    out.push(<circle key={k} cx={v.x(0)} cy={v.y(0)} r={R} fill="none" stroke="#7fb0ff" strokeWidth={3 + R / 160} strokeDasharray={`${8 + R / 30} ${14 + R / 20}`} opacity={0.45 * a} />);
  }
  return <g opacity={o}>{out}</g>;
};
const FM = 1e-15;
/** carbon-12 nucleus: 6 protons (red), 6 neutrons (grey-blue), about 5 fm across, jiggling */
const NUC: [number, number, number, boolean][] = [[-0.95, -0.7, 0, true], [0.85, -0.85, 0, false], [0.05, 0.95, 0, true], [-1.35, 0.6, -1, false], [1.4, 0.45, -1, true], [0.1, -1.6, -1, true],
  [-0.2, -0.1, 1, false], [-1.0, 1.55, -2, true], [1.0, 1.55, -2, false], [-1.7, -0.9, -2, false], [1.75, -1.0, -2, true], [0.0, 0.0, -3, false]];
export const Nucleus: React.FC<{x: number; y: number; k: number; t: number; glow?: number}> = ({x, y, k, t, glow = 1}) => {
  const R = 0.84 * k, e = clamp(R * 0.08, 2, 8);
  const order = [...NUC].map((n, i) => [n, i] as const).sort((a, b) => a[0][2] - b[0][2]);
  return (
    <g>
      <defs><radialGradient id="mcNucGlow"><stop offset={0} stopColor="#ffd9a0" stopOpacity={0.55} /><stop offset={1} stopColor="#ff8a5c" stopOpacity={0} /></radialGradient></defs>
      <circle cx={x} cy={y} r={4.2 * k + 20} fill="url(#mcNucGlow)" opacity={glow} />
      {order.map(([[nx, ny, , p], i]) => {
        const jx = 0.07 * Math.sin(t * 9 + i * 2.1), jy = 0.07 * Math.cos(t * 8 + i * 1.3), X = x + (nx + jx) * k, Y = y + (ny + jy) * k;
        return <g key={i}><circle cx={X} cy={Y} r={R} fill={p ? '#e8504a' : '#a9b6cc'} stroke={INK} strokeWidth={e} /><ellipse cx={X - R * 0.32} cy={Y - R * 0.34} rx={R * 0.3} ry={R * 0.18} fill="#fff" opacity={0.5} /></g>;
      })}
    </g>
  );
};

/** The whole zoom. dnaPhase turns the helix (radians; pi/2 = strand 1 through the origin). */
export const MicroWorld: React.FC<{t: number; v: MView; dnaPhase?: number}> = ({t, v, dnaPhase = Math.PI / 2}) => {
  const W = v.W;
  const oHand = lf(W, 4e-3, 9e-3);
  const oSkinBg = lf(W, 3.2e-2, 1.4e-2);
  const oRidge = Math.min(lf(W, 4e-2, 1.6e-2), lf(W, 0.22e-3, 0.6e-3));
  const oCells = Math.min(lf(W, 1.0e-3, 0.45e-3), lf(W, 0.5e-6, 1.5e-6));
  const deep = lf(W, 6e-6, 0.5e-6);
  const oStaph = Math.min(lf(W, 300e-6, 120e-6), lf(W, 25e-9, 60e-9));
  const oPhage = Math.min(lf(W, 40e-6, 15e-6), lf(W, 3e-9, 6e-9)), capsid = lf(W, 9e-9, 24e-9);
  const oDna = Math.min(lf(W, 250e-9, 120e-9), lf(W, 0.5e-9, 0.9e-9));
  const atoms = lf(W, 2.6e-9, 1.3e-9), others = lf(W, 0.42e-9, 0.75e-9);
  const oCarbon = Math.min(lf(W, 4e-9, 2e-9), lf(W, 0.2e-12, 0.8e-12)), cloud = lf(W, 1.4e-9, 0.75e-9);
  const oTunnel = lf(W, 0.5e-9, 0.25e-9) * lf(W, 60e-15, 300e-15);
  const nk = FM * v.s, oNuc = lf(W, 600e-15, 200e-15);
  const tip = capPath(v, FINGERS[0]);
  const clip = W > 6e-3;
  return (
    <g>
      <rect x={-300} y={-300} width={1680} height={2520} fill={bgAt(W)} />
      {/* backdrop rays behind the hand */}
      {W > 2e-2 && <g opacity={lf(W, 2.5e-2, 6e-2) * 0.5}>{Array.from({length: 12}).map((_, i) => { const a = (i / 12) * Math.PI * 2 + t * 0.08; return <path key={i} d={`M540 820 L${540 + 2400 * Math.cos(a)} ${820 + 2400 * Math.sin(a)} L${540 + 2400 * Math.cos(a + 0.22)} ${820 + 2400 * Math.sin(a + 0.22)}Z`} fill="#c8ecff" />; })}</g>}
      {oHand > 0.01 && <g opacity={oHand}><Hand v={v} t={t} /></g>}
      {/* skin of the index fingertip: clipped to the finger while the hand is in view */}
      <g>
        {clip && <defs><clipPath id="mcTip"><rect x={tip.x} y={tip.y} width={tip.w} height={tip.h} rx={tip.r} /></clipPath></defs>}
        <g clipPath={clip ? 'url(#mcTip)' : undefined}>
          {oSkinBg > 0.01 && W > 0.4e-6 && <rect x={-300} y={-300} width={1680} height={2520} fill={mix('#e8a283', '#dda189', lf(W, 1e-3, 1e-4))} opacity={oSkinBg * (1 - lf(W, 0.7e-6, 0.4e-6))} />}
          <Ridges v={v} t={t} o={oRidge} />
          <Cells v={v} o={oCells} deep={deep} />
        </g>
      </g>
      <Staph v={v} t={t} o={oStaph} />
      <Phage v={v} t={t} o={oPhage} capsid={capsid} />
      {oDna > 0.01 && <g opacity={oDna} clipPath={W > 25e-9 ? 'url(#mcHead)' : undefined}>
        {W > 25e-9 && <defs><clipPath id="mcHead"><polygon points={[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; return `${v.x(36 * NM * Math.cos(a))},${v.y(36 * NM * Math.sin(a) * 0.95)}`; }).join(' ')} /></clipPath></defs>}
        {/* inside the head the helix is one of many coils; the neighbours drift out of view as the camera closes in */}
        {PACK.map(([off, ang, len], i) => <HelixG key={i} v={v} h={{off: off * NM, ang, len: len * NM, phase: dnaPhase * (i % 2 ? -1 : 1) + i, dim: 0.55 * lf(W, 3e-9, 6e-9)}} />)}
        <HelixG v={v} h={{off: 0, ang: DA, len: 70 * NM, phase: dnaPhase, dim: 1}} main atoms={atoms} />
      </g>}
      <AtomChain v={v} o={atoms * (1 - lf(W, 0.3e-9, 0.15e-9))} others={others} />
      <Tunnel v={v} o={oTunnel} />
      <Carbon v={v} t={t} o={oCarbon} cloud={cloud} />
      {/* the nucleus: a faint spark long before it is big enough to see, then the real thing */}
      {W < 120e-12 && <g>
        <circle cx={v.x(0)} cy={v.y(0)} r={6 + 3 * Math.sin(t * 7)} fill="#ffd9a0" opacity={0.85 * lf(W, 120e-12, 40e-12) * (1 - oNuc)} />
        {oNuc > 0.01 && <g opacity={oNuc}><Nucleus x={v.x(0)} y={v.y(0)} k={Math.max(nk, 2)} t={t} /></g>}
      </g>}
    </g>
  );
};

/** the view width, big, and how many times closer than the start, small */
export const MicroCounter: React.FC<{W: number; W0: number; x?: number; y?: number; bump?: number; dim?: number}> = ({W, W0, x = 540, y = 215, bump = 0, dim = 1}) => (
  dim < 0.01 ? null : (
    <g transform={`translate(${x} ${y}) scale(${1 + 0.12 * bump})`} opacity={dim}>
      <Txt size={128} fill="#fff" stroke={INK} sw={26}>{fmtWidth(W)}</Txt>
      <Txt y={72} size={46} fill={C.yel} stroke={INK} sw={14}>{`zoom ×${fmtTimes(W0 / W)}`}</Txt>
    </g>
  )
);

/** Payoff picture: a stadium from the stands, nucleus as a grain of rice on the centre spot, a lens inset showing the grain (and the
 *  nucleus inside it when `nuc` > 0). Field centre at (cx, cy). Moving parts: crowd flicker, floodlight glow, the lens bobbing. */
export const AtomStadium: React.FC<{t: number; cx?: number; cy?: number; lens?: number; nuc?: number}> = ({t, cx = 540, cy = 860, lens = 1, nuc = 0}) => {
  const rx = 470, ry = 250;
  const crowd: React.ReactNode[] = [];
  for (let row = 0; row < 5; row++) for (let i = 0; i < 46; i++) {
    const a = (i / 46) * Math.PI * 2, rr = 1.12 + row * 0.07, x = cx + rx * rr * Math.cos(a), y = cy + ry * rr * Math.sin(a) - row * 8;
    const on = rnd(`cr${row}_${i}`) > 0.3, fl = 0.6 + 0.4 * Math.sin(t * (2 + rnd(`cf${row}${i}`, 0, 5)) + i);
    if (on) crowd.push(<circle key={`${row}_${i}`} cx={x} cy={y} r={7} fill={['#e85b4a', '#ffffff', '#4a8ff0', '#ffcf3d'][(i + row) % 4]} opacity={fl} />);
  }
  return (
    <g>
      <rect x={-300} y={-300} width={1680} height={2520} fill="#16224a" />
      {Array.from({length: 40}).map((_, i) => <circle key={i} cx={rnd('sx' + i, 0, 1080)} cy={rnd('sy' + i, 0, 520)} r={rnd('sr' + i, 2, 4)} fill="#fff" opacity={0.4 + 0.3 * Math.sin(t * 2 + i)} />)}
      {/* stands */}
      <ellipse cx={cx} cy={cy - 20} rx={rx * 1.5} ry={ry * 1.62} fill="#5a6378" stroke={INK} strokeWidth={10} />
      <ellipse cx={cx} cy={cy - 10} rx={rx * 1.34} ry={ry * 1.42} fill="#727c94" stroke={INK} strokeWidth={6} />
      {crowd}
      {/* field with mowing stripes and lines */}
      <defs><clipPath id="stField"><ellipse cx={cx} cy={cy} rx={rx} ry={ry} /></clipPath></defs>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#3fae4f" />
      <g clipPath="url(#stField)">{Array.from({length: 10}).map((_, i) => <rect key={i} x={cx - rx + i * (rx / 5)} y={cy - ry} width={rx / 10} height={ry * 2} fill="#36994a" />)}</g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={10} />
      <g fill="none" stroke="#fff" strokeWidth={6} opacity={0.9}>
        <rect x={cx - rx * 0.78} y={cy - ry * 0.7} width={rx * 1.56} height={ry * 1.4} />
        <line x1={cx} y1={cy - ry * 0.7} x2={cx} y2={cy + ry * 0.7} />
        <ellipse cx={cx} cy={cy} rx={rx * 0.2} ry={ry * 0.2} />
      </g>
      <circle cx={cx} cy={cy} r={5} fill="#fff" />
      {/* floodlights */}
      {[-1, 1].map((sd) => <g key={sd}>
        <line x1={cx + sd * rx * 1.35} y1={cy - ry * 1.3} x2={cx + sd * rx * 1.25} y2={cy - ry * 2.4} stroke={INK} strokeWidth={12} />
        <rect x={cx + sd * rx * 1.25 - 46} y={cy - ry * 2.4 - 40} width={92} height={46} rx={8} fill="#fff7c4" stroke={INK} strokeWidth={8} />
        <circle cx={cx + sd * rx * 1.25} cy={cy - ry * 2.4 - 17} r={90 + 8 * Math.sin(t * 3 + sd)} fill="#fff7c4" opacity={0.25} />
      </g>)}
      {/* lens inset: the grain of rice on the centre spot, with the nucleus inside it */}
      {lens > 0.01 && (() => {
        const lx = cx + 200, ly = cy - 360 + 8 * Math.sin(t * 1.8), r = 150 * lens;
        return (
          <g>
            <line x1={cx + 6} y1={cy - 4} x2={lx - r * 0.7} y2={ly + r * 0.7} stroke="#fff" strokeWidth={6} strokeDasharray="14 10" opacity={lens} />
            <circle cx={cx} cy={cy} r={18} fill="none" stroke="#fff" strokeWidth={5} opacity={lens} />
            <circle cx={lx} cy={ly} r={r} fill="#3fae4f" stroke={INK} strokeWidth={12} />
            <ellipse cx={lx} cy={ly} rx={r * 0.5} ry={r * 0.2} transform={`rotate(-20 ${lx} ${ly})`} fill="#fbf6ea" stroke={INK} strokeWidth={7} />
            {nuc > 0.01 && <g opacity={nuc}><Nucleus x={lx} y={ly} k={r * 0.075} t={t} glow={0.6} /></g>}
            <circle cx={lx} cy={ly} r={r} fill="none" stroke="#bfebff" strokeWidth={6} opacity={0.6} />
          </g>
        );
      })()}
    </g>
  );
};
