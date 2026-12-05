import React from 'react';
import {clamp, eback, eout, lerp, Pose, rnd, seg} from './anim';
import {INK} from './Stickman';

/**
 * ERAS kit (added Dec 4, 2026 by phone-evolution). A room that changes with the decade, a big rolling year counter, nine generic phones
 * that morph into each other, a balance scale and a helper that puts the host's hands on a held object.
 *
 * EraRoom t era next wipe dir year   the set. Content area: wall x 60-1020, y 150-1140 (counter at the top, tags on the left x 70-610,
 *                                     y 450-830); host stands on GROUND 1400 at px 620-820; era object on the right (x 830-1060),
 *                                     wall clock on the left (x 80-220, y 940-1080); a year ruler runs along the floor (y 1452-1548) and
 *                                     scrolls with `year`. `next` + `wipe` (0..1) reveal the next era behind a moving edge (dir 1 from the
 *                                     left, -1 from the right). Nine looks in ERA_LOOK: e70 orange circles + lava lamp, e80 neon shapes on navy
 *                                     + pumping boombox, e92 teal squiggles + CRT TV, e96 purple zigzags + beige PC, e99 blue with twinkling
 *                                     stars + translucent monitor, e07 white stripes + flat TV, e11 cream flat circles + swaying plant,
 *                                     e19 dark terrazzo + smart speaker, e26 night navy grid + LED strip and ring light.
 * YearCounter t v speed bump accent   odometer of four digit windows (700 x 220, centred on its origin); v is the year as a float, speed in
 *                                     years a second blurs the rolling digits, bump 0..1 swells it when it lands.
 * PhoneArt kind st / PhoneMorph       nine phones drawn generically (no logos): proto73, brick83, bar92, flip96 (st.open), cam99 (st.shot
 *                                     flash), touch07 (st.tap ripple), big11, fold19 (st.fold), slab26 (st.scroll feed). Each is drawn around
 *                                     its body centre; phoneBox(kind, st) gives its size. PhoneMorph a b u squashes A into B (body, colour
 *                                     and antenna in between, details cross-fading, a sparkle at the middle).
 * BalanceScale t x tilt rise left right   brass scale standing on the floor at x; children drawn on the pans' top centres.
 * reach(p, scale, ground, [x, y])     arm angles [upper, fore] that put a hand on a world point (rot 0), elbow kept low.
 */

// ---------- looks ----------
export type EraKind = 'e70' | 'e80' | 'e92' | 'e96' | 'e99' | 'e07' | 'e11' | 'e19' | 'e26';
type Look = {wall: string; low: string; rail: string; floor: string; floor2: string; accent: string; glow: number};
export const ERA_LOOK: Record<EraKind, Look> = {
  e70: {wall: '#e9a23b', low: '#8a5527', rail: '#5e3515', floor: '#6d4a2a', floor2: '#5b3c20', accent: '#c4561c', glow: 0.22},
  e80: {wall: '#1f2250', low: '#34386e', rail: '#ff4fa3', floor: '#e9e6f2', floor2: '#26283a', accent: '#2fe0d0', glow: 0.32},
  e92: {wall: '#2cb2a6', low: '#1d7d75', rail: '#7b4bd6', floor: '#d8c49b', floor2: '#c8b286', accent: '#ffd23f', glow: 0.2},
  e96: {wall: '#6c41b8', low: '#4b2b86', rail: '#c6f03c', floor: '#40404e', floor2: '#36363f', accent: '#c6f03c', glow: 0.3},
  e99: {wall: '#3b7fd9', low: '#2b5fae', rail: '#dfe6f2', floor: '#c2c9d6', floor2: '#b3bac8', accent: '#9ff0ff', glow: 0.26},
  e07: {wall: '#eef1f5', low: '#d9dee6', rail: '#b9c0cb', floor: '#d8b585', floor2: '#c9a472', accent: '#4aa3ff', glow: 0.1},
  e11: {wall: '#f7efe0', low: '#e6d8bf', rail: '#c9a87a', floor: '#b8895a', floor2: '#a9794c', accent: '#ff7a59', glow: 0.1},
  e19: {wall: '#343b46', low: '#272d36', rail: '#f2b8b5', floor: '#8c7764', floor2: '#7d6957', accent: '#f2b8b5', glow: 0.3},
  e26: {wall: '#151a33', low: '#0f1326', rail: '#7c5cff', floor: '#23263b', floor2: '#1c1f31', accent: '#7c5cff', glow: 0.34},
};

const ink = {stroke: INK, strokeWidth: 7, strokeLinejoin: 'round' as const};

/** wallpaper for each era over x 0-1080, y 0-1150. It slides slowly to the right (wrapping), so a hold is never still; e70 moves a whole
 *  number of tiles in 34 s and the scattered patterns a whole 1200 px wrap, so a 34 s loop lines up. */
