import React from 'react';
import {rnd} from './anim';
import {INK} from './Stickman';
import {C, Txt} from './props';

/** All sets are 1080x1920 with the floor line at y = GROUND. */
export const GROUND = 1400;
const mod = (x: number, m: number) => ((x % m) + m) % m;

const Cloud: React.FC<{x: number; y: number; s?: number; fill?: string}> = ({x, y, s = 1, fill = '#fff'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill} stroke={INK} strokeWidth={6 / s} strokeLinejoin="round">
    <path d="M-110 30 Q-140 30 -135 0 Q-130 -30 -95 -25 Q-85 -70 -35 -62 Q-5 -100 45 -72 Q95 -80 105 -35 Q145 -30 138 5 Q135 30 105 30Z" />
  </g>
);
const Clouds: React.FC<{t: number; ys: number[]; speed?: number; fill?: string}> = ({t, ys, speed = 14, fill}) => (
  <g>{ys.map((y, i) => <Cloud key={i} x={mod(i * 430 + 120 + t * speed * (1 + i * 0.25), 1500) - 200} y={y} s={0.75 + (i % 3) * 0.22} fill={fill} />)}</g>
);
const Sun: React.FC<{t: number; x: number; y: number}> = ({t, x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <g transform={`rotate(${t * 12})`}>{Array.from({length: 12}).map((_, i) => <line key={i} x1={0} y1={-98} x2={0} y2={-126} stroke={C.yel} strokeWidth={12} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}</g>
    <circle r={78} fill={C.yel} stroke={INK} strokeWidth={7} />
  </g>
);
const Building: React.FC<{x: number; w: number; h: number; fill: string; seed: string; base: number; lit?: string}> = ({x, w, h, fill, seed, base, lit = '#fff3b0'}) => {
  const cols = Math.max(2, Math.floor(w / 62)), rows = Math.max(2, Math.floor(h / 78));
  return (
    <g>
      <rect x={x} y={base - h} width={w} height={h + 4} fill={fill} stroke={INK} strokeWidth={6} />
      {Array.from({length: cols * rows}).map((_, i) => { const c = i % cols, r = Math.floor(i / cols);
        return <rect key={i} x={x + 18 + c * ((w - 36) / cols) + 4} y={base - h + 22 + r * ((h - 30) / rows)} width={(w - 36) / cols - 14} height={(h - 30) / rows - 24} rx={3} fill={rnd(seed + i) > 0.45 ? lit : '#dff1ff'} stroke={INK} strokeWidth={3} />; })}
    </g>
  );
};

/** City street. scroll = how far the world has moved left (px); use it with the run cycle. */
export const Street: React.FC<{t: number; scroll?: number}> = ({t, scroll = 0}) => {
  const far = Array.from({length: 9}).map((_, i) => ({x: i * 190, w: 150 + rnd('fw' + i) * 60, h: 330 + rnd('fh' + i) * 420}));
  const mid = Array.from({length: 6}).map((_, i) => ({x: i * 400, w: 250 + rnd('mw' + i) * 110, h: 380 + rnd('mh' + i) * 330, fill: ['#ffd6a8', '#f6a6a0', '#a8d8c8', '#c9b8f0', '#ffe9a6', '#9fc7f2'][i]}));
  return (
    <g>
      <defs><linearGradient id="sky1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7cc8ff" /><stop offset="1" stopColor="#e9f7ff" /></linearGradient></defs>
      <rect width={1080} height={1920} fill="url(#sky1)" />
      <Sun t={t} x={880} y={250} />
      <Clouds t={t} ys={[170, 420, 610, 300]} />
      {[0, 1].map((k) => <g key={k} transform={`translate(${-mod(scroll * 0.12, 1710) + k * 1710} 0)`}>{far.map((b, i) => <rect key={i} x={b.x} y={GROUND - 90 - b.h} width={b.w} height={b.h + 100} fill="#a9cdea" />)}</g>)}
      {[0, 1].map((k) => <g key={k} transform={`translate(${-mod(scroll * 0.4, 2400) + k * 2400} 0)`}>{mid.map((b, i) => <Building key={i} x={b.x} w={b.w} h={b.h} fill={b.fill} seed={'m' + i} base={GROUND - 8} />)}</g>)}
      <rect y={GROUND - 12} width={1080} height={120} fill="#e3ddcf" stroke={INK} strokeWidth={7} />
      <rect y={GROUND + 104} width={1080} height={520} fill="#575c6b" />
      <line x1={0} y1={GROUND + 104} x2={1080} y2={GROUND + 104} stroke={INK} strokeWidth={8} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <line key={i} x1={-mod(scroll, 240) + i * 240} y1={GROUND - 12} x2={-mod(scroll, 240) + i * 240 - 30} y2={GROUND + 104} stroke={INK} strokeWidth={4} opacity={0.35} />)}
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-mod(scroll * 1.25, 520) + i * 520} y={GROUND + 300} width={260} height={26} rx={8} fill="#f3e9b5" />)}
      {[0, 1].map((k) => (
        <g key={k} transform={`translate(${-mod(scroll, 1800) + k * 1800} ${GROUND - 12})`}>
          <g transform="translate(260 0)"><rect x={-9} y={-560} width={18} height={560} fill="#454a5a" stroke={INK} strokeWidth={5} /><path d="M0 -560 Q0 -640 90 -640" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" /><ellipse cx={104} cy={-626} rx={36} ry={20} fill={C.yel} stroke={INK} strokeWidth={6} /></g>
          <g transform="translate(900 0)"><ellipse cx={0} cy={-58} rx={120} ry={66} fill="#4caf6e" stroke={INK} strokeWidth={6} /><ellipse cx={-70} cy={-40} rx={70} ry={44} fill="#5cc47f" stroke={INK} strokeWidth={6} /></g>
          <g transform="translate(1320 0)"><rect x={-34} y={-120} width={68} height={120} rx={12} fill={C.red} stroke={INK} strokeWidth={6} /><rect x={-48} y={-140} width={96} height={30} rx={10} fill={C.red} stroke={INK} strokeWidth={6} /><circle cy={-66} r={16} fill="#fff" stroke={INK} strokeWidth={5} /></g>
          <g transform="translate(1620 0)"><rect x={-60} y={-190} width={120} height={150} rx={16} fill={C.blue} stroke={INK} strokeWidth={6} /><rect x={-42} y={-150} width={84} height={16} rx={6} fill={INK} /><rect x={-48} y={-40} width={14} height={40} fill={INK} /><rect x={34} y={-40} width={14} height={40} fill={INK} /></g>
        </g>
      ))}
    </g>
  );
};

