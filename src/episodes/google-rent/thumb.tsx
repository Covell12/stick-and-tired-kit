import React from 'react';
import {POSE} from '../../kit/acts';
import {LaunchPad} from '../../kit/backgrounds';
import {INK} from '../../kit/Stickman';
import {C, FONT} from '../../kit/props';
import {Debris, Thumb} from '../../kit/Thumb';

// Thumbnail: the launch pad at dusk, the rocket lifting off in fire, $100 notes raining, the host holding up the rent bill in shock.
// True of the video: Google pays SpaceX $920 million a month, in rent, for chips.
const Bill: React.FC = () => (
  <g transform="translate(0 -40) rotate(-8) scale(0.6)">
    <rect x={-80} y={-100} width={160} height={200} rx={8} fill="#fff" stroke={INK} strokeWidth={8} />
    <text textAnchor="middle" y={-48} fontFamily={FONT} fontWeight={700} fontSize={40} fill={C.red}>RENT</text>
    {[-10, 18, 46].map((y) => <line key={y} x1={-55} y1={y} x2={55} y2={y} stroke="#aab" strokeWidth={8} />)}
  </g>
);
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<LaunchPad t={6.5} liftoff={6.05} />} blur={4} dim={0.15}
    back={<Debris x={560} y={900} n={22} kind="bill" spread={[520, 400]} size={[30, 52]} seed="gr" />}
    host={{x: 330, y: 1320, head: 410, pose: {...POSE.shock, a1: -2.5, a2: -2.9, b1: 2.15, b2: 2.55, face: 0.4, lx: 0.6, ly: -0.6, eo: 1.8, mo: 1}, handBUp: <Bill />, shock: 1}}
    lines={[{text: '$920M', fill: C.yel, size: 260}, {text: 'a month', fill: '#fff'}]} textY={290}
  />
);
