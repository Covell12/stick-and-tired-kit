import React from 'react';
import {Audio, Sequence, staticFile, useVideoConfig} from 'remotion';
import {clamp, eback, ein, eout, lerp, pop, rnd, seg, Timing} from './anim';
import {INK} from './Stickman';

export const C = {paper: '#fbf6ea', red: '#e23e3e', green: '#26a05a', yel: '#ffc93c', blue: '#4682eb', grey: '#8a8a8a'};
export const FONT = 'Poppins';

export const Txt: React.FC<{x?: number; y?: number; size: number; fill?: string; stroke?: string; sw?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number; rot?: number; scale?: number; opacity?: number; children: React.ReactNode}> =
  ({x = 0, y = 0, size, fill = INK, stroke, sw = 0, anchor = 'middle', weight = 700, rot = 0, scale = 1, opacity = 1, children}) =>
    scale <= 0.01 || opacity <= 0.01 ? null : (
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`} opacity={opacity}>
        <text textAnchor={anchor} fontFamily={FONT} fontWeight={weight} fontSize={size} fill={fill} stroke={stroke} strokeWidth={sw} paintOrder="stroke" strokeLinejoin="round">{children}</text>
      </g>
    );

/** Anything that should pop in at a time: scales 0 -> 1 with overshoot, optional exit. */
export const Pop: React.FC<{t: number; at: number; out?: number; x: number; y: number; rot?: number; d?: number; children: React.ReactNode}> = ({t, at, out, x, y, rot = 0, d = 0.35, children}) => {
  const s = pop(t, at, d) * (out === undefined ? 1 : 1 - ein(seg(t, out, out + 0.2)));
  return s <= 0.01 ? null : <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>{children}</g>;
};

/** Big headline word in sticker style (white outline + ink) */
export const BigWord: React.FC<{size: number; fill?: string; children: React.ReactNode}> = ({size, fill = INK, children}) => {
  const st = {textAnchor: 'middle' as const, fontFamily: FONT, fontWeight: 700, fontSize: size, letterSpacing: size * 0.04, strokeLinejoin: 'round' as const};
  return (
    <g>
      <text {...st} fill="#fff" stroke="#fff" strokeWidth={size * 0.26}>{children}</text>
      <text {...st} fill={fill} stroke={INK} strokeWidth={size * 0.1} paintOrder="stroke">{children}</text>
    </g>
  );
};

export const Pill: React.FC<{text: string; size?: number; fill?: string; color?: string}> = ({text, size = 54, fill = C.yel, color = INK}) => {
  const w = text.length * size * 0.62 + 56;
  return (<g><rect x={-w / 2} y={-size * 0.82} width={w} height={size * 1.4} rx={size * 0.4} fill={fill} stroke={INK} strokeWidth={8} /><Txt size={size} y={size * 0.2} fill={color}>{text}</Txt></g>);
};

export const Calendar: React.FC<{month: string; day: string; flip?: number}> = ({month, day, flip = 1}) => (
  <g transform={`scale(1 ${Math.max(0.04, flip)})`}>
    <rect x={-120} y={-125} width={240} height={250} rx={26} fill="#fff" stroke={INK} strokeWidth={9} />
    <path d="M-120 -50 L-120 -99 Q-120 -125 -94 -125 L94 -125 Q120 -125 120 -99 L120 -50Z" fill={C.red} stroke={INK} strokeWidth={9} />
    {[-62, 62].map((x) => <line key={x} x1={x} y1={-146} x2={x} y2={-108} stroke={INK} strokeWidth={11} strokeLinecap="round" />)}
    <Txt size={50} y={-68} fill="#fff">{month}</Txt>
    <Txt size={day.length > 2 ? 86 : 132} y={92}>{day}</Txt>
  </g>
);

export const Stamp: React.FC<{text: string; color: string; size?: number}> = ({text, color, size = 100}) => {
  const w = text.length * size * 0.66 + 70;
  return (<g><rect x={-w / 2} y={-size * 0.8} width={w} height={size * 1.5} rx={18} fill="none" stroke={color} strokeWidth={13} /><Txt size={size} y={size * 0.32} fill={color}>{text}</Txt></g>);
};
/** scale/alpha for a stamp slamming down at time `at` */
export const slam = (t: number, at: number, d = 0.13) => ({s: lerp(3.2, 1, ein(seg(t, at - d, at))), o: seg(t, at - d, at)});

export const Phone: React.FC<{ring?: boolean; t: number}> = ({ring = false, t}) => {
  const on = ring && (t * 2.2) % 1 < 0.6; const j = on ? Math.sin(t * 60) * 6 : 0;
  return (
    <g transform={`translate(${j} 0) rotate(${-8 + j * 0.8})`}>
      <rect x={-95} y={-180} width={190} height={360} rx={32} fill="#3c4050" stroke={INK} strokeWidth={10} />
      <rect x={-74} y={-146} width={148} height={264} rx={12} fill="#a0e1ff" stroke={INK} strokeWidth={6} />
      <circle cy={146} r={13} fill="none" stroke={INK} strokeWidth={6} />
      <circle cy={-14} r={46} fill={C.green} stroke={INK} strokeWidth={6} />
      <path d="M-20 -28 Q-6 16 24 4" stroke="#fff" strokeWidth={11} fill="none" strokeLinecap="round" />
      {on && [0, 1, 2].map((i) => [-1, 1].map((s) => (
        <path key={`${i}${s}`} d={`M${s * (130 + i * 36)} -150 Q${s * (160 + i * 40)} -200 ${s * (130 + i * 36)} -250`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
      )))}
    </g>
  );
};

// ---------- things the character can hold (designed for Stickman handA / handB / handBUp) ----------
export const Mug: React.FC<{steam?: boolean; t: number}> = ({steam, t}) => (
  <g transform="translate(6 -10)">
    <path d="M26 -30 A22 22 0 0 1 26 14" stroke={INK} strokeWidth={8} fill="none" />
    <rect x={-30} y={-46} width={60} height={70} rx={9} fill={C.blue} stroke={INK} strokeWidth={7} />
    {steam && [0, 1].map((i) => <path key={i} d={`M${-10 + i * 20} -58 Q${-10 + i * 20 + Math.sin(t * 6 + i * 2) * 7} -80 ${-10 + i * 20} -102`} stroke="#b9b9b9" strokeWidth={5} fill="none" strokeLinecap="round" />)}
  </g>
);
export const Magnifier: React.FC = () => (
  <g>
    <line x1={0} y1={0} x2={62} y2={0} stroke={INK} strokeWidth={15} strokeLinecap="round" />
    <circle cx={122} r={60} fill="#bfebff" fillOpacity={0.65} stroke={INK} strokeWidth={11} />
    <path d="M90 -30 A44 44 0 0 1 130 -44" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" />
  </g>
);
export const Popcorn: React.FC = () => (
  <g transform="translate(4 -6)">
    {[[-28, -64], [-6, -76], [18, -68], [32, -60], [4, -58], [-18, -56]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={15} fill="#fff0be" stroke={INK} strokeWidth={4} />)}
    <clipPath id="pc"><path d="M-46 -58L46 -58L33 42L-33 42Z" /></clipPath>
    <path d="M-46 -58L46 -58L33 42L-33 42Z" fill="#fff" />
    {[-36, 0, 36].map((x) => <rect key={x} x={x - 9} y={-62} width={18} height={110} fill={C.red} clipPath="url(#pc)" />)}
    <path d="M-46 -58L46 -58L33 42L-33 42Z" fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  </g>
);
export const Mic: React.FC = () => (
  <g transform="rotate(-90)">
    <line x1={0} y1={0} x2={70} y2={0} stroke={INK} strokeWidth={15} strokeLinecap="round" />
    <circle cx={96} r={30} fill="#555b6e" stroke={INK} strokeWidth={8} />
    <rect x={40} y={-16} width={34} height={32} rx={5} fill={C.red} stroke={INK} strokeWidth={6} />
  </g>
);

// ---------- effects (world coordinates) ----------
export const Particles: React.FC<{t: number; at: number; x: number; y: number; n: number; seed: string; colors: string[]; spread?: [number, number]; speed?: [number, number]; grav?: number; life?: number; size?: number; rect?: boolean}> =
  ({t, at, x, y, n, seed, colors, spread = [0, 360], speed = [300, 800], grav = 1400, life = 0.9, size = 9, rect}) => {
    const u = t - at; if (u < 0 || u > life) return null;
    return (<g opacity={clamp(1.5 * (1 - u / life))}>{Array.from({length: n}).map((_, i) => {
      const a = (rnd(seed + 'a' + i, spread[0], spread[1]) * Math.PI) / 180, v = rnd(seed + 'v' + i, speed[0], speed[1]), sz = size * rnd(seed + 's' + i, 0.6, 1.3);
      const px = x + Math.cos(a) * v * u, py = y + Math.sin(a) * v * u + 0.5 * grav * u * u, col = colors[i % colors.length];
      return rect ? <rect key={i} x={-sz} y={-sz / 2} width={sz * 2} height={sz} fill={col} transform={`translate(${px} ${py}) rotate(${u * 500 + i * 40})`} /> : <circle key={i} cx={px} cy={py} r={sz} fill={col} />;
    })}</g>);
  };
export const Confetti: React.FC<{t: number; at: number; x: number; y: number; n?: number; seed?: string}> = ({t, at, x, y, n = 70, seed = 'c'}) =>
  <Particles t={t} at={at} x={x} y={y} n={n} seed={seed} colors={[C.red, C.yel, C.blue, C.green]} spread={[-165, -15]} speed={[600, 1700]} grav={1900} life={1.6} size={15} rect />;
export const Dust: React.FC<{t: number; at: number; x: number; y: number; dir?: number}> = ({t, at, x, y, dir = 1}) => {
  const u = t - at; if (u < 0 || u > 0.6) return null;
  return (<g opacity={1 - u / 0.6}>{[0, 1, 2, 3].map((i) => <circle key={i} cx={x - dir * (30 + i * 40 + u * 190)} cy={y - 18 - i * 14 - u * 60 * ((i % 2) + 1)} r={14 + i * 5 + u * 28} fill="#fff" fillOpacity={0.7} stroke={INK} strokeWidth={6} />)}</g>);
};
/** star-shaped burst behind something that just slammed in */
export const Burst: React.FC<{t: number; at: number; x: number; y: number; r?: number; color?: string}> = ({t, at, x, y, r = 420, color = C.yel}) => {
  const u = t - at; if (u < 0 || u > 0.45) return null;
  const k = eout(u / 0.25), n = 16;
  const pts = Array.from({length: n * 2}).map((_, i) => { const a = (i * Math.PI) / n, rr = (i % 2 ? 0.62 : 1) * r * k; return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`; }).join(' ');
  return <polygon points={pts} fill={color} stroke={INK} strokeWidth={8} strokeLinejoin="round" opacity={clamp(2.2 * (1 - u / 0.45))} />;
};
export const SpeedLines: React.FC<{t: number; a: number; b: number; y0: number; y1: number}> = ({t, a, b, y0, y1}) => {
  if (t < a || t > b) return null;
  const f = Math.floor(t * 15);
  return (<g opacity={0.55}>{Array.from({length: 9}).map((_, i) => { const y = rnd(`sl${f}${i}y`, y0, y1), x = rnd(`sl${f}${i}x`, 0, 900), w = rnd(`sl${f}${i}w`, 120, 380); return <line key={i} x1={x} y1={y} x2={x + w} y2={y} stroke="#fff" strokeWidth={7} strokeLinecap="round" />; })}</g>);
};
export const Stars: React.FC<{t: number; x: number; y: number}> = ({t, x, y}) => (
  <g>{[0, 1, 2].map((i) => {
    const a = t * 5 + i * 2.09, sx = x + Math.cos(a) * 105, sy = y + Math.sin(a) * 26;
    const pts = Array.from({length: 10}).map((_, k) => { const r = k % 2 ? 11 : 25, an = (k * Math.PI) / 5 + t * 3; return `${sx + Math.cos(an) * r},${sy + Math.sin(an) * r}`; }).join(' ');
    return <polygon key={i} points={pts} fill={C.yel} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
  })}</g>
);
export const Questions: React.FC<{t: number; times: number[]; x: number; y: number}> = ({t, times, x, y}) => (
  <g>{times.map((tt, i) => { const u = t - tt; if (u < 0 || u > 1.3) return null;
    return <Txt key={i} x={x - 70 + i * 60 + 18 * Math.sin(u * 6 + i)} y={y - u * 150} size={130} fill={C.red} stroke="#fff" sw={18} rot={-15 + i * 12} scale={pop(t, tt, 0.25)} opacity={1.6 * (1 - u / 1.3)}>?</Txt>; })}</g>
);
/** full-screen colour swipe that hides a cut between sets; put the cut at `at` */
export const Wipe: React.FC<{t: number; at: number; color?: string}> = ({t, at, color = C.yel}) => {
  const u = seg(t, at - 0.17, at + 0.17); if (u <= 0 || u >= 1) return null;
  const x = lerp(-1500, 1500, u);
  return (<g><polygon points={`${x - 400},-20 ${x + 1300},-20 ${x + 1100},1940 ${x - 600},1940`} fill={color} /><polygon points={`${x - 560},-20 ${x - 440},-20 ${x - 640},1940 ${x - 760},1940`} fill={INK} /></g>);
};

