import React from 'react';
import {POSE} from '../../kit/acts';
import {DeepTime, SpeedrunBar, YearCounter} from '../../kit/deeptime';
import {C} from '../../kit/props';
import {BigArrow, Tag, Thumb} from '../../kit/Thumb';

// Thumbnail: the speedrun HUD (the year counter on 4,540,000,000 and the bar) over the dinosaurs and the incoming asteroid; the host
// BIG and shocked, an arrow to the very end of the bar tagged "us". True of the video: the counter starts on 4,540,000,000 years ago,
// the bar runs 30 s, the asteroid comes in with the dinosaurs on screen, and humans are inside the last frame at the end of the bar.
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<DeepTime t={1.3} age={0.12e9} asteroid={-0.16} dinoPhase={0.3} />} blur={3} dim={0.12}
    back={<>
      <YearCounter age={4.54e9} y={720} size={112} />
      <g transform="translate(0 0)"><SpeedrunBar t={0.4} u={0.985} y={870} h={58} x0={70} x1={1010} /></g>
    </>}
    host={{x: 330, y: 1340, head: 420, pose: {...POSE.shock, face: 0.6, lx: 1, ly: -0.6, eo: 1.8, mo: 1, a1: -2.3, a2: -2.8, b1: 2.15, b2: 2.6}, shock: 1, sweat: 1}}
    front={<>
      <BigArrow a={[760, 1270]} b={[985, 915]} bend={0.2} color={C.red} />
      <Tag x={720} y={1330} text="us" size={110} fill={C.yel} rot={-6} />
    </>}
    lines={[{text: 'Earth in', fill: '#fff', size: 150}, {text: '30 seconds', fill: C.yel}]} textY={310}
  />
);
