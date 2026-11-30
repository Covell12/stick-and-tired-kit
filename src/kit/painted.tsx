import React from 'react';
import {Txt} from './props';

/* Painted look (added Nov 30, 2026): soft hand-painted countryside sets with no ink outlines, wobbly brush edges, paper grain and warm light.
 * The host and the facts stay in the normal kit style and are drawn AFTER the set, outside <Painted>, like a cel over a painted background.
 * Also here: <OldFilm> (sepia newsreel look), <Chalk> and the Chalkboard classroom, <Petals>, <Emu>. All original drawings; no existing film or character is copied. */
const G = 1400;
const r = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; };
const m = (a: number, n: number) => ((a % n) + n) % n;

/** Wrap a painted set: wobble = brush-edge wobble in px, grain = paper grain strength, light = colour of the soft light from the upper left. */
export const Painted: React.FC<{wobble?: number; grain?: number; light?: string; children: React.ReactNode}> = ({wobble = 14, grain = 0.5, light = '#fff3c4', children}) => (
  <g>
    <defs>
      <filter id="paintF" x="-3%" y="-3%" width="106%" height="106%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.019" numOctaves={2} seed={7} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={wobble} xChannelSelector="R" yChannelSelector="G" /></filter>
      <filter id="grainF" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={3} /><feColorMatrix type="matrix" values="0 0 0 0 0.32  0 0 0 0 0.27  0 0 0 0 0.2  0 0 0 0.55 -0.13" /></filter>
      <radialGradient id="lightG" cx="0.25" cy="0.1" r="1.1"><stop offset="0" stopColor={light} stopOpacity="0.5" /><stop offset="0.6" stopColor={light} stopOpacity="0.08" /><stop offset="1" stopColor="#1a2040" stopOpacity="0.22" /></radialGradient>
    </defs>
    <g filter="url(#paintF)">{children}</g>
    <rect width={1080} height={1920} filter="url(#grainF)" opacity={grain} style={{mixBlendMode: 'multiply'}} />
    <rect width={1080} height={1920} fill="url(#lightG)" />
  </g>
);

const Cloud: React.FC<{x: number; y: number; s: number; lit: string; shade: string; k: string}> = ({x, y, s, lit, shade, k}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[[-150, 30, 80], [-60, -10, 110], [50, -40, 130], [160, 10, 95], [240, 40, 70], [0, 50, 120], [110, 60, 100]].map(([cx, cy, rr], i) => <circle key={'s' + i} cx={cx + 8} cy={cy + 26} r={rr} fill={shade} />)}
    {[[-150, 30, 80], [-60, -10, 110], [50, -40, 130], [160, 10, 95], [240, 40, 70], [-10, -70, 80], [100, -90, 85]].map(([cx, cy, rr], i) => <circle key={k + i} cx={cx} cy={cy} r={rr} fill={lit} />)}
  </g>
);
const Board: React.FC<{paper?: string; children?: React.ReactNode}> = ({paper = '#fbf3dc', children}) => (
  <g>
    {[185, 895].map((x) => <rect key={x} x={x - 16} y={736} width={32} height={G - 736} fill="#8a5a36" />)}
    <rect x={92} y={192} width={896} height={556} rx={14} fill="#a9744a" /><rect x={92} y={192} width={896} height={22} rx={10} fill="#c08a5c" />
    <rect x={120} y={220} width={840} height={500} rx={6} fill={paper} />
    {children}
  </g>
);
const Tufts: React.FC<{t: number; n: number; y0: number; y1: number; c: string; k: string}> = ({t, n, y0, y1, c, k}) => (
  <g>{Array.from({length: n}).map((_, i) => { const x = r(k + 'x' + i) * 1080, y = y0 + r(k + 'y' + i) * (y1 - y0), h = 26 + r(k + 'h' + i) * 30, sw = 9 * Math.sin(t * 1.6 + x * 0.01 + i);
    return <path key={i} d={`M${x - 7} ${y} Q${x - 4 + sw * 0.5} ${y - h * 0.6} ${x - 9 + sw} ${y - h} M${x} ${y} Q${x + sw * 0.5} ${y - h * 0.7} ${x + sw} ${y - h * 1.2} M${x + 7} ${y} Q${x + 6 + sw * 0.5} ${y - h * 0.6} ${x + 11 + sw} ${y - h}`} fill="none" stroke={c} strokeWidth={5} strokeLinecap="round" />; })}</g>
);

