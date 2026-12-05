import React from 'react';
import {clamp, eback, lerp, rnd, seg, smooth} from './anim';
import {GROUND} from './backgrounds';
import {C, Pill, Txt} from './props';
import {INK} from './Stickman';

/**
 * Deep-time kit (added Dec 4, 2026 by earth-speedrun: "all of Earth's history as a speedrun").
 *
 *   speedrunAge(t, T, A0)  years ago at video time t when A0 years are squeezed into T seconds, linearly (0 at t >= T).
 *   DeepTime     the SET: one spot on Earth seen from the ground, drawn from `age` (years ago), so the whole planet changes under the
 *                host as the clock runs: molten crust with lava cracks and a red sky, the Moon-forming hit (`impact` = seconds since it,
 *                Theia drawn on its way in before that), rain and a rising sea, an orange methane-haze sky that turns blue at the Great
 *                Oxidation Event, microbial mats and stromatolites on the shore, snowball ice, Cambrian sea life, land plants and trees,
 *                dinosaurs crossing, the asteroid (`asteroid` = seconds since it hit, the fireball drawn on its way in before that) and its
 *                dust, and a small city on the horizon once `age` is 0. The planet's curve shows at the horizon (y about 1060 to 1150).
 *                Content area: the sky x 60-1020, y 120-700 is kept for the counter, bar and chips; the Moon sits at (200, 860);
 *                the sea is on the left (shore from x 560 at the horizon to x 250 at the bottom, x 455 at the floor line); host on the land, px 560-900.
 *                `city` 0..1 grows the city (default: 1 once age is 0). `id` prefixes the gradient ids (several on one page).
 *                Moving parts: lava glow and embers, rain, waves, drifting clouds, a smoking volcano, oxygen bubbles, swimming animals.
 *   YearCounter  the big "years ago" counter: digits in fixed slots (they roll without the number jumping sideways), label under it.
 *   SpeedrunBar  the progress bar with event ticks, a planet marker riding it and the fill coloured by era.
 *   SplitTimer   a speedrun timer readout (m:ss.cc), green while running, gold when it stops.
 *   ZoomStrip    one row of a nested zoom: a long bar standing for `span`, its right end marked, with a label and a value.
 */

