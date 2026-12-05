import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {DEF, Pose, rnd} from './anim';
import {INK, rig, Stickman} from './Stickman';
import {Outfit} from './outfits';
import {C, FONT} from './props';
import {SERIF} from './EditRun';

/**
 * Custom thumbnail for a Short (GUIDE.md section 7b): a 1080x1920 still, one per episode in src/episodes/<name>/thumb.tsx,
 * registered in src/episodes/thumbs.ts, rendered by `bash tools/thumb.sh <name>` and judged at feed size with tools/thumb_sheet.py.
 *
 * Layers, back to front:
 *   scrim / scrimLow  dark gradient behind words at the top / lower third (photos: put words where the face isn't)
 *   bg      any set from the kit (SVG in the 1080x1920 frame), or `photo` (a file under public/, e.g. a frame of the rendered video or an
 *           owner photo of an edit), softened with `blur` and `dim` so the subject pops; `tint` washes it in one colour
 *   back    things behind the host (rays, a burst, a planet, a stack of cash)
 *   host    the stickman, BIG (head diameter `head` px, at least 384 = a fifth of the frame), with pose, outfit, props, shock marks, sweat
 *   front   the action layer in front of him (speed lines, debris, arrows, a stamp)
 *   headline 1 to 3 short lines. `bold` = the channel's sticker lettering (narrated episodes); `serif` = Instrument Serif in white,
 *           sentence case, 4 words at most (music-only edits, GUIDE 2c)
 *
 * Safe zone: YouTube can show a 4:5 crop of a vertical thumbnail, so subject and words stay inside the centre 1080x1350 (y 285 to 1635),
 * and words stay out of the bottom 300 px and the right 140 px (Shorts buttons). `guides` draws these lines for checking.
 */

export const SAFE = {y0: 285, y1: 1635, textX0: 60, textX1: 940, textY1: 1620};

export type HostSpec = {
  x: number; y: number;             // centre of his head in the frame
  head?: number;                    // head diameter in px (default 430)
  pose?: Partial<Pose>;             // POSE.shock etc. merged on DEF; eo up to 1.8, mo 0..1
  outfit?: Outfit; hat?: boolean; back?: boolean; mouth?: number;
  handA?: React.ReactNode; handB?: React.ReactNode; handBUp?: React.ReactNode;
  flip?: boolean;                   // mirror him
  shock?: number;                   // shock marks round the head (0 none, 1 normal)
  sweat?: number;                   // number of sweat drops
  glow?: string;                    // soft glow behind him (dark sets)
  rot?: number;                     // whole-body rotation in degrees about the head (falling, diving)
};

export type Line = {text: string; fill?: string; size?: number; italic?: boolean};

const HEAD_PX = 144; // drawn head diameter at scale 1 (radius 66 + 12 px outline)

/** The host placed by his head: give where the face goes and how big, the rest of him hangs below (and usually leaves the frame). */
export const Host: React.FC<HostSpec> = ({x, y, head = 430, pose = {}, outfit, hat = true, back, mouth = 0, handA, handB, handBUp, flip, shock = 0, sweat = 0, glow, rot = 0}) => {
  const p = {...DEF, face: 0, ...pose} as Pose;
  const s = head / HEAD_PX;
  const R = rig(p, 0);
  const ground = y - R.head[1] * s, px = x - R.head[0] * s;
  const body = <Stickman p={{...p, px}} t={0} ground={ground} scale={s} shadow={false} hat={hat} outfit={outfit} back={back} mouth={mouth} handA={handA} handB={handB} handBUp={handBUp} />;
  const r = head / 2;
  return (
    <g transform={`rotate(${rot} ${x} ${y})`}>
      {glow && <circle cx={x} cy={y + r * 0.6} r={r * 2.3} fill="url(#thumbGlow)" style={{color: glow}} />}
      {flip ? <g transform={`translate(${2 * x} 0) scale(-1 1)`}>{body}</g> : body}
      {shock > 0 && <Emanata x={x} y={y - r * 0.15} r={r * 1.18} k={shock} />}
      {Array.from({length: sweat}).map((_, i) => <Drop key={i} x={x + (i % 2 ? 1 : -1) * r * (0.95 + 0.1 * i)} y={y - r * (0.55 - 0.32 * i)} s={r / 110} rot={(i % 2 ? 1 : -1) * 18} />)}
    </g>
  );
};

