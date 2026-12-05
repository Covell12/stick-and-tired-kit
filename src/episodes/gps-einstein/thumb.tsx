import React from 'react';
import {POSE} from '../../kit/acts';
import {INK} from '../../kit/Stickman';
import {C, FONT} from '../../kit/props';
import {BigArrow, Streaks, Tag, Thumb} from '../../kit/Thumb';

// Thumbnail for "GPS without Einstein?" (video id Nbj6eqi2aoA). Its episode folder is not in this repo, so it is drawn from the title alone:
// a street map, the blue "you are here" dot, the red pin flung far away across the map, a GPS satellite with a clock overhead.
// Words: only what the title says (no number we can't check against the video).
const Map: React.FC = () => (
  <g>
    <rect width={1080} height={1920} fill="#e9efe4" />
    {Array.from({length: 9}).map((_, i) => <rect key={i} x={-40 + (i % 3) * 400} y={240 + Math.floor(i / 3) * 520} width={330} height={440} rx={20} fill={i % 4 === 1 ? '#bfe3b0' : '#dde3ea'} />)}
    {[200, 760, 1280, 1800].map((y) => <rect key={y} x={0} y={y - 30} width={1080} height={60} fill="#fff" stroke="#c7ced6" strokeWidth={4} />)}
    {[330, 730].map((x) => <rect key={x} x={x - 30} y={0} width={60} height={1920} fill="#fff" stroke="#c7ced6" strokeWidth={4} />)}
    <path d="M-50 1500 Q400 1300 600 1650 T1200 1500" stroke="#9ec9ff" strokeWidth={70} fill="none" />
  </g>
);
const Pin: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(18)`}>
    <path d="M0 0 C-60 -90 -90 -120 -90 -170 A90 90 0 1 1 90 -170 C90 -120 60 -90 0 0Z" fill={C.red} stroke={INK} strokeWidth={14} strokeLinejoin="round" />
    <circle cy={-172} r={36} fill="#fff" stroke={INK} strokeWidth={10} />
  </g>
);
const Sat: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y}) rotate(-18)`}>
    {[-1, 1].map((s) => <g key={s}><rect x={s > 0 ? 70 : -230} y={-45} width={160} height={90} fill="#3a6fd8" stroke={INK} strokeWidth={9} />{[1, 2, 3].map((k) => <line key={k} x1={(s > 0 ? 70 : -230) + k * 40} y1={-45} x2={(s > 0 ? 70 : -230) + k * 40} y2={45} stroke={INK} strokeWidth={5} />)}</g>)}
    <rect x={-70} y={-70} width={140} height={140} rx={16} fill="#d8dde6" stroke={INK} strokeWidth={10} />
    <circle r={48} fill="#fff" stroke={INK} strokeWidth={8} /><line x1={0} y1={0} x2={0} y2={-34} stroke={INK} strokeWidth={8} strokeLinecap="round" /><line x1={0} y1={0} x2={26} y2={8} stroke={C.red} strokeWidth={7} strokeLinecap="round" />
  </g>
);
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<Map />} blur={2} vignette={0.35}
    back={<>
      <g transform="translate(300 1180)"><circle r={70} fill="#4a8cff" opacity={0.25} /><circle r={36} fill="#2f6cf6" stroke="#fff" strokeWidth={12} /></g>
      <BigArrow a={[330, 1110]} b={[760, 760]} bend={-0.35} color={C.yel} w={30} />
      <Pin x={830} y={820} s={1.25} />
      <Streaks x0={700} x1={980} y0={560} y1={860} dir={-40} n={8} color="#fff" w={12} len={[100, 200]} seed="gp" opacity={0.9} />
      <Sat x={830} y={1130} />
      <Tag x={300} y={1290} text="YOU" size={44} fill="#fff" rot={-4} />
    </>}
    host={{x: 300, y: 1470, head: 400, pose: {...POSE.shock, face: 0.6, lx: 1, ly: -1, eo: 1.8, mo: 1}, shock: 1}}
    lines={[{text: 'GPS', fill: C.yel, size: 210}, {text: 'No Einstein', fill: '#fff'}]} textY={300}
  />
);