/** TV news studio with a big wall screen (screen area: x 120-960, y 220-720). children are drawn on the screen. ticker = scrolling text on the desk. */
export const Newsroom: React.FC<{t: number; ticker?: string; children?: React.ReactNode}> = ({t, ticker = 'BREAKING NEWS', children}) => {
  const unit = ticker + '   •   ', unitW = unit.length * 46 * 0.585, tk = unit.repeat(Math.ceil(2200 / unitW) + 1);   // unitW is an estimate of one repeat's width, so the loop barely jumps
  return (
    <g>
      <defs>
        <linearGradient id="wall2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b2450" /><stop offset="1" stopColor="#34449a" /></linearGradient>
        <linearGradient id="floor2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#232c5c" /><stop offset="1" stopColor="#0e1330" /></linearGradient>
        <clipPath id="scr"><rect x={120} y={220} width={840} height={500} rx={10} /></clipPath>
        <clipPath id="tick"><rect x={60} y={1236} width={960} height={74} /></clipPath>
      </defs>
      <rect width={1080} height={1920} fill="url(#wall2)" />
      {Array.from({length: 26 * 12}).map((_, i) => { const c = i % 26, r = Math.floor(i / 26); const x = 30 + c * 41, y = 800 + r * 34;
        const land = Math.hypot((x - 250) / 190, (y - 950) / 130) < 1 || Math.hypot((x - 640) / 250, (y - 930) / 120) < 1 || Math.hypot((x - 900) / 110, (y - 1080) / 70) < 1 || Math.hypot((x - 330) / 80, (y - 1110) / 80) < 1;
        return land ? <circle key={i} cx={x} cy={y} r={7} fill="#7f96ff" opacity={0.55} /> : null; })}
      {[[-60, 0], [1140, 0]].map(([x], i) => <polygon key={i} points={`${x},0 ${i ? x - 520 : x + 520},1400 ${i ? x - 150 : x + 150},1400`} fill="#fff" opacity={0.05} />)}
      {[150, 930].map((x, i) => <g key={i} transform={`translate(${x} 60)`}><rect x={-50} y={-60} width={100} height={50} fill="#2b2f3f" stroke={INK} strokeWidth={6} /><polygon points="-46,-10 46,-10 66,50 -66,50" fill="#454a5f" stroke={INK} strokeWidth={6} /><ellipse cy={52} rx={60} ry={12} fill="#fff7c9" stroke={INK} strokeWidth={5} /></g>)}
      <rect x={96} y={196} width={888} height={548} rx={26} fill="#0d1022" stroke={INK} strokeWidth={10} />
      <rect x={120} y={220} width={840} height={500} rx={10} fill={C.paper} />
      <g clipPath="url(#scr)">{children}</g>
      <rect x={120} y={220} width={840} height={500} rx={10} fill="none" stroke={INK} strokeWidth={6} />
      <polygon points="120,220 420,220 250,720 120,720" fill="#fff" opacity={0.06} />
      <rect x={500} y={744} width={80} height={46} fill="#0d1022" stroke={INK} strokeWidth={8} />
      <g transform="translate(120 110)"><rect x={-88} y={-40} width={176} height={80} rx={14} fill={Math.floor(t * 1.5) % 2 ? '#ff4d4d' : '#b92c2c'} stroke={INK} strokeWidth={7} /><Txt size={44} y={16} fill="#fff">ON AIR</Txt></g>
      {/* desk */}
      <path d="M-20 1170 Q540 1110 1100 1170 L1100 1400 L-20 1400Z" fill="#c8402f" stroke={INK} strokeWidth={9} />
      <path d="M-20 1170 Q540 1110 1100 1170 L1100 1212 Q540 1152 -20 1212Z" fill="#f2efe6" stroke={INK} strokeWidth={8} />
      <rect x={60} y={1236} width={960} height={74} rx={10} fill="#111528" stroke={INK} strokeWidth={7} />
      <g clipPath="url(#tick)"><Txt x={60 - mod(t * 170, unitW)} y={1291} size={46} anchor="start" fill={C.yel}>{tk}</Txt></g>
      <g transform="translate(850 1150)"><rect x={-70} y={-78} width={140} height={86} rx={8} fill="#cfd6e6" stroke={INK} strokeWidth={6} /><rect x={-90} y={8} width={180} height={12} rx={6} fill="#9aa3b8" stroke={INK} strokeWidth={5} /></g>
      <g transform="translate(190 1150)"><rect x={-58} y={-8} width={116} height={14} fill="#fff" stroke={INK} strokeWidth={5} transform="rotate(-4)" /><rect x={-50} y={-22} width={116} height={14} fill="#fff" stroke={INK} strokeWidth={5} transform="rotate(3)" /></g>
      <rect y={GROUND} width={1080} height={520} fill="url(#floor2)" />
      <line x1={0} y1={GROUND} x2={1080} y2={GROUND} stroke={INK} strokeWidth={9} />
      {[-2, -1, 0, 1, 2, 3].map((i) => <line key={i} x1={540 + i * 150 - 75} y1={GROUND} x2={540 + (i - 0.5) * 520} y2={1920} stroke="#fff" strokeWidth={4} opacity={0.08} />)}
    </g>
  );
};