/** Shock marks: short thick strokes radiating from the head. */
export const Emanata: React.FC<{x: number; y: number; r: number; k?: number; from?: number; to?: number; color?: string}> = ({x, y, r, k = 1, from = -160, to = -20, color = INK}) => {
  const n = 5;
  return <g stroke={color} strokeWidth={16 * k} strokeLinecap="round">{Array.from({length: n}).map((_, i) => {
    const a = ((from + ((to - from) * i) / (n - 1)) * Math.PI) / 180, r1 = r * 1.05, r2 = r * (1.3 + 0.08 * (i % 2)) ;
    return <line key={i} x1={x + Math.cos(a) * r1} y1={y + Math.sin(a) * r1} x2={x + Math.cos(a) * r2} y2={y + Math.sin(a) * r2} />;
  })}</g>;
};

/** A sweat drop. */
export const Drop: React.FC<{x: number; y: number; s?: number; rot?: number; fill?: string}> = ({x, y, s = 1, rot = 0, fill = '#7fd3ff'}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><path d="M0 -38 C14 -14 24 0 24 14 A24 24 0 0 1 -24 14 C-24 0 -14 -14 0 -38Z" fill={fill} stroke={INK} strokeWidth={7} strokeLinejoin="round" /><ellipse cx={-8} cy={10} rx={5} ry={8} fill="#fff" opacity={0.8} /></g>
);

/** Sun rays from a point, two colours. */
export const Rays: React.FC<{cx: number; cy: number; color: string; color2?: string; n?: number; rot?: number; len?: number; opacity?: number}> = ({cx, cy, color, color2, n = 18, rot = 0, len = 2600, opacity = 1}) => (
  <g opacity={opacity}>
    {color2 && <rect x={-50} y={-50} width={1180} height={2020} fill={color2} />}
    {Array.from({length: n}).map((_, i) => {
      const a0 = ((i / n) * 2 + rot / 180) * Math.PI, a1 = a0 + Math.PI / n;
      return <path key={i} d={`M${cx} ${cy}L${cx + Math.cos(a0) * len} ${cy + Math.sin(a0) * len}L${cx + Math.cos(a1) * len} ${cy + Math.sin(a1) * len}Z`} fill={color} />;
    })}
  </g>
);

