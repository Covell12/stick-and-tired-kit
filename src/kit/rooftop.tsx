import React from 'react';
import {rnd} from './anim';
import {INK} from './Stickman';
import {FONT} from './props';

/**
 * Rooftop arena at night (added by fight-edit, Dec 2, 2026). Floor at y 1400 like every set; open sky with the moon in the display zone
 * (x 120-960, y 220-720 is free sky). It is drawn wider than the frame (x -1500 to 2600) so a camera can roam it, and its layers move at their own
 * depth when you pass the camera centre (cx, cy): moon and stars barely move, the far skyline a little, the roof itself fully. So pans and whips
 * read as real camera moves.
 * Moving parts: twinkling stars, clouds drifting over the moon, two searchlights sweeping, blinking antenna light, flickering neon, a fan turning
 * in the air-conditioning unit, steam from the vent pipes, string lights swaying, scraps blowing past in the wind.
 * soft (world px): blurs everything behind the roof, for close-ups (depth of field); give `region` = the visible world box [x, y, w, h] so the blur
 * is only computed where the camera looks. t should be action time in a fight, so slow motion slows the set too.
 * The roof has a helipad painted on it (in front of the floor line) and a low wall behind the fighters.
 */
const mod = (x: number, m: number) => ((x % m) + m) % m;
export const ROOF_X0 = -1500, ROOF_X1 = 2600;

const Cloud: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M-130 30 Q-160 30 -150 0 Q-140 -32 -100 -26 Q-90 -72 -36 -64 Q0 -104 52 -74 Q104 -84 114 -36 Q160 -30 150 6 Q144 30 110 30Z" fill="#3a2b6e" stroke={INK} strokeWidth={6 / s} strokeLinejoin="round" />
);