// ---------- captions ----------
type Chunk = {words: {w: string; t0: number; t1: number}[]; t0: number; t1: number};
export const captionChunks = (tm: Timing, maxWords = 3, maxChars = 16): Chunk[] => {
  const out: Chunk[] = [];
  for (const s of tm.sentences) {
    let cur: Chunk['words'] = [];
    const flush = () => { if (cur.length) out.push({words: cur, t0: cur[0].t0, t1: cur[cur.length - 1].t1}); cur = []; };
    for (const w of s.words) {
      if (cur.length && (cur.length >= maxWords || cur.map((x) => x.w).join(' ').length + w.w.length > maxChars)) flush();
      cur.push(w);
      if (/[.,?!:;]$/.test(w.w)) flush();
    }
    flush();
  }
  out.forEach((c, i) => { const nx = out[i + 1]; c.t1 = nx && nx.t0 - c.t1 < 0.35 ? nx.t0 : c.t1 + 0.2; });
  return out;
};
export const Captions: React.FC<{t: number; chunks: Chunk[]; y?: number; size?: number}> = ({t, chunks, y = 1520, size = 86}) => {
  const c = chunks.find((k) => t >= k.t0 - 0.03 && t < k.t1); if (!c) return null;
  const s = 0.8 + 0.2 * eback(seg(t, c.t0 - 0.03, c.t0 + 0.12));
  const clean = (w: string) => w.replace(/[.,:;]$/g, '').toUpperCase();
  const spans = (stroke: boolean) => c.words.map((w, i) => <tspan key={i} fill={stroke ? INK : t >= w.t0 ? C.yel : '#fff'}>{(i ? ' ' : '') + clean(w.w)}</tspan>);
  return (
    <g transform={`translate(540 ${y}) scale(${s})`}>
      <text textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={size} stroke={INK} strokeWidth={26} strokeLinejoin="round" style={{whiteSpace: 'pre'}}>{spans(true)}</text>
      <text textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={size} style={{whiteSpace: 'pre'}}>{spans(false)}</text>
    </g>
  );
};