const wrapX = (x0: number, t: number, v = 2400 / 34) => ((((x0 + t * v) % 1200) + 1200) % 1200) - 60;
const Pattern: React.FC<{kind: EraKind; t: number; id: string}> = ({kind, t, id}) => {
  const out: React.ReactNode[] = [];
  if (kind === 'e70') {
    const sx = (t * 130 * 18) / 34 % 130;
    for (let r = 0; r < 10; r++) for (let c = -2; c < 10; c++) {
      const x = c * 130 + (r % 2 ? 65 : 0) + sx, y = r * 118 + 40;
      out.push(<g key={`${r}-${c}`}><circle cx={x} cy={y} r={50} fill="#c8641f" /><circle cx={x} cy={y} r={34} fill="#f6c866" /><circle cx={x} cy={y} r={17} fill="#a2441a" /></g>);
    }
  } else if (kind === 'e80') {
    for (let i = 0; i < 34; i++) {
      const x = wrapX(rnd(`m${i}x`, 0, 1200), t), y = rnd(`m${i}y`, 20, 1120), k = i % 4, rot = rnd(`m${i}r`, 0, 360) + t * (i % 2 ? 24 : -18);
      const col = ['#ff4fa3', '#2fe0d0', '#ffd23f', '#ffffff'][k];
      out.push(<g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
        {k === 0 ? <path d="M-26 18 L0 -26 L26 18Z" fill="none" stroke={col} strokeWidth={8} strokeLinejoin="round" />
          : k === 1 ? <path d="M-34 0 q8.5 -16 17 0 t17 0 t17 0 t17 0" fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" transform="translate(-17 0)" />
          : k === 2 ? <circle r={11} fill={col} /> : <rect x={-14} y={-14} width={28} height={28} fill="none" stroke={col} strokeWidth={6} />}
      </g>);
    }
  } else if (kind === 'e92') {
    for (let i = 0; i < 26; i++) {
      const x = wrapX(rnd(`q${i}x`, 0, 1200), t), y = rnd(`q${i}y`, 20, 1120), rot = rnd(`q${i}r`, 0, 360), dx = 6 * Math.sin(t * 1.4 + i);
      out.push(<g key={i} transform={`translate(${x + dx} ${y}) rotate(${rot})`}>
        <path d="M-50 0 C-30 -40 -10 40 10 0 S 40 -30 50 0" fill="none" stroke={i % 2 ? '#7b4bd6' : '#ffd23f'} strokeWidth={10} strokeLinecap="round" />
        {i % 3 === 0 && <circle cx={20} cy={34} r={8} fill="#ff6f91" />}
      </g>);
    }
  } else if (kind === 'e96') {
    for (let r = 0; r < 9; r++) {
      const y = r * 134 + 60, sh = 10 * Math.sin(t * 1.2 + r) + ((t * 70 * (r % 2 ? 1 : -1)) % 60 + 60) % 60;
      let d = `M-100 ${y}`; for (let x = -100; x < 1120; x += 60) d += ` L${x + 30 + sh} ${y - 26} L${x + 60 + sh} ${y}`;
      out.push(<path key={r} d={d} fill="none" stroke={r % 2 ? '#c6f03c' : '#9a74e8'} strokeWidth={9} strokeLinejoin="round" />);
    }
  } else if (kind === 'e99') {
    for (let i = 0; i < 30; i++) {
      const x = wrapX(rnd(`s${i}x`, 0, 1200), t), y = rnd(`s${i}y`, 20, 1120), s = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 3 + i * 1.7)), sz = rnd(`s${i}s`, 14, 30);
      out.push(<path key={i} transform={`translate(${x} ${y}) scale(${s * sz / 20})`} d="M0 -20 Q3 -3 20 0 Q3 3 0 20 Q-3 3 -20 0 Q-3 -3 0 -20Z" fill="#e8f1ff" opacity={0.9} />);
    }
    for (let i = 0; i < 9; i++) out.push(<circle key={`b${i}`} cx={rnd(`b${i}x`, 40, 1040)} cy={(rnd(`b${i}y`, 0, 1150) - t * 40) % 1150 + (rnd(`b${i}y`, 0, 1150) - t * 40 < 0 ? 1150 : 0)} r={rnd(`b${i}r`, 10, 24)} fill="none" stroke="#9ff0ff" strokeWidth={4} opacity={0.6} />);
  } else if (kind === 'e07') {
    for (let x = -120; x < 1200; x += 120) out.push(<rect key={x} x={x + ((t * 60) % 120)} y={0} width={60} height={1150} fill="#d5dce6" />);
  } else if (kind === 'e11') {
    for (let i = 0; i < 12; i++) out.push(<circle key={i} cx={wrapX(rnd(`f${i}x`, 0, 1200), t)} cy={rnd(`f${i}y`, 0, 1100)} r={rnd(`f${i}r`, 40, 110)} fill={['#ffd9c7', '#cfe8dc', '#ffe9a8'][i % 3]} opacity={0.75} />);
  } else if (kind === 'e19') {
    for (let i = 0; i < 90; i++) out.push(<ellipse key={i} cx={wrapX(rnd(`z${i}x`, 0, 1200), t)} cy={rnd(`z${i}y`, 0, 1150)} rx={rnd(`z${i}a`, 6, 18)} ry={rnd(`z${i}b`, 4, 12)} transform={`rotate(${rnd(`z${i}r`, 0, 180)} ${wrapX(rnd(`z${i}x`, 0, 1200), t)} ${rnd(`z${i}y`, 0, 1150)})`} fill={['#f2b8b5', '#9aa5b5', '#e9e1d6'][i % 3]} opacity={0.7} />);
  } else {
    for (let x = -90; x <= 1170; x += 90) out.push(<line key={`v${x}`} x1={x + ((t * 60) % 90)} y1={0} x2={x + ((t * 60) % 90)} y2={1150} stroke="#2a3160" strokeWidth={3} />);
    for (let y = 0; y <= 1150; y += 90) out.push(<line key={`h${y}`} x1={0} y1={y} x2={1080} y2={y} stroke="#2a3160" strokeWidth={3} />);
  }
  return <g clipPath={`url(#pw${id})`}><clipPath id={`pw${id}`}><rect width={1080} height={1150} /></clipPath>{out}</g>;
};