/** Office boardroom with a whiteboard (board area: x 130-950, y 200-740). children are drawn on the whiteboard. */
export const Boardroom: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => (
  <g>
    <defs><linearGradient id="sky3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fd0ff" /><stop offset="1" stopColor="#e8f6ff" /></linearGradient><clipPath id="win3"><rect x={50} y={800} width={980} height={280} /></clipPath></defs>
    <rect width={1080} height={1920} fill="#f3e6cf" />
    {Array.from({length: 9}).map((_, i) => <line key={i} x1={i * 135} y1={0} x2={i * 135} y2={1100} stroke="#e6d5b8" strokeWidth={5} />)}
    {/* ribbon window with skyline */}
    <rect x={50} y={800} width={980} height={280} fill="url(#sky3)" />
    <g clipPath="url(#win3)">
      <Clouds t={t} ys={[850, 905]} speed={10} />
      {Array.from({length: 12}).map((_, i) => <rect key={i} x={40 + i * 86} y={1080 - (90 + rnd('bw' + i) * 150)} width={72} height={260} fill={['#9fb8d6', '#b7c9e2', '#8aa6c9'][i % 3]} stroke={INK} strokeWidth={4} />)}
    </g>
    <rect x={50} y={800} width={980} height={280} fill="none" stroke={INK} strokeWidth={9} />
    {[295, 540, 785].map((x) => <line key={x} x1={x} y1={800} x2={x} y2={1080} stroke={INK} strokeWidth={7} />)}
    {/* whiteboard */}
    <rect x={106} y={176} width={868} height={588} rx={18} fill="#c9ced8" stroke={INK} strokeWidth={9} />
    <rect x={130} y={200} width={820} height={540} rx={6} fill="#fff" stroke={INK} strokeWidth={5} />
    <rect x={420} y={764} width={240} height={20} rx={8} fill="#aab1bf" stroke={INK} strokeWidth={5} />
    {[450, 500, 550].map((x, i) => <rect key={x} x={x} y={752} width={40} height={12} rx={4} fill={[C.red, C.blue, C.green][i]} stroke={INK} strokeWidth={3} />)}
    {children}
    {/* clock */}
    <g transform="translate(985 100)"><circle r={62} fill="#fff" stroke={INK} strokeWidth={8} /><line x1={0} y1={0} x2={0} y2={-42} stroke={INK} strokeWidth={7} strokeLinecap="round" transform={`rotate(${t * 40})`} /><line x1={0} y1={0} x2={0} y2={-28} stroke={INK} strokeWidth={9} strokeLinecap="round" transform={`rotate(${120 + t * 3.3})`} /><circle r={6} fill={C.red} /></g>
    {/* wainscot */}
    <rect y={1100} width={1080} height={300} fill="#b98a5e" stroke={INK} strokeWidth={8} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={30 + i * 262} y={1130} width={232} height={130} rx={6} fill="none" stroke="#8f643f" strokeWidth={6} />)}
    {/* chairs + table */}
    {[150, 410, 670, 930].map((x) => <g key={x}><rect x={x - 78} y={1080} width={156} height={200} rx={34} fill="#2f3550" stroke={INK} strokeWidth={8} /><rect x={x - 50} y={1108} width={100} height={70} rx={18} fill="#454d72" /></g>)}
    <path d="M-30 1262 L1110 1262 L1110 1340 Q540 1372 -30 1340Z" fill="#7a4d31" stroke={INK} strokeWidth={9} />
    <path d="M-30 1262 L1110 1262 L1110 1286 L-30 1286Z" fill="#9b6742" stroke={INK} strokeWidth={6} />
    {[240, 600, 880].map((x, i) => <g key={x} transform={`translate(${x} 1262)`}><rect x={-34} y={-10} width={68} height={10} fill="#fff" stroke={INK} strokeWidth={4} transform={`rotate(${i * 5 - 5})`} /></g>)}
    <g transform="translate(790 1262)"><rect x={-18} y={-46} width={36} height={46} rx={6} fill="#dff1ff" stroke={INK} strokeWidth={5} /></g>
    {/* floor + plant */}
    <rect y={GROUND} width={1080} height={520} fill="#6c7da6" />
    {Array.from({length: 8}).map((_, i) => <line key={i} x1={0} y1={GROUND + 40 + i * i * 9} x2={1080} y2={GROUND + 40 + i * i * 9} stroke="#5c6c93" strokeWidth={6} />)}
    <line x1={0} y1={GROUND} x2={1080} y2={GROUND} stroke={INK} strokeWidth={9} />
    <g transform={`translate(96 ${GROUND})`}>
      {[-38, -14, 12, 36].map((a, i) => <path key={i} d={`M0 -110 Q${a * 2.4} ${-250 - (i % 2) * 40} ${a * 3.4 + Math.sin(t * 1.6 + i) * 5} ${-330 - (i % 2) * 50}`} stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" />)}
      {[-38, -14, 12, 36].map((a, i) => <path key={i} d={`M0 -110 Q${a * 2.4} ${-250 - (i % 2) * 40} ${a * 3.4 + Math.sin(t * 1.6 + i) * 5} ${-330 - (i % 2) * 50}`} stroke="#3fae6a" strokeWidth={15} fill="none" strokeLinecap="round" />)}
      <path d="M-62 -120 L62 -120 L46 0 L-46 0Z" fill="#e08a4e" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    </g>
  </g>
);

/** Outside a domed government building. */
export const Capitol: React.FC<{t: number; label?: string}> = ({t, label = 'CONGRESS'}) => (
  <g>
    <defs><linearGradient id="sky4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6fc2ff" /><stop offset="1" stopColor="#eaf8ff" /></linearGradient></defs>
    <rect width={1080} height={1920} fill="url(#sky4)" />
    <Sun t={t} x={170} y={230} />
    <Clouds t={t} ys={[200, 380, 560]} />
    {[0, 1, 2].map((i) => { const x = mod(300 + i * 260 + t * 60, 1300) - 100, y = 330 + i * 70, f = Math.sin(t * 9 + i) * 14; return <path key={i} d={`M${x - 26} ${y - f} Q${x - 12} ${y - 14} ${x} ${y} Q${x + 12} ${y - 14} ${x + 26} ${y - f}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />; })}
    <rect y={1210} width={1080} height={200} fill="#6cc27a" stroke={INK} strokeWidth={8} />
    {[[90, 1], [990, 1.1]].map(([x, s], i) => <g key={i} transform={`translate(${x} 1236) scale(${s})`}><rect x={-16} y={-150} width={32} height={150} fill="#8a5a3c" stroke={INK} strokeWidth={6} /><circle cy={-230} r={118} fill="#3fa862" stroke={INK} strokeWidth={7} /><circle cx={-50} cy={-170} r={70} fill="#4dbb73" stroke={INK} strokeWidth={7} /><circle cx={56} cy={-180} r={64} fill="#4dbb73" stroke={INK} strokeWidth={7} /></g>)}
    <g transform="translate(540 1250) scale(1.22)" stroke={INK} strokeWidth={7} strokeLinejoin="round">
      <rect x={-400} y={-190} width={800} height={190} fill="#f4efe3" />
      {Array.from({length: 4}).map((_, i) => [-1, 1].map((s) => <rect key={`${i}${s}`} x={s * (240 + i * 42) - 13} y={-150} width={26} height={110} fill="#bcd9ee" strokeWidth={5} />))}
      <rect x={-205} y={-290} width={410} height={290} fill="#fffaf0" />
      {Array.from({length: 6}).map((_, i) => <rect key={i} x={-176 + i * 64} y={-270} width={32} height={250} fill="#f0e9d8" strokeWidth={6} />)}
      <polygon points="-230,-290 230,-290 0,-390" fill="#fffaf0" />
      <rect x={-112} y={-470} width={224} height={90} fill="#fffaf0" />
      {Array.from({length: 5}).map((_, i) => <line key={i} x1={-74 + i * 37} y1={-462} x2={-74 + i * 37} y2={-388} strokeWidth={5} />)}
      <path d="M-130 -470 A130 130 0 0 1 130 -470Z" fill="#fffaf0" />
      <rect x={-22} y={-650} width={44} height={56} fill="#fffaf0" />
      <line x1={0} y1={-650} x2={0} y2={-740} />
      <path d={`M0 -740 Q34 ${-752 + Math.sin(t * 8) * 9} 70 -734 L70 -700 Q34 ${-718 + Math.sin(t * 8) * 9} 0 -706Z`} fill={C.red} strokeWidth={6} />
      <rect x={-430} y={-22} width={860} height={32} fill="#e9e2d2" />
      <rect x={-150} y={-104} width={300} height={70} rx={8} fill="#fff" strokeWidth={6} />
    </g>
    <Txt x={540} y={1250 - 1.22 * 52} size={56}>{label}</Txt>
    <polygon points="380,1262 700,1262 860,1400 220,1400" fill="#e9e2d2" stroke={INK} strokeWidth={8} />
    {[1, 2, 3].map((i) => <line key={i} x1={380 - i * 40} y1={1262 + i * 34.5} x2={700 + i * 40} y2={1262 + i * 34.5} stroke={INK} strokeWidth={5} />)}
    <rect y={GROUND} width={1080} height={520} fill="#d9d3c5" />
    {Array.from({length: 7}).map((_, i) => <line key={i} x1={0} y1={GROUND + 60 + i * i * 12} x2={1080} y2={GROUND + 60 + i * i * 12} stroke="#c2bbaa" strokeWidth={5} />)}
    {[-3, -2, -1, 0, 1, 2, 3].map((i) => <line key={i} x1={540 + i * 170} y1={GROUND} x2={540 + i * 420} y2={1920} stroke="#c2bbaa" strokeWidth={5} />)}
    <line x1={0} y1={GROUND} x2={1080} y2={GROUND} stroke={INK} strokeWidth={9} />
  </g>
);

/** Press conference: curtain, a backdrop board (board area: x 110-970, y 210-760; children are drawn on it) and a podium at podiumX. */
export const PressRoom: React.FC<{t: number; podiumX?: number; children?: React.ReactNode}> = ({t, podiumX = 800, children}) => {
  const flash = (i: number) => { const u = (t * (0.7 + i * 0.13) + i * 0.37) % 1; return u < 0.06 ? 1 - u / 0.06 : 0; };
  return (
    <g>
      <rect width={1080} height={1920} fill="#243a8f" />
      {Array.from({length: 14}).map((_, i) => <rect key={i} x={i * 80} y={0} width={40} height={1400} fill="#1c2f78" opacity={0.75} />)}
      <path d={`M0 0 H1080 V90 ${Array.from({length: 9}).map((_, i) => `Q${1080 - i * 120 - 60} 170 ${1080 - (i + 1) * 120} 90`).join(' ')} Z`} fill="#b8322c" stroke={INK} strokeWidth={8} />
      <rect x={86} y={186} width={908} height={598} rx={14} fill="#dfe5f2" stroke={INK} strokeWidth={9} />
      <rect x={110} y={210} width={860} height={550} fill="#fff" stroke={INK} strokeWidth={5} />
      {Array.from({length: 35}).map((_, i) => { const c = i % 7, r = Math.floor(i / 7); return <g key={i} transform={`translate(${170 + c * 123 + (r % 2) * 40} ${262 + r * 112})`} opacity={0.16}><circle r={30} fill="none" stroke="#243a8f" strokeWidth={7} /><circle r={10} fill="#243a8f" /></g>; })}
      {children}
      {[150, 930].map((x) => <g key={x}><rect x={x - 9} y={786} width={18} height={300} fill="#6b7280" stroke={INK} strokeWidth={5} /></g>)}
      {[0, 1, 2].map((i) => { const f = flash(i); return f > 0 ? <circle key={i} cx={[90, 990, 540][i]} cy={[1180, 1120, 1240][i]} r={90 + 200 * (1 - f)} fill="#fff" opacity={0.5 * f} /> : null; })}
      <rect y={1100} width={1080} height={300} fill="#1a2a66" stroke={INK} strokeWidth={8} />
      <g transform={`translate(${podiumX} ${GROUND})`} stroke={INK} strokeLinejoin="round">
        <path d="M-120 0 L-96 -330 L96 -330 L120 0Z" fill="#8a5a3c" strokeWidth={9} />
        <path d="M-130 -330 L130 -330 L118 -380 L-118 -380Z" fill="#a8734c" strokeWidth={9} />
        <rect x={-60} y={-250} width={120} height={120} rx={12} fill="#f5c236" strokeWidth={7} /><circle cy={-190} r={30} fill="#243a8f" strokeWidth={6} />
        {[-46, 0, 46].map((x, i) => <g key={x}><line x1={x} y1={-380} x2={x * 1.35} y2={-470 - (i === 1 ? 24 : 0)} strokeWidth={9} strokeLinecap="round" /><ellipse cx={x * 1.35} cy={-486 - (i === 1 ? 24 : 0)} rx={20} ry={26} fill="#454a5f" strokeWidth={6} /></g>)}
      </g>
      <rect y={GROUND} width={1080} height={520} fill="#9a6b45" />
      {Array.from({length: 7}).map((_, i) => <line key={i} x1={0} y1={GROUND + 50 + i * i * 11} x2={1080} y2={GROUND + 50 + i * i * 11} stroke="#7f5535" strokeWidth={6} />)}
      <line x1={0} y1={GROUND} x2={1080} y2={GROUND} stroke={INK} strokeWidth={9} />
    </g>
  );
};

/** Stock exchange floor with a big chart screen (screen area: x 100-980, y 210-740; children are drawn on it) and a scrolling price tape. */
export const TradingFloor: React.FC<{t: number; tape?: string; children?: React.ReactNode}> = ({t, tape = 'ABC +1.2%   XYZ -0.8%   QRS +3.4%   LMN -2.1%', children}) => {
  const unit = tape + '      ', unitW = unit.length * 50 * 0.585, tp = unit.repeat(Math.ceil(2200 / unitW) + 1);
  return (
    <g>
      <defs><linearGradient id="wall6" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0f2a2a" /><stop offset="1" stopColor="#1f4d47" /></linearGradient><clipPath id="tape6"><rect x={0} y={800} width={1080} height={84} /></clipPath></defs>
      <rect width={1080} height={1920} fill="url(#wall6)" />
      <rect x={76} y={186} width={928} height={578} rx={22} fill="#0b1716" stroke={INK} strokeWidth={10} />
      <rect x={100} y={210} width={880} height={530} rx={8} fill={C.paper} stroke={INK} strokeWidth={5} />
      {children}
      <rect x={0} y={800} width={1080} height={84} fill="#081110" stroke={INK} strokeWidth={7} />
      <g clipPath="url(#tape6)"><Txt x={-mod(t * 200, unitW)} y={860} size={50} anchor="start" fill="#7dff9b">{tp}</Txt></g>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${150 + i * 260} 1010)`}>
          <rect x={-104} y={-84} width={208} height={150} rx={12} fill="#0b1716" stroke={INK} strokeWidth={8} />
          <polyline points={Array.from({length: 8}).map((_, k) => `${-84 + k * 24},${20 - 60 * rnd(`tf${i}${k}${Math.floor(t * 2 + k)}`)}`).join(' ')} fill="none" stroke={i % 2 ? '#ff6b6b' : '#7dff9b'} strokeWidth={7} strokeLinejoin="round" />
          <rect x={-14} y={66} width={28} height={50} fill="#31403e" stroke={INK} strokeWidth={6} />
        </g>
      ))}
      <rect y={1126} width={1080} height={274} fill="#31403e" stroke={INK} strokeWidth={8} />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={30 + i * 212} y={1160} width={180} height={110} rx={8} fill="#263432" stroke={INK} strokeWidth={5} />)}
      <rect y={GROUND} width={1080} height={520} fill="#15302c" />
      {[-3, -2, -1, 0, 1, 2, 3].map((i) => <line key={i} x1={540 + i * 170} y1={GROUND} x2={540 + i * 430} y2={1920} stroke="#fff" strokeWidth={4} opacity={0.07} />)}
      <line x1={0} y1={GROUND} x2={1080} y2={GROUND} stroke={INK} strokeWidth={9} />
    </g>
  );
};