// ---------- camera + sound ----------
/** impacts: [time, strength] pairs -> screen shake offset */
export const shake = (t: number, impacts: [number, number][]) => {
  let dx = 0, dy = 0;
  for (const [t0, amp] of impacts) { const u = t - t0; if (u >= 0 && u < 0.4) { const k = amp * (1 - u / 0.4) ** 2, f = Math.floor(t * 30); dx += rnd(`shx${f}${t0}`, -k, k); dy += rnd(`shy${f}${t0}`, -k, k); } }
  return [dx, dy];
};
/** z = zoom, (cx, cy) = world point shown at the middle of the screen */
export const camTransform = (z: number, cx: number, cy: number, sh: number[] = [0, 0]) => {
  // 4% overscan leaves room for shake; the view is kept inside the 1080x1920 set so nothing empty ever shows
  const Z = z * 1.04, sx = clamp(sh[0], -20, 20), sy = clamp(sh[1], -34, 34);
  const x = clamp(cx, 540 / z, 1080 - 540 / z), y = clamp(cy, 960 / z, 1920 - 960 / z);
  return `translate(${540 + sx} ${960 + sy}) scale(${Z}) translate(${-x} ${-y})`;
};

export const Sfx: React.FC<{name: string; at: number; vol?: number}> = ({name, at, vol = 0.5}) => {
  const {fps} = useVideoConfig();
  return <Sequence from={Math.max(0, Math.round(at * fps))} layout="none"><Audio src={staticFile(/\.(ogg|wav|mp3)$/.test(name) ? `sfx/${name}` : `sfx/${name}.wav`)} volume={vol} /></Sequence>;
};