/** the thing on the right that says which decade it is, with a moving part */
const EraObject: React.FC<{kind: EraKind; t: number; id: string}> = ({kind, t, id}) => {
  const beat = Math.exp(-((t % 0.5) / 0.09));
  if (kind === 'e70') {   // side table with a lava lamp
    const blobs = [0, 1, 2].map((i) => 1110 - 60 * i - 70 * Math.sin(t * (0.9 + i * 0.35) + i * 2));
    return (
      <g>
        <rect x={850} y={1225} width={190} height={22} rx={6} fill="#7a4a22" {...ink} />
        <path d="M870 1247 L862 1400 M1020 1247 L1028 1400" stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <clipPath id={`lv${id}`}><path d="M920 1170 L900 990 Q945 960 990 990 L970 1170Z" /></clipPath>
        <path d="M920 1170 L900 990 Q945 960 990 990 L970 1170Z" fill="#ffb347" {...ink} />
        <g clipPath={`url(#lv${id})`}>{blobs.map((y, i) => <ellipse key={i} cx={945 + (i - 1) * 12} cy={y} rx={22 - i * 3} ry={30 - i * 4} fill="#ff4d1a" />)}</g>
        <path d="M920 1170 L970 1170 L990 1225 L900 1225Z" fill="#d4a63a" {...ink} />
        <path d="M908 992 Q945 950 982 992 L975 975 Q945 945 915 975Z" fill="#d4a63a" {...ink} />
      </g>
    );
  }
  if (kind === 'e80') {   // boombox on a crate, speakers pump on the beat
    return (
      <g>
        <rect x={845} y={1300} width={200} height={100} fill="#a36a35" {...ink} />
        <path d="M845 1350 H1045" stroke={INK} strokeWidth={5} />
        <path d="M890 1170 V1135 H1000 V1170" fill="none" stroke={INK} strokeWidth={10} />
        <rect x={830} y={1170} width={230} height={130} rx={14} fill="#c9ccd6" {...ink} />
        {[880, 1010].map((x) => <g key={x}><circle cx={x} cy={1240} r={40 + 6 * beat} fill="#2b2d38" {...ink} /><circle cx={x} cy={1240} r={14 + 4 * beat} fill="#ff4fa3" /></g>)}
        <rect x={922} y={1195} width={46} height={28} rx={4} fill="#26283a" stroke={INK} strokeWidth={4} />
        <rect x={925} y={1250} width={40} height={10} fill="#2fe0d0" />
      </g>
    );
  }
  if (kind === 'e92') {   // CRT TV on a stand with colour bars and a rolling scanline
    const sl = 1105 + ((t * 120) % 150);
    return (
      <g>
        <rect x={850} y={1300} width={200} height={100} fill="#4b4f57" {...ink} />
        <rect x={840} y={1080} width={220} height={220} rx={22} fill="#2f3138" {...ink} />
        <clipPath id={`tv${id}`}><rect x={862} y={1102} width={150} height={150} rx={18} /></clipPath>
        <g clipPath={`url(#tv${id})`}>
          {['#f5f5f5', '#ffe34d', '#43e0e0', '#4cd964', '#ff4fd8', '#ff3b30', '#3b5bff'].map((c, i) => <rect key={c} x={862 + i * 22} y={1102} width={22} height={150} fill={c} />)}
          <rect x={862} y={sl} width={150} height={10} fill="#fff" opacity={0.45} />
        </g>
        <rect x={862} y={1102} width={150} height={150} rx={18} fill="none" stroke={INK} strokeWidth={6} />
        <circle cx={1035} cy={1130} r={9} fill="#9aa0aa" stroke={INK} strokeWidth={4} /><circle cx={1035} cy={1165} r={9} fill="#9aa0aa" stroke={INK} strokeWidth={4} />
        <path d="M920 1080 L885 1010 M960 1080 L1000 1005" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      </g>
    );
  }
  if (kind === 'e96' || kind === 'e99') {   // desk with a CRT monitor; 96 beige with a bouncing square, 99 translucent with a star field
    const y2k = kind === 'e99';
    const bx = 885 + Math.abs(((t * 70) % 160) - 80), by = 1112 + Math.abs(((t * 52) % 100) - 50);
    return (
      <g>
        <rect x={830} y={1255} width={230} height={20} fill="#8f6a44" {...ink} />
        <path d="M845 1275 V1400 M1045 1275 V1400" stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <rect x={905} y={1225} width={80} height={30} fill={y2k ? '#7fd6e6' : '#d9d2bd'} {...ink} />
        <rect x={845} y={1070} width={200} height={160} rx={y2k ? 40 : 14} fill={y2k ? '#5fc9dc' : '#e3dcc6'} opacity={y2k ? 0.92 : 1} {...ink} />
        <clipPath id={`pc${id}`}><rect x={868} y={1090} width={154} height={116} rx={10} /></clipPath>
        <rect x={868} y={1090} width={154} height={116} rx={10} fill="#0d1030" />
        <g clipPath={`url(#pc${id})`}>
          {y2k ? Array.from({length: 18}).map((_, i) => { const a = rnd(`st${i}`, 0, 6.28), u = (t * 0.6 + i / 18) % 1; return <circle key={i} cx={945 + Math.cos(a) * u * 110} cy={1148 + Math.sin(a) * u * 80} r={1 + u * 4} fill="#fff" />; })
            : <rect x={bx} y={by} width={44} height={44} fill={['#ff4fa3', '#ffd23f', '#43e0e0'][Math.floor(t * 0.8) % 3]} />}
        </g>
        <rect x={868} y={1090} width={154} height={116} rx={10} fill="none" stroke={INK} strokeWidth={5} />
      </g>
    );
  }
  if (kind === 'e07') {   // flat TV on the wall over a low console, a moving wave on screen
    let d = 'M846 1020'; for (let x = 846; x <= 1054; x += 8) d += ` L${x} ${1020 + 18 * Math.sin(x * 0.04 + t * 3)}`;
    return (
      <g>
        <rect x={830} y={940} width={240} height={150} rx={8} fill="#16181d" {...ink} />
        <clipPath id={`ft${id}`}><rect x={846} y={954} width={208} height={122} /></clipPath>
        <g clipPath={`url(#ft${id})`}><rect x={846} y={954} width={208} height={122} fill="#2a6fd6" /><path d={d + ' L1054 1080 L846 1080Z'} fill="#9ed0ff" /></g>
        <rect x={840} y={1310} width={220} height={90} fill="#f5f6f8" {...ink} />
        <path d="M950 1310 V1400" stroke={INK} strokeWidth={5} />
      </g>
    );
  }
  if (kind === 'e11') {   // plant with swaying leaves
    return (
      <g>
        {[-0.9, -0.35, 0.2, 0.75].map((a, i) => { const sw = 0.06 * Math.sin(t * 1.6 + i); return (
          <g key={i} transform={`translate(950 1290) rotate(${((a + sw) * 180) / Math.PI})`}>
            <path d="M0 0 V-150" stroke="#2f7d4a" strokeWidth={8} />
            <path d="M0 -150 C-60 -170 -60 -260 0 -290 C60 -260 60 -170 0 -150Z" fill="#3fae6a" {...ink} strokeWidth={6} />
          </g>
        ); })}
        <path d="M895 1290 H1005 L990 1400 H910Z" fill="#ff7a59" {...ink} />
      </g>
    );
  }
  if (kind === 'e19') {   // side table with a smart speaker whose light ring turns
    const a = t * 3;
    return (
      <g>
        <rect x={860} y={1245} width={170} height={20} rx={8} fill="#d9c4a8" {...ink} />
        <path d="M880 1265 L870 1400 M1010 1265 L1020 1400" stroke={INK} strokeWidth={12} strokeLinecap="round" />
        <rect x={905} y={1110} width={80} height={135} rx={26} fill="#e8e2da" {...ink} />
        <ellipse cx={945} cy={1112} rx={40} ry={12} fill="#1b1b1f" />
        {Array.from({length: 12}).map((_, i) => { const u = (i / 12) * Math.PI * 2; return <circle key={i} cx={945 + 34 * Math.cos(u)} cy={1112 + 9 * Math.sin(u)} r={4} fill="#3ad7ff" opacity={0.25 + 0.75 * (0.5 + 0.5 * Math.cos(u - a))} />; })}
      </g>
    );
  }
  // e26: ring light on a tripod
  return (
    <g>
      <path d="M950 1090 V1300 M950 1300 L890 1400 M950 1300 L1010 1400 M950 1300 V1400" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <circle cx={950} cy={1000} r={100} fill="#fff" opacity={0.18 + 0.06 * Math.sin(t * 4)} />
      <circle cx={950} cy={1000} r={82} fill="none" stroke="#fffbea" strokeWidth={22} />
      <circle cx={950} cy={1000} r={82} fill="none" stroke={INK} strokeWidth={4} opacity={0.6} />
      <rect x={936} y={980} width={28} height={50} rx={5} fill="#2a2d36" stroke={INK} strokeWidth={4} />
    </g>
  );
};

