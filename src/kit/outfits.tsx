import React from 'react';

/**
 * Costumes for when the stickman plays a real person (owner, Dec 2, 2026: "the stickman should be dressed up like the character is, e.g. a leather
 * jacket for Jensen Huang"). Clothes and accessories only: the face stays the stickman's own (no drawn likeness, no exaggerated features), and the
 * person is named on screen. Pass one to <Stickman outfit={...} />: the host's blue hat and bow tie come off while he is in costume.
 *   top     'leather' (biker jacket over a tee), 'suit' (jacket, shirt, tie), 'sweater' / 'henley' (knit, sleeves), 'turtleneck', 'hoodie', 'tee', 'blazer' (open jacket, no tie)
 *   color   main garment colour; inner = shirt / tee under a jacket; tie = tie colour (suit only; long = a long tie)
 *   pants   trouser colour (legs become trousers); shoes = shoe colour
 *   cap     a plain baseball cap in that colour (never with text or slogans); glasses = round frames
 *   'bunnysuit' (cleanroom coverall with a zip): add hood (hood colour, frames the face), mask (face mask over mouth and cheeks), gloves (hand colour).
 *           Not a person: the host's work clothes for a chip-fab scene (added by chip-explainer). OUTFITS.bunnysuit is the preset.
 *   hat     period headwear in hatColor: 'kepi' (Civil War forage cap, peaked crown tipped forward, leather visor) or 'tophat' (tall stovepipe hat)
 *   top 'tunic' = a buttoned military coat (one row of brass buttons, belt with a brass plate; color = coat, inner = collar trim)
 *   top 'legionary' = a Roman soldier of the early Empire (added by roman-day): red tunic with a short skirt and short sleeves, iron plate armour
 *           (horizontal bands and shoulder plates; armour = plate colour), a belt with a studded apron; hat 'galea' = iron helmet with brow band,
 *           cheek guards, neck guard and a crest (crest colour; none = no crest); caligae = nailed sandals with straps up the shin (bare legs:
 *           leave pants out). OUTFITS.legionary is the preset; the shield is the Scutum prop in src/kit/roman.tsx. No legion emblem or lettering.
 * Add a preset for every new person to OUTFITS (and to the gallery: python3 tools/gallery.py -> docs/outfits.jpg).
 */
export type Outfit = {
  top: 'leather' | 'suit' | 'sweater' | 'henley' | 'turtleneck' | 'hoodie' | 'tee' | 'blazer' | 'bunnysuit' | 'tunic' | 'legionary';
  color: string; inner?: string; tie?: string; long?: boolean; pants?: string; shoes?: string; cap?: string; glasses?: boolean; note?: string;
  hood?: string; mask?: boolean; gloves?: string;
  hat?: 'kepi' | 'tophat' | 'galea'; hatColor?: string; crest?: string; armour?: string; caligae?: boolean;
};