export const speedrunAge = (t: number, T = 30, A0 = 4.54e9) => Math.max(0, A0 * (1 - t / T));
const GA = 1e9;
const wrap = (x: number, w: number) => ((x % w) + w) % w;
const mixHex = (a: string, b: string, u: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b), k = clamp(u);
  return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join('');
};
/** colour from a list of [ageGa, colour] stops, ages falling */
const ramp = (A: number, stops: [number, string][]) => {
  if (A >= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) if (A >= stops[i][0]) return mixHex(stops[i - 1][1], stops[i][1], (stops[i - 1][0] - A) / (stops[i - 1][0] - stops[i][0]));
  return stops[stops.length - 1][1];
};
const K = {stroke: INK, strokeWidth: 7, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

export const HORIZON = (x: number) => 1150 - 90 * (1 - ((x - 540) / 580) ** 2);   // the planet's curve
const SHORE = (y: number) => lerp(560, 250, (y - 1110) / (1960 - 1110));          // x of the shoreline at height y

// ---------- small things ----------
const Stromatolite: React.FC<{s: number}> = ({s}) => (s <= 0.01 ? null : (
  <g transform={`scale(${s})`}>
    <path d="M-62 0 Q-64 -52 -30 -62 Q0 -84 30 -62 Q64 -52 62 0Z" fill="#9a8a70" {...K} />
    <path d="M-52 -14 Q0 -34 52 -14 M-46 -32 Q0 -50 46 -32 M-30 -52 Q0 -66 30 -52" fill="none" stroke="#6f6250" strokeWidth={5} strokeLinecap="round" />
    <path d="M-30 -62 Q0 -84 30 -62 Q0 -70 -30 -62Z" fill="#6fae4a" stroke={INK} strokeWidth={4} />
  </g>
));
const Trilobite: React.FC<{t: number}> = ({t}) => (
  <g>
    <ellipse rx={34} ry={22} fill="#b58a5a" {...K} strokeWidth={6} />
    {[-14, 0, 14].map((x) => <line key={x} x1={x} y1={-20} x2={x} y2={20} stroke={INK} strokeWidth={4} />)}
    <path d="M-34 0 Q-46 -10 -50 -20 M-34 4 Q-46 10 -52 18" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" transform={`rotate(${6 * Math.sin(t * 20)})`} />
  </g>
);
const Jelly: React.FC<{t: number; seed: number}> = ({t, seed}) => {
  const p = Math.sin(t * 5 + seed);
  return (
    <g>
      <path d={`M-30 0 Q-30 -40 0 -42 Q30 -40 30 0 Q15 ${-6 + 4 * p} 0 0 Q-15 ${-6 + 4 * p} -30 0Z`} fill="#e7a8ff" fillOpacity={0.85} {...K} strokeWidth={5} />
      {[-18, -6, 6, 18].map((x, i) => <path key={x} d={`M${x} 0 q${6 * Math.sin(t * 6 + i)} 18 0 36 q${-6 * Math.sin(t * 6 + i)} 18 0 30`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />)}
    </g>
  );
};
const Tree: React.FC<{t: number; s: number; kind?: 'fern' | 'conifer'; seed?: number}> = ({t, s, kind = 'conifer', seed = 0}) => (s <= 0.01 ? null : (
  <g transform={`scale(${s}) rotate(${2 * Math.sin(t * 1.4 + seed)})`}>
    {kind === 'conifer' ? (
      <g>
        <rect x={-12} y={-90} width={24} height={90} fill="#7a5436" {...K} />
        <path d="M0 -250 L70 -150 L38 -150 L86 -70 L-86 -70 L-38 -150 L-70 -150Z" fill="#3c9a52" {...K} />
      </g>
    ) : (
      <g>
        <path d="M0 0 Q6 -60 0 -120" fill="none" stroke="#6b4a2e" strokeWidth={14} strokeLinecap="round" />
        {[-1, 1].map((d) => [0, 1, 2].map((i) => <path key={d + '' + i} d={`M0 ${-120 + i * 10} Q${d * 50} ${-150 + i * 22} ${d * 96} ${-112 + i * 34}`} fill="none" stroke="#3f9a45" strokeWidth={16} strokeLinecap="round" />))}
      </g>
    )}
  </g>
));
/** sauropod (long neck) or theropod, side view facing left, ink style; w = walk phase in cycles */
const Dino: React.FC<{kind: 'long' | 'rex'; w: number}> = ({kind, w}) => {
  const leg = (x: number, ph: number, len: number) => { const a = 0.45 * Math.sin(2 * Math.PI * (w + ph)); return <line x1={x} y1={0} x2={x + len * Math.sin(a)} y2={len * Math.cos(a)} stroke={INK} strokeWidth={kind === 'long' ? 30 : 18} strokeLinecap="round" />; };
  if (kind === 'long') return (
    <g>
      {leg(-70, 0, 120)}{leg(60, 0.5, 120)}
      <path d="M-130 -10 Q-120 -110 0 -110 Q120 -110 150 -30 Q230 -10 300 30 Q200 10 140 20 Q60 40 -110 30 Q-140 25 -130 -10Z" fill="#6fae5c" {...K} strokeWidth={8} />
      <path d="M-110 -40 Q-190 -120 -200 -300 Q-202 -330 -230 -330 Q-270 -332 -268 -306 Q-250 -300 -232 -296 Q-232 -150 -150 -20" fill="#6fae5c" {...K} strokeWidth={8} />
      <circle cx={-246} cy={-318} r={5} fill={INK} />
      {leg(-50, 0.5, 120)}{leg(80, 0, 120)}
    </g>
  );
  return (
    <g>
      {leg(10, 0, 110)}
      <path d="M-70 -60 Q-20 -110 60 -80 Q150 -60 230 -40 Q150 -20 80 0 Q0 20 -50 -10Z" fill="#d36a4a" {...K} strokeWidth={8} />
      <path d="M-60 -70 Q-90 -110 -140 -110 Q-190 -108 -200 -80 Q-196 -60 -150 -56 Q-110 -52 -70 -30" fill="#d36a4a" {...K} strokeWidth={8} />
      <path d="M-196 -72 L-150 -70" stroke={INK} strokeWidth={5} strokeLinecap="round" /><circle cx={-160} cy={-92} r={6} fill={INK} />
      <path d="M-40 -20 L-60 0" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      {leg(40, 0.5, 110)}
    </g>
  );
};
const City: React.FC<{t: number}> = ({t}) => (
  <g>
    {[[0, 120, 70], [80, 190, 60], [150, 90, 80], [240, 240, 56], [306, 150, 70], [386, 110, 60]].map(([x, h, w], i) => (
      <g key={i}>
        <rect x={x} y={-h} width={w} height={h} fill={['#6d7fa8', '#57688f', '#7a8cb3'][i % 3]} {...K} strokeWidth={6} />
        {Array.from({length: Math.floor(h / 34)}).map((_, j) => [0, 1].map((c) => (
          <rect key={j + '' + c} x={x + 12 + c * (w - 36)} y={-h + 14 + j * 34} width={12} height={14} fill={Math.sin(t * 3 + i * 7 + j * 3 + c) > -0.3 ? '#ffe58a' : '#3c4766'} />
        )))}
      </g>
    ))}
    <rect x={250} y={-300} width={10} height={60} fill={INK} /><circle cx={255} cy={-304} r={8} fill={Math.sin(t * 6) > 0 ? C.red : '#5a1f1f'} />
  </g>
);

// ---------- the set ----------
export const DeepTime: React.FC<{t: number; age: number; impact?: number; asteroid?: number; dinoPhase?: number; city?: number; id?: string}> = ({t, age, impact = -1, asteroid = -1, dinoPhase = 0, city, id = 'dt'}) => {
  const A = age / GA;   // billions of years ago
  const molten = clamp((A - 4.3) / 0.15);                         // 1 while the crust is molten, gone by 4.3 Ga
  const sea = smooth(seg(-A, -4.44, -4.36));                       // the ocean fills between 4.44 and 4.36 Ga (zircons: water by about 4.4 Ga)
  const ice = A <= 0.7165 && A >= 0.635 ? smooth(clamp(Math.min((0.7165 - A) / 0.012, (A - 0.635) / 0.012))) : 0;   // Sturtian to the end of the Marinoan
  const blue = smooth(seg(-A, -2.48, -2.3));                       // Great Oxidation Event: haze gone, sky blue
  const life = smooth(seg(-A, -3.5, -3.42));                       // stromatolites from about 3.48 Ga
  const cambrian = smooth(seg(-A, -0.545, -0.535)), plants = smooth(seg(-A, -0.48, -0.44)), trees = smooth(seg(-A, -0.395, -0.37));
  const dust = asteroid >= 0 ? clamp(1 - asteroid / 0.42) : 0;
  const cityS = city ?? (age <= 0 ? 1 : 0);
  const skyTop = ramp(A, [[4.5, '#2a0d0b'], [4.36, '#5a2216'], [4.1, '#c56a3a'], [3.6, '#d98844'], [2.48, '#d98844'], [2.3, '#4f9ee8'], [0, '#4f9ee8']]);
  const skyBot = ramp(A, [[4.5, '#a8321a'], [4.36, '#b4583a'], [4.1, '#f0b06a'], [2.48, '#f2be7c'], [2.3, '#bfe6ff'], [0, '#bfe6ff']]);
  const land = ramp(A, [[4.4, '#3a2620'], [4.3, '#6f5f56'], [0.48, '#8a7462'], [0.44, '#7cbf6a'], [0, '#7cbf6a']]);
  const land2 = ramp(A, [[4.4, '#2a1a16'], [4.3, '#5a4c45'], [0.48, '#6f5d4f'], [0.44, '#5fa857'], [0, '#5fa857']]);
  const seaCol = ramp(A, [[4.3, '#3d8a84'], [2.48, '#3d8a84'], [2.3, '#2f7fd0'], [0, '#2f7fd0']]);
  const hz = HORIZON;
  const horizonPath = `M-60 ${hz(-60)} Q540 ${2 * 1060 - (hz(-60) + hz(1140)) / 2} 1140 ${hz(1140)}`;
  const seaTop = lerp(1960, 1068, sea);
  // impactor before the hit, flash after
  const theia = impact < 0 ? 1 + impact / 0.3 : -1;   // 0..1 on the way in (drawn only in the last 0.3 s before the hit, and on frame 1)
  const flash = impact >= 0 ? clamp(1 - impact / 0.5) : 0;
  const rock = asteroid < 0 && asteroid > -0.35 ? 1 + asteroid / 0.35 : -1;
  return (
    <g>
      <defs>
        <linearGradient id={id + 'Sky'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mixHex(skyTop, '#e9f4ff', ice * 0.6)} /><stop offset="1" stopColor={mixHex(skyBot, '#ffffff', ice * 0.6)} /></linearGradient>
        <linearGradient id={id + 'Land'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mixHex(land, '#f2f8ff', ice)} /><stop offset="1" stopColor={mixHex(land2, '#d6e8f6', ice)} /></linearGradient>
        <radialGradient id={id + 'Glow'} cx="0.5" cy="1" r="0.8"><stop offset="0" stopColor="#ff8a2a" stopOpacity={0.75} /><stop offset="1" stopColor="#ff8a2a" stopOpacity={0} /></radialGradient>
      </defs>
      <rect x={-300} y={-300} width={1680} height={2520} fill={`url(#${id}Sky)`} />
      {/* horizon glow while molten */}
      {molten > 0.01 && <rect x={-300} y={500} width={1680} height={700} fill={`url(#${id}Glow)`} opacity={molten} />}
      {/* stars in the dark early sky */}
      {molten > 0.01 && Array.from({length: 40}).map((_, i) => { const tw = 0.5 + 0.5 * Math.sin(t * rnd('dts' + i, 2, 5) + i); return <circle key={'s' + i} cx={rnd('dtx' + i, 0, 1080)} cy={rnd('dty' + i, 0, 1000)} r={rnd('dtr' + i, 2, 4.5) * (0.6 + 0.4 * tw)} fill="#fff" opacity={molten * (0.3 + 0.6 * tw)} />; })}
      {/* Theia on its way in (frame 1 included), then the debris ring that gathers into the Moon */}
      {theia >= 0 && theia <= 1 && (
        <g transform={`translate(${lerp(250, 470, theia ** 2)} ${lerp(780, 1050, theia ** 2)}) scale(${lerp(1, 2.1, theia ** 2)})`}>
          <circle r={95} fill="#a78c78" {...K} strokeWidth={8} />
          <circle cx={-28} cy={-20} r={22} fill="#8d7462" /><circle cx={30} cy={30} r={15} fill="#8d7462" /><circle cx={34} cy={-36} r={10} fill="#8d7462" />
          {[0, 1, 2].map((i) => <line key={i} x1={-120 - i * 30} y1={-100 + i * 50} x2={-260 - i * 40} y2={-200 + i * 30} stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.6} />)}
          <g transform="translate(0 -140)"><Txt size={44} fill="#fff" stroke={INK} sw={12}>THEIA</Txt></g>
        </g>
      )}
      {impact >= 0 && (() => {
        const g = smooth(seg(impact, 0.2, 2.6)), r = lerp(240, 0, g), mr = lerp(10, 78, smooth(seg(impact, 0.6, 2.8))) * lerp(1.15, 0.8, clamp((4.5 - A) / 4.5));
        return (
          <g transform={`translate(200 ${lerp(1000, 860, smooth(seg(impact, 0, 1.5)))})`}>
            {r > 2 && Array.from({length: 26}).map((_, i) => { const a = (i / 26) * Math.PI * 2 + impact * 1.4; return <circle key={i} cx={Math.cos(a) * r * 1.5} cy={Math.sin(a) * r * 0.45} r={rnd('deb' + i, 5, 13) * (1 - g * 0.6)} fill="#c9b9a8" stroke={INK} strokeWidth={3} />; })}
            <circle r={mr} fill="#ece6d6" {...K} strokeWidth={7} />
            {mr > 40 && <g><circle cx={-mr * 0.3} cy={-mr * 0.2} r={mr * 0.2} fill="#d6cdb8" /><circle cx={mr * 0.35} cy={mr * 0.25} r={mr * 0.14} fill="#d6cdb8" /></g>}
          </g>
        );
      })()}
      {/* clouds once there is weather, racing past like a time-lapse (it is a speedrun) */}
      {molten < 0.9 && [0, 1, 2, 3, 4, 5].map((i) => { const v = 300 + (i % 3) * 70, x = wrap(i * 260 + t * v, 1600) - 260, y = 720 + (i % 3) * 95 + (i > 2 ? 40 : 0), k = 0.85 + 0.25 * (i % 2); const col = mixHex(mixHex('#d9a070', '#ffffff', blue), '#ffffff', ice);
        return <g key={'c' + i} transform={`translate(${x} ${y}) scale(${k})`} opacity={1 - molten}>
          {[0, 1, 2].map((j) => <line key={j} x1={-130 - j * 10} y1={-10 + j * 16} x2={-230 - j * 40} y2={-10 + j * 16} stroke={col} strokeWidth={8} strokeLinecap="round" opacity={0.7} />)}
          <path d="M-110 24 Q-110 -24 -60 -24 Q-48 -66 0 -60 Q48 -84 74 -36 Q120 -36 116 24Z" fill={col} {...K} />
        </g>; })}
      {/* volcano on the horizon, right */}
      <g>
        <path d={`M760 ${hz(760) + 10} L900 ${hz(900) - 200} L960 ${hz(960) - 205} L1140 ${hz(1140) + 10}Z`} fill={mixHex(ramp(A, [[4.4, '#3b2a24'], [0.44, '#6a5648'], [0.4, '#5d7f4e'], [0, '#5d7f4e']]), '#f2f8ff', ice)} {...K} strokeWidth={8} />
        {[0, 1, 2, 3].map((i) => { const u = (t * 0.6 + i / 4) % 1, act = lerp(1, 0.35, clamp((4.4 - A) / 4)); return <circle key={i} cx={930 + 50 * Math.sin(u * 4 + i) - u * 90} cy={hz(930) - 230 - u * 260} r={(26 + u * 50) * act} fill={molten > 0.3 ? '#4a2a24' : '#8f8a86'} opacity={0.6 * (1 - u)} stroke={INK} strokeWidth={4} />; })}
        {A > 2 && <path d={`M905 ${hz(905) - 196} L925 ${hz(925) - 120} L915 ${hz(915) - 60}`} fill="none" stroke="#ff7a1e" strokeWidth={10} strokeLinecap="round" opacity={(0.6 + 0.4 * Math.sin(t * 5)) * clamp((A - 2) / 1)} />}
      </g>
      {/* the city, from today (`city` 0..1 grows it up out of the ground) */}
      {cityS > 0.01 && <g transform={`translate(560 ${hz(700) + 18}) scale(1 ${cityS})`}><City t={t} /></g>}
      {/* ground: the curved top of the planet */}
      <path d={`${horizonPath} L1140 1980 L-60 1980Z`} fill={`url(#${id}Land)`} {...K} strokeWidth={9} />
      {molten < 0.99 && [[640, 1190, 0.7], [960, 1300, 1], [780, 1560, 1.3], [1010, 1740, 1.5], [560, 1820, 1.4]].map(([x, y, k], i) => (
        <path key={'rk' + i} d={`M${x - 34 * k} ${y} Q${x - 30 * k} ${y - 26 * k} ${x - 6 * k} ${y - 30 * k} Q${x + 26 * k} ${y - 28 * k} ${x + 36 * k} ${y} Z`} fill={mixHex(ramp(A, [[4.3, '#4e403a'], [0.44, '#5a4c42'], [0.4, '#8f8a7e'], [0, '#8f8a7e']]), '#dfeaf5', ice)} {...K} strokeWidth={6} opacity={1 - molten} />))}
      {/* molten: lava cracks and pools */}
      {molten > 0.01 && (
        <g opacity={molten}>
          {[[620, 1180, 760, 1240, 980, 1200], [700, 1320, 860, 1290, 1080, 1360], [580, 1520, 820, 1600, 1060, 1540], [20, 1250, 260, 1330, 520, 1260], [40, 1600, 250, 1700, 480, 1650]].map(([a, b, c, d, e, f], i) => (
            <g key={i}><path d={`M${a} ${b} L${c} ${d} L${e} ${f}`} fill="none" stroke="#ff8a1e" strokeWidth={26} opacity={0.4 + 0.3 * Math.sin(t * 6 + i)} strokeLinejoin="round" /><path d={`M${a} ${b} L${c} ${d} L${e} ${f}`} fill="none" stroke="#ffd25a" strokeWidth={9} strokeLinejoin="round" /></g>))}
          {[[260, 1440, 150], [860, 1720, 170]].map(([x, y, w], i) => <ellipse key={'p' + i} cx={x} cy={y} rx={w} ry={w * 0.25} fill="#ff7a1e" stroke={INK} strokeWidth={7} opacity={0.85 + 0.15 * Math.sin(t * 4 + i)} />)}
          {Array.from({length: 18}).map((_, i) => { const u = (t * rnd('emv' + i, 0.6, 1.2) + rnd('emp' + i)) % 1; return <circle key={'e' + i} cx={rnd('emx' + i, 0, 1080) + 30 * Math.sin(u * 6 + i)} cy={lerp(1700, 900, u)} r={5} fill="#ffcf5a" opacity={1 - u} />; })}
        </g>
      )}
      {/* the sea, rising into the basin on the left */}
      {sea > 0.01 && (
        <g>
          <clipPath id={id + 'SeaClip'}><path d={`M-60 ${hz(-60)} L560 ${hz(560)} L${SHORE(1400)} 1400 L250 1980 L-60 1980Z`} /></clipPath>
          <g clipPath={`url(#${id}SeaClip)`}>
            <rect x={-60} y={seaTop} width={700} height={2000} fill={mixHex(seaCol, '#e8f4ff', ice)} />
            <path d={`M-60 ${seaTop} ${Array.from({length: 12}).map((_, j) => `Q${-60 + j * 60 + 30} ${seaTop + 12 * Math.sin(t * 3 + j) * (1 - ice)} ${-60 + (j + 1) * 60} ${seaTop}`).join(' ')}`} fill="none" stroke="#fff" strokeWidth={8} opacity={0.9} />
            {ice < 0.5 && Array.from({length: 12}).map((_, i) => { const y = seaTop + 70 + i * 70, x = wrap(rnd('wv' + i, 0, 600) + t * 160 * (i % 2 ? 1 : -1), 700) - 60; return <path key={'w' + i} d={`M${x} ${y} q20 -14 40 0 q20 14 40 0`} fill="none" stroke="#fff" strokeWidth={6} opacity={0.5} strokeLinecap="round" />; })}
            {ice > 0.01 && <g opacity={ice}>{[[20, 1250, 300, 1380], [120, 1500, 420, 1440], [-20, 1700, 260, 1820]].map(([a, b, c, d], i) => <path key={i} d={`M${a} ${b} L${(a + c) / 2} ${b + 30} L${c} ${d}`} fill="none" stroke="#9cc4e4" strokeWidth={6} />)}</g>}
          </g>
          <path d={`M560 ${hz(560)} C470 1250 360 1420 250 1980`} fill="none" stroke={INK} strokeWidth={8} opacity={sea} />
          {/* stromatolites and mats on the shore */}
          {[[470, 1240, 0.8], [400, 1360, 1.05], [300, 1530, 1.3], [520, 1190, 0.6]].map(([x, y, s], i) => (
            <g key={'st' + i} transform={`translate(${x} ${y})`}><Stromatolite s={s * eback(seg(life, i * 0.15, i * 0.15 + 0.5)) * (1 - ice * 0.3)} /></g>))}
          {life > 0.01 && <path d={`M556 1100 C466 1250 356 1420 246 1980 L170 1980 C290 1420 400 1250 500 1100Z`} fill="#6fae4a" opacity={0.45 * life * (1 - ice)} />}
          {/* oxygen bubbles from the mats before and during the Great Oxidation Event */}
          {A < 2.8 && A > 1.9 && Array.from({length: 10}).map((_, i) => { const u = (t * 0.9 + i / 10) % 1, bx = lerp(300, 520, rnd('bx' + i)); return <circle key={'b' + i} cx={bx + 8 * Math.sin(u * 9)} cy={lerp(1500, seaTop + 10, u) - rnd('by' + i, 0, 200)} r={8} fill="none" stroke="#fff" strokeWidth={4} opacity={0.8 * (1 - u)} />; })}
          {/* Cambrian sea life */}
          {cambrian > 0.01 && ice < 0.01 && (
            <g opacity={cambrian}>
              {[0, 1, 2].map((i) => <g key={'tr' + i} transform={`translate(${wrap(i * 230 + t * (60 + 20 * i), 700) - 120} ${1300 + i * 140}) scale(${0.9 + 0.15 * i})`}><Trilobite t={t + i} /></g>)}
              {[0, 1].map((i) => <g key={'je' + i} transform={`translate(${120 + i * 200} ${1210 + 40 * Math.sin(t * 2 + i) + i * 90})`}><Jelly t={t} seed={i * 2} /></g>)}
            </g>
          )}
        </g>
      )}
      {/* land plants and trees */}
      {plants > 0.01 && ice < 0.01 && Array.from({length: 12}).map((_, i) => { const x = rnd('gx' + i, 580, 1060), y = rnd('gy' + i, 1180, 1880), s = lerp(0.8, 1.6, (y - 1150) / 700), sw = 6 * Math.sin(t * 2 + i); if (x > 580 && x < 820 && y > 1330 && y < 1470) return null;
        return <path key={'g' + i} opacity={plants} d={`M${x - 14 * s} ${y} Q${x - 10 * s + sw} ${y - 20 * s} ${x - 16 * s + sw} ${y - 34 * s} M${x} ${y} Q${x + sw} ${y - 26 * s} ${x + 2 * s + sw} ${y - 44 * s} M${x + 14 * s} ${y} Q${x + 10 * s + sw} ${y - 20 * s} ${x + 18 * s + sw} ${y - 32 * s}`} fill="none" stroke="#2f7f3a" strokeWidth={6} strokeLinecap="round" />; })}
      {trees > 0.01 && [[1000, 1250, 1, 'conifer'], [880, 1190, 0.75, 'fern'], [620, 1170, 0.6, 'conifer']].map(([x, y, s, k], i) => (
        <g key={'tree' + i} transform={`translate(${x} ${y})`}><Tree t={t} s={(s as number) * eback(seg(trees, i * 0.2, i * 0.2 + 0.6)) * (1 - dust * 0.2)} kind={k as 'fern' | 'conifer'} seed={i} /></g>))}
      {/* dinosaurs crossing behind the host (about 231 to 66 million years ago) */}
      {A <= 0.231 && A > 0.066 && (() => { const u = (0.231 - A) / (0.231 - 0.066); return (
        <g>
          <g transform={`translate(${lerp(1300, 120, u)} ${1170}) scale(0.95)`}><Dino kind="long" w={dinoPhase} /></g>
          <g transform={`translate(${lerp(1450, 330, u)} ${1282}) scale(0.9)`}><Dino kind="rex" w={dinoPhase * 1.6} /></g>
        </g>
      ); })()}
      {/* the asteroid: fireball on its way in, then the hit on the far horizon and its dust */}
      {rock >= 0 && (
        <g transform={`translate(${lerp(1150, 260, rock)} ${lerp(150, hz(260) - 10, rock)})`}>
          <path d="M0 0 L380 -240 L330 -170 L420 -230 L60 40Z" fill="#ffb03a" opacity={0.85} />
          <path d="M0 0 L300 -180" stroke="#fff3b0" strokeWidth={26} strokeLinecap="round" opacity={0.8} />
          <circle r={46} fill="#5e4a3e" {...K} strokeWidth={8} /><circle r={62} fill="none" stroke="#ff7a1e" strokeWidth={14} opacity={0.8} />
        </g>
      )}
      {asteroid >= 0 && asteroid < 0.7 && (
        <g>
          <g transform={`translate(260 ${hz(260)})`}>
            {[0, 1, 2, 3, 4].map((i) => { const u = clamp(asteroid / 0.9); return <circle key={i} cx={(i - 2) * 70 * (0.5 + u)} cy={-80 - 260 * u - (i % 2) * 60 * u} r={(60 + 90 * u) * (1 - 0.2 * i % 2)} fill="#6a5040" opacity={0.9 * (1 - seg(asteroid, 0.35, 0.65))} stroke={INK} strokeWidth={5} />; })}
            <circle r={lerp(60, 900, clamp(asteroid / 0.5))} fill="none" stroke="#ffe08a" strokeWidth={30} opacity={1 - clamp(asteroid / 0.5)} />
          </g>
          <rect x={-300} y={-300} width={1680} height={2520} fill="#4a3020" opacity={0.55 * dust} />
        </g>
      )}
      {/* steam off the cooling crust while the ocean fills */}
      {A < 4.49 && A > 4.3 && Array.from({length: 9}).map((_, i) => { const u = (t * 0.7 + i / 9) % 1, x = 600 + (i % 5) * 110 + 30 * Math.sin(u * 5 + i); return <circle key={'sm' + i} cx={x} cy={lerp(1500, 1000, u) - (i % 3) * 120} r={40 + 70 * u} fill="#f4ece6" opacity={0.5 * (1 - u) * clamp((4.49 - A) / 0.04) * clamp((A - 4.3) / 0.04)} stroke={INK} strokeWidth={4} />; })}
      {/* rain while the ocean fills */}
      {A < 4.47 && A > 4.32 && Array.from({length: 46}).map((_, i) => { const u = (t * 2.2 + rnd('ru' + i)) % 1, x = rnd('rx' + i, -100, 1180) - u * 120, y = lerp(-100, 1900, u); return <line key={'r' + i} x1={x} y1={y} x2={x - 30} y2={y + 90} stroke="#cfe3ff" strokeWidth={5} strokeLinecap="round" opacity={0.75} />; })}
      {/* the Moon-forming hit: white flash and a shock ring from the horizon */}
      {flash > 0.01 && <g><circle cx={470} cy={hz(470)} r={lerp(100, 1400, 1 - flash)} fill="none" stroke="#fff6c0" strokeWidth={60 * flash} opacity={flash} /><rect x={-300} y={-300} width={1680} height={2520} fill="#fffbe6" opacity={flash ** 1.5} /></g>}
    </g>
  );
};

// ---------- HUD ----------
/** years ago in fixed digit slots, centred on x; when age is 0 it reads TODAY */
export const YearCounter: React.FC<{age: number; x?: number; y?: number; size?: number; bump?: number; label?: string}> = ({age, x = 540, y = 300, size = 104, bump = 0, label = 'YEARS AGO'}) => {
  const today = age <= 0;
  const s = today ? 'TODAY' : Math.round(age).toLocaleString('en-US');
  const cw = (ch: string) => (ch === ',' ? size * 0.3 : size * 0.64);
  const W = [...s].reduce((a, ch) => a + cw(ch), 0);
  let cx = -W / 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${1 + 0.12 * bump})`}>
      {today ? <Txt size={size * 1.1} fill={C.yel} stroke={INK} sw={size * 0.24}>TODAY</Txt> : [...s].map((ch, i) => { const w = cw(ch), px = cx + w / 2; cx += w;
        return <Txt key={i} x={px} size={size} fill="#fff" stroke={INK} sw={size * 0.24}>{ch}</Txt>; })}
      {!today && <g transform={`translate(0 ${size * 0.72})`}><Txt size={size * 0.38} fill={C.yel} stroke={INK} sw={size * 0.12}>{label}</Txt></g>}
    </g>
  );
};

export type BarMark = {u: number; color: string};
/** progress bar x0..x1 at y; u 0..1; marks are ticks for the events; the fill takes the colour of the era it has reached */
export const SpeedrunBar: React.FC<{t: number; u: number; x0?: number; x1?: number; y?: number; h?: number; marks?: BarMark[]; fill?: string}> = ({t, u, x0 = 90, x1 = 990, y = 440, h = 34, marks = [], fill = C.green}) => {
  const w = x1 - x0, fx = x0 + w * clamp(u);
  return (
    <g>
      <rect x={x0} y={y - h / 2} width={w} height={h} rx={h / 2} fill="#1d2233" fillOpacity={0.8} stroke={INK} strokeWidth={8} />
      {u > 0.003 && <rect x={x0 + 4} y={y - h / 2 + 4} width={Math.max(0, fx - x0 - 8)} height={h - 8} rx={(h - 8) / 2} fill={fill} />}
      {marks.map((m, i) => { const mx = x0 + w * m.u, on = u >= m.u; return <g key={i}><line x1={mx} y1={y - h / 2 - 10} x2={mx} y2={y + h / 2 + 10} stroke={INK} strokeWidth={9} strokeLinecap="round" /><line x1={mx} y1={y - h / 2 - 8} x2={mx} y2={y + h / 2 + 8} stroke={on ? '#fff' : m.color} strokeWidth={4} strokeLinecap="round" /></g>; })}
      {/* a little Earth riding the front of the fill */}
      <g transform={`translate(${fx} ${y}) rotate(${t * 240})`}>
        <circle r={h * 0.78} fill="#3f8fe0" stroke={INK} strokeWidth={6} />
        <path d={`M${-h * 0.4} ${-h * 0.2} q${h * 0.2} ${-h * 0.4} ${h * 0.5} ${-h * 0.1} q0 ${h * 0.4} ${-h * 0.3} ${h * 0.5}Z M${h * 0.2} ${h * 0.25} q${h * 0.3} 0 ${h * 0.25} ${h * 0.25}`} fill="#5fbf5a" stroke={INK} strokeWidth={3} />
      </g>
    </g>
  );
};

/** speedrun timer readout; gold once stopped */
export const SplitTimer: React.FC<{secs: number; stopped?: boolean; x?: number; y?: number; size?: number}> = ({secs, stopped = false, x = 820, y = 150, size = 58}) => {
  const m = Math.floor(secs / 60), s = secs - m * 60, txt = `${m}:${String(Math.floor(s)).padStart(2, '0')}.${String(Math.floor((s % 1) * 100)).padStart(2, '0')}`;
  const cw = size * 0.64; let cx = -(txt.length * cw) / 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-txt.length * cw / 2 - 24} y={-size * 0.95} width={txt.length * cw + 48} height={size * 1.35} rx={18} fill="#14161f" stroke={INK} strokeWidth={8} />
      {[...txt].map((ch, i) => { const px = cx + cw / 2; cx += cw; return <Txt key={i} x={px} size={size} fill={stopped ? C.yel : '#5cf08a'}>{ch}</Txt>; })}
    </g>
  );
};

/** one row of a nested zoom: a bar standing for a span, the piece on its right end highlighted (`part` 0..1 of the bar), label left, value right */
export const ZoomStrip: React.FC<{x0: number; x1: number; y: number; part: number; label: string; value: string; color: string; grow?: number}> = ({x0, x1, y, part, label, value, color, grow = 1}) => {
  const w = (x1 - x0) * clamp(grow), pw = Math.max(6, (x1 - x0) * part);
  return (
    <g>
      <rect x={x0} y={y - 22} width={w} height={44} rx={10} fill="#e9eef8" stroke={INK} strokeWidth={7} />
      {grow > 0.98 && <rect x={x1 - pw} y={y - 22} width={pw} height={44} rx={pw > 20 ? 10 : 2} fill={color} stroke={INK} strokeWidth={pw > 20 ? 7 : 3} />}
      <g transform={`translate(${x0} ${y - 46})`}><Txt size={38} anchor="start" fill="#fff" stroke={INK} sw={11}>{label}</Txt></g>
      {grow > 0.98 && <g transform={`translate(${x1} ${y - 46})`}><Txt size={38} anchor="end" fill={C.yel} stroke={INK} sw={11}>{value}</Txt></g>}
    </g>
  );
};

export {GROUND};