/** one era's room (no ruler) */
const Room: React.FC<{kind: EraKind; t: number; year: number; id: string}> = ({kind, t, year, id}) => {
  const L = ERA_LOOK[kind];
  const ang = (year - 1973) * Math.PI + t * 0.7;
  return (
    <g>
      <rect width={1080} height={1150} fill={L.wall} />
      <Pattern kind={kind} t={t} id={id} />
      <radialGradient id={`gl${id}`}><stop offset="0" stopColor="#fff" stopOpacity={1} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></radialGradient>
      <ellipse cx={720} cy={940} rx={470} ry={560} fill={`url(#gl${id})`} opacity={L.glow * 1.6} />
      <rect y={1150} width={1080} height={250} fill={L.low} />
      {kind === 'e70' && Array.from({length: 18}).map((_, i) => <line key={i} x1={i * 64 + 20} y1={1158} x2={i * 64 + 20} y2={1400} stroke="#6b3f1c" strokeWidth={5} />)}
      {kind === 'e26' ? (
        <g><rect y={1140} width={1080} height={20} fill={`hsl(${(t * 70) % 360} 90% 62%)`} /><rect y={1120} width={1080} height={60} fill={`hsl(${(t * 70) % 360} 90% 62%)`} opacity={0.25} /></g>
      ) : <rect y={1140} width={1080} height={20} fill={L.rail} stroke={INK} strokeWidth={5} />}
      <ellipse cx={720} cy={1400} rx={380} ry={60} fill="#fff" opacity={L.glow * 0.6} />
      {/* wall clock: hands race while the years roll */}
      <g transform="translate(150 1010)">
        <circle r={74} fill="#fbf6ea" stroke={L.accent} strokeWidth={14} />
        <circle r={81} fill="none" stroke={INK} strokeWidth={6} />
        {Array.from({length: 12}).map((_, i) => <line key={i} x1={0} y1={-56} x2={0} y2={-46} stroke={INK} strokeWidth={5} transform={`rotate(${i * 30})`} />)}
        <line x1={0} y1={0} x2={0} y2={-52} stroke={INK} strokeWidth={7} strokeLinecap="round" transform={`rotate(${(ang * 180) / Math.PI})`} />
        <line x1={0} y1={0} x2={0} y2={-34} stroke={INK} strokeWidth={9} strokeLinecap="round" transform={`rotate(${(ang * 15) / Math.PI})`} />
        <circle r={7} fill={INK} />
      </g>
      <EraObject kind={kind} t={t} id={id} />
      {/* floor */}
      <rect y={1400} width={1080} height={520} fill={L.floor} />
      {kind === 'e80' ? Array.from({length: 7}).map((_, r) => Array.from({length: 12}).map((__, c) => (r + c) % 2 ? <rect key={`${r}-${c}`} x={c * 100 - 20 + (r * 18)} y={1400 + r * 80} width={100} height={80} fill={L.floor2} /> : null))
        : kind === 'e70' ? Array.from({length: 120}).map((_, i) => <circle key={i} cx={rnd(`cp${i}`, 0, 1080)} cy={rnd(`cq${i}`, 1405, 1920)} r={5} fill={L.floor2} />)
        : Array.from({length: 8}).map((_, i) => <line key={i} x1={0} y1={1440 + i * 64} x2={1080} y2={1440 + i * 64} stroke={L.floor2} strokeWidth={6} />)}
      <line x1={0} y1={1400} x2={1080} y2={1400} stroke={INK} strokeWidth={8} />
    </g>
  );
};

