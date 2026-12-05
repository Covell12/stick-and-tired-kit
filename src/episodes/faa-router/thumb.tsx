import React from 'react';
import {POSE} from '../../kit/acts';
import {Airport} from '../../kit/backgrounds';
import {INK} from '../../kit/Stickman';
import {C, FONT} from '../../kit/props';
import {Debris, StarBurst, Thumb} from '../../kit/Thumb';

// Thumbnail: the departures board all red, the host holding up one small sparking router in panic.
// True of the video: one router install, Nov 13, 18,000 flights hit.
const Router: React.FC = () => (
  <g transform="translate(0 -40)">
    <StarBurst x={0} y={-10} r={92} fill="#ffe27a" n={11} inner={0.55} sw={6} />
    {[-40, 0, 40].map((x, i) => <line key={i} x1={x} y1={-20} x2={x * 1.5} y2={-95 + Math.abs(x) * 0.4} stroke={INK} strokeWidth={9} strokeLinecap="round" />)}
    <rect x={-62} y={-24} width={124} height={50} rx={10} fill="#3c4050" stroke={INK} strokeWidth={7} />
    {[-36, -16, 4, 24, 44].map((x, i) => <circle key={i} cx={x} cy={2} r={5} fill={i % 2 ? C.red : '#7dff9b'} />)}
  </g>
);
const Board: React.FC = () => (
  <g>
    {['NEW YORK', 'CHICAGO', 'DALLAS', 'DENVER', 'ATLANTA'].map((c, i) => (
      <g key={c} transform={`translate(150 ${290 + i * 88})`}>
        <text x={0} y={0} fontFamily={FONT} fontWeight={700} fontSize={48} fill="#fff">{c}</text>
        <rect x={430} y={-46} width={330} height={60} rx={8} fill={C.red} />
        <text x={595} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={42} fill="#fff">STOPPED</text>
      </g>
    ))}
  </g>
);
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<Airport t={2}><Board /></Airport>} blur={2} dim={0.25}
    host={{x: 360, y: 1300, head: 410, pose: {...POSE.ohNo, a1: -1.0, a2: -3.3, b1: 2.15, b2: 2.5, face: 0.5, lx: 0.9, ly: -0.6, eo: 1.8, mo: 1}, handBUp: <Router />, sweat: 2, shock: 1}}
    front={<Debris x={760} y={820} n={10} kind="spark" spread={[160, 140]} size={[12, 24]} colors={['#fff6c2', '#ffc93c']} seed="fa" />}
    lines={[{text: '1 router', fill: '#fff', size: 200}, {text: '18,000 flights', fill: C.yel}]} textY={300}
  />
);