/** Painted meadow: towering clouds that drift, blue mountains, layered hills, a red-roofed house with chimney smoke, a swaying tree, wind in the grass,
 *  and a wooden signboard (content area x 120-960, y 220-720; draw facts there AFTER the set). time = 'day' or 'sunset'. Added for the locked-box episode. */
export const Meadow: React.FC<{t: number; time?: 'day' | 'sunset'; children?: React.ReactNode}> = ({t, time = 'day', children}) => {
  const d = time === 'day';
  const c = d ? {s0: '#3f8fe0', s1: '#a9d8f5', s2: '#f1f6df', lit: '#ffffff', sh: '#c3d6ee', mt: '#7fa2cc', h1: '#93c87c', h2: '#6fb262', h3: '#4f9c50', g0: '#5fae56', g1: '#35803f', tuft: '#2f7438'}
    : {s0: '#34407f', s1: '#e9836a', s2: '#ffd9a0', lit: '#ffe3c2', sh: '#d98772', mt: '#6a5c93', h1: '#8a8f5e', h2: '#6a7f4e', h3: '#4c6a44', g0: '#5c8648', g1: '#2f5a38', tuft: '#274b30'};
  return (
    <g>
      <defs><linearGradient id="mSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.s0} /><stop offset="0.6" stopColor={c.s1} /><stop offset="1" stopColor={c.s2} /></linearGradient>
        <linearGradient id="mGr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.g0} /><stop offset="1" stopColor={c.g1} /></linearGradient></defs>
      <rect width={1080} height={G} fill="url(#mSky)" />
      {!d && <g><circle cx={250} cy={1010} r={170} fill="#fff1c4" opacity={0.35} /><circle cx={250} cy={1010} r={110} fill="#fff6dc" /></g>}
      {[[120, 300, 1.5, 5], [760, 520, 1.15, 8], [380, 820, 0.8, 12], [980, 900, 0.6, 15]].map(([x, y, s, v], i) => <Cloud key={i} k={'c' + i} x={m(x + t * v, 1700) - 300} y={y} s={s} lit={c.lit} shade={c.sh} />)}
      <path d={`M0 1090 L160 930 L300 1040 L470 880 L640 1050 L800 940 L960 1060 L1080 980 V${G} H0Z`} fill={c.mt} /><path d="M470 880 L520 930 L480 935 L440 915Z M160 930 L200 968 L150 975Z" fill="#fff" opacity={0.7} />
      <path d={`M0 1150 Q260 1030 520 1140 T1080 1110 V${G} H0Z`} fill={c.h1} />
      <g transform="translate(770 1128)"><rect x={-60} y={-52} width={120} height={64} fill="#f6ead0" /><path d="M-76 -50 L0 -108 L76 -50Z" fill="#c8483c" /><rect x={-14} y={-18} width={26} height={30} fill="#7a5236" /><rect x={30} y={-104} width={18} height={38} fill="#9a6a4a" />
        {[0, 1, 2].map((i) => { const ph = m(t * 0.35 + i / 3, 1); return <circle key={i} cx={40 + 30 * ph + 8 * Math.sin(t + i)} cy={-112 - ph * 120} r={12 + ph * 22} fill="#fff" opacity={0.6 * (1 - ph)} />; })}</g>
      <path d={`M0 1230 Q300 1130 600 1220 T1080 1200 V${G} H0Z`} fill={c.h2} />
      <g transform={`translate(150 1250) rotate(${1.6 * Math.sin(t * 1.1)})`}><rect x={-12} y={-150} width={24} height={160} fill="#6d4a2e" />{[[0, -230, 95], [-70, -180, 70], [70, -185, 72], [0, -150, 80]].map(([x, y, rr], i) => <circle key={i} cx={x} cy={y} r={rr} fill={i % 2 ? c.h3 : c.g1} />)}<circle cx={-30} cy={-255} r={40} fill={c.h2} opacity={0.8} /></g>
      <path d={`M0 1310 Q360 1250 700 1320 T1080 1300 V${G} H0Z`} fill={c.h3} />
      <Board paper={d ? '#fbf3dc' : '#fdebc8'}>{children}</Board>
      <rect y={G - 6} width={1080} height={526} fill="url(#mGr)" />
      <path d={`M430 ${G} Q520 1560 380 1920 H700 Q640 1560 650 ${G}Z`} fill="#e3c891" opacity={0.75} />
      {Array.from({length: 36}).map((_, i) => <circle key={i} cx={r('fx' + i) * 1080} cy={G + 40 + r('fy' + i) * 460} r={6 + r('fr' + i) * 5} fill={['#fff', '#ffe27a', '#ff9db1'][i % 3]} />)}
      <Tufts t={t} n={46} y0={G + 30} y1={1900} c={c.tuft} k="a" /><Tufts t={t} n={16} y0={G - 2} y1={G + 6} c={c.g1} k="b" />
    </g>
  );
};

