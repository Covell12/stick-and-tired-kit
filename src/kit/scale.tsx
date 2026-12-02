import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, lerp, rnd, seg} from './anim';
import {INK} from './Stickman';
import {SERIF, Serif} from './EditRun';

/**
 * SCALE pieces (added Dec 2, 2026 for ipo-scale): money and other amounts drawn to real size, with a camera that zooms out smoothly from a person
 * to the edge of space. Heights are honest: every tower in one frame uses the same metres-to-pixels factor. Horizontal positions are free (a tower
 * keeps its screen column), so towers stay readable at any zoom.
 *
 *   makeView(H)          the vertical scale: H metres fit between the ground line G (y 1240) and the top line (y 200); v.y(metres) -> screen y
 *   zoomAt(t, keys)      camera height over time, interpolated in log space (a zoom that feels steady from 2 m to 100 km)
 *   stackHeight(usd)     metres of a single stack of $100 notes (0.0043 in a note, Bureau of Engraving and Printing); stackValue() the reverse
 *   <AltitudeSky>        dusk sky that darkens to black with altitude, stars above 25 km, clouds near 2 km, a horizon glow  (the set)
 *   <Ground>             the ground band under the ground line, with a pavement edge at street scale
 *   <Lamppost>           a 4.5 m street lamp, for scale at street level
 *   <Landmark>           Burj Khalifa (828 m) or Everest (8,849 m) silhouette at true height, with a small label while it is a readable size
 *   <CashStack>          a stack of notes from the ground to h metres; bands every 10 cm, 1 m, 10 m ... so the zoom is felt; minimum width at big scales
 *   <AltRuler>           altitude ticks up the left edge (1 m, 10 m, 1 km, 20 km ...), labels in the serif
 *   <SpaceLine>          dashed line at 100 km, the Kármán line, labelled "Edge of space"
 *   <RollSerif>          a serif number that rolls from one value to another ("$16.0B", "17.5 km"), keeping the format of its final text
 *   <Whip>               wraps a scene: slides it in or out along y (or zooms it) with motion blur, for cuts between scales
 */
export const NOTE_M = 0.0043 * 0.0254;   // metres per note
export const NOTE_W = 0.156;             // metres, the long side of a note (6.14 in)
export const stackHeight = (usd: number, note = 100) => (usd / note) * NOTE_M;
export const stackValue = (m: number, note = 100) => (m / NOTE_M) * note;

export type View = {H: number; G: number; top: number; base: number; k: number; y: (h: number) => number};
export const makeView = (H: number, G = 1240, top = 200, base = 0): View => { const k = (G - top) / H; return {H, G, top, base, k, y: (h) => G - (h - base) * k}; };

/** blends two #rrggbb colours */
export const mix = (a: string, b: string, u: number) => '#' + [1, 3, 5].map((i) => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), u)).toString(16).padStart(2, '0')).join('');
const EASE: Record<string, (u: number) => number> = {lin: (u) => u, in: (u) => u ** 3, out: (u) => 1 - (1 - u) ** 3, io: (u) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2)};
export type ZoomKey = [t: number, H: number, ease?: 'io' | 'in' | 'out' | 'lin'];
export const zoomAt = (t: number, keys: ZoomKey[]) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, h1, e = 'io'] = keys[i], [t0, h0] = keys[i - 1];
    if (t < t1) return Math.exp(lerp(Math.log(h0), Math.log(h1), EASE[e](seg(t, t0, t1))));
  }
  return keys[keys.length - 1][1];
};
/** an ease by name, for growing towers in step with the camera */
export const easeBy = (e: keyof typeof EASE, u: number) => EASE[e](clamp(u));