/** Data centre aisle: rows of server racks with blinking lights, cable trays and a wall monitor (screen area: x 120-960, y 220-720; children are drawn on it). Added for the openai-limits episode. */
export const ServerRoom: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => {
  const led = (k: string) => (rnd(k + Math.floor(t * 3 + rnd(k) * 7)) > 0.45 ? 1 : 0.18);
  const rack = (x: number, w: number, top: number, key: string) => (
    <g key={key}>
      <rect x={x} y={top} width={w} height={GROUND - top} fill="#232b3f" stroke={INK} strokeWidth={8} />
      {Array.from({length: Math.floor((GROUND - top - 40) / 62)}).map((_, r) => (
        <g key={r} transform={`translate(${x + 14} ${top + 22 + r * 62})`}>
          <rect width={w - 28} height={46} rx={5} fill="#39445f" stroke={INK} strokeWidth={4} />
          {[0, 1, 2].map((i) => <circle key={i} cx={18 + i * 20} cy={23} r={6} fill={['#7dff9b', '#ffc93c', '#5fb0ff'][(r + i) % 3]} opacity={led(key + r + i)} />)}
          {Array.from({length: Math.max(0, Math.floor((w - 120) / 16))}).map((_, i) => <line key={i} x1={84 + i * 16} y1={12} x2={84 + i * 16} y2={34} stroke="#1a2032" strokeWidth={5} />)}
        </g>
      ))}
    </g>
  );
  return (
    <g>
      <defs><linearGradient id="wall7" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#101726" /><stop offset="1" stopColor="#27324d" /></linearGradient></defs>
      <rect width={1080} height={1920} fill="url(#wall7)" />
      {/* cable tray and ceiling lights */}
      <rect x={0} y={118} width={1080} height={34} fill="#4a556f" stroke={INK} strokeWidth={6} />
      {Array.from({length: 14}).map((_, i) => <path key={i} d={`M${20 + i * 80} 152 q${10 + rnd('cb' + i) * 20} ${30 + rnd('cc' + i) * 40} ${40} 0`} fill="none" stroke={['#5fb0ff', '#ffc93c', '#e23e3e'][i % 3]} strokeWidth={6} />)}
      {[200, 540, 880].map((x) => <g key={x}><rect x={x - 90} y={40} width={180} height={26} rx={8} fill="#eaf4ff" stroke={INK} strokeWidth={6} /><polygon points={`${x - 90},66 ${x + 90},66 ${x + 190},330 ${x - 190},330`} fill="#eaf4ff" opacity={0.05} /></g>)}
      {/* wall monitor */}
      <rect x={96} y={196} width={888} height={548} rx={22} fill="#0b0f1a" stroke={INK} strokeWidth={10} />
      <rect x={120} y={220} width={840} height={500} rx={8} fill={C.paper} stroke={INK} strokeWidth={5} />
      {children}
      <rect x={500} y={744} width={80} height={40} fill="#4a556f" stroke={INK} strokeWidth={6} />
      {/* racks: far row, then the two near rows */}
      {[0, 1, 2, 3, 4].map((i) => rack(150 + i * 160, 140, 800, 'f' + i))}
      <rect x={0} y={784} width={1080} height={20} fill="#4a556f" stroke={INK} strokeWidth={6} />
      {rack(-40, 190, 840, 'l')}{rack(930, 190, 840, 'r')}
      {/* raised floor */}
      <rect y={GROUND} width={1080} height={520} fill="#2d3852" />
      {Array.from({length: 7}).map((_, i) => <line key={i} x1={0} y1={GROUND + 50 + i * i * 12} x2={1080} y2={GROUND + 50 + i * i * 12} stroke="#1c2438" strokeWidth={5} />)}
      {[-3, -2, -1, 0, 1, 2, 3].map((i) => <line key={i} x1={540 + i * 170} y1={GROUND} x2={540 + i * 430} y2={1920} stroke="#1c2438" strokeWidth={5} />)}
      <line x1={0} y1={GROUND} x2={1080} y2={GROUND} stroke={INK} strokeWidth={9} />
    </g>
  );
};

