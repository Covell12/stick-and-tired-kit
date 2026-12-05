import React from 'react';
import {POSE} from '../../kit/acts';
import {TradingFloor} from '../../kit/backgrounds';
import {INK} from '../../kit/Stickman';
import {C} from '../../kit/props';
import {OUTFITS} from '../../kit/outfits';
import {Debris, Host, Rays, Streaks, Tag, Thumb} from '../../kit/Thumb';

// Thumbnail (GUIDE.md 7b). Concept: a revolving door. The CEO (in costume, named on the tag) whips round it while the host gapes.
// True of the video: he resigned Nov 12 and the same board voted him back; out for 11 days.
const Door: React.FC = () => (
  <g>
    <ellipse cx={640} cy={1335} rx={330} ry={60} fill="#000" opacity={0.35} />
    <rect x={330} y={640} width={620} height={80} rx={14} fill="#c9d3d6" stroke={INK} strokeWidth={12} />
    <rect x={360} y={720} width={560} height={600} fill="#bfe6ff" fillOpacity={0.25} stroke={INK} strokeWidth={12} />
    <path d="M640 720 L640 1320" stroke={INK} strokeWidth={14} />
    <path d="M640 735 L455 790 L455 1265 L640 1310Z" fill="#dff4ff" fillOpacity={0.5} stroke={INK} strokeWidth={10} />
    <path d="M640 735 L860 800 L860 1255 L640 1310Z" fill="#dff4ff" fillOpacity={0.25} stroke={INK} strokeWidth={10} />
  </g>
);
const DoorFront: React.FC = () => (
  <g>
    <path d="M400 1360 A 250 60 0 0 0 880 1360" fill="none" stroke="#fff" strokeWidth={16} strokeLinecap="round" />
    <path d="M440 1395 A 210 45 0 0 0 840 1395" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.8} />
    <path d="M860 1340 l46 -18 l-20 44Z" fill="#fff" />
    <rect x={330} y={1310} width={620} height={26} fill="#7b8a8d" stroke={INK} strokeWidth={10} />
  </g>
);
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<TradingFloor t={3} tape="NVDA -23%   NVDA +31%   NVDA" />} blur={8} dim={0.4}
    back={<>
      <Rays cx={640} cy={1000} color="#ffffff" n={22} opacity={0.1} />
      <Door />
      <Host x={650} y={860} head={170} pose={{...POSE.cheer, face: 0.9, lx: 1, lean: 0.25, kn: 1, lfx: -80, lfy: 120, rfx: 70, rfy: 150, smile: 1.4}} outfit={OUTFITS.huang} />
      <Streaks x0={380} x1={620} y0={780} y1={1200} dir={0} n={9} color="#fff" w={12} len={[120, 240]} seed="nv" />
      <DoorFront />
      <Tag x={760} y={1470} text="NVIDIA CEO" size={46} fill="#fff" rot={4} />
    </>}
    host={{x: 260, y: 1250, head: 420, pose: {...POSE.shock, face: 0.5, lx: 1, eo: 1.8, mo: 1}, shock: 1}}
    front={<Debris x={860} y={980} n={5} kind="bill" spread={[150, 260]} size={[34, 46]} seed="nvb" />}
    lines={[{text: 'Back in', fill: '#fff'}, {text: '11 days', fill: C.yel}]} textY={300}
  />
);