const SKY: [number, string][] = [[0, '#41608f'], [2500, '#2f4c80'], [10000, '#1d3466'], [25000, '#122148'], [55000, '#080f29'], [100000, '#020309']];
/** The set: dusk sky by altitude. Moving parts: drifting clouds (about 2 km up), twinkling stars that come out above 25 km. */
export const AltitudeSky: React.FC<{t: number; v: View}> = ({t, v}) => {
  const y0 = v.y(0), y1 = v.y(100000), cloudS = 600 * v.k;   // a cloud is about 600 m wide
  return (
    <g>
      <defs>
        <linearGradient id="altsky" gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={y0} y2={y1}>{SKY.map(([h, c]) => <stop key={h} offset={h / 100000} stopColor={c} />)}</linearGradient>
        <linearGradient id="altglow" x1={0} x2={0} y1={1} y2={0}><stop offset={0} stopColor="#ff9d6b" stopOpacity={0.55} /><stop offset={1} stopColor="#ff9d6b" stopOpacity={0} /></linearGradient>
      </defs>
      <rect x={-200} y={-400} width={1480} height={y0 + 400} fill="url(#altsky)" />
      <rect x={-200} y={y0 - 420} width={1480} height={420} fill="url(#altglow)" />
      {Array.from({length: 90}).map((_, i) => {
        const x = rnd(`sx${i}`, 0, 1080), y = rnd(`sy${i}`, -100, v.G), h = v.base + (v.G - y) / v.k;
        const o = seg(h, 25000, 60000) * (0.55 + 0.45 * Math.sin(t * (2 + (i % 5)) + i));
        return o > 0.02 ? <circle key={i} cx={x} cy={y} r={1.5 + (i % 3)} fill="#fff" opacity={o} /> : null;
      })}
      {cloudS > 40 && cloudS < 5000 && [0, 1, 2, 3].map((i) => {
        const h = 1500 + i * 450, y = v.y(h), x = ((i * 380 + t * 18 * (1 + i * 0.3)) % 1600) - 260;
        return <ellipse key={i} cx={x} cy={y} rx={cloudS * (0.5 + (i % 2) * 0.2)} ry={cloudS * 0.12} fill="#c9d6ee" opacity={0.28 * seg(cloudS, 40, 120) * (1 - seg(cloudS, 2500, 5000))} />;
      })}
    </g>
  );
};

/** Ground band below the ground line. At street scale a kerb and paving lines show; they fade as the camera leaves the ground. */
export const Ground: React.FC<{v: View; dx?: number}> = ({v, dx = 0}) => {
  const y0 = v.y(0), street = seg(v.k, 20, 120);
  return (
    <g>
      <rect x={-200} y={y0} width={1480} height={2400} fill="#14161d" />
      <rect x={-200} y={y0} width={1480} height={Math.max(6, 0.15 * v.k)} fill="#2a2e3a" opacity={0.6 + 0.4 * street} />
      {street > 0 && Array.from({length: 12}).map((_, i) => { const x = (((i * 1.2) * v.k + dx) % (1.2 * v.k * 12)); return <line key={i} x1={x} y1={y0 + 0.15 * v.k} x2={x - 60} y2={y0 + 0.15 * v.k + 120} stroke="#252833" strokeWidth={4} opacity={street} />; })}
      <line x1={-200} y1={y0} x2={1280} y2={y0} stroke={INK} strokeWidth={6} />
    </g>
  );
};

/** A street lamp, 4.5 m, at screen x. Glows. */
export const Lamppost: React.FC<{v: View; x: number; t: number}> = ({v, x, t}) => {
  const h = 4.5 * v.k; if (h < 6 || h > 1100) return null;   // only once the whole lamp fits
  const y0 = v.y(0), w = Math.max(2, 0.14 * v.k), head = Math.max(3, 0.5 * v.k);
  return (
    <g opacity={1 - seg(h, 950, 1100)}>
      <ellipse cx={x - head * 0.6} cy={y0 - h + head * 0.5} rx={head * 2.2} ry={head * 1.6} fill="#ffd98a" opacity={0.16 + 0.03 * Math.sin(t * 7)} />
      <rect x={x - w / 2} y={y0 - h} width={w} height={h} fill="#2b2f3b" stroke={INK} strokeWidth={Math.min(6, w * 0.3)} />
      <path d={`M${x} ${y0 - h} q ${-head * 0.2} ${-head * 0.5} ${-head * 1.2} ${-head * 0.15}`} fill="none" stroke="#2b2f3b" strokeWidth={w} />
      <rect x={x - head * 1.6} y={y0 - h - head * 0.05} width={head} height={head * 0.45} rx={head * 0.1} fill="#ffe7a8" stroke={INK} strokeWidth={Math.min(5, head * 0.08)} />
    </g>
  );
};