export const OUTFITS: Record<string, Outfit> = {
  huang: {top: 'leather', color: '#17171a', inner: '#17171a', pants: '#1d1f24', shoes: '#121214', note: 'Jensen Huang: black leather jacket, black tee, black jeans'},
  altman: {top: 'henley', color: '#5b5d62', pants: '#2f4a73', shoes: '#f2f2f2', note: 'Sam Altman: grey henley or sweater, jeans, white sneakers'},
  trump: {top: 'suit', color: '#1f2a4a', inner: '#ffffff', tie: '#d42a2a', long: true, pants: '#1f2a4a', shoes: '#121214', note: 'Donald Trump: navy suit, white shirt, long red tie'},
  vance: {top: 'suit', color: '#2a3347', inner: '#ffffff', tie: '#8c1d2a', pants: '#2a3347', shoes: '#121214', note: 'JD Vance: dark suit, dark red tie'},
  amodei: {top: 'sweater', color: '#3d5a80', inner: '#e8eef5', pants: '#2b2f36', shoes: '#1a1a1a', glasses: true, note: 'Dario Amodei: blue sweater over a shirt, glasses'},
  zuckerberg: {top: 'tee', color: '#8a8f96', pants: '#2f4a73', shoes: '#e9e9e9', note: 'Mark Zuckerberg: grey tee, jeans'},
  bunnysuit: {top: 'bunnysuit', color: '#f7f8fb', pants: '#f7f8fb', shoes: '#9fc3ea', hood: '#f7f8fb', mask: true, gloves: '#7fb0ea', note: 'Cleanroom bunny suit: white coverall, hood, face mask, blue gloves and booties (chip fabs)'},
  // 1863 (added for gettysburg-edit). Soldiers are not real named people; the presets are period uniforms. No flags or insignia.
  union: {top: 'tunic', color: '#2b3a67', inner: '#3b4f86', pants: '#7d97c0', shoes: '#16161a', hat: 'kepi', hatColor: '#26335c', note: 'Union soldier, 1863: dark blue sack coat, sky-blue trousers, blue kepi'},
  confederate: {top: 'tunic', color: '#8b8d8c', inner: '#a9aaa6', pants: '#7d7163', shoes: '#2a2118', hat: 'kepi', hatColor: '#7f8180', note: 'Confederate soldier, 1863: grey jacket, grey-brown trousers, grey kepi'},
  lincoln: {top: 'suit', color: '#151517', inner: '#f4f1ea', tie: '#0c0c0d', pants: '#151517', shoes: '#0c0c0d', hat: 'tophat', hatColor: '#121214', note: 'Abraham Lincoln: black frock suit, white shirt, black tie, black top hat (clothes only: no beard or likeness)'},
  // early Empire, first century AD (added for roman-day). A generic soldier, not a named person; no legion emblem or lettering.
  legionary: {top: 'legionary', color: '#c8322b', armour: '#b8c0cb', shoes: '#7a4a26', hat: 'galea', hatColor: '#aab3bf', crest: '#d8352d', caligae: true, note: 'Roman legionary, first century AD: red tunic, iron plate armour, belt with apron, iron helmet with cheek guards and crest, nailed sandals'},
  jobs: {top: 'turtleneck', color: '#141416', pants: '#3a5a86', shoes: '#c9c4b8', glasses: true, note: 'Steve Jobs: black turtleneck, jeans, round glasses'},
};

const INK = '#1b1b1f';
type Pt = [number, number];
const ang = (a: Pt, b: Pt) => (Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180) / Math.PI;
const len = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const shade = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16); const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };

/** The torso garment, drawn over the body line between hip and neck (character space). */
export const Torso: React.FC<{o: Outfit; hip: Pt; neck: Pt}> = ({o, hip, neck}) => {
  const L = len(hip, neck) + 10, top = -L, sw = 5;
  const body = `M-30 6 L-38 ${top + 26} Q-36 ${top + 4} -14 ${top} L14 ${top} Q36 ${top + 4} 38 ${top + 26} L30 6 Q0 12 -30 6Z`;
  const dark = shade(o.color, 0.7);
  return (
    <g transform={`translate(${hip[0]} ${hip[1]}) rotate(${ang(hip, neck)})`} strokeLinejoin="round">
      {o.top === 'legionary' && <path d="M-31 -6 L-40 44 Q-20 52 0 48 Q20 52 40 44 L31 -6Z" fill={o.color} stroke={INK} strokeWidth={sw} />}
      {o.top === 'legionary' && <path d="M-36 30 L-38 40 M-18 36 L-18 46 M0 37 L0 46 M18 36 L18 46 M36 30 L38 40" stroke={dark} strokeWidth={3} />}
      {o.top === 'hoodie' && <path d={`M-30 ${top + 2} Q0 ${top - 30} 30 ${top + 2}`} fill={dark} stroke={INK} strokeWidth={sw} />}
      <path d={body} fill={o.color} stroke={INK} strokeWidth={sw} />
      {(o.top === 'leather' || o.top === 'suit' || o.top === 'blazer') && <path d={`M-13 ${top + 1} L0 ${top + 40} L13 ${top + 1}Z`} fill={o.inner ?? '#fff'} stroke={INK} strokeWidth={3} />}
      {o.top === 'suit' && o.tie && <path d={`M0 ${top + 6} L-6 ${top + 14} L-5 ${o.long ? 2 : top + 70} L0 ${o.long ? 10 : top + 78} L5 ${o.long ? 2 : top + 70} L6 ${top + 14}Z`} fill={o.tie} stroke={INK} strokeWidth={2.5} />}
      {(o.top === 'leather' || o.top === 'suit' || o.top === 'blazer') && <>
        <path d={`M-13 ${top + 1} L-24 ${top + 8} L-6 ${top + 52} L0 ${top + 40}Z`} fill={dark} stroke={INK} strokeWidth={3} />
        <path d={`M13 ${top + 1} L24 ${top + 8} L6 ${top + 52} L0 ${top + 40}Z`} fill={dark} stroke={INK} strokeWidth={3} />
      </>}
      {o.top === 'leather' && <>
        <path d={`M3 ${top + 50} L5 2`} stroke="#9a9aa2" strokeWidth={2.5} />
        <path d={`M-30 ${top + 34} Q-33 ${top + 70} -27 ${top + 100}`} stroke="#fff" strokeOpacity={0.28} strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d={`M24 ${top + 30} Q28 ${top + 50} 27 ${top + 64}`} stroke="#fff" strokeOpacity={0.2} strokeWidth={3} fill="none" strokeLinecap="round" />
      </>}
      {(o.top === 'sweater' || o.top === 'henley' || o.top === 'tee') && <path d={`M-14 ${top + 1} Q0 ${top + 14} 14 ${top + 1}`} fill={o.inner ?? dark} stroke={INK} strokeWidth={3} />}
      {o.top === 'bunnysuit' && <><path d={`M0 ${top + 4} L0 2`} stroke="#aab2c0" strokeWidth={3} /><rect x={-4} y={top + 10} width={8} height={12} rx={2} fill="#aab2c0" stroke={INK} strokeWidth={2} /><path d="M-30 -6 Q0 2 30 -6" stroke="#d5dae3" strokeWidth={5} fill="none" /></>}
      {o.top === 'henley' && [12, 22, 32].map((y) => <circle key={y} cx={0} cy={top + y} r={2.6} fill="#e8e2d6" stroke={INK} strokeWidth={1.2} />)}
      {(o.top === 'sweater' || o.top === 'henley' || o.top === 'turtleneck' || o.top === 'hoodie') && <path d="M-30 2 Q0 9 30 2" stroke={dark} strokeWidth={6} fill="none" />}
      {o.top === 'tunic' && <>
        <path d={`M-13 ${top + 1} Q0 ${top + 9} 13 ${top + 1}`} fill={o.inner ?? dark} stroke={INK} strokeWidth={3} />
        <path d={`M0 ${top + 8} L0 2`} stroke={dark} strokeWidth={3} />
        {[18, 38, 58, 78].map((y) => <circle key={y} cx={4} cy={top + y} r={3.4} fill="#d9b450" stroke={INK} strokeWidth={1.4} />)}
        <path d={`M-33 ${top + 96} Q0 ${top + 102} 33 ${top + 96}`} stroke="#2a2118" strokeWidth={9} fill="none" />
        <rect x={-8} y={top + 92} width={16} height={11} rx={2} fill="#d9b450" stroke={INK} strokeWidth={1.6} />
      </>}
      {o.top === 'legionary' && (() => { const a = o.armour ?? '#b8c0cb', ad = shade(a, 0.72);
        return <g>
          <path d={`M-34 -2 L-38 ${top + 38} Q-34 ${top + 14} -15 ${top + 10} L15 ${top + 10} Q34 ${top + 14} 38 ${top + 38} L34 -2 Q0 5 -34 -2Z`} fill={a} stroke={INK} strokeWidth={sw} />
          {[0, 1, 2, 3, 4, 5].map((i) => { const y = top + 40 + i * ((-6 - top - 40) / 6); return <path key={i} d={`M-36 ${y} Q0 ${y + 6} 36 ${y}`} stroke={ad} strokeWidth={3.5} fill="none" />; })}
          <path d={`M-30 ${top + 30} Q-6 ${top + 22} -4 ${top + 12}`} stroke="#fff" strokeOpacity={0.45} strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d={`M-40 ${top + 30} Q-36 ${top + 8} -14 ${top + 6} L-12 ${top + 22} Q-28 ${top + 24} -40 ${top + 30}Z`} fill={ad} stroke={INK} strokeWidth={3} />
          <path d={`M40 ${top + 30} Q36 ${top + 8} 14 ${top + 6} L12 ${top + 22} Q28 ${top + 24} 40 ${top + 30}Z`} fill={ad} stroke={INK} strokeWidth={3} />
          <path d="M-36 -2 Q0 6 36 -2" stroke="#4a2e1a" strokeWidth={9} fill="none" />
          {[-12, -4, 4, 12].map((x) => <g key={x}><line x1={x} y1={2} x2={x * 1.1} y2={36} stroke="#4a2e1a" strokeWidth={5} strokeLinecap="round" />{[12, 24, 34].map((y) => <circle key={y} cx={x * (1 + y / 360)} cy={y} r={2.6} fill="#d9b450" stroke={INK} strokeWidth={1} />)}</g>)}
          {[-22, 22].map((x) => <circle key={x} cx={x} cy={0} r={3.2} fill="#d9b450" stroke={INK} strokeWidth={1.2} />)}
        </g>; })()}
      {o.top === 'turtleneck' && <rect x={-13} y={top - 14} width={26} height={18} rx={6} fill={o.color} stroke={INK} strokeWidth={3} />}
      {o.top === 'hoodie' && <><path d={`M-7 ${top + 4} L-8 ${top + 36}`} stroke="#eee" strokeWidth={2.5} /><path d={`M7 ${top + 4} L8 ${top + 36}`} stroke="#eee" strokeWidth={2.5} /></>}
    </g>
  );
};