/** year ruler along the floor; year = the float year under the centre marker */
const YearRuler: React.FC<{year: number; t: number}> = ({year}) => {
  const PX = 64, ticks: React.ReactNode[] = [];
  for (let y = Math.floor(year - 10); y <= Math.ceil(year + 10); y++) {
    const x = 540 + (y - year) * PX, major = y % 5 === 0;
    ticks.push(<line key={y} x1={x} y1={1456} x2={x} y2={major ? 1500 : 1478} stroke="#fff" strokeWidth={major ? 6 : 4} opacity={0.9} />);
    if (major) ticks.push(<text key={`l${y}`} x={x} y={1536} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill="#fff" opacity={0.85}>{y}</text>);
  }
  return (
    <g>
      <rect x={-10} y={1452} width={1100} height={96} fill="#15161d" opacity={0.86} />
      <line x1={-10} y1={1452} x2={1090} y2={1452} stroke={INK} strokeWidth={6} />
      <line x1={-10} y1={1548} x2={1090} y2={1548} stroke={INK} strokeWidth={6} />
      {ticks}
      <path d="M520 1446 L560 1446 L540 1478Z" fill="#ffc93c" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

export const EraRoom: React.FC<{t: number; era: EraKind; next?: EraKind; wipe?: number; dir?: number; year: number; id?: string}> = ({t, era, next, wipe = 0, dir = 1, year, id = 'er'}) => {
  const u = clamp(wipe), edge = dir > 0 ? u * 1160 - 40 : 1120 - u * 1160;
  return (
    <g>
      <Room kind={era} t={t} year={year} id={`${id}a`} />
      {next && u > 0 && (
        <g>
          <clipPath id={`${id}w`}>{dir > 0 ? <rect x={-10} y={0} width={edge + 10} height={1920} /> : <rect x={edge} y={0} width={1200} height={1920} />}</clipPath>
          <g clipPath={`url(#${id}w)`}><Room kind={next} t={t} year={year} id={`${id}b`} /></g>
          {u < 1 && <g><rect x={edge - 18} y={0} width={36} height={1452} fill="#fff" opacity={0.85} /><rect x={edge - 4} y={0} width={8} height={1452} fill={INK} /></g>}
        </g>
      )}
      <YearRuler year={year} t={t} />
    </g>
  );
};

// ---------- year counter ----------
const digitPos = (v: number, k: number) => {
  const p = 10 ** k, base = Math.floor(v / p) % 10, lower = ((v % p) + p) % p;
  return base + Math.max(0, lower - (p - 1));
};
export const YearCounter: React.FC<{t: number; v: number; speed?: number; bump?: number; accent?: string; id?: string}> = ({v, speed = 0, bump = 0, accent = '#ffc93c', id = 'yc'}) => {
  const W = 150, H = 184, s = 1 + 0.07 * bump;
  return (
    <g transform={`scale(${s})`}>
      <rect x={-362} y={-118} width={724} height={236} rx={30} fill="#15161d" stroke={INK} strokeWidth={10} />
      <rect x={-348} y={-104} width={696} height={208} rx={22} fill="none" stroke={accent} strokeWidth={6} />
      {[3, 2, 1, 0].map((k, i) => {
        const x = -255 + i * 170, pos = digitPos(v, k), base = Math.floor(pos), f = pos - base, blur = Math.min(9, (Math.abs(speed) / 10 ** k) * 0.45);
        return (
          <g key={k} transform={`translate(${x} 0)`}>
            <clipPath id={`${id}c${k}`}><rect x={-W / 2} y={-H / 2} width={W} height={H} rx={14} /></clipPath>
            <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={14} fill="#fbf6ea" />
            <rect x={-W / 2} y={-H / 2} width={W} height={H / 2} rx={14} fill="#fffdf6" />
            <filter id={`${id}b${k}`} x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation={`0 ${blur.toFixed(2)}`} /></filter>
            <g clipPath={`url(#${id}c${k})`}>
              <g filter={blur > 0.3 ? `url(#${id}b${k})` : undefined}>
                {[0, 1].map((j) => <text key={j} x={0} y={(j - f) * H + 58} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={164} fill={INK}>{(((base + j) % 10) + 10) % 10}</text>)}
              </g>
            </g>
            <line x1={-W / 2} y1={0} x2={W / 2} y2={0} stroke="#15161d" strokeWidth={4} opacity={0.5} />
            <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={14} fill="none" stroke={INK} strokeWidth={6} />
          </g>
        );
      })}
    </g>
  );
};

// ---------- phones ----------
export type PhoneKind = 'proto73' | 'brick83' | 'bar92' | 'flip96' | 'cam99' | 'touch07' | 'big11' | 'fold19' | 'slab26';
export type PhoneState = {open?: number; fold?: number; tap?: number; tapX?: number; tapY?: number; shot?: number; scroll?: number; t?: number};
/** body box of a phone: w, h, and the box centre (cx, cy) in the phone's own coordinates (antennas not counted) */
export const phoneBox = (kind: PhoneKind, st: PhoneState = {}) => {
  switch (kind) {
    case 'proto73': return {w: 112, h: 330, cx: 0, cy: 0, body: '#d9c79c', ant: 120};
    case 'brick83': return {w: 104, h: 320, cx: 0, cy: 0, body: '#e9e4d4', ant: 110};
    case 'bar92': return {w: 96, h: 240, cx: 0, cy: 0, body: '#43474f', ant: 40};
    case 'flip96': { const o = Math.max(0, -Math.cos(Math.PI * clamp(st.open ?? 0))); return {w: 82, h: 150 + 140 * o, cx: 0, cy: 75 - (150 + 140 * o) / 2 + 0, body: '#2b2c33', ant: 26}; }
    case 'cam99': return {w: 90, h: 196, cx: 0, cy: 0, body: '#b8c0cc', ant: 22};
    case 'touch07': return {w: 96, h: 182, cx: 0, cy: 0, body: '#1d1e22', ant: 0};
    case 'big11': return {w: 118, h: 226, cx: 0, cy: 0, body: '#222428', ant: 0};
    case 'fold19': { const o = Math.max(0, -Math.cos(Math.PI * clamp(st.fold ?? 0))); return {w: 89 + 89 * o, h: 236, cx: -44.5 + 44.5 * o, cy: 0, body: '#262a31', ant: 0}; }
    default: return {w: 106, h: 222, cx: 0, cy: 0, body: '#2a2d36', ant: 0};
  }
};

const Key: React.FC<{x: number; y: number; w?: number; h?: number; fill?: string}> = ({x, y, w = 22, h = 16, fill = '#f3ead2'}) => (
  <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={5} fill={fill} stroke={INK} strokeWidth={3} />
);
const keypad = (cols: number, rows: number, x0: number, x1: number, y0: number, y1: number, fill: string, w?: number, h?: number) => {
  const out: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push(<Key key={`${r}-${c}`} x={lerp(x0, x1, cols === 1 ? 0.5 : c / (cols - 1))} y={lerp(y0, y1, rows === 1 ? 0.5 : r / (rows - 1))} w={w} h={h} fill={fill} />);
  return out;
};
const Icons: React.FC<{x: number; y: number; w: number; h: number; cols: number; rows: number; size: number; seed: string; hot?: number; hotK?: number}> = ({x, y, w, h, cols, rows, size, seed, hot = -1, hotK = 0}) => {
  const cs = ['#ff5a5f', '#ffb400', '#34c759', '#0a84ff', '#af52de', '#ff9f0a', '#5ac8fa', '#ff2d55', '#30d158'];
  const out: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c, cx = x + (c + 0.5) * (w / cols), cy = y + (r + 0.5) * (h / rows), s = size * (i === hot ? 1 + 0.35 * hotK : 1);
    out.push(<rect key={i} x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx={s * 0.26} fill={cs[Math.floor(rnd(seed + i, 0, cs.length))]} />);
  }
  return <g>{out}</g>;
};
const Ripple: React.FC<{x: number; y: number; u: number}> = ({x, y, u}) => (u <= 0 || u >= 1 ? null : <circle cx={x} cy={y} r={6 + 26 * eout(u)} fill="none" stroke="#fff" strokeWidth={4} opacity={1 - u} />);

/** one phone, drawn around its body centre (box from phoneBox) */
export const PhoneArt: React.FC<{kind: PhoneKind; st?: PhoneState; id?: string}> = ({kind, st = {}, id = 'ph'}) => {
  const t = st.t ?? 0;
  if (kind === 'proto73') return (
    <g>
      <rect x={14} y={-165 - 120} width={18} height={130} rx={9} fill="#3d3a36" {...ink} />
      <rect x={-56} y={-165} width={112} height={330} rx={16} fill="#d9c79c" {...ink} />
      <rect x={-44} y={-150} width={88} height={300} rx={10} fill="#cbb689" />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-26} y={-138 + i * 11} width={52} height={5} rx={2.5} fill="#6d5a3a" />)}
      <rect x={-34} y={-70} width={68} height={22} rx={4} fill="#8c7a58" stroke={INK} strokeWidth={3} />
      {keypad(3, 5, -26, 26, -10, 120, '#f3ead2', 22, 18)}
    </g>
  );
  if (kind === 'brick83') return (
    <g>
      <line x1={28} y1={-160} x2={28} y2={-270} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <circle cx={28} cy={-272} r={9} fill={INK} />
      <rect x={-52} y={-160} width={104} height={320} rx={14} fill="#e9e4d4" {...ink} />
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={-18 + i * 12} cy={-140} r={3} fill="#6b6b70" />)}
      <rect x={-38} y={-122} width={76} height={30} rx={4} fill="#120a0a" stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-30 + i * 16} y={-114} width={10} height={14} rx={2} fill="#ff3b30" opacity={0.6 + 0.4 * Math.sin(t * 6 + i)} />)}
      <rect x={-42} y={-80} width={84} height={226} rx={10} fill="#3a3b42" />
      {keypad(3, 6, -24, 24, -58, 128, '#c9cbd2', 22, 17)}
    </g>
  );
  if (kind === 'bar92') return (
    <g>
      <rect x={18} y={-120 - 44} width={20} height={50} rx={8} fill="#2a2c31" {...ink} />
      <rect x={-48} y={-120} width={96} height={240} rx={18} fill="#43474f" {...ink} />
      <rect x={-18} y={-108} width={36} height={6} rx={3} fill="#1c1d21" />
      <rect x={-38} y={-92} width={76} height={70} rx={6} fill="#a8c47a" stroke={INK} strokeWidth={4} />
      <text x={-32} y={-64} fontFamily="DejaVu Sans Mono, monospace" fontWeight={700} fontSize={13} fill="#24321a">Merry</text>
      <text x={-32} y={-46} fontFamily="DejaVu Sans Mono, monospace" fontWeight={700} fontSize={13} fill="#24321a">Christmas</text>
      <rect x={-32} y={-38} width={8} height={10} fill="#24321a" opacity={Math.sin(t * 8) > 0 ? 1 : 0} />
      <Key x={-22} y={-6} w={30} h={14} fill="#9aa0aa" /><Key x={22} y={-6} w={30} h={14} fill="#9aa0aa" />
      {keypad(3, 4, -26, 26, 22, 100, '#c7ccd4', 22, 15)}
    </g>
  );
  if (kind === 'flip96') {   // hinge at y 0: keypad half below (0..150), lid above when open
    const s = -Math.cos(Math.PI * clamp(st.open ?? 0)), inner = s > 0;
    return (
      <g transform="translate(0 -75)">
        <rect x={-41} y={0} width={82} height={150} rx={14} fill="#2b2c33" {...ink} />
        <rect x={-33} y={10} width={66} height={128} rx={9} fill="#3a3b44" />
        {keypad(3, 4, -20, 20, 40, 120, '#9da3ad', 18, 13)}
        <rect x={-18} y={16} width={36} height={12} rx={6} fill="#5b616d" />
        <g transform={`scale(1 ${s})`}>
          <rect x={-41} y={-140} width={82} height={140} rx={14} fill={inner ? '#2b2c33' : '#24252b'} {...ink} strokeWidth={7 / Math.max(0.2, Math.abs(s))} />
          {inner ? (
            <g>
              <rect x={-30} y={-112} width={60} height={46} rx={5} fill="#8fb4c9" stroke={INK} strokeWidth={4} />
              <rect x={-14} y={-130} width={28} height={6} rx={3} fill="#111" />
            </g>
          ) : (
            <g><rect x={-28} y={-120} width={56} height={90} rx={10} fill="#33343c" /><circle cx={0} cy={-26} r={6} fill="#5b616d" /></g>
          )}
        </g>
        <rect x={22} y={-24} width={14} height={30} rx={6} fill="#1c1c22" {...ink} strokeWidth={5} transform={`translate(0 ${s > 0 ? -140 * s + 10 : 0})`} />
      </g>
    );
  }
  if (kind === 'cam99') {
    const flash = clamp(st.shot ?? 0);
    return (
      <g>
        <rect x={20} y={-98 - 26} width={16} height={32} rx={6} fill="#7d8594" {...ink} strokeWidth={5} />
        <rect x={-45} y={-98} width={90} height={196} rx={22} fill="#b8c0cc" {...ink} />
        <circle cx={0} cy={-80} r={9} fill="#1b1b1f" stroke="#5b6b85" strokeWidth={3} /><circle cx={3} cy={-83} r={2.5} fill="#fff" />
        <rect x={-33} y={-64} width={66} height={62} rx={6} fill="#22306b" stroke={INK} strokeWidth={4} />
        <g opacity={1 - flash * 0.8}>
          <circle cx={0} cy={-34} r={18} fill="#fff" stroke={INK} strokeWidth={3} />
          <circle cx={-6} cy={-37} r={2.5} fill={INK} /><circle cx={6} cy={-37} r={2.5} fill={INK} />
          <path d="M-14 -50 L14 -50 L12 -62 L-12 -62Z" fill="#2447d6" />
        </g>
        {flash > 0 && <rect x={-33} y={-64} width={66} height={62} rx={6} fill="#fff" opacity={flash} />}
        <circle cx={0} cy={20} r={13} fill="#8b93a3" stroke={INK} strokeWidth={3} />
        {keypad(3, 4, -24, 24, 44, 86, '#e5e9f0', 20, 9)}
      </g>
    );
  }
  if (kind === 'touch07') {
    const tu = st.tap ?? -1;
    return (
      <g>
        <rect x={-48} y={-91} width={96} height={182} rx={18} fill="#1d1e22" stroke="#c9ccd2" strokeWidth={6} />
        <rect x={-51} y={-94} width={102} height={188} rx={21} fill="none" stroke={INK} strokeWidth={5} />
        <rect x={-12} y={-80} width={24} height={4} rx={2} fill="#555" />
        <clipPath id={`${id}s7`}><rect x={-40} y={-66} width={80} height={120} rx={3} /></clipPath>
        <g clipPath={`url(#${id}s7)`}>
          <rect x={-40} y={-66} width={80} height={120} fill="#3b7fe0" /><rect x={-40} y={-6} width={80} height={60} fill="#7fb8ff" opacity={0.6} />
          <Icons x={-38} y={-62} w={76} h={84} cols={4} rows={4} size={14} seed="t7" hot={5} hotK={tu > 0 && tu < 1 ? Math.sin(Math.PI * tu) : 0} />
          <rect x={-40} y={34} width={80} height={20} fill="#fff" opacity={0.3} />
          <Icons x={-38} y={34} w={76} h={20} cols={4} rows={1} size={13} seed="d7" />
          <Ripple x={st.tapX ?? -9} y={st.tapY ?? -30} u={tu} />
        </g>
        <circle cx={0} cy={72} r={9} fill="none" stroke="#6c6f77" strokeWidth={3} />
      </g>
    );
  }
  if (kind === 'big11') return (
    <g>
      <rect x={-59} y={-113} width={118} height={226} rx={16} fill="#222428" {...ink} />
      <rect x={-14} y={-104} width={28} height={4} rx={2} fill="#555" />
      <clipPath id={`${id}s11`}><rect x={-52} y={-94} width={104} height={184} rx={3} /></clipPath>
      <g clipPath={`url(#${id}s11)`}>
        <rect x={-52} y={-94} width={104} height={184} fill="#11a37f" /><circle cx={30} cy={-60} r={70} fill="#5be0b9" opacity={0.5} />
        <Icons x={-50} y={-88} w={100} h={150} cols={4} rows={5} size={17} seed="b11" />
      </g>
      <rect x={-16} y={97} width={32} height={9} rx={4.5} fill="none" stroke="#777" strokeWidth={3} />
      <path d="M44 100 L54 76 L58 78 L50 104Z" fill="#9aa0aa" stroke={INK} strokeWidth={3} />
    </g>
  );
  if (kind === 'fold19') {   // hinge at x 0: left half (-89..0) stays, right half swings open from folded-over
    const s = -Math.cos(Math.PI * clamp(st.fold ?? 0)), inner = s > 0;
    return (
      <g>
        <rect x={-89} y={-118} width={89} height={236} rx={12} fill="#262a31" {...ink} />
        <clipPath id={`${id}fl`}><rect x={-82} y={-110} width={80} height={220} rx={6} /></clipPath>
        <g clipPath={`url(#${id}fl)`}><rect x={-82} y={-110} width={160} height={220} fill="#ff8a65" /><circle cx={0} cy={-30} r={90} fill="#ffd166" opacity={0.6} /><Icons x={-80} y={-104} w={156} h={170} cols={6} rows={6} size={16} seed="f19" /></g>
        <g transform={`scale(${s} 1)`}>
          <rect x={0} y={-118} width={89} height={236} rx={12} fill={inner ? '#262a31' : '#30353d'} {...ink} strokeWidth={7 / Math.max(0.2, Math.abs(s))} />
          {inner ? (
            <g>
              <clipPath id={`${id}fr`}><rect x={2} y={-110} width={80} height={220} rx={6} /></clipPath>
              <g clipPath={`url(#${id}fr)`}><rect x={-78} y={-110} width={160} height={220} fill="#ff8a65" /><circle cx={0} cy={-30} r={90} fill="#ffd166" opacity={0.6} /><Icons x={-76} y={-104} w={156} h={170} cols={6} rows={6} size={16} seed="f19" /></g>
            </g>
          ) : (
            <g><rect x={18} y={-80} width={54} height={120} rx={6} fill="#1c3550" /><Icons x={20} y={-76} w={50} h={60} cols={2} rows={3} size={12} seed="fc" /></g>
          )}
        </g>
        {inner && <line x1={0} y1={-110} x2={0} y2={110} stroke="#000" strokeWidth={3} opacity={0.25} />}
      </g>
    );
  }
  // slab26: nearly all screen, a feed that scrolls
  const sc = st.scroll ?? t * 140;
  return (
    <g>
      <rect x={-53} y={-111} width={106} height={222} rx={20} fill="#8d93a0" {...ink} />
      <clipPath id={`${id}s26`}><rect x={-48} y={-106} width={96} height={212} rx={16} /></clipPath>
      <g clipPath={`url(#${id}s26)`}>
        <rect x={-48} y={-106} width={96} height={212} fill="#0f1117" />
        {Array.from({length: 5}).map((_, i) => {
          const y = ((((i * 84 - sc) % 420) + 420) % 420) - 150;
          return (
            <g key={i} transform={`translate(0 ${y})`}>
              <rect x={-40} y={0} width={80} height={46} rx={6} fill={['#ff6b6b', '#4dabf7', '#ffd43b', '#69db7c', '#b197fc'][i]} />
              <rect x={-40} y={52} width={60} height={7} rx={3.5} fill="#5c6170" /><rect x={-40} y={64} width={40} height={7} rx={3.5} fill="#3d414c" />
            </g>
          );
        })}
      </g>
      <circle cx={0} cy={-96} r={4.5} fill="#000" />
    </g>
  );
};