const BURJ: [number, number][] = [[-0.075, 0], [-0.075, 0.14], [-0.06, 0.14], [-0.06, 0.3], [-0.045, 0.3], [-0.045, 0.47], [-0.032, 0.47], [-0.032, 0.62], [-0.02, 0.62], [-0.02, 0.74], [-0.01, 0.74], [-0.006, 0.86], [-0.002, 1], [0.002, 1], [0.006, 0.86], [0.01, 0.74], [0.024, 0.7], [0.024, 0.55], [0.038, 0.55], [0.038, 0.38], [0.052, 0.38], [0.052, 0.22], [0.068, 0.22], [0.068, 0.08], [0.082, 0.08], [0.082, 0]];
const PEAK: [number, number][] = [[-1.9, 0], [-1.3, 0.28], [-1.05, 0.33], [-0.72, 0.52], [-0.5, 0.58], [-0.3, 0.8], [-0.12, 0.9], [0, 1], [0.1, 0.93], [0.3, 0.82], [0.48, 0.7], [0.62, 0.72], [0.9, 0.5], [1.3, 0.3], [2.0, 0]];
/** A landmark at its real height h (metres) at screen x. kind 'tower' (Burj Khalifa) or 'peak' (a mountain). Fades in once it fits the frame and out when it is a sliver. */
export const Landmark: React.FC<{v: View; x: number; h: number; kind: 'tower' | 'peak'; label?: string; t: number}> = ({v, x, h, kind, label}) => {
  const hp = h * v.k; const o = (1 - seg(hp, 1300, 1900)) * seg(hp, 4, 20); if (o <= 0) return null;
  const y0 = v.y(0), shape = kind === 'tower' ? BURJ : PEAK, w = kind === 'tower' ? hp : hp * 1.25;
  const pts = shape.map(([u, q]) => `${(x + u * w).toFixed(1)},${(y0 - q * hp).toFixed(1)}`).join(' ');
  const snow = kind === 'peak' ? PEAK.filter(([, q]) => q >= 0.7).map(([u, q]) => `${(x + u * w).toFixed(1)},${(y0 - q * hp).toFixed(1)}`).join(' ') : '';
  const lo = o * seg(hp, 190, 260) * (1 - seg(hp, 900, 1200));
  return (
    <g opacity={o}>
      <polygon points={pts} fill={kind === 'tower' ? '#262c3d' : '#2c3347'} stroke={INK} strokeWidth={clamp(hp * 0.01, 2, 6)} strokeLinejoin="round" />
      {snow && <polygon points={snow} fill="#dfe6f2" opacity={0.85} />}
      {label && lo > 0.01 && <text x={x + (kind === 'tower' ? 26 : 40)} y={y0 - hp - 18} fontFamily={SERIF} fontStyle="italic" fontSize={40} fill="#fff" opacity={lo * 0.9} style={{filter: 'drop-shadow(0 2px 5px rgba(0,0,0,0.7))'}}>{label}</text>}
    </g>
  );
};

/** One stack of notes from the ground up to h metres at screen x. Width is the note's real length, but never under minW at big scales (minW fades in as
 *  the camera passes 30 m to 2 km, so a tower is visible from space). hot = the tower just revealed (brighter, glows). value = small label on top. */