/** Rocket launch site at dusk: a jumbotron on a truss (screen area x 120-960, y 220-720; children are drawn on it), a rocket and gantry on the right
 *  (keep the host at px 620 or less while the rocket is there), twinkling stars, a blinking tower light, steam at the pad.
 *  liftoff = time the rocket launches: it climbs out of frame with flame and smoke (put a shake of 20 and a long whoosh there).
 *  Added for the google-rent episode. */
export const LaunchPad: React.FC<{t: number; liftoff?: number; children?: React.ReactNode}> = ({t, liftoff, children}) => {
  const u = liftoff === undefined ? -1 : t - liftoff, up = u > 0 ? 900 * u * u + 60 * u : 0, rumble = u > -0.5 && u < 0.6 ? 4 * Math.sin(t * 90) : 0;
  return (
    <g>
      <defs>
        <linearGradient id="dusk8" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#16204a" /><stop offset="0.55" stopColor="#5b4a8a" /><stop offset="0.8" stopColor="#f08a5d" /><stop offset="1" stopColor="#ffd28a" /></linearGradient>
        <linearGradient id="flame8" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff6c2" /><stop offset="0.4" stopColor="#ffc93c" /><stop offset="1" stopColor="#e23e3e" stopOpacity="0" /></linearGradient>
      </defs>
      <rect width={1080} height={GROUND} fill="url(#dusk8)" />
      {Array.from({length: 40}).map((_, i) => <circle key={i} cx={rnd('sx' + i) * 1080} cy={rnd('sy' + i) * 760} r={2 + rnd('sr' + i) * 3} fill="#fff" opacity={0.35 + 0.5 * Math.abs(Math.sin(t * (0.8 + rnd('sp' + i)) + i))} />)}
      <circle cx={170} cy={130} r={52} fill="#fff7dc" stroke={INK} strokeWidth={6} /><circle cx={190} cy={118} r={44} fill="#16204a" opacity={0.55} />
      <path d={`M0 1250 Q180 1130 360 1220 T720 1190 T1080 1230 V${GROUND} H0Z`} fill="#3a2f5e" />
      {/* jumbotron on a truss */}
      {[190, 890].map((x) => <g key={x}><rect x={x - 14} y={744} width={28} height={GROUND - 744} fill="#4a556f" stroke={INK} strokeWidth={6} />{Array.from({length: 8}).map((_, i) => <line key={i} x1={x - 14} y1={760 + i * 80} x2={x + 14} y2={800 + i * 80} stroke={INK} strokeWidth={4} />)}</g>)}
      <rect x={96} y={196} width={888} height={548} rx={22} fill="#0b0f1a" stroke={INK} strokeWidth={10} />
      <rect x={120} y={220} width={840} height={500} rx={8} fill={C.paper} stroke={INK} strokeWidth={5} />
      {children}
      {/* gantry */}
      <g>
        <rect x={930} y={800} width={70} height={GROUND - 800} fill="#7a8399" stroke={INK} strokeWidth={7} />
        {Array.from({length: 7}).map((_, i) => <path key={i} d={`M930 ${810 + i * 84} L1000 ${894 + i * 84} M1000 ${810 + i * 84} L930 ${894 + i * 84}`} stroke={INK} strokeWidth={5} />)}
        <rect x={868} y={930} width={66} height={16} fill="#7a8399" stroke={INK} strokeWidth={5} opacity={u > 0 ? 0.35 : 1} />
        <circle cx={965} cy={786} r={13} fill={C.red} stroke={INK} strokeWidth={5} opacity={Math.sin(t * 5) > 0 ? 1 : 0.25} />
      </g>
      {/* rocket */}
      {up < 1700 && (
        <g transform={`translate(${rumble} ${-up})`}>
          {u > -0.15 && <path d={`M778 1330 Q820 ${1470 + 120 * Math.sin(t * 40) + Math.min(260, Math.max(0, u + 0.15) * 900)} 862 1330Z`} fill="url(#flame8)" />}
          <path d="M770 1330 V900 Q770 800 820 760 Q870 800 870 900 V1330Z" fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d="M772 890 Q775 805 820 764 Q865 805 868 890Z" fill={C.red} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <circle cx={820} cy={980} r={26} fill="#8fd0ff" stroke={INK} strokeWidth={7} />
          <rect x={770} y={1110} width={100} height={26} fill={C.blue} stroke={INK} strokeWidth={5} />
          <path d="M770 1210 L720 1340 H770Z M870 1210 L920 1340 H870Z" fill={C.red} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        </g>
      )}
      {/* pad, steam and launch smoke */}
      <rect y={GROUND} width={1080} height={520} fill="#6b7280" />
      {Array.from({length: 6}).map((_, i) => <line key={i} x1={0} y1={GROUND + 60 + i * i * 14} x2={1080} y2={GROUND + 60 + i * i * 14} stroke="#565d6b" strokeWidth={5} />)}
      <rect x={690} y={1340} width={260} height={60} fill="#4a556f" stroke={INK} strokeWidth={7} />
      {Array.from({length: 5}).map((_, i) => { const ph = mod(t * 0.5 + i * 0.2, 1); return <circle key={i} cx={720 + i * 50 + 20 * Math.sin(i * 3 + t)} cy={1345 - ph * 90} r={16 + ph * 26} fill="#fff" opacity={0.4 * (1 - ph)} />; })}
      {u > -0.1 && u < 3 && Array.from({length: 16}).map((_, i) => { const k = Math.min(1, (u + 0.1) / 1.2), a = rnd('sm' + i); return <circle key={i} cx={820 + (a - 0.5) * 900 * k} cy={1370 - rnd('sn' + i) * 160 * k} r={50 + 90 * k * rnd('so' + i)} fill="#f4f4f4" stroke={INK} strokeWidth={4} opacity={Math.max(0, 0.95 - u * 0.33)} />; })}
      <line x1={0} y1={GROUND} x2={1080} y2={GROUND} stroke={INK} strokeWidth={9} />
    </g>
  );
};

