import React from 'react';
import {POSE} from '../../kit/acts';
import {depthView} from '../../kit/depth';
import {GalileoProbe, JupiterDeep} from '../../kit/jupiter';
import {Hat} from '../../kit/Stickman';
import {C} from '../../kit/props';
import {Debris, Focus, Streaks, Thumb} from '../../kit/Thumb';

// Thumbnail: the host plunging head first into Jupiter's clouds, hat torn off, the Galileo probe far below him.
// True of the video: the probe got 160 of 69,911 km (0.22%) of the way to the centre.
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<JupiterDeep t={4} v={depthView(0, 1.6, 1180)} speed={1} />} blur={2} vignette={0.6}
    back={<>
      <Focus cx={520} cy={1080} inner={380} n={56} opacity={0.35} />
      <g transform="translate(820 1380) scale(1.3)"><GalileoProbe sway={0.2} chute={0.8} /></g>
    </>}
    host={{x: 470, y: 1020, head: 420, rot: 28, pose: {...POSE.shock, eo: 1.8, mo: 1, a1: -2.9, a2: -3.4, b1: 2.7, b2: 3.3, lfx: -70, lfy: 120, rfx: 60, rfy: 150}, hat: false, shock: 1, sweat: 2}}
    front={<>
      <g transform="translate(860 880) rotate(38) scale(2.6)"><Hat lift={0} /></g>
      <Streaks x0={60} x1={1000} y0={600} y1={1600} dir={-90} n={22} w={10} len={[180, 420]} seed="ju" opacity={0.7} />
      <Debris x={500} y={1350} n={8} kind="chunk" colors={['#f7e8c9', '#e2b47c', '#c9a487']} spread={[420, 180]} size={[18, 36]} seed="jd" />
    </>}
    lines={[{text: 'Made it', fill: '#fff', size: 150}, {text: '0.22%', fill: C.yel}]} textY={300}
  />
);
