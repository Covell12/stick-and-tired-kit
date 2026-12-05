import React from 'react';
import {POSE} from '../../kit/acts';
import {PlanetWorld, Stopwatch, TierBoard} from '../../kit/planets';
import {C} from '../../kit/props';
import {Streaks, Thumb} from '../../kit/Thumb';

// Thumbnail: the filled-in tier board (Earth alone on S, Venus alone on F) behind the host, who is dropping in shocked over Venus's glowing
// rock with the stopwatch stopped on "< 1 s". True of the video: every planet gets a stopwatch and a row on that board.
const ROWS = [
  {items: [{kind: 'earth' as const, at: 0}], label: 'about 80 years', labelAt: 0},
  {items: [{kind: 'mars' as const, at: 0}], label: 'about 2 min', labelAt: 0},
  {items: [{kind: 'mercury' as const, at: 0}], label: 'about 2 min', labelAt: 0},
  {items: []},
  {items: (['jupiter', 'saturn', 'uranus', 'neptune'] as const).map((kind) => ({kind, at: 0})), label: 'under 1 s', labelAt: 0},
  {items: [{kind: 'venus' as const, at: 0}], label: 'under 1 s', labelAt: 0},
];
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<PlanetWorld t={2} kind="venus" />} blur={3} vignette={0.55}
    back={<>
      <g transform="translate(540 860) scale(1.04) translate(-540 -407)"><TierBoard t={5} title="HOW LONG I'D LAST" rows={ROWS} id="thb" /></g>
      <Streaks x0={500} x1={1040} y0={1150} y1={1750} dir={-90} n={14} w={11} len={[160, 360]} seed="prt" opacity={0.75} />
    </>}
    host={{x: 720, y: 1430, head: 430, rot: -12, pose: {...POSE.shock, eo: 1.8, mo: 1, a1: -2.5, a2: -3.1, b1: 2.6, b2: 3.2}, shock: 1, sweat: 2}}
    front={<g transform="translate(250 1460) rotate(-10) scale(1.6)"><Stopwatch t={0.4} r={95} sweep={0.02} text="< 1 s" /></g>}
    lines={[{text: 'Every planet', fill: '#fff', size: 130}, {text: 'ranked', fill: C.yel}]} textY={300}
  />
);