const hexLerp = (a: string, b: string, u: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return `rgb(${A.map((x, i) => Math.round(lerp(x, B[i], u))).join(',')})`;
};
/** phone A turning into phone B as u goes 0 -> 1 (A's box centre stays at the origin) */
export const PhoneMorph: React.FC<{a: PhoneKind; sa?: PhoneState; b: PhoneKind; sb?: PhoneState; u: number; id?: string}> = ({a, sa = {}, b, sb = {}, u, id = 'pm'}) => {
  if (u <= 0) return <g transform={`translate(${-phoneBox(a, sa).cx} ${-phoneBox(a, sa).cy})`}><PhoneArt kind={a} st={sa} id={id} /></g>;
  if (u >= 1) return <g transform={`translate(${-phoneBox(b, sb).cx} ${-phoneBox(b, sb).cy})`}><PhoneArt kind={b} st={sb} id={id} /></g>;
  const A = phoneBox(a, sa), B = phoneBox(b, sb), e = clamp(u), sq = Math.sin(Math.PI * e);
  const w = lerp(A.w, B.w, e) * (1 + 0.18 * sq), h = lerp(A.h, B.h, e) * (1 - 0.14 * sq), ant = lerp(A.ant, B.ant, e);
  const art = (k: PhoneKind, s: PhoneState, X: typeof A, o: number, tag: string) => o <= 0 ? null : (
    <g opacity={o} transform={`scale(${w / X.w} ${h / X.h}) translate(${-X.cx} ${-X.cy})`}><PhoneArt kind={k} st={s} id={id + tag} /></g>
  );
  return (
    <g>
      {ant > 2 && <rect x={w * 0.18} y={-h / 2 - ant} width={14} height={ant + 10} rx={7} fill="#3a3b42" {...ink} strokeWidth={5} />}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={Math.min(w, h) * 0.17} fill={hexLerp(A.body, B.body, e)} {...ink} />
      <rect x={-w / 2 + 10} y={-h / 2 + 14} width={w - 20} height={h * 0.45} rx={8} fill="#fff" opacity={0.18 * sq} />
      {art(a, sa, A, 1 - e * 2, 'A')}
      {art(b, sb, B, e * 2 - 1, 'B')}
      {e > 0.3 && e < 0.85 && Array.from({length: 10}).map((_, i) => { const ang = (i / 10) * Math.PI * 2, k = seg(e, 0.3, 0.85), r0 = Math.max(w, h) * 0.45 + 40 * k;
        return <line key={i} x1={Math.cos(ang) * r0} y1={Math.sin(ang) * r0} x2={Math.cos(ang) * (r0 + 26 * (1 - k) + 8)} y2={Math.sin(ang) * (r0 + 26 * (1 - k) + 8)} stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={1 - k} />; })}
    </g>
  );
};