/** Jagged comic burst with an ink outline. */
export const StarBurst: React.FC<{x: number; y: number; r: number; fill?: string; n?: number; inner?: number; rot?: number; sw?: number; seed?: string}> = ({x, y, r, fill = C.yel, n = 14, inner = 0.68, rot = 0, sw = 12, seed = 'sb'}) => {
  const pts = Array.from({length: n * 2}).map((_, i) => { const a = (i * Math.PI) / n + (rot * Math.PI) / 180, rr = (i % 2 ? inner : 1) * r * rnd(seed + i, 0.9, 1.08); return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`; }).join(' ');
  return <polygon points={pts} fill={fill} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />;
};

/** Manga focus lines: tapered white streaks pointing at (cx, cy), leaving a clear middle of radius `inner`. */
export const Focus: React.FC<{cx: number; cy: number; inner?: number; n?: number; color?: string; seed?: string; opacity?: number; w?: number}> = ({cx, cy, inner = 420, n = 60, color = '#fff', seed = 'fl', opacity = 0.85, w = 22}) => (
  <g opacity={opacity}>{Array.from({length: n}).map((_, i) => {
    const a = (i / n) * Math.PI * 2 + rnd(seed + i, -0.04, 0.04), r0 = inner * rnd(seed + 'r' + i, 1, 1.35), r1 = 2400, ww = w * rnd(seed + 'w' + i, 0.4, 1.3);
    const ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca;
    return <path key={i} d={`M${cx + ca * r0} ${cy + sa * r0}L${cx + ca * r1 + nx * ww * 3} ${cy + sa * r1 + ny * ww * 3}L${cx + ca * r1 - nx * ww * 3} ${cy + sa * r1 - ny * ww * 3}Z`} fill={color} />;
  })}</g>
);

/** Parallel speed streaks moving along angle `dir` (degrees, 0 = to the right, 90 = down) inside a box. */
export const Streaks: React.FC<{x0?: number; y0?: number; x1?: number; y1?: number; dir?: number; n?: number; color?: string; seed?: string; w?: number; len?: [number, number]; opacity?: number}> = ({x0 = 0, y0 = 0, x1 = 1080, y1 = 1920, dir = -90, n = 26, color = '#fff', seed = 'st', w = 10, len = [160, 520], opacity = 0.8}) => {
  const a = (dir * Math.PI) / 180, dx = Math.cos(a), dy = Math.sin(a);
  return <g opacity={opacity} stroke={color} strokeLinecap="round">{Array.from({length: n}).map((_, i) => {
    const x = rnd(seed + 'x' + i, x0, x1), y = rnd(seed + 'y' + i, y0, y1), l = rnd(seed + 'l' + i, len[0], len[1]);
    return <line key={i} x1={x} y1={y} x2={x - dx * l} y2={y - dy * l} strokeWidth={w * rnd(seed + 'w' + i, 0.5, 1.4)} />;
  })}</g>;
};

/** Flying bits: rocks, cash, sparks or dirt scattered round (x, y), outlined. */
export const Debris: React.FC<{x: number; y: number; n?: number; spread?: [number, number]; size?: [number, number]; colors?: string[]; kind?: 'rock' | 'bill' | 'spark' | 'chunk'; seed?: string; trail?: number; dir?: number}> = ({x, y, n = 14, spread = [380, 320], size = [22, 60], colors = ['#8a5a3c', '#6e4630', '#a06a45'], kind = 'rock', seed = 'db', trail = 0, dir = -90}) => (
  <g>{Array.from({length: n}).map((_, i) => {
    const px = x + rnd(seed + 'x' + i, -1, 1) * spread[0], py = y + rnd(seed + 'y' + i, -1, 1) * spread[1], s = rnd(seed + 's' + i, size[0], size[1]);
    const rot = rnd(seed + 'r' + i, 0, 360), col = colors[i % colors.length];
    const a = (dir * Math.PI) / 180, tl = trail * s;
    const tr = trail > 0 ? <line x1={px} y1={py} x2={px - Math.cos(a) * tl} y2={py - Math.sin(a) * tl} stroke="#fff" strokeOpacity={0.6} strokeWidth={s * 0.5} strokeLinecap="round" /> : null;
    if (kind === 'bill') return <g key={i}>{tr}<g transform={`translate(${px} ${py}) rotate(${rot})`}><rect x={-s} y={-s * 0.45} width={s * 2} height={s * 0.9} rx={4} fill="#8fd18b" stroke={INK} strokeWidth={6} /><circle r={s * 0.25} fill="none" stroke="#2c7a3a" strokeWidth={5} /></g></g>;
    if (kind === 'spark') return <g key={i}>{tr}<g transform={`translate(${px} ${py}) rotate(${rot})`}><path d={`M0 ${-s}L${s * 0.25} ${-s * 0.25}L${s} 0L${s * 0.25} ${s * 0.25}L0 ${s}L${-s * 0.25} ${s * 0.25}L${-s} 0L${-s * 0.25} ${-s * 0.25}Z`} fill={col} stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g></g>;
    const k = kind === 'chunk' ? 7 : 6;
    const pts = Array.from({length: k}).map((_, j) => { const an = (j / k) * Math.PI * 2, rr = s * rnd(seed + 'p' + i + j, 0.6, 1); return `${Math.cos(an) * rr},${Math.sin(an) * rr}`; }).join(' ');
    return <g key={i}>{tr}<g transform={`translate(${px} ${py}) rotate(${rot})`}><polygon points={pts} fill={col} stroke={INK} strokeWidth={6} strokeLinejoin="round" /></g></g>;
  })}</g>
);

/** Thick curved arrow from a to b, ink outline. */
export const BigArrow: React.FC<{a: [number, number]; b: [number, number]; bend?: number; color?: string; w?: number}> = ({a, b, bend = 0.25, color = C.red, w = 34}) => {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1];
  const c: [number, number] = [mx - dy * bend, my + dx * bend];
  const ang = Math.atan2(b[1] - c[1], b[0] - c[0]), h = w * 2.1;
  const tip = b, base: [number, number] = [b[0] - Math.cos(ang) * h * 1.1, b[1] - Math.sin(ang) * h * 1.1];
  const nx = -Math.sin(ang), ny = Math.cos(ang);
  const head = `M${tip[0]} ${tip[1]}L${base[0] + nx * h} ${base[1] + ny * h}L${base[0] - nx * h} ${base[1] - ny * h}Z`;
  const d = `M${a[0]} ${a[1]}Q${c[0]} ${c[1]} ${base[0]} ${base[1]}`;
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d={d} fill="none" stroke={INK} strokeWidth={w + 18} /><path d={head} fill={INK} stroke={INK} strokeWidth={18} />
      <path d={d} fill="none" stroke={color} strokeWidth={w} /><path d={head} fill={color} />
    </g>
  );
};

/** Hand-drawn marker ring round something. */
export const Ring: React.FC<{x: number; y: number; r: number; color?: string; w?: number}> = ({x, y, r, color = C.red, w = 16}) => (
  <path d={`M${x + r * 0.95} ${y - r * 0.32} C${x + r * 1.15} ${y + r * 0.9} ${x - r * 1.2} ${y + r * 1.05} ${x - r * 1.02} ${y - r * 0.05} C${x - r * 0.9} ${y - r * 1.05} ${x + r * 0.75} ${y - r * 1.15} ${x + r * 1.05} ${y - r * 0.1}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
);

/** A label sticker on a coloured pill (Poppins, ink outline). */
export const Tag: React.FC<{x: number; y: number; text: string; size?: number; fill?: string; color?: string; rot?: number}> = ({x, y, text, size = 64, fill = C.yel, color = INK, rot = -4}) => {
  const w = text.length * size * 0.64 + size * 0.9;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={-w / 2 + 8} y={-size * 0.8 + 10} width={w} height={size * 1.5} rx={size * 0.35} fill={INK} />
      <rect x={-w / 2} y={-size * 0.8} width={w} height={size * 1.5} rx={size * 0.35} fill={fill} stroke={INK} strokeWidth={9} />
      <text textAnchor="middle" y={size * 0.33} fontFamily={FONT} fontWeight={700} fontSize={size} fill={color}>{text}</text>
    </g>
  );
};

/** Sticker word: thick white edge, ink outline and a hard ink drop shadow (the channel's lettering, louder for feed size). */
export const ThumbWord: React.FC<{size: number; fill?: string; children: React.ReactNode}> = ({size, fill = '#fff', children}) => {
  const st = {textAnchor: 'middle' as const, fontFamily: FONT, fontWeight: 700, fontSize: size, letterSpacing: size * 0.02, strokeLinejoin: 'round' as const};
  const edge = fill === '#fff' || fill === '#ffffff' ? INK : '#fff';
  return (
    <g>
      <text {...st} x={size * 0.05} y={size * 0.07} fill={INK} stroke={INK} strokeWidth={size * 0.3}>{children}</text>
      <text {...st} fill={edge} stroke={edge} strokeWidth={size * 0.26}>{children}</text>
      <text {...st} fill={fill} stroke={INK} strokeWidth={size * 0.09} paintOrder="stroke">{children}</text>
    </g>
  );
};

/** Width estimates used to fit a line into the text column (x 60 to 940). */
const boldW = (s: string) => [...s].reduce((w, ch) => w + (ch === ' ' ? 0.3 : /[.,:'!1I]/.test(ch) ? 0.36 : /[MW%]/.test(ch) ? 0.98 : 0.72), 0) + 0.3;
const serifW = (s: string) => [...s].reduce((w, ch) => w + (ch === ' ' ? 0.24 : /[.,'’“”!1il]/.test(ch) ? 0.26 : /[MW%$]/.test(ch) ? 0.72 : /[A-Z0-9]/.test(ch) ? 0.56 : 0.44), 0);

export const Headline: React.FC<{lines: Line[]; style?: 'bold' | 'serif'; y?: number; cx?: number; maxW?: number; rot?: number; gap?: number}> = ({lines, style = 'bold', y = 330, cx = 500, maxW = 840, rot = -3, gap = 0.96}) => {
  let top = y;
  const rows = lines.map((l) => {
    const est = style === 'bold' ? boldW(l.text.toUpperCase()) : serifW(l.text);
    const size = Math.min(l.size ?? (style === 'bold' ? 230 : 250), maxW / est);
    const row = {...l, size, base: top + size * (style === 'bold' ? 0.78 : 0.72)};
    top += size * gap;
    return row;
  });
  return (
    <g transform={`rotate(${rot} ${cx} ${y + (top - y) / 2})`}>
      {rows.map((r, i) => style === 'bold'
        ? <g key={i} transform={`translate(${cx} ${r.base})`}><ThumbWord size={r.size} fill={r.fill ?? '#fff'}>{r.text.toUpperCase()}</ThumbWord></g>
        : <g key={i} transform={`translate(${cx} ${r.base})`}>
            <text textAnchor="middle" fontFamily={SERIF} fontStyle={r.italic ? 'italic' : 'normal'} fontSize={r.size} fill="#000" opacity={0.85} transform="translate(0 6)" style={{filter: 'blur(14px)', whiteSpace: 'pre'}}>{r.text}</text>
            <text textAnchor="middle" fontFamily={SERIF} fontStyle={r.italic ? 'italic' : 'normal'} fontSize={r.size} fill="#000" opacity={0.6} transform="translate(0 4)" style={{filter: 'blur(4px)', whiteSpace: 'pre'}}>{r.text}</text>
            <text textAnchor="middle" fontFamily={SERIF} fontStyle={r.italic ? 'italic' : 'normal'} fontSize={r.size} letterSpacing={-r.size * 0.01} fill={r.fill ?? '#fff'} style={{whiteSpace: 'pre'}}>{r.text}</text>
          </g>)}
    </g>
  );
};

/** A picture from public/ filling the frame (cover), with a focus point and zoom. */
export const Photo: React.FC<{src: string; fx?: number; fy?: number; zoom?: number; filter?: string}> = ({src, fx = 50, fy = 50, zoom = 1, filter}) => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${fx}% ${fy}%`, transform: `scale(${zoom})`, transformOrigin: `${fx}% ${fy}%`, filter}} />
  </AbsoluteFill>
);

export const Thumb: React.FC<{
  bg?: React.ReactNode; photo?: string; photoFocus?: [number, number]; photoZoom?: number;
  blur?: number; dim?: number; tint?: string; tintOpacity?: number; vignette?: number; scrim?: number; scrimLow?: number;
  back?: React.ReactNode; host?: HostSpec; hosts?: HostSpec[]; front?: React.ReactNode; top?: React.ReactNode;
  lines: Line[]; style?: 'bold' | 'serif'; textY?: number; textX?: number; textRot?: number; textW?: number;
  frame?: boolean; guides?: boolean;
}> = ({bg, photo, photoFocus = [50, 50], photoZoom = 1, blur = 0, dim = 0, tint, tintOpacity = 0.25, vignette = 0.45, scrim = 0, scrimLow = 0, back, host, hosts = [], front, top, lines, style = 'bold', textY = 330, textX = 500, textRot, textW, frame = true, guides = false}) => (
  <AbsoluteFill style={{background: '#111'}}>
    {photo && <div style={{position: 'absolute', inset: blur ? -blur * 3 : 0, filter: [blur ? `blur(${blur}px)` : '', dim ? `brightness(${1 - dim})` : ''].join(' ') || undefined}}>
      <Photo src={photo} fx={photoFocus[0]} fy={photoFocus[1]} zoom={photoZoom} />
    </div>}
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%">
        <defs>
          <filter id="thumbBlur" x="0" y="0" width="1" height="1"><feGaussianBlur stdDeviation={blur} edgeMode="duplicate" /></filter>
          <radialGradient id="thumbGlow"><stop offset="0" stopColor="currentColor" stopOpacity={0.75} /><stop offset="1" stopColor="currentColor" stopOpacity={0} /></radialGradient>
          <radialGradient id="thumbVig" cx="0.5" cy="0.48" r="0.75"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={vignette} /></radialGradient>
          <linearGradient id="thumbScrim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={scrim} /><stop offset="0.42" stopColor="#000" stopOpacity={0} /></linearGradient>
          <linearGradient id="thumbScrimLow" x1="0" y1="0" x2="0" y2="1"><stop offset="0.45" stopColor="#000" stopOpacity={0} /><stop offset="0.8" stopColor="#000" stopOpacity={scrimLow} /></linearGradient>
        </defs>
        {bg && <g filter={blur ? 'url(#thumbBlur)' : undefined}>{bg}</g>}
        {bg && dim > 0 && <rect width={1080} height={1920} fill="#000" opacity={dim} />}
        {tint && <rect width={1080} height={1920} fill={tint} opacity={tintOpacity} />}
        {vignette > 0 && <rect width={1080} height={1920} fill="url(#thumbVig)" />}
        {scrim > 0 && <rect width={1080} height={1920} fill="url(#thumbScrim)" />}
        {scrimLow > 0 && <rect width={1080} height={1920} fill="url(#thumbScrimLow)" />}
        {back}
        {[...hosts, ...(host ? [host] : [])].map((h, i) => <Host key={i} {...h} />)}
        {front}
        {lines.length > 0 && <Headline lines={lines} style={style} y={textY} cx={textX} rot={textRot ?? (style === 'serif' ? 0 : -3)} maxW={textW ?? 840} />}
        {top}
        {frame && style === 'bold' && <rect x={8} y={8} width={1064} height={1904} fill="none" stroke={INK} strokeWidth={16} />}
        {guides && <g fill="none" strokeWidth={4} strokeDasharray="20 14">
          <rect x={2} y={SAFE.y0} width={1076} height={SAFE.y1 - SAFE.y0} stroke="#0f0" />
          <line x1={0} y1={1620} x2={1080} y2={1620} stroke="#f0f" /><line x1={940} y1={0} x2={940} y2={1920} stroke="#f0f" />
        </g>}
      </svg>
    </AbsoluteFill>
  </AbsoluteFill>
);