// ---------- more props ----------
/** Zs drifting up from a sleeping head at (x, y), starting at time `at` */
export const Zzz: React.FC<{t: number; at: number; x: number; y: number}> = ({t, at, x, y}) => {
  if (t < at) return null;
  return (<g>{[0, 1, 2].map((i) => { const u = ((t - at) / 1.8 + i / 3) % 1;
    return <Txt key={i} x={x + 40 + u * 150 + 22 * Math.sin(u * 7 + i)} y={y - 40 - u * 300} size={60 + u * 80} fill="#fff" stroke={INK} sw={14} rot={-12 + u * 20} opacity={clamp(4 * u) * clamp(3 * (1 - u))}>Z</Txt>; })}</g>);
};
/** speech bubble centred on (0,0); tail points down-left (side = -1) or down-right (side = 1) */
export const SpeechBubble: React.FC<{w: number; h: number; side?: number; fill?: string; children?: React.ReactNode}> = ({w, h, side = -1, fill = '#fff', children}) => (
  <g>
    <path d={`M${-w / 2 + 40} ${-h / 2} H${w / 2 - 40} Q${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + 40} V${h / 2 - 40} Q${w / 2} ${h / 2} ${w / 2 - 40} ${h / 2} H${side * w * 0.12 + 46} L${side * w * 0.3} ${h / 2 + 70} L${side * w * 0.12 - 46} ${h / 2} H${-w / 2 + 40} Q${-w / 2} ${h / 2} ${-w / 2} ${h / 2 - 40} V${-h / 2 + 40} Q${-w / 2} ${-h / 2} ${-w / 2 + 40} ${-h / 2}Z`}
      fill={fill} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    {children}
  </g>
);
/** line chart in a w x h box centred on (0,0). values 0..1 (0 = bottom). progress 0..1 draws it left to right. */
export const LineChart: React.FC<{w: number; h: number; values: number[]; progress?: number; color?: string}> = ({w, h, values, progress = 1, color = C.green}) => {
  const n = values.length, upto = clamp(progress) * (n - 1);
  const pt = (i: number) => { const a = Math.floor(i), f = i - a, v = lerp(values[a], values[Math.min(n - 1, a + 1)], f); return [-w / 2 + (i / (n - 1)) * w, h / 2 - v * h]; };
  const pts = [...Array.from({length: Math.floor(upto) + 1}).map((_, i) => pt(i)), pt(upto)];
  const end = pts[pts.length - 1];
  return (
    <g>
      {[0, 1, 2, 3].map((i) => <line key={i} x1={-w / 2} y1={-h / 2 + (i * h) / 3} x2={w / 2} y2={-h / 2 + (i * h) / 3} stroke="#d5d5d5" strokeWidth={4} />)}
      <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={20} strokeLinejoin="round" strokeLinecap="round" />
      <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={11} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={end[0]} cy={end[1]} r={16} fill={color} stroke={INK} strokeWidth={6} />
    </g>
  );
};
/** arrow from (0,0) pointing along +x, length len */
export const Arrow: React.FC<{len: number; color?: string}> = ({len, color = C.red}) => (
  <path d={`M0 -14 H${len - 50} V-38 L${len} 0 L${len - 50} 38 V14 H0Z`} fill={color} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
);