// ---------- balance scale ----------
export const BalanceScale: React.FC<{t: number; x: number; tilt: number; rise?: number; arm?: number; left?: React.ReactNode; right?: React.ReactNode}> = ({x, tilt, rise = 1, arm = 200, left, right}) => {
  const py = 1030, hang = 150, brass = '#d8a948';
  const end = (s: number): [number, number] => [x + s * arm * Math.cos(tilt), py + s * arm * Math.sin(tilt)];
  const pan = (s: number, kid: React.ReactNode) => {
    const [hx, hy] = end(s), y = hy + hang;
    return (
      <g>
        <path d={`M${hx} ${hy} L${hx - 100} ${y} M${hx} ${hy} L${hx + 100} ${y} M${hx} ${hy} L${hx} ${y}`} stroke={INK} strokeWidth={5} />
        <g transform={`translate(${hx} ${y})`}>{kid}</g>
        <path d={`M${hx - 120} ${y} Q${hx} ${y + 70} ${hx + 120} ${y}Z`} fill={brass} {...ink} />
        <circle cx={hx} cy={hy} r={10} fill={brass} stroke={INK} strokeWidth={5} />
      </g>
    );
  };
  const r = eback(clamp(rise));
  return (
    <g transform={`translate(${x} 1400) scale(${Math.max(0.001, r)}) translate(${-x} -1400)`}>
      <path d={`M${x - 130} 1400 L${x - 90} 1350 L${x + 90} 1350 L${x + 130} 1400Z`} fill={brass} {...ink} />
      <rect x={x - 14} y={py} width={28} height={330} fill={brass} {...ink} />
      <path d={`M${end(-1)[0]} ${end(-1)[1]} L${end(1)[0]} ${end(1)[1]}`} stroke={INK} strokeWidth={28} strokeLinecap="round" />
      <path d={`M${end(-1)[0]} ${end(-1)[1]} L${end(1)[0]} ${end(1)[1]}`} stroke={brass} strokeWidth={15} strokeLinecap="round" />
      <path d={`M${x} ${py - 40} L${x - 16} ${py - 4} L${x + 16} ${py - 4}Z`} fill="#ff4d4d" stroke={INK} strokeWidth={5} strokeLinejoin="round" transform={`rotate(${(tilt * 180) / Math.PI} ${x} ${py})`} />
      <circle cx={x} cy={py} r={20} fill={brass} stroke={INK} strokeWidth={6} />
      {pan(-1, left)}
      {pan(1, right)}
    </g>
  );
};

