import React from 'react';
import {POSE} from '../../kit/acts';
import {NightHill, Painted} from '../../kit/painted';
import {C} from '../../kit/props';
import {BigArrow, Ring, Tag, Thumb} from '../../kit/Thumb';

// Thumbnail: night sky, one faint new dot circled in red, the host pointing at it in awe.
// True of the video: three amateurs may have found a dwarf planet past Neptune, with search code an AI wrote.
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<Painted wobble={6}><NightHill t={2} /></Painted>} blur={2}
    back={<>
      <circle cx={790} cy={820} r={70} fill="#fff6c2" opacity={0.25} />
      <circle cx={790} cy={820} r={24} fill="#ffe7b0" stroke="#1b1b1f" strokeWidth={6} />
      <Ring x={790} y={820} r={110} color={C.red} w={18} />
      <BigArrow a={[520, 1000]} b={[700, 880]} bend={0.2} color={C.red} w={26} />
      <Tag x={720} y={1060} text="FOUND BY AI CODE" size={40} fill="#fff" rot={3} />
    </>}
    host={{x: 330, y: 1350, head: 410, pose: {...POSE.presentUp, b1: 2.3, b2: 2.3, face: 0.7, lx: 1, ly: -1, eo: 1.8, mo: 1, tilt: -0.15}, shock: 1}}
    lines={[{text: 'New dwarf', fill: '#fff', size: 180}, {text: 'planet', fill: C.yel, size: 230}]} textY={290}
  />
);
