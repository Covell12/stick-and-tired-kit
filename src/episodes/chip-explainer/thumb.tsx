import React from 'react';
import {POSE} from '../../kit/acts';
import {Cleanroom} from '../../kit/backgrounds';
import {OUTFITS} from '../../kit/outfits';
import {C, Chip, SandPile} from '../../kit/props';
import {BigArrow, Debris, Rays, Thumb} from '../../kit/Thumb';

// Thumbnail: in the yellow fab light, the host in his bunny suit holds up a glowing chip; a pile of sand on the left, a big arrow from the sand
// to the chip. True of the video: sand is cooked into silicon and made into a chip.
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<Cleanroom t={2} />} blur={6} dim={0.25}
    back={<>
      <Rays cx={700} cy={860} color="#fff6c2" n={20} opacity={0.18} />
      <g transform="translate(250 1250) scale(2.2)"><SandPile w={240} /></g>
      <Debris x={250} y={1080} n={16} kind="rock" spread={[150, 90]} size={[6, 12]} colors={['#e8c27a', '#d8ab5c', '#f3d697']} seed="sand" />
      <BigArrow a={[230, 1020]} b={[560, 770]} bend={-0.3} color={C.yel} w={34} />
    </>}
    host={{x: 600, y: 1230, head: 400, pose: {...POSE.shock, face: -0.2, lx: -0.2, ly: -1, eo: 1.8, mo: 1, a1: -1.0, a2: -0.6, b1: 2.3, b2: 2.75}, outfit: {...OUTFITS.bunnysuit, mask: false}, handBUp: <g transform="translate(0 -30) scale(0.42)"><circle r={110} fill="#7dff9b" opacity={0.35} /><Chip color={C.green} /></g>, shock: 1}}
    lines={[{text: 'Made from', fill: '#fff', size: 170}, {text: 'sand', fill: C.yel, size: 260}]} textY={300}
  />
);