/** Airport terminal. Content area: the departures board, x 120-960, y 220-720 (children are drawn there).
 *  Below it a wide window: sky with drifting clouds, a control tower with a blinking light, a parked airliner (`taxi` px moves it right) and a baggage cart
 *  that crosses the apron. A row of seats stands on the floor at the left and right edges. Added by faa-router. */
export const Airport: React.FC<{t: number; taxi?: number; children?: React.ReactNode}> = ({t, taxi = 0, children}) => {
  const cart = mod(t * 70, 1500) - 250;
  return (
    <g>
      <rect width={1080} height={1920} fill="#dfe8f1" />
      <rect y={0} width={1080} height={150} fill="#c6d3e0" />{[180, 540, 900].map((x) => <rect key={x} x={x - 110} y={60} width={220} height={24} rx={8} fill="#fffbe0" stroke={INK} strokeWidth={6} />)}
      <rect x={96} y={196} width={888} height={548} rx={18} fill="#1c2333" stroke={INK} strokeWidth={10} />
      <rect x={120} y={220} width={840} height={500} rx={8} fill={C.paper} stroke={INK} strokeWidth={5} />
      {children}
      {[300, 780].map((x) => <rect key={x} x={x - 12} y={150} width={24} height={50} fill="#5a6577" stroke={INK} strokeWidth={6} />)}
      {/* window */}
      <rect x={40} y={800} width={1000} height={470} fill="#9fd4f5" stroke={INK} strokeWidth={10} />
      <g clipPath="url(#apWin)">
        <defs><clipPath id="apWin"><rect x={45} y={805} width={990} height={460} /></clipPath></defs>
        <Clouds t={t} ys={[860, 950]} speed={20} />
        <rect x={40} y={1130} width={1000} height={140} fill="#8d97a5" /><path d="M40 1200 H1040" stroke="#f4f1e6" strokeWidth={6} strokeDasharray="50 40" />
        <g transform="translate(150 1130)"><rect x={-16} y={-210} width={32} height={210} fill="#c9d2dc" stroke={INK} strokeWidth={7} /><path d="M-52 -210 H52 L40 -270 H-40Z" fill="#7fb6e0" stroke={INK} strokeWidth={7} /><rect x={-46} y={-286} width={92} height={18} fill="#c9d2dc" stroke={INK} strokeWidth={6} /><line x1={0} y1={-286} x2={0} y2={-330} stroke={INK} strokeWidth={6} /><circle cx={0} cy={-336} r={9} fill="#e23e3e" opacity={Math.sin(t * 5) > 0 ? 1 : 0.2} /></g>
        <g transform={`translate(${620 + taxi} 1150)`}>
          <path d="M-260 -40 Q-300 -74 -250 -84 H150 Q250 -80 280 -46 Q250 -14 150 -10 H-220Z" fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d="M-250 -84 L-300 -170 H-250 L-170 -84Z" fill="#3b82f6" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><path d="M-40 -30 L-130 40 H-60 L60 -30Z" fill="#d9e2ec" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          {[-150, -110, -70, -30, 10, 50, 90, 130].map((x) => <rect key={x} x={x} y={-66} width={20} height={18} rx={5} fill="#7fb6e0" stroke={INK} strokeWidth={3} />)}<path d="M200 -66 Q240 -64 252 -50 H206Z" fill="#7fb6e0" stroke={INK} strokeWidth={4} />
          <circle cx={-90} cy={26} r={15} fill="#2a2a2e" stroke={INK} strokeWidth={5} /><circle cx={170} cy={10} r={13} fill="#2a2a2e" stroke={INK} strokeWidth={5} /><ellipse cx={-10} cy={14} rx={34} ry={17} fill="#c9d2dc" stroke={INK} strokeWidth={6} />
        </g>
        <g transform={`translate(${cart} 1236)`}><rect x={0} y={-34} width={70} height={30} rx={5} fill="#ffc93c" stroke={INK} strokeWidth={6} />{[90, 170].map((x) => <g key={x}><rect x={x} y={-30} width={66} height={26} fill="#a9744a" stroke={INK} strokeWidth={5} /><rect x={x + 8} y={-52} width={24} height={22} fill="#e23e3e" stroke={INK} strokeWidth={4} /><rect x={x + 36} y={-46} width={22} height={16} fill="#3b82f6" stroke={INK} strokeWidth={4} /></g>)}{[14, 56, 106, 140, 186, 220].map((x) => <circle key={x} cx={x} cy={0} r={9} fill="#2a2a2e" />)}</g>
      </g>
      {[373, 706].map((x) => <rect key={x} x={x - 7} y={800} width={14} height={470} fill="#eef3f8" stroke={INK} strokeWidth={5} />)}
      <rect x={30} y={1262} width={1020} height={26} fill="#eef3f8" stroke={INK} strokeWidth={7} />
      {/* floor and seats */}
      <rect y={GROUND} width={1080} height={520} fill="#b9c4d2" />{[0, 1, 2, 3, 4].map((i) => <line key={i} x1={0} y1={GROUND + 60 + i * i * 22} x2={1080} y2={GROUND + 60 + i * i * 22} stroke="#a3afbf" strokeWidth={5} />)}
      {[-30, 900].map((x0) => <g key={x0} transform={`translate(${x0} ${GROUND})`}>{[0, 1, 2].map((i) => <g key={i} transform={`translate(${i * 72} 0)`}><rect x={0} y={-150} width={62} height={90} rx={10} fill="#3b82f6" stroke={INK} strokeWidth={7} /><rect x={-2} y={-66} width={66} height={22} rx={8} fill="#2f6fdc" stroke={INK} strokeWidth={7} /></g>)}<path d="M10 -44 V0 M196 -44 V0" stroke={INK} strokeWidth={9} strokeLinecap="round" /></g>)}
    </g>
  );
};

/** Parliament chamber. Content area: the wall screen, x 120-960, y 220-720 (children are drawn there).
 *  Below it a half-circle of 120 seats in five rows. `seats` colours them in order from the left: [[count, colour], ...]; the rest stay grey.
 *  `lit` (0..1) is how many of the coloured seats are filled in, for an animated count. Lamps on the dais blink; a wall clock runs. Added by same-wavelength.
 *  A generic chamber: no country's emblem or flag is drawn. */
