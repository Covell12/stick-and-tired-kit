import React from 'react';
import {POSE} from '../../kit/acts';
import {Capitol} from '../../kit/backgrounds';
import {INK} from '../../kit/Stickman';
import {C, FONT} from '../../kit/props';
import {Debris, Focus, Thumb} from '../../kit/Thumb';

// Thumbnail for "congress's stock trading ban" (video id Ge-SSm7NnTc). Its episode folder is not in this repo, so it is drawn from the
// title alone: the Capitol, a stock chart shooting up, a big red "no" sign over it, the host gaping. Words: only what the title says.
const Chart: React.FC = () => (
  <g transform="translate(500 900)">
    <rect x={-330} y={-230} width={660} height={460} rx={26} fill="#0d1b1a" stroke={INK} strokeWidth={14} />
    {[-120, 0, 120].map((y) => <line key={y} x1={-300} y1={y} x2={300} y2={y} stroke="#24403c" strokeWidth={4} />)}
    <polyline points="-290,170 -200,120 -130,140 -50,40 20,70 110,-40 180,-10 280,-170" fill="none" stroke="#3dff8a" strokeWidth={22} strokeLinejoin="round" strokeLinecap="round" />
    <path d="M280 -170 l-70 6 l46 52Z" fill="#3dff8a" />
    <text x={-290} y={-170} fontFamily={FONT} fontWeight={700} fontSize={56} fill="#3dff8a">+$</text>
    <g opacity={0.95}>
      <circle r={250} fill="none" stroke={INK} strokeWidth={76} /><line x1={-176} y1={-176} x2={176} y2={176} stroke={INK} strokeWidth={76} />
      <circle r={250} fill="none" stroke={C.red} strokeWidth={52} /><line x1={-176} y1={-176} x2={176} y2={176} stroke={C.red} strokeWidth={52} />
    </g>
  </g>
);
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<Capitol t={2} label="CONGRESS" />} blur={6} dim={0.2}
    back={<><Focus cx={500} cy={900} inner={330} n={50} opacity={0.5} /><Chart /></>}
    host={{x: 820, y: 1360, head: 420, pose: {...POSE.ohNo, face: -0.6, lx: -1, ly: -0.6, eo: 1.8, mo: 0.9}, shock: 1}}
    front={<Debris x={260} y={1300} n={6} kind="bill" spread={[160, 200]} size={[36, 50]} seed="sb" />}
    lines={[{text: 'Stock ban', fill: '#fff'}]} textY={320}
  />
);
