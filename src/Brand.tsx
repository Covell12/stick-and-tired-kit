import React from 'react';
import {AbsoluteFill} from 'remotion';
import {DEF, Pose, rnd} from './kit/anim';
import {BigWord, C, Mic, Txt} from './kit/props';
import {Face, Hat, INK, Stickman} from './kit/Stickman';

/**
 * Channel branding stills. The channel name is not fixed: every graphic that can show a name takes a `name` prop
 * ('' = no name, the layout still has to look finished).
 */
const HAT = '#2447d6', GOLD = '#f5c236';

// ---------- shared bits ----------
const MOODS: Record<string, Partial<Pose>> = {
  smile: {face: 0, tilt: 0.06, mo: 0.6, smile: 1.6},
  grin: {face: 0, tilt: 0.06, smile: 2.1},
  wink: {face: 0, tilt: -0.1, wink: 1, smile: 1.9},
  shock: {face: 0, tilt: 0.04, eo: 1.8, mo: 1, brow: 1},
  hmm: {face: 0.15, tilt: -0.12, brow: -1, smile: -0.6, lx: 0.6},
};
/** how far the hat hops up for a pose (same rule as in Stickman) */
const hatLift = (p: Partial<Pose>) => Math.max(0, (p.eo ?? 1) - 1.45) * 70;
/** ground y that puts the very top of the hat at `top` */
const groundForHatTop = (top: number, scale: number, p: Partial<Pose>) => top + (492 + hatLift(p)) * scale;