export const Parliament: React.FC<{t: number; seats?: [number, string][]; lit?: number; children?: React.ReactNode}> = ({t, seats = [], lit = 1, children}) => {
  const rows = [16, 20, 24, 28, 32], order: {x: number; y: number; a: number}[] = [];
  rows.forEach((n, r) => { for (let i = 0; i < n; i++) { const a = Math.PI * (1 - (i + 0.5) / n), rad = 190 + r * 62; order.push({x: 540 + rad * Math.cos(a), y: 1330 - rad * Math.sin(a) * 0.92, a}); } });
  order.sort((p1, p2) => p2.a - p1.a);
  const total = seats.reduce((n, sg) => n + sg[0], 0), colour = (i: number) => { let k = i; for (const [n, c] of seats) { if (k < n) return c; k -= n; } return '#cfc6b4'; };
  return (
    <g>
      <rect width={1080} height={1920} fill="#efe3c8" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={i * 180 - 20} y={0} width={24} height={GROUND} fill="#dccba6" />)}
      <rect y={150} width={1080} height={22} fill="#a9744a" stroke={INK} strokeWidth={6} />
      <rect x={96} y={196} width={888} height={548} rx={18} fill="#6d4a2e" stroke={INK} strokeWidth={10} />
      <rect x={120} y={220} width={840} height={500} rx={8} fill={C.paper} stroke={INK} strokeWidth={5} />
      {children}
      <g transform="translate(990 96)"><circle r={44} fill="#fff" stroke={INK} strokeWidth={7} /><line x1={0} y1={0} x2={0} y2={-30} stroke={INK} strokeWidth={5} strokeLinecap="round" transform={`rotate(${t * 40})`} /><line x1={0} y1={0} x2={0} y2={-20} stroke={INK} strokeWidth={7} strokeLinecap="round" transform={`rotate(${120 + t * 3.3})`} /></g>
      {/* seats */}
      <path d={`M40 1345 A500 470 0 0 1 1040 1345`} fill="#e2d3b0" stroke={INK} strokeWidth={8} />
      {order.map((o, i) => { const on = i < total * lit; return <circle key={i} cx={o.x} cy={o.y} r={15} fill={on ? colour(i) : '#cfc6b4'} stroke={INK} strokeWidth={4} opacity={on ? 0.86 + 0.14 * Math.sin(t * 3 + i) : 1} />; })}
      {/* dais */}
      <rect x={430} y={1250} width={220} height={150} rx={10} fill="#8a5a36" stroke={INK} strokeWidth={8} /><rect x={410} y={1236} width={260} height={26} rx={8} fill="#a9744a" stroke={INK} strokeWidth={7} />
      {[460, 620].map((x, i) => <circle key={x} cx={x} cy={1222} r={10} fill="#ffc93c" stroke={INK} strokeWidth={4} opacity={Math.sin(t * 4 + i * 2) > 0 ? 1 : 0.35} />)}
      <rect y={GROUND} width={1080} height={520} fill="#9c3b3b" />{[0, 1, 2, 3, 4].map((i) => <line key={i} x1={0} y1={GROUND + 60 + i * i * 22} x2={1080} y2={GROUND + 60 + i * i * 22} stroke="#863030" strokeWidth={5} />)}
    </g>
  );
};

/** Chip fab cleanroom under yellow lithography light. Content area: the wall monitor, x 120-960, y 220-720 (children are drawn there).
 *  Ceiling filter units, an overhead track whose wafer pods (FOUPs) glide across above the monitor, three process tools with yellow windows
 *  (a robot arm inside each swings a wafer back and forth) and stack lights that blink, on a perforated raised floor. Added by chip-explainer. */
export const Cleanroom: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => (
  <g>
    <rect width={1080} height={1920} fill="#f4e4a0" />
    {Array.from({length: 9}).map((_, i) => <line key={i} x1={i * 135 + 20} y1={110} x2={i * 135 + 20} y2={800} stroke="#e6d38a" strokeWidth={6} />)}
    {/* ceiling filter units */}
    <rect x={-10} y={-10} width={1100} height={112} fill="#ece6cc" stroke={INK} strokeWidth={7} />
    {Array.from({length: 6}).map((_, i) => <g key={i} transform={`translate(${20 + i * 180} 14)`}><rect width={160} height={70} rx={6} fill="#fbf7e6" stroke={INK} strokeWidth={4} />{Array.from({length: 24}).map((_, k) => <circle key={k} cx={16 + (k % 8) * 18.5} cy={18 + Math.floor(k / 8) * 17} r={3} fill="#d5cca8" />)}</g>)}
    {/* overhead track and wafer pods */}
    <rect x={-10} y={116} width={1100} height={14} fill="#9aa1b0" stroke={INK} strokeWidth={5} />
    {[0, 1, 2, 3].map((i) => { const x = mod(t * 110 + i * 360, 1440) - 180; return (
      <g key={i} transform={`translate(${x} 130)`}><rect x={-30} y={0} width={60} height={14} fill="#6c7383" stroke={INK} strokeWidth={4} /><line x1={0} y1={14} x2={0} y2={26} stroke={INK} strokeWidth={4} /><rect x={-34} y={24} width={68} height={40} rx={8} fill="#eef0f4" stroke={INK} strokeWidth={5} /><rect x={-22} y={34} width={44} height={8} rx={3} fill="#f5c236" stroke={INK} strokeWidth={2.5} /></g>
    ); })}
    {/* wall monitor */}
    <rect x={96} y={196} width={888} height={548} rx={18} fill="#3b3f4a" stroke={INK} strokeWidth={10} />
    <rect x={120} y={220} width={840} height={500} rx={8} fill={C.paper} stroke={INK} strokeWidth={5} />
    {children}
    {/* three process tools */}
    {[30, 390, 750].map((x0, i) => { const sw = Math.sin(t * (1.6 + i * 0.35) + i * 2); return (
      <g key={x0}>
        <rect x={x0} y={840} width={300} height={GROUND - 840} rx={10} fill="#e4e6ea" stroke={INK} strokeWidth={8} />
        <rect x={x0 + 24} y={880} width={252} height={180} rx={8} fill="#ffe98a" stroke={INK} strokeWidth={6} />
        <g transform={`translate(${x0 + 150} 1040)`}><rect x={-30} y={-14} width={60} height={20} rx={4} fill="#9aa1b0" stroke={INK} strokeWidth={4} /><g transform={`rotate(${sw * 40})`}><line x1={0} y1={-10} x2={0} y2={-80} stroke={INK} strokeWidth={10} strokeLinecap="round" /><ellipse cx={0} cy={-92} rx={46} ry={12} fill="#b9bfcc" stroke={INK} strokeWidth={4} /></g></g>
        {[0, 1, 2].map((k) => <rect key={k} x={x0 + 40 + k * 80} y={1110} width={60} height={22} rx={5} fill="#cfd3da" stroke={INK} strokeWidth={4} />)}
        <rect x={x0 + 24} y={1170} width={252} height={14} rx={4} fill="#cfd3da" stroke={INK} strokeWidth={4} />
        
        {['#26a05a', '#ffc93c', '#e23e3e'].map((c, k) => <rect key={k} x={x0 + 248} y={814 - k * 26} width={28} height={26} fill={c} stroke={INK} strokeWidth={4} opacity={k === (i + Math.floor(t * 1.3)) % 3 || k === 0 ? 1 : 0.28} />)}
      </g>
    ); })}
    {/* raised floor */}
    <rect y={GROUND} width={1080} height={520} fill="#d9d6c8" />
    {Array.from({length: 6}).map((_, i) => <line key={i} x1={0} y1={GROUND + 50 + i * i * 16} x2={1080} y2={GROUND + 50 + i * i * 16} stroke="#bdb9a8" strokeWidth={5} />)}
    {[-3, -2, -1, 0, 1, 2, 3].map((i) => <line key={i} x1={540 + i * 170} y1={GROUND} x2={540 + i * 430} y2={1920} stroke="#bdb9a8" strokeWidth={5} />)}
    <line x1={0} y1={GROUND} x2={1080} y2={GROUND} stroke={INK} strokeWidth={9} />
  </g>
);

/** Game-show stage (added by myth-quiz, Dec 3, 2026). Big screen with a chasing bulb frame: content area x 70-1010, y 170-650
 *  (children are drawn on it; keep text above y 630, the hat reaches y 640). Red side curtains, two spotlights that sweep,
 *  a light strip that runs under the screen, a glossy stage floor. Podium at `podiumX` (top at y 1060; a countdown ring fits
 *  above it at y 930) with three round lights; `round` lights 1 to 3 of them. `accent` tints the screen frame and the podium. */