// ---------- hands on things ----------
/** arm angles [upper, fore] that put the hand of a host drawn at (p.px, ground, scale) on world point `to` (rot 0). Elbow kept low. */
export const reach = (p: Pose, scale: number, ground: number, to: [number, number]): [number, number] => {
  const L = 78, sx = Math.sin(p.lean) * 126, sy = -Math.cos(p.lean) * 126 - p.hy;
  const vx = (to[0] - p.px) / scale - sx, vy = (to[1] - ground) / scale - sy;
  const d = clamp(Math.hypot(vx, vy), 8, 2 * L - 0.5), phi = Math.atan2(vx, vy), al = Math.acos(d / (2 * L));
  const s1: [number, number] = [phi + al, phi - al], s2: [number, number] = [phi - al, phi + al];
  return Math.cos(s1[0]) >= Math.cos(s2[0]) ? s1 : s2;
};
/** world point of the head centre for a pose (rot 0) */
export const headAtWorld = (p: Pose, scale: number, ground: number): [number, number] => {
  const nx = Math.sin(p.lean) * 140, ny = -Math.cos(p.lean) * 140;
  return [p.px + scale * (nx + Math.sin(p.lean + p.tilt) * 68), ground + scale * (ny - Math.cos(p.lean + p.tilt) * 68 - p.hy)];
};
