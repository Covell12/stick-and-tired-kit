import React from 'react';
import {POSE} from '../../kit/acts';
import {Newsroom} from '../../kit/backgrounds';
import {INK} from '../../kit/Stickman';
import {C, FONT} from '../../kit/props';
import {Thumb} from '../../kit/Thumb';

// Thumbnail: the order on paper, "Artificial" struck out in red and "Super" scrawled over it, the host recoiling.
// True of the video: the order switched federal documents from "artificial intelligence" (A.I.) to "super intelligence" (S.I.).
const Paper: React.FC = () => (
  <g transform="translate(500 900) rotate(-4)">
    <rect x={-350} y={-270} width={700} height={540} rx={12} fill="#fbf6ea" stroke={INK} strokeWidth={14} />
    <text textAnchor="middle" y={-200} fontFamily={FONT} fontWeight={700} fontSize={50} fill={INK}>EXECUTIVE ORDER</text>
    <line x1={-280} y1={-175} x2={280} y2={-175} stroke={INK} strokeWidth={6} />
    <g transform="translate(0 -60) rotate(-6)"><text textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={140} fill={C.red} stroke="#fff" strokeWidth={14} paintOrder="stroke">SUPER</text></g>
    <text textAnchor="middle" y={60} fontFamily={FONT} fontWeight={700} fontSize={92} fill="#555">Artificial</text>
    <line x1={-250} y1={30} x2={250} y2={40} stroke={C.red} strokeWidth={24} strokeLinecap="round" />
    <text textAnchor="middle" y={155} fontFamily={FONT} fontWeight={700} fontSize={70} fill="#555">Intelligence</text>
    {[205, 240].map((y) => <line key={y} x1={-280} y1={y} x2={y === 240 ? 80 : 280} y2={y} stroke="#c9c2b0" strokeWidth={10} />)}
  </g>
);
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<Newsroom t={2} ticker="AI IS NOW SI" />} blur={6} dim={0.3}
    back={<Paper />}
    host={{x: 800, y: 1400, head: 420, pose: {...POSE.shock, face: -0.6, lx: -1, ly: -0.7, eo: 1.8, mo: 1, lean: 0.1}, shock: 1}}
    lines={[{text: 'AI got', fill: '#fff', size: 190}, {text: 'renamed', fill: C.yel}]} textY={290}
  />
);
