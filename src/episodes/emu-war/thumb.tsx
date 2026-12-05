import React from 'react';
import {POSE} from '../../kit/acts';
import {Emu, Painted, WheatField} from '../../kit/painted';
import {C} from '../../kit/props';
import {Debris, Streaks, Tag, Thumb} from '../../kit/Thumb';

// Thumbnail: a wheat field, a wall of emus charging, the host running for his life towards the camera, wheat flying.
// True of the video: the 1932 Emu War, which the emus won.
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<Painted wobble={6}><WheatField t={2} time="day" /></Painted>} blur={3}
    back={<>
      {[[600, 1290, 0.75], [1010, 1330, 0.85], [820, 1560, 1.35]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y})`}><Emu run={0.3 + i * 0.13} dir={-1} scale={s * 1.25} /></g>)}
      <Streaks x0={560} x1={1080} y0={900} y1={1450} dir={180} n={12} color="#fff" w={10} len={[90, 200]} seed="em" />
    </>}
    host={{x: 330, y: 1300, head: 420, pose: {...POSE.shock, face: 0.5, lx: 1, eo: 1.8, mo: 1, a1: -2.0, a2: -1.2, b1: 1.2, b2: 2.6, lean: -0.2, kn: -0.8, lfx: -90, lfy: 120, rfx: 50, rfy: 142}, sweat: 3, shock: 1}}
    front={<><Debris x={640} y={1300} n={12} spread={[420, 200]} size={[12, 28]} colors={['#e8c46a', '#c99a3c', '#6b5a45']} seed="ew" /><Tag x={830} y={1520} text="1932" size={60} fill="#fff" rot={-5} /></>}
    lines={[{text: 'The emus', fill: '#fff', size: 180}, {text: 'won', fill: C.yel, size: 300}]} textY={290}
  />
);