export const Rooftop: React.FC<{t: number; cx?: number; cy?: number; soft?: number; region?: [number, number, number, number]}> = ({t, cx = 540, cy = 960, soft = 0, region = [-2500, -2500, 6000, 6000]}) => {
  const L = (f: number) => `translate(${(cx - 540) * (1 - f)} ${(cy - 960) * (1 - f) * 0.55})`;
  const far = Array.from({length: 26}, (_, i) => ({x: -1700 + i * 170 + rnd('rfx' + i, -30, 30), w: rnd('rfw' + i, 110, 190), h: rnd('rfh' + i, 260, 640)}));
  const mid = Array.from({length: 15}, (_, i) => ({x: -1650 + i * 300 + rnd('rmx' + i, -40, 40), w: rnd('rmw' + i, 170, 260), h: rnd('rmh' + i, 330, 760), c: ['#3d2b78', '#4a3388', '#35306e', '#43286f'][i % 4]}));
  const beam = (x: number, ph: number) => { const a = 0.42 * Math.sin(t * 0.55 + ph); return <polygon points={`${x - 20},1330 ${x + 20},1330 ${x + Math.sin(a) * 2600 + 160},${1330 - Math.cos(a) * 2600} ${x + Math.sin(a) * 2600 - 160},${1330 - Math.cos(a) * 2600}`} fill="url(#rtBeam)" />; };
  const neonOn = !(mod(t, 3.7) > 3.3 && mod(t * 13, 1) > 0.5);
  return (
    <g>
      <defs>
        <linearGradient id="rtSky" gradientUnits="userSpaceOnUse" x1="0" y1="-1400" x2="0" y2="1400"><stop offset="0" stopColor="#080a24" /><stop offset="0.5" stopColor="#1f1850" /><stop offset="0.8" stopColor="#4d2770" /><stop offset="1" stopColor="#b8506c" /></linearGradient>
        <linearGradient id="rtBeam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#fff6d0" stopOpacity="0.32" /><stop offset="1" stopColor="#fff6d0" stopOpacity="0" /></linearGradient>
        <linearGradient id="rtFloor" gradientUnits="userSpaceOnUse" x1="0" y1="1400" x2="0" y2="2900"><stop offset="0" stopColor="#575a74" /><stop offset="1" stopColor="#2a2b3d" /></linearGradient>
        <radialGradient id="rtGlow"><stop offset="0" stopColor="#fff4c8" stopOpacity="0.5" /><stop offset="1" stopColor="#fff4c8" stopOpacity="0" /></radialGradient>
        {soft > 0 && <filter id="rtSoft" filterUnits="userSpaceOnUse" x={region[0]} y={region[1]} width={region[2]} height={region[3]}><feGaussianBlur stdDeviation={soft} /></filter>}
      </defs>
      <g filter={soft > 0 ? 'url(#rtSoft)' : undefined}>
        <rect x={-6000} y={-6000} width={14000} height={7500} fill="url(#rtSky)" />
        <g transform={L(0.04)}>
          {Array.from({length: 110}).map((_, i) => { const x = rnd('rsx' + i, -2200, 3300), y = rnd('rsy' + i, -1500, 1000), tw = 0.55 + 0.45 * Math.sin(t * (2 + (i % 5)) + i);
            return <circle key={i} cx={x} cy={y} r={rnd('rsr' + i, 2.5, 6.5)} fill="#fff8e1" opacity={tw} />; })}
          <circle cx={760} cy={330} r={330} fill="url(#rtGlow)" />
          <circle cx={760} cy={330} r={168} fill="#fff1c1" stroke={INK} strokeWidth={8} />
          <circle cx={705} cy={290} r={34} fill="#f2dc9c" /><circle cx={812} cy={392} r={24} fill="#f2dc9c" /><circle cx={820} cy={260} r={16} fill="#f2dc9c" /><circle cx={690} cy={395} r={12} fill="#f2dc9c" />
        </g>
        <g transform={L(0.1)}>{[0, 1, 2, 3, 4].map((i) => <Cloud key={i} x={mod(i * 760 + t * (16 + i * 4), 3800) - 1600} y={[250, 470, 120, 640, 360][i]} s={[1.1, 0.8, 0.7, 1.0, 0.6][i]} />)}</g>
        <g transform={L(0.2)}>{beam(-200, 0)}{beam(1300, 2.1)}</g>
        <g transform={L(0.25)}>
          {far.map((b, i) => <rect key={i} x={b.x} y={1330 - b.h} width={b.w} height={b.h + 80} fill="#2a1d59" />)}
          {far.flatMap((b, i) => Array.from({length: 7}).map((_, k) => { const on = rnd(`rfw${i}_${k}`) > 0.45; return on ? <rect key={`${i}_${k}`} x={b.x + 18 + (k % 3) * (b.w / 3.4)} y={1330 - b.h + 30 + Math.floor(k / 3) * 70} width={12} height={18} fill="#ffd98a" opacity={0.6} /> : null; }))}
        </g>
        <g transform={L(0.45)}>
          {mid.map((b, i) => (
            <g key={i}>
              <rect x={b.x} y={1336 - b.h} width={b.w} height={b.h + 80} fill={b.c} stroke={INK} strokeWidth={6} />
              {Array.from({length: Math.floor(b.h / 80) * 3}).map((_, k) => { const c = k % 3, r = Math.floor(k / 3), v = rnd(`rmw${i}_${k}`); return <rect key={k} x={b.x + 22 + c * ((b.w - 30) / 3)} y={1336 - b.h + 26 + r * 80} width={(b.w - 30) / 3 - 18} height={38} rx={3} fill={v > 0.62 ? '#ffcf6b' : v > 0.5 ? '#7fe0ff' : '#2b2060'} stroke={INK} strokeWidth={3} />; })}
              {i === 5 && <g><line x1={b.x + b.w / 2} y1={1336 - b.h} x2={b.x + b.w / 2} y2={1336 - b.h - 260} stroke={INK} strokeWidth={9} /><circle cx={b.x + b.w / 2} cy={1336 - b.h - 262} r={14} fill={mod(t, 1.2) < 0.5 ? '#ff4040' : '#5a1a1a'} stroke={INK} strokeWidth={4} />{mod(t, 1.2) < 0.5 && <circle cx={b.x + b.w / 2} cy={1336 - b.h - 262} r={40} fill="#ff4040" opacity={0.25} />}</g>}
              {i === 8 && <g transform={`translate(${b.x + b.w / 2} ${1336 - b.h + 120})`}><rect x={-120} y={-46} width={240} height={92} rx={14} fill="#1b1236" stroke={neonOn ? '#ff5fa8' : '#4a2a44'} strokeWidth={8} /><text textAnchor="middle" y={20} fontFamily={FONT} fontWeight={700} fontSize={58} fill={neonOn ? '#ff8cc4' : '#4a2a44'} letterSpacing={6}>HOTEL</text></g>}
            </g>
          ))}
        </g>
      </g>
      {/* the roof itself */}
      <g>
        <g transform="translate(-380 0)">
          {[-90, 90].map((x) => <path key={x} d={`M${x} 1400 L${x * 0.75} 1020`} stroke={INK} strokeWidth={14} />)}
          <path d="M-90 1250 L90 1150 M90 1250 L-90 1150" stroke={INK} strokeWidth={7} />
          <rect x={-150} y={780} width={300} height={250} rx={18} fill="#9a6440" stroke={INK} strokeWidth={8} />
          {[830, 900, 970].map((y) => <line key={y} x1={-150} y1={y} x2={150} y2={y} stroke="#6e452c" strokeWidth={10} />)}
          <path d="M-170 784 L0 670 L170 784Z" fill="#7a4c33" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        </g>
        <path d={`M-380 760 Q${300 + 14 * Math.sin(t * 1.3)} ${930 + 10 * Math.sin(t * 1.7)} 1980 1050`} fill="none" stroke={INK} strokeWidth={4} />
        {Array.from({length: 14}).map((_, i) => { const u = (i + 0.5) / 14, x = -380 + u * 2360, y = (1 - u) ** 2 * 760 + 2 * u * (1 - u) * (930 + 10 * Math.sin(t * 1.7)) + u * u * 1050 + 14;
          return <g key={i}><circle cx={x + 14 * Math.sin(t * 1.3) * 2 * u * (1 - u)} cy={y} r={11} fill={['#ffd23f', '#ff7a7a', '#7fe0ff', '#9dff9d'][i % 4]} stroke={INK} strokeWidth={3} /></g>; })}
        <rect x={ROOF_X0 - 2000} y={1290} width={ROOF_X1 - ROOF_X0 + 4000} height={112} fill="#5d5a7a" stroke={INK} strokeWidth={7} />
        <rect x={ROOF_X0 - 2000} y={1276} width={ROOF_X1 - ROOF_X0 + 4000} height={22} fill="#7b789c" stroke={INK} strokeWidth={6} />
        {Array.from({length: 40}).map((_, i) => <line key={i} x1={ROOF_X0 - 2000 + i * 210} y1={1300} x2={ROOF_X0 - 2000 + i * 210} y2={1400} stroke={INK} strokeWidth={3} opacity={0.35} />)}
        <g transform="translate(1370 0)">
          <rect x={-150} y={1170} width={300} height={232} rx={12} fill="#a9b1c4" stroke={INK} strokeWidth={8} />
          <circle cx={-30} cy={1286} r={78} fill="#2b2f3f" stroke={INK} strokeWidth={7} />
          <g transform={`translate(-30 1286) rotate(${t * 520})`}>{[0, 120, 240].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 0 Q30 -20 62 -8 Q40 12 0 0Z" fill="#c9d1e4" stroke={INK} strokeWidth={4} />)}</g>
          {[1200, 1230, 1260, 1290, 1320, 1350].map((y) => <line key={y} x1={70} y1={y} x2={130} y2={y} stroke={INK} strokeWidth={5} />)}
        </g>
        <g transform="translate(1690 0)">
          {[0, 70].map((x, k) => <g key={x}><rect x={x - 20} y={1110 + k * 60} width={40} height={300} fill="#8b8fa3" stroke={INK} strokeWidth={6} /><rect x={x - 30} y={1100 + k * 60} width={60} height={26} rx={6} fill="#a2a6ba" stroke={INK} strokeWidth={6} /></g>)}
          {Array.from({length: 8}).map((_, i) => { const u = mod(t / 1.8 + i / 8, 1), x = (i % 2) * 70 + Math.sin(u * 6 + i) * 30 + u * 80;
            return <circle key={i} cx={x} cy={1090 + (i % 2) * 60 - u * 420} r={22 + u * 60} fill="#e8e6f2" opacity={0.55 * (1 - u)} stroke={INK} strokeWidth={4} strokeOpacity={0.4 * (1 - u)} />; })}
        </g>
        <g transform="translate(2080 0)">
          <rect x={-190} y={980} width={380} height={422} fill="#7d6f9a" stroke={INK} strokeWidth={8} />
          <path d="M-215 990 L215 990 L190 950 L-190 950Z" fill="#5d5279" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <rect x={-80} y={1150} width={140} height={252} fill="#3b3354" stroke={INK} strokeWidth={7} />
          <circle cx={40} cy={1280} r={9} fill="#e0b443" stroke={INK} strokeWidth={3} />
          <circle cx={0} cy={1070} r={18} fill={mod(t, 2.3) < 2.15 ? '#fff3a8' : '#6b6340'} stroke={INK} strokeWidth={5} />
          {mod(t, 2.3) < 2.15 && <circle cx={0} cy={1070} r={90} fill="url(#rtGlow)" />}
        </g>
        <rect x={ROOF_X0 - 2000} y={1400} width={ROOF_X1 - ROOF_X0 + 4000} height={1600} fill="url(#rtFloor)" />
        <line x1={ROOF_X0 - 2000} y1={1400} x2={ROOF_X1 + 2000} y2={1400} stroke={INK} strokeWidth={8} />
        {Array.from({length: 23}).map((_, i) => { const x = -1700 + i * 200; return <line key={i} x1={x} y1={1400} x2={540 + (x - 540) * 2.6} y2={2900} stroke={INK} strokeWidth={4} opacity={0.3} />; })}
        {[1470, 1580, 1760, 2050, 2500].map((y) => <line key={y} x1={ROOF_X0 - 2000} y1={y} x2={ROOF_X1 + 2000} y2={y} stroke={INK} strokeWidth={4} opacity={0.3} />)}
        <ellipse cx={540} cy={1620} rx={700} ry={130} fill="none" stroke="#ffd23f" strokeWidth={16} opacity={0.85} />
        <ellipse cx={540} cy={1620} rx={700} ry={130} fill="none" stroke={INK} strokeWidth={4} opacity={0.5} />
        <g transform="translate(540 1625) scale(1 0.3)" fill="#ffd23f" opacity={0.85}><rect x={-170} y={-200} width={80} height={400} /><rect x={90} y={-200} width={80} height={400} /><rect x={-100} y={-40} width={200} height={80} /></g>
        {Array.from({length: 9}).map((_, i) => { const sp = 900 + i * 90, x = mod(rnd('rwx' + i, 0, 4000) + t * sp, 4600) - 1800, y = rnd('rwy' + i, 900, 1500) + 30 * Math.sin(t * 5 + i);
          return <rect key={i} x={-9} y={-5} width={18} height={10} fill={i % 2 ? '#f3e9c8' : '#d9cdb0'} stroke={INK} strokeWidth={2.5} transform={`translate(${x} ${y}) rotate(${t * 400 + i * 50})`} />; })}
      </g>
    </g>
  );
};