/** A sleeve over the upper arm (shoulder -> elbow), plus a short run past the elbow for long sleeves. */
export const Sleeve: React.FC<{o: Outfit; sh: Pt; el: Pt; hand: Pt}> = ({o, sh, el, hand}) => {
  const short = o.top === 'tee' || o.top === 'legionary';
  const end: Pt = short ? [sh[0] + (el[0] - sh[0]) * 0.55, sh[1] + (el[1] - sh[1]) * 0.55] : [el[0] + (hand[0] - el[0]) * 0.55, el[1] + (hand[1] - el[1]) * 0.55];
  const d = short ? `M${sh[0]} ${sh[1]} L${end[0]} ${end[1]}` : `M${sh[0]} ${sh[1]} L${el[0]} ${el[1]} L${end[0]} ${end[1]}`;
  return <g strokeLinecap="round" strokeLinejoin="round" fill="none"><path d={d} stroke={INK} strokeWidth={33} /><path d={d} stroke={o.color} strokeWidth={24} />
    {o.top === 'leather' && <path d={d} stroke="#fff" strokeOpacity={0.16} strokeWidth={5} transform="translate(-4 0)" />}</g>;
};

/** Nailed sandal straps up the shin (legionary). k = knee, f = foot, in character space. */
export const Caligae: React.FC<{k: Pt; f: Pt; color?: string}> = ({k, f, color = '#7a4a26'}) => {
  const dx = k[0] - f[0], dy = k[1] - f[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
  return <g stroke={color} strokeWidth={6} strokeLinecap="round">{[8, 22, 36].map((d) => <line key={d} x1={f[0] + ux * d - nx * 11} y1={f[1] + uy * d - ny * 11} x2={f[0] + ux * (d + 6) + nx * 11} y2={f[1] + uy * (d + 6) + ny * 11} />)}</g>;
};

/** A trouser leg (hip -> knee -> foot). */
export const TrouserLeg: React.FC<{o: Outfit; d: string}> = ({o, d}) => <g strokeLinecap="round" strokeLinejoin="round" fill="none"><path d={d} stroke={INK} strokeWidth={31} /><path d={d} stroke={o.pants} strokeWidth={22} /></g>;

/** Cap and glasses, drawn in head space (head centre at 0,0, radius 66). */
export const HeadWear: React.FC<{o: Outfit; face?: number; mouth?: number}> = ({o, face = 0, mouth = 0}) => {
  const fx = face * 14;
  return (
  <>
    {o.hood && <path fillRule="evenodd" d={`M-82 6 A84 86 0 0 1 82 6 L74 80 Q0 98 -74 80Z M${fx - 56} 2 A56 54 0 1 0 ${fx + 56} 2 A56 54 0 1 0 ${fx - 56} 2Z`} fill={o.hood} stroke={INK} strokeWidth={7} strokeLinejoin="round" />}
    {o.mask && <g transform={`translate(${fx * 1.15} ${8}) scale(1 ${1 + 0.08 * mouth})`}><path d="M-58 -2 L-74 -6 M58 -2 L74 -6" stroke={INK} strokeWidth={4} /><path d="M-50 -4 Q0 -14 50 -4 L44 30 Q0 44 -44 30Z" fill="#cfe6ff" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M-40 8 Q0 2 40 8 M-38 20 Q0 16 38 20" stroke="#9dbfe6" strokeWidth={3} fill="none" /></g>}
    {o.glasses && <g fill="none" stroke={INK} strokeWidth={5}><circle cx={-20} cy={-8} r={15} /><circle cx={24} cy={-8} r={15} /><path d="M-5 -10 Q2 -15 9 -10" /></g>}
    {o.hat === 'kepi' && <g stroke={INK} strokeWidth={6} strokeLinejoin="round" transform="rotate(-4)">
      <path d="M-58 -34 L-50 -96 Q-8 -112 40 -104 L58 -34 Q0 -24 -58 -34Z" fill={o.hatColor ?? '#2b3a67'} />
      <path d="M-58 -36 Q0 -26 58 -36" fill="none" stroke={shade(o.hatColor ?? '#2b3a67', 0.6)} strokeWidth={7} />
      <path d="M-46 -35 Q0 -14 46 -35 Q0 -27 -46 -35Z" fill="#1a1612" strokeWidth={5} />
      <circle cx={-46} cy={-38} r={4} fill="#d9b450" strokeWidth={1.5} />
    </g>}
    {o.hat === 'galea' && (() => { const hc = o.hatColor ?? '#aab3bf', back = face >= 0 ? -1 : 1;
      return <g stroke={INK} strokeLinejoin="round">
        <path d={`M${back * 58} -12 Q${back * 92} -4 ${back * 96} 16 Q${back * 80} 18 ${back * 64} 10Z`} fill={shade(hc, 0.8)} strokeWidth={5} />
        {[-1, 1].map((s) => <g key={s}><path d={`M${s * 50 + fx * 0.25} -20 L${s * 70 + fx * 0.2} -18 L${s * 68 + fx * 0.2} 26 Q${s * 60 + fx * 0.2} 36 ${s * 50 + fx * 0.25} 24Z`} fill={hc} strokeWidth={5} />
          <circle cx={s * 60 + fx * 0.22} cy={8} r={3.5} fill="#d9b450" strokeWidth={1.5} /></g>)}
        {o.crest && <g transform={`translate(${fx * 0.3} 0)`}><path d="M-6 -66 L-6 -80 L6 -80 L6 -66Z" fill="#d9b450" strokeWidth={4} />
          <path d={`M${back * 52} -80 Q0 -132 ${-back * 44} -82 Q0 -98 ${back * 52} -80Z`} fill={o.crest} strokeWidth={5} />
          <path d={`M${back * 30} -92 Q0 -112 ${-back * 24} -94 M${back * 18} -86 Q0 -100 ${-back * 12} -88`} stroke={shade(o.crest, 0.7)} strokeWidth={3} fill="none" /></g>}
        <path d="M-69 -20 A69 69 0 0 1 69 -20 Q0 -34 -69 -20Z" fill={hc} strokeWidth={6} />
        <path d={`M-66 -22 Q0 -36 66 -22`} stroke={shade(hc, 0.62)} strokeWidth={8} fill="none" />
        <path d={`M${fx - 34} -30 Q${fx} -40 ${fx + 34} -30`} stroke="#d9b450" strokeWidth={6} fill="none" />
        <path d="M-40 -58 Q-30 -72 -10 -76" stroke="#fff" strokeOpacity={0.5} strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>; })()}
    {o.hat === 'tophat' && <g stroke={INK} strokeWidth={6} strokeLinejoin="round" transform="translate(4 0) rotate(-4)">
      <path d="M-42 -50 L-38 -178 Q0 -184 38 -178 L42 -50Z" fill={o.hatColor ?? '#121214'} />
      <path d="M-41.5 -66 L-41 -84 Q0 -80 41 -84 L41.5 -66 Q0 -62 -41.5 -66Z" fill={shade(o.hatColor ?? '#121214', 2.2)} strokeWidth={3} />
      <path d="M-28 -164 Q-30 -120 -30 -94" stroke="#fff" strokeOpacity={0.18} strokeWidth={6} fill="none" strokeLinecap="round" />
      <ellipse cy={-50} rx={70} ry={12} fill={o.hatColor ?? '#121214'} />
    </g>}
    {o.cap && <g stroke={INK} strokeWidth={6} strokeLinejoin="round"><path d="M-60 -24 Q-58 -76 0 -78 Q58 -76 62 -24Z" fill={o.cap} /><path d="M40 -26 Q84 -28 96 -18 Q70 -12 38 -16Z" fill={shade(o.cap, 0.8)} /></g>}
  </>
  );
};
