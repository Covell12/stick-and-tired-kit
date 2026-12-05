import React from 'react';
import {POSE} from '../../kit/acts';
import {PressRoom} from '../../kit/backgrounds';
import {INK} from '../../kit/Stickman';
import {C, FONT} from '../../kit/props';
import {Thumb} from '../../kit/Thumb';

// Thumbnail: two podiums, the same "WE WON" from each, the host between them with his palms up. No flags, no faces, both sides alike.
// True of the video: nine months in, both sides say they won, and the war is still going.
const Bubble: React.FC<{x: number; y: number; side: number}> = ({x, y, side}) => (
  <g transform={`translate(${x} ${y}) rotate(${side * 5})`}>
    <path d={`M${-215} ${-90} H215 V80 H${side * 40 + 30} L${side * 110} 150 L${side * 40 - 30} 80 H-215Z`} fill="#fff" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
    <text textAnchor="middle" y={28} fontFamily={FONT} fontWeight={700} fontSize={78} fill={INK}>WE WON</text>
  </g>
);
const Podium: React.FC<{x: number}> = ({x}) => (
  <g transform={`translate(${x} 1180)`}><rect x={-110} y={0} width={220} height={260} rx={10} fill="#2b3a67" stroke={INK} strokeWidth={10} /><rect x={-130} y={-20} width={260} height={40} rx={8} fill="#3b4f86" stroke={INK} strokeWidth={10} />
    <line x1={0} y1={-20} x2={20} y2={-110} stroke={INK} strokeWidth={10} /><circle cx={22} cy={-118} r={16} fill={INK} /></g>
);
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<PressRoom t={2} podiumX={2000} />} blur={6} dim={0.3}
    back={<><Bubble x={270} y={860} side={1} /><Bubble x={810} y={860} side={-1} /><Podium x={150} /><Podium x={930} /></>}
    host={{x: 540, y: 1320, head: 410, pose: {...POSE.shrug, face: 0, lx: -0.6, eo: 1.6, mo: 0.4, brow: 1}, sweat: 1}}
    front={<></>}
    lines={[{text: 'Still', fill: '#fff', size: 170}, {text: 'going', fill: C.yel, size: 220}]} textY={295}
  />
);