/** Painted night hill: deep blue sky with a band of stars that twinkle, a big moon, a shooting star now and then, dark hills, a swaying tree,
 *  a brass telescope on the right (keep the host at px 700 or less), fireflies, and the lantern-lit signboard (content area x 120-960, y 220-720).
 *  Added for the ai-planet episode. */
export const NightHill: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => {
  const sh = m(t, 7);
  return (
    <g>
      <defs><linearGradient id="nSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1136" /><stop offset="0.6" stopColor="#1f2e6e" /><stop offset="1" stopColor="#4a5fa0" /></linearGradient>
        <radialGradient id="glowN"><stop offset="0" stopColor="#ffe9a8" stopOpacity="0.9" /><stop offset="1" stopColor="#ffe9a8" stopOpacity="0" /></radialGradient></defs>
      <rect width={1080} height={G} fill="url(#nSky)" />
      <ellipse cx={500} cy={520} rx={900} ry={210} fill="#8fa6e8" opacity={0.13} transform="rotate(-28 500 520)" />
      {Array.from({length: 130}).map((_, i) => <circle key={i} cx={r('nx' + i) * 1080} cy={r('ny' + i) * 1150} r={1.6 + r('nr' + i) * 3.2} fill="#fff" opacity={0.3 + 0.65 * Math.abs(Math.sin(t * (0.7 + r('np' + i) * 1.6) + i))} />)}
      {sh < 0.7 && <line x1={200 + sh * 700} y1={90 + sh * 260} x2={120 + sh * 700} y2={60 + sh * 260} stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={1 - sh / 0.7} />}
      <circle cx={880} cy={150} r={170} fill="url(#glowN)" opacity={0.5} /><circle cx={880} cy={150} r={72} fill="#fdf6d8" /><circle cx={856} cy={132} r={14} fill="#e9dfb8" /><circle cx={902} cy={176} r={9} fill="#e9dfb8" />
      <path d={`M0 1120 Q240 980 520 1100 T1080 1040 V${G} H0Z`} fill="#3a4f93" />
      <path d={`M0 1230 Q320 1100 640 1210 T1080 1170 V${G} H0Z`} fill="#4a66a0" />
      <g transform={`translate(120 1260) rotate(${1.5 * Math.sin(t)})`}><rect x={-11} y={-140} width={22} height={150} fill="#22305e" />{[[0, -220, 92], [-66, -170, 66], [68, -176, 70], [0, -140, 76]].map(([x, y, rr], i) => <circle key={i} cx={x} cy={y} r={rr} fill={i % 2 ? '#22386e' : '#1a2b5c'} />)}</g>
      <path d={`M0 1320 Q380 1250 720 1330 T1080 1300 V${G} H0Z`} fill="#567aa6" />
      <Board paper="#f8eccb">{children}</Board>
      <circle cx={150} cy={250} r={120} fill="url(#glowN)" opacity={0.55 + 0.1 * Math.sin(t * 5)} /><rect x={132} y={222} width={36} height={52} rx={8} fill="#ffd66e" stroke="#7a5236" strokeWidth={5} /><path d="M150 196 V222" stroke="#7a5236" strokeWidth={5} />
      <rect y={G - 6} width={1080} height={526} fill="#4f8a80" /><rect y={G + 200} width={1080} height={320} fill="#3d7068" />
      <g transform={`translate(905 ${G})`}><path d="M0 -150 L-46 0 M0 -150 L46 0 M0 -150 L4 0" stroke="#5a4630" strokeWidth={9} strokeLinecap="round" /><g transform="rotate(-38 0 -160)"><rect x={-110} y={-182} width={200} height={44} rx={10} fill="#d9a441" /><rect x={-134} y={-190} width={34} height={60} rx={6} fill="#b98328" /><rect x={84} y={-174} width={40} height={28} rx={5} fill="#b98328" /></g></g>
      <Tufts t={t} n={40} y0={G + 30} y1={1900} c="#2c5a54" k="n" />
      {Array.from({length: 14}).map((_, i) => { const x = 80 + r('wx' + i) * 920 + 60 * Math.sin(t * 0.6 + i * 2), y = 1000 + r('wy' + i) * 520 + 40 * Math.cos(t * 0.8 + i), o = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i * 1.7)); return <g key={i} opacity={o}><circle cx={x} cy={y} r={20} fill="url(#glowN)" /><circle cx={x} cy={y} r={4.5} fill="#fff6c0" /></g>; })}
    </g>
  );
};

