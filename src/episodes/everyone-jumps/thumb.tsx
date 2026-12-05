import React from 'react';
import {POSE} from '../../kit/acts';
import {CrowdIsland, MoveGauge} from '../../kit/crowd';
import {C} from '../../kit/props';
import {Streaks, Thumb} from '../../kit/Thumb';

// Thumbnail: the whole crowd in mid-jump over Rhode Island with the host leaping in front, shocked, and the "EARTH MOVED" gauge lit.
// True of the video: everyone jumps at once, the gauge reads 0.000021 nm at the top of the jump.
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<CrowdIsland t={2.3} air={1} view="near" />} blur={2} dim={0.05} vignette={0.5}
    back={<>
      <Streaks x0={80} x1={1000} y0={1250} y1={1700} dir={90} n={16} w={10} len={[120, 300]} seed="ejt" opacity={0.7} />
    </>}
    front={<g transform="translate(500 1470) scale(0.95) translate(-500 -122)"><MoveGauge t={0.5} nm={0.0000214} hot={1} /></g>}
    host={{x: 640, y: 1010, head: 350, rot: -8, pose: {...POSE.shock, eo: 1.8, mo: 1, a1: -2.3, a2: -2.9, b1: 2.3, b2: 2.9, lfx: -60, lfy: 110, rfx: 60, rfy: 110}, shock: 1, sweat: 2}}
    lines={[{text: '8 billion', fill: C.yel, size: 180}, {text: 'jump', fill: '#fff', size: 200}]} textY={280}
  />
);