// ---------- things that keep moving (added Nov 30, 2026) ----------
/** Keeps whatever is inside gently alive: bobs and tilts for as long as it is on screen. Wrap stickers, pills and held text in it.
 *  amp px up/down, rot degrees, seed = any number so neighbours do not move in step. */
export const Float: React.FC<{t: number; seed?: number; amp?: number; rot?: number; children: React.ReactNode}> = ({t, seed = 0, amp = 7, rot = 1.2, children}) => (
  <g transform={`translate(${(amp * 0.5 * Math.sin(t * 1.3 + seed * 2.1)).toFixed(2)} ${(amp * Math.sin(t * 2.1 + seed)).toFixed(2)}) rotate(${(rot * Math.sin(t * 1.7 + seed * 1.3)).toFixed(2)})`}>{children}</g>
);
/** A number that counts from `from` to `to` between times a and b, in sticker lettering. fmt turns the number into text. */
export const CountUp: React.FC<{t: number; a: number; b: number; from?: number; to: number; size: number; fill?: string; fmt?: (n: number) => string}> = ({t, a, b, from = 0, to, size, fill = INK, fmt = (n) => String(Math.round(n))}) => (
  <BigWord size={size * (1 + 0.12 * pop(t, b, 0.3) * (t >= b ? 1 - seg(t, b, b + 0.3) : 0))} fill={fill}>{fmt(lerp(from, to, eout(seg(t, a, b))))}</BigWord>
);
/** A bar that fills from 0 to p (0..1). Animate p yourself, e.g. p={0.7 * seg(t, a, b)}. Origin = left end, vertical middle. */
export const Meter: React.FC<{w: number; h?: number; p: number; color?: string; label?: string}> = ({w, h = 50, p, color = C.red, label}) => (
  <g>
    {label && <Txt x={0} y={-h / 2 - 12} size={28} anchor="start">{label}</Txt>}
    <rect y={-h / 2} width={w} height={h} rx={h / 2} fill="#fff" stroke={INK} strokeWidth={6} />
    <rect x={5} y={-h / 2 + 5} width={Math.max(h - 10, (w - 10) * clamp(p))} height={h - 10} rx={h / 2 - 5} fill={color} />
  </g>
);
/** Soft pool of light behind the host so he stays readable on a dark set. Draw it after the set and before the Stickman: <Spotlight x={p.px} /> */
export const Spotlight: React.FC<{x: number; ground?: number; strength?: number}> = ({x, ground = 1400, strength = 0.3}) => (
  <g>
    <defs><radialGradient id="spotG"><stop offset="0" stopColor="#fff" stopOpacity={strength} /><stop offset="0.6" stopColor="#fff" stopOpacity={strength * 0.45} /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient></defs>
    <ellipse cx={x} cy={ground - 380} rx={330} ry={560} fill="url(#spotG)" /><ellipse cx={x} cy={ground + 6} rx={260} ry={44} fill="url(#spotG)" />
  </g>
);
/** Computer chip, about 200 px wide, origin at its centre */
export const Chip: React.FC<{color?: string; label?: string}> = ({color = C.green, label}) => (
  <g>
    {[-60, -20, 20, 60].map((k) => <g key={k}><rect x={k - 7} y={-112} width={14} height={224} fill="#c9a227" stroke={INK} strokeWidth={4} /><rect x={-112} y={k - 7} width={224} height={14} fill="#c9a227" stroke={INK} strokeWidth={4} /></g>)}
    <rect x={-90} y={-90} width={180} height={180} rx={16} fill={color} stroke={INK} strokeWidth={8} />
    <rect x={-52} y={-52} width={104} height={104} rx={8} fill="#1a2032" stroke={INK} strokeWidth={5} />
    {label && <Txt y={12} size={34} fill="#fff">{label}</Txt>}
  </g>
);