/** Painted wheat field for outback and farm stories: wide flat horizon, big drifting clouds, a wind pump that turns, a wire fence, rows of swaying wheat,
 *  and the wooden signboard (content area x 120-960, y 220-720). time = 'day' or 'dusk'. Made for the emu-war episode; meant to sit inside <OldFilm>. */
export const WheatField: React.FC<{t: number; time?: 'day' | 'dusk'; children?: React.ReactNode}> = ({t, time = 'day', children}) => {
  const d = time === 'day';
  const c = d ? {s0: '#5a9fe0', s1: '#cfe6f2', lit: '#ffffff', sh: '#c9d6e4', far: '#c9b26a', w0: '#e8c95a', w1: '#c79a2e', st: '#a87a1c', dirt: '#c9a36a'} : {s0: '#4a3f7a', s1: '#f2a56a', lit: '#ffe1b8', sh: '#d98f6a', far: '#a98a4a', w0: '#d9a546', w1: '#a8741f', st: '#8a5c14', dirt: '#a9824e'};
  return (
    <g>
      <defs><linearGradient id="wSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.s0} /><stop offset="1" stopColor={c.s1} /></linearGradient>
        <linearGradient id="wGr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.w0} /><stop offset="1" stopColor={c.w1} /></linearGradient></defs>
      <rect width={1080} height={G} fill="url(#wSky)" />
      {[[100, 330, 1.4, 6], [700, 560, 1.0, 9], [400, 860, 0.7, 13]].map(([x, y, s2, v], i) => <Cloud key={i} k={'w' + i} x={m(x + t * v, 1700) - 300} y={y} s={s2} lit={c.lit} shade={c.sh} />)}
      <path d={`M0 1180 Q300 1150 600 1172 T1080 1160 V${G} H0Z`} fill={c.far} />
      <g transform="translate(820 1180)"><path d="M-36 0 L-8 -250 M36 0 L8 -250 M-28 -80 L28 -80 M-20 -160 L20 -160" stroke="#6d4a2e" strokeWidth={8} strokeLinecap="round" /><g transform={`translate(0 -258) rotate(${t * 90})`}>{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d="M0 0 L-12 -66 L12 -66Z" fill="#e9e2cf" transform={`rotate(${i * 45})`} />)}<circle r={10} fill="#6d4a2e" /></g><path d="M0 -258 L70 -258 L92 -282 L92 -234Z" fill="#b9b3a0" /></g>
      <path d={`M0 1250 Q400 1215 760 1246 T1080 1236 V${G} H0Z`} fill={c.w0} />
      {[60, 300, 540, 780, 1020].map((x) => <rect key={x} x={x - 7} y={1262} width={14} height={86} fill="#7a5236" />)}<path d="M0 1284 H1080 M0 1318 H1080" stroke="#5a4630" strokeWidth={3} />
      <Board paper={d ? '#fbf3dc' : '#fdebc8'}>{children}</Board>
      <rect y={G - 6} width={1080} height={526} fill="url(#wGr)" />
      <path d={`M420 ${G} Q520 1560 360 1920 H720 Q650 1560 660 ${G}Z`} fill={c.dirt} opacity={0.8} />
      {Array.from({length: 70}).map((_, i) => { const x = r('qx' + i) * 1080, y = G + 30 + r('qy' + i) * 500, h = 60 + r('qh' + i) * 50, sw = 12 * Math.sin(t * 1.5 + x * 0.012 + i); if (x > 400 && x < 700) return null;
        return <g key={i}><path d={`M${x} ${y} Q${x + sw * 0.4} ${y - h * 0.6} ${x + sw} ${y - h}`} fill="none" stroke={c.st} strokeWidth={5} strokeLinecap="round" /><ellipse cx={x + sw} cy={y - h - 14} rx={8} ry={20} fill={c.w0} stroke={c.st} strokeWidth={3} transform={`rotate(${sw} ${x + sw} ${y - h})`} /></g>; })}
    </g>
  );
};

