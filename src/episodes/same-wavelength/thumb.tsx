import React from 'react';
import {POSE} from '../../kit/acts';
import {Parliament} from '../../kit/backgrounds';
import {INK} from '../../kit/Stickman';
import {C, Phone} from '../../kit/props';
import {Tag, Thumb} from '../../kit/Thumb';

// Thumbnail: two phones on a call, one glowing yellow wave running between them, the host between them gaping. Parliament's seats behind.
// True of the video: Trump called Eisenkot (Nov 30) and said "we're all on the same wavelength". Neutral: names only, no faces, no verdict.
const wave = Array.from({length: 61}).map((_, i) => { const x = 250 + i * 10; return `${x},${880 + Math.sin(i * 0.52) * 70}`; }).join(' ');
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<Parliament t={2} seats={[[53, '#4682eb'], [48, '#e8a33c'], [19, '#26a05a']]} lit={1} />} blur={6} dim={0.3}
    back={<>
      <polyline points={wave} fill="none" stroke={INK} strokeWidth={44} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={wave} fill="none" stroke={C.yel} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
      <g transform="translate(170 880) scale(0.95) rotate(-10)"><Phone t={0} /></g>
      <g transform="translate(910 880) scale(0.95) rotate(10)"><Phone t={0} /></g>
      <Tag x={190} y={1110} text="TRUMP" size={44} fill="#fff" rot={-5} />
      <Tag x={860} y={1110} text="EISENKOT" size={44} fill="#fff" rot={5} />
    </>}
    host={{x: 540, y: 1390, head: 410, pose: {...POSE.shock, face: 0, ly: -0.8, eo: 1.8, mo: 1}, shock: 1}}
    lines={[{text: 'Same', fill: '#fff', size: 190}, {text: 'wavelength', fill: C.yel}]} textY={300}
  />
);
