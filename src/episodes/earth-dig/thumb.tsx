import React from 'react';
import {POSE} from '../../kit/acts';
import {EarthSlice, Shovel} from '../../kit/earth';
import {C} from '../../kit/props';
import {Debris, Rays, Thumb} from '../../kit/Thumb';

// Thumbnail: the Earth cut in half in space, a shaft straight through it, and the host mid-dig at the glowing core, shovel up, dirt flying.
// True of the video: he digs straight through, 12,742 km to the other side.
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<><rect width={1080} height={1920} fill="#0b1030" /><Rays cx={540} cy={1150} color="#1a2460" n={20} /><EarthSlice t={2} cx={540} cy={1180} r={760} hole={1} labels={0} /></>}
    blur={0} vignette={0.5}
    host={{x: 520, y: 1120, head: 400, pose: {...POSE.shock, a1: -2.4, a2: -3.0, b1: 1.6, b2: 2.3, eo: 1.8, mo: 1, face: 0.3, lx: 0.6, kn: 0.6, lfx: -60, rfx: 50}, handB: <Shovel glow={1} />, sweat: 3, shock: 1}}
    front={<Debris x={520} y={760} n={14} spread={[380, 160]} size={[20, 46]} colors={['#8a5a3c', '#b5562f', '#ffb347', '#6e4630']} seed="ed" />}
    lines={[{text: 'Straight through', fill: '#fff', size: 120}, {text: '12,742 km', fill: C.yel}]} textY={300}
  />
);
