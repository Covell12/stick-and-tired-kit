import React from 'react';
import {POSE} from '../../kit/acts';
import {Mono, ServerRoom} from '../../kit/backgrounds';
import {INK} from '../../kit/Stickman';
import {C, FONT} from '../../kit/props';
import {BigArrow, Thumb} from '../../kit/Thumb';

// Thumbnail: the black-and-white server room (the episode's look), a big usage bar draining into the red, the host in colour, aghast.
// True of the video: after the fix, the same work runs out the allowance 40% sooner.
const Meter: React.FC = () => (
  <g transform="translate(520 760) rotate(-4)">
    <rect x={-380} y={-150} width={760} height={300} rx={30} fill="#fff" stroke={INK} strokeWidth={14} />
    <text x={-330} y={-60} fontFamily={FONT} fontWeight={700} fontSize={56} fill={INK}>USAGE LEFT</text>
    <rect x={-330} y={-10} width={660} height={110} rx={20} fill="#e9e9ee" stroke={INK} strokeWidth={10} />
    <rect x={-325} y={-5} width={150} height={100} rx={16} fill={C.red} />
    <rect x={-175} y={-5} width={260} height={100} fill={C.red} opacity={0.25} />
    <BigArrow a={[310, -110]} b={[0, 45]} bend={0.25} color={C.red} w={28} />
  </g>
);
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<Mono><ServerRoom t={2} /></Mono>} blur={5} dim={0.3}
    back={<Meter />}
    host={{x: 780, y: 1440, head: 420, pose: {...POSE.ohNo, face: -0.6, lx: -1, ly: -0.6, eo: 1.8, mo: 1}, shock: 1}}
    lines={[{text: 'Runs out', fill: '#fff', size: 190}, {text: '40% sooner', fill: C.yel}]} textY={290}
  />
);