export const QuizStage: React.FC<{t: number; podiumX?: number; round?: number; accent?: string; children?: React.ReactNode}> = ({t, podiumX = 790, round = 1, accent = '#ff4fa3', children}) => {
  const bulbs: [number, number][] = [];
  for (let x = 62; x <= 1018; x += 48) { bulbs.push([x, 160]); }
  for (let y = 208; y <= 616; y += 48) { bulbs.push([1026, y]); }
  for (let x = 1018; x >= 62; x -= 48) { bulbs.push([x, 664]); }
  for (let y = 616; y >= 208; y -= 48) { bulbs.push([54, y]); }
  const chase = Math.floor(t * 9);
  const beam = (x0: number, dir: number, ph: number) => { const a = dir * (16 + 16 * Math.sin(t * 1.3 + ph)) * Math.PI / 180, L = 1500;
    const tx = x0 + Math.sin(a) * L, ty = Math.cos(a) * L, w = 260;
    return <polygon points={`${x0 - 18},40 ${x0 + 18},40 ${tx + w},${ty} ${tx - w},${ty}`} fill="#fff6c8" opacity={0.14} />; };
  return (
    <g>
      <rect width={1080} height={1920} fill="#2c1f70" />
      {/* game-show rays turning slowly behind the screen (the big moving part: keeps the frame alive during the silent countdowns) */}
      <g transform={`translate(540 420) rotate(${t * 9})`}>{Array.from({length: 16}).map((_, i) => <polygon key={i} points="0,0 -130,-1700 130,-1700" fill="#4a36a6" transform={`rotate(${i * 22.5})`} />)}</g>
      {/* screen with bulb frame */}
      <rect x={34} y={140} width={1012} height={544} rx={34} fill={accent} stroke={INK} strokeWidth={10} />
      <rect x={70} y={176} width={940} height={472} rx={16} fill="#17123f" stroke={INK} strokeWidth={7} />
      {Array.from({length: 9}).map((_, i) => <line key={i} x1={70} y1={200 + i * 52} x2={1010} y2={200 + i * 52} stroke="#1f1950" strokeWidth={4} />)}
      {bulbs.map(([x, y], i) => { const on = (i + chase) % 3 === 0; return <circle key={i} cx={x} cy={y} r={on ? 10 : 8} fill={on ? '#fff3a8' : '#a8762a'} stroke={INK} strokeWidth={3.5} />; })}
      {children}
      {/* wall under the screen: running light strip */}
      <rect x={-10} y={1020} width={1100} height={34} fill="#140f38" stroke={INK} strokeWidth={6} />
      {Array.from({length: 24}).map((_, i) => { const x = mod(i * 60 - t * 160, 1440) - 120; return <rect key={i} x={x} y={1028} width={34} height={18} rx={6} fill={['#ff4fa3', '#ffc93c', '#4fd1ff'][i % 3]} opacity={0.9} />; })}
      {/* curtains */}
      {[0, 1].map((side) => <path key={side} transform={side ? 'translate(1080 0) scale(-1 1)' : ''} d="M-10 -10 H58 Q40 300 52 700 Q36 1000 48 1400 H-10Z" fill="#c8323c" stroke={INK} strokeWidth={8} />)}
      {[0, 1].map((side) => <path key={'f' + side} transform={side ? 'translate(1080 0) scale(-1 1)' : ''} d="M22 0 Q12 500 24 1400" stroke="#9e2430" strokeWidth={6} fill="none" />)}
      <path d={`M-10 -10 H1090 V40 ${Array.from({length: 9}).map((_, i) => `Q${1080 - i * 120 - 60} 96 ${1080 - (i + 1) * 120} 40`).join(' ')} Z`} fill="#c8323c" stroke={INK} strokeWidth={8} />
      {/* stage floor */}
      <rect y={1300} width={1080} height={100} fill="#3d2d8c" stroke={INK} strokeWidth={7} />
      <rect y={GROUND} width={1080} height={520} fill="#33267a" />
      {Array.from({length: 6}).map((_, i) => <line key={i} x1={0} y1={GROUND + 40 + i * i * 14} x2={1080} y2={GROUND + 40 + i * i * 14} stroke="#2a1f66" strokeWidth={6} />)}
      {[-3, -2, -1, 0, 1, 2, 3].map((i) => <line key={'r' + i} x1={540 + i * 170} y1={GROUND} x2={540 + i * 420} y2={1920} stroke="#2a1f66" strokeWidth={6} />)}
      {[0, 1].map((i) => <ellipse key={'pool' + i} cx={540 + 330 * Math.sin(t * 1.3 + i * 1.7)} cy={GROUND + 70 + i * 110} rx={210} ry={36} fill="#fff6c8" opacity={0.16} />)}
      <line x1={0} y1={GROUND} x2={1080} y2={GROUND} stroke={INK} strokeWidth={9} />
      {beam(150, 1, 0)}{beam(930, -1, 1.7)}
      {/* podium */}
      <g transform={`translate(${podiumX} ${GROUND})`} stroke={INK} strokeLinejoin="round">
        <rect x={-10} y={-370} width={20} height={40} fill="#5a5f74" strokeWidth={6} />
        <path d="M-125 0 L-100 -330 L100 -330 L125 0Z" fill="#f4f1ff" strokeWidth={9} />
        <path d="M-112 -150 L-104 -250 L104 -250 L112 -150Z" fill={accent} strokeWidth={7} />
        <Txt y={-168} size={84} fill="#fff" stroke={INK} sw={10}>?</Txt>
        <path d="M-136 -330 L136 -330 L124 -372 L-124 -372Z" fill="#ffc93c" strokeWidth={9} />
        {[0, 1, 2].map((i) => <circle key={i} cx={-60 + i * 60} cy={-80} r={20} fill={i < round ? '#fff3a8' : '#4b437a'} strokeWidth={6} />)}
        {[0, 1, 2].map((i) => i < round ? <circle key={'g' + i} cx={-60 + i * 60} cy={-80} r={30 + 4 * Math.sin(t * 6 + i)} fill="#fff3a8" opacity={0.25} stroke="none" /> : null)}
      </g>
    </g>
  );
};

/** Colour treatment for a whole set: wrap the set in <Mono> to draw it in black and white (amount 1) or washed out (0.5).
 *  Put the coloured things (screen content, props, the host) OUTSIDE the wrapper, drawn after it, so they keep their colour.
 *  tint lays a flat colour over the grey set (e.g. tint="#2b4bd8" tintOpacity={0.18} for a cold look). */
export const Mono: React.FC<{amount?: number; contrast?: number; tint?: string; tintOpacity?: number; children: React.ReactNode}> = ({amount = 1, contrast = 1.08, tint, tintOpacity = 0.15, children}) => (
  <g>
    <defs>
      <filter id="monoF" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feColorMatrix type="saturate" values={String(1 - amount)} />
        <feComponentTransfer><feFuncR type="linear" slope={contrast} intercept={(1 - contrast) / 2} /><feFuncG type="linear" slope={contrast} intercept={(1 - contrast) / 2} /><feFuncB type="linear" slope={contrast} intercept={(1 - contrast) / 2} /></feComponentTransfer>
      </filter>
    </defs>
    <g filter="url(#monoF)">{children}</g>
    {tint && <rect width={1080} height={1920} fill={tint} opacity={tintOpacity} style={{mixBlendMode: 'multiply'}} />}
  </g>
);

/** Plain coloured backdrop with soft rays, for end cards and icons. */
export const Rays: React.FC<{t: number; color: string; color2: string; w?: number; h?: number}> = ({t, color, color2, w = 1080, h = 1920}) => (
  <g>
    <rect width={w} height={h} fill={color} />
    <g transform={`translate(${w / 2} ${h / 2}) rotate(${t * 6})`}>{Array.from({length: 12}).map((_, i) => <polygon key={i} points="0,0 -170,-1600 170,-1600" fill={color2} transform={`rotate(${i * 30})`} />)}</g>
  </g>
);