// ---------- chipmaking (added by chip-explainer) ----------
/** Silicon wafer, origin at its centre, radius r. tilt squashes it (1 = face on, 0.3 = lying flat seen from the side).
 *  coat 0..1 spreads a layer of resist from the middle (colour coatColor); printed 0..1 reveals the chip pattern; cut = gaps sawn between the dies;
 *  bad = indexes of dies marked as failed (red); shine = 0..1 position of a light sweep (polish); spin = rotation in degrees. */
export const Wafer: React.FC<{r?: number; tilt?: number; coat?: number; coatColor?: string; printed?: number; cut?: number; bad?: number[]; shine?: number; spin?: number; id?: string}> =
  ({r = 150, tilt = 1, coat = 0, coatColor = '#d9822b', printed = 1, cut = 0, bad = [], shine = -1, spin = 0, id = 'w'}) => {
    const n = 7, d = (2 * r * 0.84) / n, g = cut * d * 0.16;
    const dies: [number, number, number][] = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = -r * 0.84 + i * d, y = -r * 0.84 + j * d, cx = x + d / 2, cy = y + d / 2; if (Math.hypot(Math.abs(cx) + d / 2, Math.abs(cy) + d / 2) < r * 0.97) dies.push([x, y, i * n + j]); }
    return (
      <g transform={`scale(1 ${tilt}) rotate(${spin})`}>
        <defs><clipPath id={`wc-${id}`}><circle r={r - 4} /></clipPath><linearGradient id={`wg-${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e6e9f0" /><stop offset="0.5" stopColor="#b9bfcc" /><stop offset="1" stopColor="#d7dbe4" /></linearGradient></defs>
        <circle r={r} fill={`url(#wg-${id})`} stroke={INK} strokeWidth={8} />
        <g clipPath={`url(#wc-${id})`}>
          {dies.map(([x, y, k], i) => <rect key={k} x={x + g} y={y + g} width={d - 2 * g} height={d - 2 * g} rx={3} fill={bad.includes(i) ? C.red : ['#8f9ad8', '#a98fd8', '#8fc3d8'][(k * 7) % 3]} stroke={INK} strokeWidth={2.5} opacity={i < dies.length * printed ? 0.9 : 0} />)}
          {coat > 0 && <circle r={r * coat} fill={coatColor} opacity={0.75} />}
          {shine >= 0 && <rect x={-r * 1.4 + shine * r * 2.8} y={-r * 1.2} width={r * 0.35} height={r * 2.4} fill="#fff" opacity={0.6} transform="rotate(25)" />}
        </g>
        <path d={`M-14 ${r - 1} L0 ${r - 14} L14 ${r - 1}`} fill={C.paper} stroke={INK} strokeWidth={5} />
      </g>
    );
  };
/** Single-crystal silicon ingot hanging from its seed rod: origin at the top of the rod, the crystal grows down to `len` px long (w wide). */
export const Ingot: React.FC<{len: number; w?: number}> = ({len, w = 120}) => {
  const sh = Math.min(len, 60), body = Math.max(0, len - sh);
  return (
    <g stroke={INK} strokeLinejoin="round">
      <rect x={-6} y={-90} width={12} height={92} fill="#8a8f9c" strokeWidth={4} />
      {len > 2 && <path d={`M-8 0 L${-w / 2} ${sh} V${sh + body} Q0 ${sh + body + 26} ${w / 2} ${sh + body} V${sh} L8 0Z`} fill="#9aa1b0" strokeWidth={7} />}
      {len > 2 && <path d={`M${-w / 2 + 18} ${sh + 6} V${sh + body - 6}`} stroke="#e6eaf2" strokeWidth={9} strokeLinecap="round" fill="none" />}
      {len > 2 && <path d={`M${w / 2 - 22} ${sh + 10} V${sh + body - 10}`} stroke="#6c7383" strokeWidth={7} strokeLinecap="round" fill="none" />}
    </g>
  );
};
/** A beam of light from a slit at (0,0) widening downwards to w1 at depth h. color = '#b46cff' for extreme ultraviolet; a = 0..1 strength. */
export const LightBeam: React.FC<{w0?: number; w1: number; h: number; color?: string; a?: number; t?: number; id?: string}> = ({w0 = 30, w1, h, color = '#b46cff', a = 1, t = 0, id = 'lb'}) => (
  <g opacity={a * (0.85 + 0.15 * Math.sin(t * 40))}>
    <defs><linearGradient id={`lbg-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.95} /><stop offset="0.25" stopColor={color} stopOpacity={0.8} /><stop offset="1" stopColor={color} stopOpacity={0.35} /></linearGradient></defs>
    <polygon points={`${-w0 / 2},0 ${w0 / 2},0 ${w1 / 2},${h} ${-w1 / 2},${h}`} fill={`url(#lbg-${id})`} />
    <line x1={0} y1={0} x2={0} y2={h} stroke="#fff" strokeWidth={6} opacity={0.7} />
  </g>
);
/** Pile of sand, origin at the middle of its base, w wide. */
export const SandPile: React.FC<{w?: number}> = ({w = 260}) => (
  <g>
    <path d={`M${-w / 2} 0 Q${-w * 0.3} ${-w * 0.08} ${-w * 0.12} ${-w * 0.36} Q0 ${-w * 0.46} ${w * 0.12} ${-w * 0.36} Q${w * 0.3} ${-w * 0.08} ${w / 2} 0Z`} fill="#f0cf82" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {Array.from({length: 18}).map((_, i) => <circle key={i} cx={rnd('sp' + i, -w * 0.32, w * 0.32)} cy={-rnd('sq' + i, 0.03, 0.3) * w * (1 - Math.abs(rnd('sp' + i, -0.6, 0.6)))} r={3} fill="#b8924a" />)}
  </g>
);
