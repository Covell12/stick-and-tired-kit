import React from 'react';
import {POSE} from '../../kit/acts';
import {C} from '../../kit/props';
import {OUTFITS} from '../../kit/outfits';
import {DayClock, Furca, RomanWorld, Scutum} from '../../kit/roman';
import {Streaks, Thumb} from '../../kit/Thumb';

// Thumbnail (GUIDE 7b): the host as a legionary on the road at noon, worn out under the pack on its pole, sweating, the day clock beside him,
// and the number from the title. True of the video: he marches twenty Roman miles with the pack on a furca (scene 3).
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<RomanWorld t={2} h={12.5} kind="road" scroll={700} />} blur={5} dim={0.1} vignette={0.4}
    back={<>
      <Streaks x0={0} y0={700} x1={1080} y1={1500} dir={180} n={16} color="#fff" opacity={0.45} seed="rd" />
    </>}
    host={{x: 600, y: 1100, head: 430, outfit: OUTFITS.legionary, pose: {...POSE.ohNo, a1: -1.0, a2: -3.3, b1: 0.7, b2: -1.1, eo: 1.8, mo: 0.9, brow: 1, face: -0.15, lean: 0.12, tilt: 0.08},
      handA: <g transform="translate(-6 40)"><Scutum s={0.62} rot={-4} /></g>, handBUp: <g transform="scale(0.75)"><Furca t={1} /></g>, sweat: 3, shock: 1}}
    front={<DayClock t={1} h={12.6} x={880} y={560} r={92} pill={30} />}
    lines={[{text: '20 MILES', fill: C.yel, size: 210}]} textY={330}
  />
);