/** Chalk look: wrap white line drawings and lettering in <Chalk> to roughen them like chalk on a board. Use stroke CHALK (and pastel fills) inside. */
export const CHALK = '#f4f1e6';
export const Chalk: React.FC<{children: React.ReactNode}> = ({children}) => (
  <g>
    <defs><filter id="chalkF" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={1} seed={5} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={5} xChannelSelector="R" yChannelSelector="G" /></filter></defs>
    <g filter="url(#chalkF)">{children}</g>
  </g>
);
/** Classroom with a big green chalkboard (content area x 120-960, y 220-720; draw facts there AFTER the set, in <Chalk>), a wall clock whose hands move,
 *  a chalk tray with chalk and an eraser, a pale wall and a wooden floor. Old smudges on the board fade in and out. Made for the no-sleep episode (list format). */
export const Chalkboard: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => (
  <g>
    <rect width={1080} height={G} fill="#e9dcc3" /><rect y={1120} width={1080} height={G - 1120} fill="#d3c2a2" /><rect y={1112} width={1080} height={12} fill="#b9a680" />
    {[90, 330, 570, 810, 1050].map((x) => <rect key={x} x={x - 3} y={1124} width={6} height={G - 1124} fill="#c2b08c" />)}
    <rect x={70} y={150} width={940} height={640} rx={12} fill="#8a5a36" stroke="#1b1b1f" strokeWidth={8} /><rect x={100} y={180} width={880} height={580} rx={4} fill="#2f5d4a" stroke="#1b1b1f" strokeWidth={6} />
    {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={220 + i * 170} cy={300 + r('sm' + i) * 360} rx={150} ry={50} fill="#fff" opacity={0.035 + 0.02 * Math.sin(t * 0.7 + i)} transform={`rotate(${-12 + i * 7} ${220 + i * 170} 470)`} />)}
    {children}
    <rect x={90} y={786} width={900} height={22} rx={6} fill="#a9744a" stroke="#1b1b1f" strokeWidth={6} />
    {[[180, '#f4f1e6'], [240, '#ffd66e'], [300, '#ff9db1']].map(([x, c]) => <rect key={x as number} x={x as number} y={772} width={44} height={13} rx={5} fill={c as string} stroke="#1b1b1f" strokeWidth={3} />)}
    <rect x={820} y={762} width={110} height={24} rx={5} fill="#5a4a3a" stroke="#1b1b1f" strokeWidth={5} /><rect x={820} y={778} width={110} height={10} rx={3} fill="#e9e2cf" stroke="#1b1b1f" strokeWidth={3} />
    <g transform="translate(960 80)"><circle r={52} fill="#fff" stroke="#1b1b1f" strokeWidth={7} /><line x1={0} y1={0} x2={0} y2={-36} stroke="#1b1b1f" strokeWidth={5} strokeLinecap="round" transform={`rotate(${t * 60})`} /><line x1={0} y1={0} x2={0} y2={-24} stroke="#1b1b1f" strokeWidth={7} strokeLinecap="round" transform={`rotate(${60 + t * 5})`} /><circle r={5} fill="#e23b3b" /></g>
    <rect y={G - 6} width={1080} height={526} fill="#b98a5a" />{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} y={G + 70 + i * 86} width={1080} height={4} fill="#9a6f44" />)}{[140, 460, 700, 980].map((x, i) => <rect key={x} x={x} y={G - 6 + (i % 2) * 86} width={4} height={86} fill="#9a6f44" />)}
  </g>
);

/** Petals drifting across the frame on the wind. Draw after the host. */
export const Petals: React.FC<{t: number; n?: number; color?: string}> = ({t, n = 14, color = '#ffc2d1'}) => (
  <g>{Array.from({length: n}).map((_, i) => { const sp = 90 + r('ps' + i) * 110, x = m(r('px' + i) * 1300 + t * sp, 1300) - 110, y = m(r('py' + i) * 1900 + t * sp * 0.45 + 60 * Math.sin(t * 1.4 + i), 1900);
    return <ellipse key={i} cx={x} cy={y} rx={13} ry={7} fill={i % 3 ? color : '#fff'} opacity={0.9} transform={`rotate(${(t * 140 + i * 50) % 360} ${x} ${y})`} />; })}</g>
);

