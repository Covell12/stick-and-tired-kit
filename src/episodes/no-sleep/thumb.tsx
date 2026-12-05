import React from 'react';
import {POSE} from '../../kit/acts';
import {Chalk, Chalkboard} from '../../kit/painted';
import {C, Mug} from '../../kit/props';
import {Thumb} from '../../kit/Thumb';

// Thumbnail: the classroom board with a chalk frigatebird asleep in flight, the host wide awake gripping his coffee, the number on top.
// True of the video: the frigatebird sleeps about 42 minutes a day (number one).
const Bird: React.FC = () => (
  <g fill="none" stroke="#f4f1e8" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round">
    <path d="M300 560 Q420 430 540 520 Q660 430 780 560" />
    <path d="M540 520 l-30 40 l60 0 Z" />
    <path d="M512 520 q-12 -24 -38 -22" />
    <path d="M640 380 h50 l-50 45 h50 M720 320 h36 l-36 32 h36" strokeWidth={8} />
  </g>
);
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<Chalkboard t={2}><Chalk><Bird /></Chalk></Chalkboard>} blur={1.5} dim={0.15}
    host={{x: 520, y: 1330, head: 420, pose: {...POSE.ohNo, a1: -1.0, a2: -3.3, b1: 0.9, b2: 2.2, face: 0, eo: 1.8, mo: 0.15, brow: 1, smile: -0.3}, handBUp: <Mug t={0} steam />, shock: 1, sweat: 1}}
    lines={[{text: '42', fill: C.yel, size: 280}, {text: 'minutes', fill: '#fff', size: 170}, {text: 'a day', fill: '#fff', size: 100}]} textY={295}
  />
);