export const CashStack: React.FC<{v: View; x: number; h: number; minW?: number; hot?: number; value?: string; valueOpacity?: number; label?: string; sub?: string; labelOpacity?: number}> =
  ({v, x, h, minW = 130, hot = 0, value, valueOpacity = 1, label, sub, labelOpacity = 1}) => {
    if (h <= 0) return null;
    const lg = Math.log10(v.H), w = Math.max(NOTE_W * v.k, minW * seg(lg, 1.5, 3.3));
    const yb = v.y(0), yt = Math.max(v.y(h), -400), side = w * 0.26;
    // bands: a fine set every s metres (s = 1, 2 or 5 x 10^n, so lines are at least 22 px apart) and straps every 10 s
    const s = (() => { const raw = 22 / v.k, p = 10 ** Math.floor(Math.log10(raw)); return raw <= p ? p : raw <= 2 * p ? 2 * p : raw <= 5 * p ? 5 * p : 10 * p; })();
    const lines: React.ReactNode[] = [];
    const from = Math.max(0, v.base + (v.G - 2000) / v.k), to = Math.min(h, v.base + (v.G + 400) / v.k);
    for (let m = Math.ceil(from / s) * s, n = 0; m < to && n < 120; m += s, n++) {
      const y = v.y(m), strap = Math.abs(m / (s * 10) - Math.round(m / (s * 10))) < 1e-6;
      lines.push(strap ? <rect key={n} x={x - w / 2} y={y - 3} width={w} height={6} fill="#efe1b3" opacity={0.85} /> : <line key={n} x1={x - w / 2} y1={y} x2={x + w / 2} y2={y} stroke="#4f7a46" strokeWidth={2} opacity={0.6} />);
    }
    const fill = mix('#93bd80', '#bdeaa0', clamp(hot));
    return (
      <g>
        {hot > 0 && <rect x={x - w / 2 - 18} y={yt - 18} width={w + 36} height={yb - yt + 18} rx={18} fill="#9cff8a" opacity={0.16 * hot} style={{filter: 'blur(14px)'}} />}
        <rect x={x - w / 2} y={yt} width={w} height={yb - yt} fill={fill} />
        <rect x={x + w / 2 - side} y={yt} width={side} height={yb - yt} fill="#5f8f55" opacity={0.55} />
        {lines}
        <rect x={x - w / 2} y={yt} width={w} height={Math.min(8, yb - yt)} fill="#e3f4d4" />
        <rect x={x - w / 2} y={yt} width={w} height={yb - yt} fill="none" stroke={INK} strokeWidth={Math.min(6, Math.max(2, w * 0.05))} />
        {value && valueOpacity > 0 && <text x={x} y={yt - 22} textAnchor="middle" fontFamily={SERIF} fontSize={46} fill="#fff" opacity={valueOpacity} style={{filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.75))'}}>{value}</text>}
        {label && <text x={x} y={yb + 50} textAnchor="middle" fontFamily={SERIF} fontSize={label.length > 9 ? 34 : 38} fill="#fff" opacity={0.95 * labelOpacity}>{label}</text>}
        {sub && <text x={x} y={yb + 86} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={30} fill="#fff" opacity={0.7 * labelOpacity}>{sub}</text>}
      </g>
    );
  };

const fmtAlt = (m: number, step: number) => { const d = (x: number) => Math.max(0, -Math.floor(Math.log10(x) + 1e-9)); return m >= 1000 ? `${(m / 1000).toFixed(d(step / 1000))} km` : m >= 1 ? `${m.toFixed(d(step))} m` : `${Math.round(m * 100)} cm`; };
/** Altitude ticks up the left edge. Steps are 1, 2 or 5 x 10^n so ticks stay about 140 px apart at any zoom. */
export const AltRuler: React.FC<{v: View; x?: number; opacity?: number}> = ({v, x = 26, opacity = 1}) => {
  const raw = 140 / v.k, p = 10 ** Math.floor(Math.log10(raw)), s = raw <= p ? p : raw <= 2 * p ? 2 * p : raw <= 5 * p ? 5 * p : 10 * p;
  const out: React.ReactNode[] = [];
  for (let m = s, n = 0; n < 30; m += s, n++) { const y = v.y(m); if (y < 400) break; if (y > v.G - 20) continue;
    out.push(<g key={n}><line x1={x} y1={y} x2={x + 22} y2={y} stroke="#fff" strokeWidth={3} opacity={0.6} /><text x={x + 30} y={y + 10} fontFamily={SERIF} fontSize={30} fill="#fff" opacity={0.62}>{fmtAlt(m, s)}</text></g>); }
  return <g opacity={opacity}><line x1={x} y1={v.G} x2={x} y2={300} stroke="#fff" strokeWidth={2} opacity={0.35} />{out}</g>;
};

/** The Kármán line (100 km): a dashed line and a label on the right. */
export const SpaceLine: React.FC<{v: View; t: number; label?: string; x?: number}> = ({v, t, label = 'Edge of space · 100 km', x = 1030}) => {
  const y = v.y(100000); if (y < 40 || y > v.G) return null;
  return (
    <g>
      <line x1={0} y1={y} x2={1080} y2={y} stroke="#9fd0ff" strokeWidth={3} strokeDasharray="18 14" strokeDashoffset={-t * 40} opacity={0.75} />
      <text x={x} y={y - 18} textAnchor="end" fontFamily={SERIF} fontStyle="italic" fontSize={40} fill="#cfe6ff" opacity={0.9}>{label}</text>
    </g>
  );
};

/** Splits "$16.0B" into prefix "$", number 16.0 (1 decimal) and suffix "B", so a counter can roll to it and land on exactly that text. */
export const parseNum = (s: string) => {
  const m = s.match(/^(.*?)(\d[\d,]*(?:\.\d+)?)(.*)$/); if (!m) return null;
  const dec = (m[2].split('.')[1] ?? '').length;
  return {pre: m[1], val: parseFloat(m[2].replace(/,/g, '')), dec, comma: m[2].includes(','), suf: m[3]};
};
export const fmtLike = (text: string, x: number) => { const p = parseNum(text); if (!p) return text; const n = x.toFixed(p.dec); return p.pre + (p.comma ? Number(n).toLocaleString('en-US', {minimumFractionDigits: p.dec, maximumFractionDigits: p.dec}) : n) + p.suf; };
/** A serif line (EditRun lettering) whose number rolls from `from` to the number in `text` between a and b, then holds `text` exactly. */
export const RollSerif: React.FC<{t: number; a: number; b: number; out: number; from?: number; text: string; y: number; size: number; italic?: boolean; opacity?: number}> = ({t, a, b, out, from = 0, text, y, size, italic, opacity = 1}) => {
  const p = parseNum(text); if (!p) return <Serif t={t} at={a} out={out} y={y} size={size} italic={italic}>{text}</Serif>;
  const s = t >= b ? text : fmtLike(text, lerp(from, p.val, 1 - (1 - seg(t, a, b)) ** 2));
  return <g opacity={opacity}><Serif t={t} at={a} out={out} y={y} size={size} italic={italic}>{s}</Serif></g>;
};

/** Wraps a scene and moves it on a cut. kind: 'up' (scene slides up, as when the camera tilts down), 'down', 'zoom' (rushes at the viewer). k: 0..1 progress
 *  (out: 0 = still, 1 = gone; in: 1 = arriving, 0 = settled). Motion blur along the move. */
export const Whip: React.FC<{id: string; kind: 'up' | 'down' | 'zoom'; k: number; side: 'in' | 'out'; children: React.ReactNode}> = ({id, kind, k, side, children}) => {
  if (k <= 0.001) return <>{children}</>;
  const p = k ** 2, sgn = kind === 'up' ? -1 : 1;
  const dy = kind === 'zoom' ? 0 : (side === 'out' ? sgn : -sgn) * 1100 * p, z = kind === 'zoom' ? (side === 'out' ? 1 + 0.9 * p : 1 + 0.6 * p) : 1;
  const by = kind === 'zoom' ? 18 * p : 70 * Math.sqrt(k), bx = kind === 'zoom' ? 18 * p : 0;
  return (
    <g>
      <defs><filter id={id} x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation={`${bx} ${by}`} /></filter></defs>
      <g transform={`translate(540 960) scale(${z}) translate(-540 ${-960 + dy})`} filter={`url(#${id})`}>{children}</g>
    </g>
  );
};

/** A white flash over everything, fading over d seconds from `at`. */
export const FlashAt: React.FC<{t: number; at: number; k?: number; d?: number}> = ({t, at, k = 1, d = 0.2}) => (t < at || t > at + d ? null : <AbsoluteFill style={{background: '#fff', opacity: k * (1 - (t - at) / d) ** 2, pointerEvents: 'none'}} />);
