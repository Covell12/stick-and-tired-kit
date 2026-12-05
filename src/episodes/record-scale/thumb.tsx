import React from 'react';
import {DEF, REST, STAND} from '../../kit/anim';
import {POSE} from '../../kit/acts';
import {Stickman} from '../../kit/Stickman';
import {C} from '../../kit/props';
import {GhostDefs, Stadium, sView} from '../../kit/stadium';
import {Focus, Host, Tag, Thumb} from '../../kit/Thumb';

// Thumbnail: the stadium, the pole vault bar far above his head with the ghost "world record" sailing over it, and the host below in
// shock, staring up. True of the video: the pole vault record is 6.31 m (scene 4), shown beside him as a ghost.
const BAR = 760;
const Bar: React.FC = () => (
  <g>
    {[150, 930].map((x) => <g key={x}><rect x={x - 14} y={BAR - 60} width={28} height={1300} fill="#fff" stroke="#1b1b1f" strokeWidth={7} />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={x - 14} y={BAR - 20 + i * 200} width={28} height={100} fill={C.red} stroke="#1b1b1f" strokeWidth={4} />)}</g>)}
    <line x1={150} y1={BAR} x2={930} y2={BAR} stroke="#1b1b1f" strokeWidth={34} strokeLinecap="round" />
    {Array.from({length: 8}).map((_, i) => <line key={i} x1={150 + i * 97.5} y1={BAR} x2={150 + (i + 1) * 97.5} y2={BAR} stroke={i % 2 ? '#fff' : C.yel} strokeWidth={20} />)}
  </g>
);
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<Stadium t={2} v={sView(0, 160, 1900)} />}
    blur={5} dim={0.12} vignette={0.45}
    back={<>
      <GhostDefs />
      <Focus cx={540} cy={1280} inner={430} n={44} color="#fff" opacity={0.55} />
      <Bar />
      {/* the record: a plain ghost stickman flat on his back over the bar */}
      <g opacity={0.95} filter="url(#ghostF)"><Stickman p={{...DEF, ...STAND, ...REST, px: 640, rot: -1.5, hy: 26, kn: 1, face: 1, a1: -2.6, a2: -2.9, b1: 0.6, b2: 0.4, lfx: 70, lfy: 118, rfx: 92, rfy: 110}} t={0} ground={BAR - 70} scale={1.05} hat={false} shadow={false} /></g>
    </>}
    host={{x: 520, y: 1330, head: 420, pose: {...POSE.shock, eo: 1.8, mo: 1, ly: -1, lx: 0.3, face: 0.15, tilt: -0.15}, shock: 1, sweat: 2}}
    front={<Tag x={760} y={BAR + 110} text="WORLD RECORD" size={52} fill="#eaf7ff" color="#1f5fa8" rot={3} />}
    lines={[{text: '6.31 m', fill: C.yel, size: 250}]} textY={330}
  />
);