const SunRays: React.FC<{cx: number; cy: number; color: string; n?: number; len?: number; half?: number; rot?: number}> = ({cx, cy, color, n = 12, len = 3200, half = 0.13, rot = 0}) => (
  <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
    {Array.from({length: n}).map((_, i) => <polygon key={i} points={`0,0 ${-len * half},${-len} ${len * half},${-len}`} fill={color} transform={`rotate(${(i * 360) / n})`} />)}
  </g>
);
const Star: React.FC<{x: number; y: number; r: number; fill?: string; rot?: number; sw?: number}> = ({x, y, r, fill = C.yel, rot = 0, sw = 6}) => {
  const pts = Array.from({length: 10}).map((_, k) => { const rr = k % 2 ? r * 0.46 : r, a = (k * Math.PI) / 5 - Math.PI / 2; return `${Math.cos(a) * rr},${Math.sin(a) * rr}`; }).join(' ');
  return <polygon points={pts} fill={fill} stroke={INK} strokeWidth={sw} strokeLinejoin="round" transform={`translate(${x} ${y}) rotate(${rot})`} />;
};
const Spark: React.FC<{x: number; y: number; r: number; fill?: string}> = ({x, y, r, fill = '#fff'}) => (
  <path d={`M0 ${-r} Q${r * 0.14} ${-r * 0.14} ${r} 0 Q${r * 0.14} ${r * 0.14} 0 ${r} Q${-r * 0.14} ${r * 0.14} ${-r} 0 Q${-r * 0.14} ${-r * 0.14} 0 ${-r}Z`} fill={fill} transform={`translate(${x} ${y})`} />
);
/** speech bubble sticker with one big character in it ("!" or "?") */
const Bubble: React.FC<{x: number; y: number; s?: number; ch: string; fill?: string; color?: string; rot?: number; flip?: boolean}> = ({x, y, s = 1, ch, fill = '#fff', color = C.red, rot = 0, flip}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <g transform={flip ? 'scale(-1 1)' : undefined}>
      <path d="M-70 -62 Q-70 -92 -40 -92 L40 -92 Q70 -92 70 -62 L70 8 Q70 38 40 38 L-4 38 L-44 78 L-36 38 L-40 38 Q-70 38 -70 8Z" fill={fill} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    </g>
    <Txt size={104} y={12} fill={color}>{ch}</Txt>
  </g>
);
const Burst: React.FC<{x: number; y: number; r: number; n?: number; fill?: string; rot?: number; sw?: number}> = ({x, y, r, n = 14, fill = C.yel, rot = 0, sw = 8}) => {
  const pts = Array.from({length: n * 2}).map((_, i) => { const a = (i * Math.PI) / n, rr = (i % 2 ? 0.72 : 1) * r; return `${Math.cos(a) * rr},${Math.sin(a) * rr}`; }).join(' ');
  return <polygon points={pts} fill={fill} stroke={INK} strokeWidth={sw} strokeLinejoin="round" transform={`translate(${x} ${y}) rotate(${rot})`} />;
};
const Cloud: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" stroke={INK} strokeWidth={6 / s} strokeLinejoin="round"
    d="M-110 30 Q-140 30 -135 0 Q-130 -30 -95 -25 Q-85 -70 -35 -62 Q-5 -100 45 -72 Q95 -80 105 -35 Q145 -30 138 5 Q135 30 105 30Z" />
);
/** rough width of sticker lettering (Poppins Bold caps + BigWord letter spacing), in px */
const wordW = (s: string, size: number) => {
  let em = 0;
  for (const ch of s) em += ch === ' ' ? 0.3 : /[!'.,:;I1]/.test(ch) ? 0.34 : /[MW]/.test(ch) ? 0.9 : /[a-z]/.test(ch) ? 0.6 : 0.72;
  return (em + s.length * 0.04) * size;
};
/** biggest font size (up to max) that keeps the word inside maxW, outline included */
const fitSize = (s: string, maxW: number, max: number) => Math.min(max, max * (maxW / (wordW(s, max) + max * 0.26)));

// ---------- 1. channel icon (1024x1024, cropped to a circle by YouTube) ----------
const ICONS: Record<string, {mood: string; scale: number; arms?: Partial<Pose>}> = {
  blue: {mood: 'grin', scale: 3.15, arms: {a1: -0.8, a2: -0.6, b1: 0.8, b2: 0.6}},
  yellow: {mood: 'wink', scale: 3.3, arms: {a1: -0.8, a2: -0.6, b1: 0.8, b2: 0.6}},
  red: {mood: 'shock', scale: 3.0, arms: {a1: -1.0, a2: -3.3, b1: 1.0, b2: 3.3}},
};
export const brandIconIds = Object.keys(ICONS);
export const BrandIcon: React.FC<{variant: string}> = ({variant}) => {
  const v = ICONS[variant] ?? ICONS.blue;
  const pose = {...MOODS[v.mood], ...v.arms};
  // hat top .. bow tie bottom is 230 units tall (+ hat hop); centre that block on the canvas
  const block = 230 + hatLift(pose);
  const ground = groundForHatTop(512 - (block * v.scale) / 2, v.scale, pose);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1024 1024" width="100%" height="100%">
        {variant === 'blue' && (
          <g>
            <rect width={1024} height={1024} fill={HAT} />
            <circle cx={512} cy={512} r={452} fill="#8fc1ff" />
            <clipPath id="icoDisk"><circle cx={512} cy={512} r={452} /></clipPath>
            <g clipPath="url(#icoDisk)"><SunRays cx={512} cy={512} color="#a9d0ff" len={900} /></g>
            <circle cx={512} cy={512} r={452} fill="none" stroke={INK} strokeWidth={50} />
            <circle cx={512} cy={512} r={452} fill="none" stroke={GOLD} strokeWidth={30} />
          </g>
        )}
        {variant === 'yellow' && (
          <g>
            <rect width={1024} height={1024} fill={C.yel} />
            <SunRays cx={512} cy={512} color="#ffdb70" len={900} />
            <Spark x={196} y={330} r={46} /><Spark x={840} y={280} r={34} /><Spark x={822} y={700} r={26} />
          </g>
        )}
        {variant === 'red' && (
          <g>
            <rect width={1024} height={1024} fill={C.red} />
            <SunRays cx={512} cy={512} color="#ee5f55" len={900} n={16} half={0.1} />
            <Burst x={512} y={500} r={418} n={16} fill={C.yel} sw={12} />
          </g>
        )}
        <Stickman p={{...DEF, ...pose, px: 512} as Pose} t={0} ground={ground} scale={v.scale} shadow={false} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 3. watermark / head mark (transparent background) ----------
/** Just the head with the hat, with a white sticker edge so it reads on dark and light video. Drawn in a 600 box, scales to any square. */
export const BrandMark: React.FC<{mood?: string}> = ({mood = 'grin'}) => {
  const pose = {...DEF, ...MOODS[mood], tilt: 0} as Pose;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 600 600" width="100%" height="100%">
        <defs>
          <filter id="markEdge" x="-20%" y="-20%" width="140%" height="140%">
            <feMorphology in="SourceAlpha" operator="dilate" radius={7} result="fat" />
            <feFlood floodColor="#fff" /><feComposite in2="fat" operator="in" result="edge" />
            <feMerge><feMergeNode in="edge" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g transform="translate(298 368) scale(2.5)" filter="url(#markEdge)">
          <circle r={66} fill="#fff" stroke={INK} strokeWidth={12} />
          <Face p={pose} mouth={0} />
          <Hat />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 2. channel banner (2560x1440; only the centred 1546x423 strip is shown everywhere) ----------
const BW = 2560, BH = 1440;
const SAFE = {x0: 507, x1: 2053, y0: 509, y1: 931};
const BannerName: React.FC<{name: string; cx: number; base: number; maxW: number; fill: string; rot?: number}> = ({name, cx, base, maxW, fill, rot = -2}) => {
  const size = fitSize(name, maxW, 176);
  return <g transform={`translate(${cx} ${base - (176 - size) * 0.3}) rotate(${rot})`}><BigWord size={size} fill={fill}>{name}</BigWord></g>;
};

const StudioBack: React.FC = () => {
  const land = (x: number, y: number) => [[420, 420, 330, 150], [330, 700, 150, 150], [1230, 330, 360, 130], [1380, 610, 190, 170], [1900, 380, 330, 170], [2200, 720, 150, 80], [760, 250, 120, 60]]
    .some(([cx, cy, rx, ry]) => Math.hypot((x - cx) / rx, (y - cy) / ry) < 1);
  return (
    <g>
      <defs>
        <linearGradient id="bWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#16205a" /><stop offset="1" stopColor="#3550c8" /></linearGradient>
        <linearGradient id="bFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#232c6a" /><stop offset="1" stopColor="#0e1330" /></linearGradient>
      </defs>
      <rect width={BW} height={BH} fill="url(#bWall)" />
      {Array.from({length: 62 * 20}).map((_, i) => { const x = 40 + (i % 62) * 41, y = 110 + Math.floor(i / 62) * 38; return land(x, y) ? <circle key={i} cx={x} cy={y} r={8} fill="#7f96ff" opacity={0.45} /> : null; })}
      {[[300, 1], [BW - 300, -1]].map(([x, d], i) => <polygon key={i} points={`${x - 60},0 ${x + 60},0 ${x + d * 760},1180 ${x + d * 330},1180`} fill="#fff" opacity={0.06} />)}
      {[300, 900, 1660, BW - 300].map((x, i) => (
        <g key={i} transform={`translate(${x} 0)`}>
          <rect x={-10} y={0} width={20} height={64} fill="#2b2f3f" stroke={INK} strokeWidth={6} />
          <polygon points="-46,60 46,60 70,138 -70,138" fill="#454a5f" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <ellipse cy={140} rx={64} ry={13} fill="#fff7c9" stroke={INK} strokeWidth={6} />
        </g>
      ))}
    </g>
  );
};
/** wall monitor with a little chart, purely decorative */
const Monitor: React.FC<{x: number; y: number; kind: 'bars' | 'line'}> = ({x, y, kind}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-176} y={-126} width={352} height={252} rx={22} fill="#0d1022" stroke={INK} strokeWidth={9} />
    <rect x={-154} y={-104} width={308} height={208} rx={8} fill={C.paper} stroke={INK} strokeWidth={5} />
    {kind === 'bars' ? (
      <g>{[60, 96, 76, 140, 168].map((h, i) => <rect key={i} x={-126 + i * 52} y={84 - h} width={38} height={h} rx={4} fill={[C.blue, C.red, C.yel, C.green, C.blue][i]} stroke={INK} strokeWidth={5} />)}</g>
    ) : (
      <g>
        <path d="M-126 60 L-70 10 L-24 38 L40 -40 L92 -20 L128 -74" fill="none" stroke={C.red} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
        {[[-70, 10], [40, -40], [128, -74]].map(([px, py], i) => <circle key={i} cx={px} cy={py} r={13} fill={C.yel} stroke={INK} strokeWidth={5} />)}
      </g>
    )}
  </g>
);
const Desk: React.FC = () => (
  <g>
    <rect y={1150} width={BW} height={300} fill="url(#bFloor)" />
    <line x1={0} y1={1150} x2={BW} y2={1150} stroke={INK} strokeWidth={9} />
    {Array.from({length: 13}).map((_, i) => <line key={i} x1={1280 + (i - 6) * 170} y1={1150} x2={1280 + (i - 6) * 420} y2={BH} stroke="#fff" strokeWidth={5} opacity={0.08} />)}
    <path d={`M-40 876 Q1280 826 ${BW + 40} 876 L${BW + 40} 1180 Q1280 1140 -40 1180Z`} fill="#c8402f" stroke={INK} strokeWidth={10} />
    <path d={`M-40 876 Q1280 826 ${BW + 40} 876 L${BW + 40} 918 Q1280 868 -40 918Z`} fill="#f2efe6" stroke={INK} strokeWidth={9} />
    <path d={`M120 990 Q1280 948 ${BW - 120} 990 L${BW - 120} 1076 Q1280 1034 120 1076Z`} fill="#111528" stroke={INK} strokeWidth={8} />
    {Array.from({length: 17}).map((_, i) => { const x = 250 + i * 129, y = 1033 - 42 * (1 - ((x - 1280) / 1160) ** 2);
      return i % 2 ? <Star key={i} x={x} y={y} r={20} sw={0} /> : <rect key={i} x={x - 46} y={y - 8} width={92} height={16} rx={8} fill={C.yel} />; })}
  </g>
);

const CityBack: React.FC = () => {
  const side = (x0: number, n: number, seed: string) => Array.from({length: n}).map((_, i) => ({x: x0 + i * 150, w: 150 + rnd(seed + 'w' + i) * 40, h: 250 + rnd(seed + 'h' + i) * 330, fill: [HAT, C.blue, '#3157e0', '#5b93f2'][Math.floor(rnd(seed + 'c' + i) * 4)]}));
  const win = (x: number, top: number, w: number, bottom: number, seed: string) => {
    const cols = Math.max(2, Math.floor(w / 66)), rows = Math.floor((bottom - top - 30) / 84);
    return Array.from({length: cols * rows}).map((_, i) => { const c = i % cols, r = Math.floor(i / cols);
      return <rect key={i} x={x + 20 + c * ((w - 40) / cols) + 6} y={top + 34 + r * 84} width={(w - 40) / cols - 12} height={48} rx={4} fill={rnd(seed + i) > 0.4 ? '#fff3b0' : '#dff1ff'} stroke={INK} strokeWidth={4} />; });
  };
  return (
    <g>
      <rect width={BW} height={BH} fill={C.yel} />
      <SunRays cx={1280} cy={880} color="#ffd96b" n={18} half={0.085} len={2200} />
      <Cloud x={250} y={250} s={1.5} /><Cloud x={2250} y={330} s={1.3} /><Cloud x={1700} y={170} s={1.0} /><Cloud x={880} y={300} s={0.8} />
      {/* far skyline, tone on tone */}
      {Array.from({length: 22}).map((_, i) => <rect key={i} x={i * 120 - 20} y={860 - (70 + rnd('far' + i) * 190)} width={124} height={500} fill="#f5b22a" />)}
      {[...side(-140, 4, 'L'), ...side(2060, 4, 'R')].map((b, i) => (
        <g key={i}><rect x={b.x} y={1300 - b.h - 330} width={b.w} height={b.h + 334} fill={b.fill} stroke={INK} strokeWidth={7} />{win(b.x, 1300 - b.h - 330, b.w, 1290, 's' + i)}</g>
      ))}
    </g>
  );
};
const Rooftop: React.FC = () => (
  <g>
    {/* the wide building he stands on: parapet top at y=868 */}
    <rect x={500} y={900} width={1560} height={420} fill="#3157e0" stroke={INK} strokeWidth={9} />
    {Array.from({length: 11 * 3}).map((_, i) => <rect key={i} x={556 + (i % 11) * 136} y={980 + Math.floor(i / 11) * 108} width={92} height={62} rx={5} fill={rnd('roofw' + i) > 0.4 ? '#fff3b0' : '#dff1ff'} stroke={INK} strokeWidth={5} />)}
    <rect x={470} y={868} width={1620} height={52} rx={10} fill="#f2efe6" stroke={INK} strokeWidth={9} />
    {/* street */}
    <rect y={1300} width={BW} height={40} fill="#e3ddcf" stroke={INK} strokeWidth={7} />
    <rect y={1340} width={BW} height={110} fill="#575c6b" />
    {Array.from({length: 10}).map((_, i) => <rect key={i} x={60 + i * 270} y={1384} width={150} height={16} rx={6} fill="#f3e9b5" />)}
  </g>
);

export const BrandBanner: React.FC<{variant: 'studio' | 'city'; name?: string}> = ({variant, name = ''}) => {
  const studio = variant === 'studio';
  const has = name.trim().length > 0;
  const scale = 1.36, ground = groundForHatTop(SAFE.y0 + 14, scale, {});
  const cx = has ? 726 : 1280;
  const pose: Partial<Pose> = studio
    ? {face: has ? 0.3 : 0, tilt: 0.07, mo: 0.6, smile: 1.6, b1: 1.5, b2: 2.75}
    : {face: has ? 0.3 : 0, tilt: 0.08, smile: 2.1, b1: 1.6, b2: 2.8};
  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${BW} ${BH}`} width="100%" height="100%">
        {studio ? <StudioBack /> : <CityBack />}
        {studio && <><Monitor x={262} y={690} kind="bars" /><Monitor x={BW - 262} y={690} kind="line" /></>}
        {!has && (
          <g>
            <Burst x={1280} y={764} r={236} n={16} fill={studio ? C.yel : '#fff'} sw={9} />
            <Bubble x={900} y={700} s={1.25} ch="!" rot={-8} flip />
            <Bubble x={1660} y={700} s={1.25} ch="?" rot={8} color={C.blue} />
            <Star x={660} y={640} r={46} rot={-12} fill={studio ? C.yel : '#fff'} /><Star x={1910} y={610} r={40} rot={14} fill={studio ? C.yel : '#fff'} />
            <Star x={720} y={800} r={26} rot={10} fill={studio ? '#fff' : C.red} /><Star x={1850} y={790} r={28} rot={-8} fill={studio ? '#fff' : C.red} />
          </g>
        )}
        {has && <Burst x={cx} y={764} r={210} n={14} fill={studio ? C.yel : '#fff'} sw={9} />}
        <Stickman p={{...DEF, ...pose, px: cx} as Pose} t={0} ground={ground} scale={scale} shadow={false} handBUp={studio ? <Mic /> : undefined} />
        {studio ? <Desk /> : <Rooftop />}
        {has && <BannerName name={name} cx={1480} base={792} maxW={1040} fill={studio ? C.yel : C.red} />}
        {has && <><Star x={985} y={585} r={28} rot={-10} fill={studio ? '#fff' : C.red} /><Star x={1960} y={600} r={34} rot={12} fill={studio ? '#fff' : HAT} /></>}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 4. thumbnail template (1280x720) ----------
const THUMB: Record<string, {bg: string; ray: string; word: string; arms: Partial<Pose>; scale: number}> = {
  shock: {bg: C.red, ray: '#ee5f55', word: C.yel, arms: {a1: -1.0, a2: -3.3, b1: 1.0, b2: 3.3}, scale: 2.0},
  smile: {bg: C.blue, ray: '#5e94f0', word: C.yel, arms: {b1: 1.6, b2: 2.8, a1: -0.45, a2: -0.2}, scale: 2.1},
  wink: {bg: C.green, ray: '#3bb56e', word: C.yel, arms: {b1: 1.2, b2: 2.6, a1: -0.4, a2: 0.2}, scale: 2.1},
  hmm: {bg: '#7a4fd6', ray: '#8c64e0', word: C.yel, arms: {b1: 0.9, b2: 2.9, a1: -0.5, a2: 0.9}, scale: 2.1},
};
/** split a 2-4 word headline into two balanced lines */
const twoLines = (h: string): string[] => {
  const w = h.trim().split(/\s+/);
  if (w.length < 2) return w;
  let best = 1, bestD = 1e9;
  for (let k = 1; k < w.length; k++) { const d = Math.abs(w.slice(0, k).join(' ').length - w.slice(k).join(' ').length); if (d < bestD) { bestD = d; best = k; } }
  return [w.slice(0, best).join(' '), w.slice(best).join(' ')];
};
export const BrandThumb: React.FC<{headline: string; mood?: string; side?: 'left' | 'right'}> = ({headline, mood = 'shock', side = 'left'}) => {
  const m = THUMB[mood] ?? THUMB.shock;
  const pose = {...(mood === 'smile' ? MOODS.grin : MOODS[mood] ?? MOODS.shock), ...m.arms};
  const left = side === 'left';
  const px = left ? 300 : 980, tx = left ? 905 : 375;
  const ground = groundForHatTop(42, m.scale, pose);
  const lines = twoLines(headline.toUpperCase());
  const size = Math.min(...lines.map((l) => fitSize(l, 660, 250)));
  const lh = size * 1.12, y0 = 360 - ((lines.length - 1) * lh) / 2 + size * 0.34;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <rect width={1280} height={720} fill={m.bg} />
        <SunRays cx={px} cy={330} color={m.ray} n={16} half={0.1} len={1700} />
        <Burst x={px} y={groundForHatTop(42, m.scale, pose) - 365 * m.scale} r={270} n={16} fill={mood === 'shock' ? C.yel : '#fff'} sw={9} />
        <Stickman p={{...DEF, ...pose, face: (pose.face ?? 0) + (left ? 0.2 : -0.2), px} as Pose} t={0} ground={ground} scale={m.scale} shadow={false} />
        <g transform={`translate(${tx} 0) rotate(-4 0 360)`}>
          {lines.map((l, i) => <g key={i} transform={`translate(0 ${y0 + i * lh})`}><BigWord size={size} fill={i === 0 ? m.word : '#fff'}>{l}</BigWord></g>)}
        </g>
        <rect x={6} y={6} width={1268} height={708} fill="none" stroke={INK} strokeWidth={12} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 5. end card for Shorts (1080x1920) ----------
export const BrandEndCard: React.FC<{name?: string}> = ({name = ''}) => {
  const has = name.trim().length > 0;
  const scale = 2.05, floor = 1560, ground = 1640;
  const pose: Partial<Pose> = {...MOODS.grin, tilt: 0.08, b1: 1.6, b2: 2.8, a1: -0.45, a2: -0.2};
  const subY = has ? 590 : 520;
  const nameSize = has ? fitSize(name, 900, 120) : 0;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%">
        <rect width={1080} height={1920} fill={C.blue} />
        <SunRays cx={540} cy={1000} color="#5e94f0" n={14} half={0.11} len={2300} />
        <rect y={floor} width={1080} height={1920 - floor} fill={HAT} />
        <line x1={0} y1={floor} x2={1080} y2={floor} stroke={INK} strokeWidth={9} />
        <Burst x={540} y={ground - 350 * scale} r={330} n={18} fill={C.yel} sw={10} />
        {has && <g transform={`translate(540 ${370})`}><BigWord size={nameSize} fill={C.yel}>{name}</BigWord></g>}
        <g transform={`translate(540 ${subY}) rotate(-4)`}><BigWord size={has ? 128 : 136} fill={C.red}>SUBSCRIBE</BigWord></g>
        <Star x={120} y={has ? 190 : 250} r={44} rot={-14} /><Star x={950} y={has ? 200 : 280} r={54} rot={12} fill="#fff" />
        <Star x={130} y={880} r={36} rot={10} fill="#fff" /><Star x={960} y={860} r={40} rot={-10} />
        {!has && <><Spark x={300} y={300} r={34} /><Spark x={760} y={250} r={44} /></>}
        <Stickman p={{...DEF, ...pose, px: 540} as Pose} t={0} ground={ground} scale={scale} />
      </svg>
    </AbsoluteFill>
  );
};