/** Sepia newsreel look for history stories: wrap the SET in it (host and facts after it). Adds sepia, flicker, vignette, dust and scratches. */
export const OldFilm: React.FC<{t: number; children: React.ReactNode}> = ({t, children}) => {
  const f = Math.floor(t * 12);
  return (
    <g>
      <defs>
        <filter id="sepiaF" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0.42 0.74 0.2 0 0.02  0.36 0.66 0.17 0 0  0.27 0.52 0.13 0 -0.02  0 0 0 1 0" /></filter>
        <radialGradient id="vigF" cx="0.5" cy="0.45" r="0.75"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#1a0f05" stopOpacity="0.7" /></radialGradient>
      </defs>
      <g filter="url(#sepiaF)">{children}</g>
      <rect width={1080} height={1920} fill="#f5deb0" opacity={0.05 + 0.05 * r('fl' + f)} />
      {[0, 1].map((i) => r('sc' + f + i) > 0.55 && <line key={i} x1={r('sx' + f + i) * 1080} y1={0} x2={r('sx' + f + i) * 1080 + 8} y2={1920} stroke="#fff3d6" strokeWidth={2.5} opacity={0.35} />)}
      {Array.from({length: 7}).map((_, i) => <circle key={i} cx={r('dx' + f + i) * 1080} cy={r('dy' + f + i) * 1920} r={2 + r('dr' + f + i) * 5} fill="#2a1a0a" opacity={0.45} />)}
      <rect width={1080} height={1920} fill="url(#vigF)" />
    </g>
  );
};

/** An emu, about 300 px tall at scale 1, origin at its feet, facing right (dir -1 flips it). run = seconds of running clock; 0 = standing. */
export const Emu: React.FC<{run?: number; dir?: number; scale?: number; shock?: boolean}> = ({run = 0, dir = 1, scale = 1, shock}) => {
  const a = Math.sin(run * 16), bob = run ? 8 * Math.abs(Math.cos(run * 16)) : 0, nk = run ? 6 * a : 0;
  return (
    <g transform={`scale(${dir * scale} ${scale}) translate(0 ${-bob})`}>
      <path d={`M-10 -150 L${-10 + 46 * a} -70 L${-10 + 60 * a} 0 M10 -150 L${10 - 46 * a} -70 L${10 - 60 * a} 0`} fill="none" stroke="#6b5a45" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx={-10} cy={-185} rx={105} ry={66} fill="#5a4a3a" stroke="#1b1b1f" strokeWidth={7} />
      <path d="M-105 -190 q-40 10 -50 50 q30 -14 60 -8" fill="#4a3c2e" stroke="#1b1b1f" strokeWidth={6} strokeLinejoin="round" />
      <path d={`M62 -215 Q${96 + nk} -290 ${92 + nk} -360`} fill="none" stroke="#1b1b1f" strokeWidth={34} strokeLinecap="round" /><path d={`M62 -215 Q${96 + nk} -290 ${92 + nk} -360`} fill="none" stroke="#7a8aa0" strokeWidth={22} strokeLinecap="round" />
      <g transform={`translate(${92 + nk} -372)`}><circle r={30} fill="#5a4a3a" stroke="#1b1b1f" strokeWidth={7} /><path d="M24 -6 L64 4 L24 14Z" fill="#3a3a3a" stroke="#1b1b1f" strokeWidth={5} strokeLinejoin="round" /><circle cx={8} cy={-8} r={shock ? 11 : 8} fill="#fff" stroke="#1b1b1f" strokeWidth={4} /><circle cx={10} cy={-8} r={3.5} fill="#1b1b1f" /></g>
    </g>
  );
};
export const Note: React.FC<{w: number; h: number; rot?: number; fill?: string; children: React.ReactNode}> = ({w, h, rot = 0, fill = '#fffaf0', children}) => (
  <g transform={`rotate(${rot})`}><rect x={-w / 2 + 6} y={-h / 2 + 8} width={w} height={h} rx={6} fill="#000" opacity={0.15} /><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill={fill} stroke="#8a5a36" strokeWidth={4} />{children}</g>
);
export const _unused = Txt;
