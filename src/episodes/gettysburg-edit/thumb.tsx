import React from 'react';
import {Cannon, Ridge, Smoke} from '../../kit/battlefield';
import {OldFilm, Painted} from '../../kit/painted';
import {OUTFITS} from '../../kit/outfits';
import {Debris, StarBurst, Thumb} from '../../kit/Thumb';

// Thumbnail (edit lettering): old film over the painted field, a cannon firing with a bright flash, smoke rolling, a Union soldier
// flinching beside it. No comic marks: a battle with 51,000 casualties. True of the video: the three days at Gettysburg.
const MX = 660 + 132 * 2.4, MY = 1360 - 90 * 2.4;
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<OldFilm t={3.3}><Painted wobble={6}><Ridge t={2} kind="field" time="smoke" haze={0.35} /></Painted></OldFilm>} blur={2} dim={0.1}
    back={<>
      <Smoke t={1.6} puffs={[[MX + 60, MY - 10, 0.2, 170], [MX + 20, MY - 80, 0.5, 210], [MX - 120, MY - 150, 0.9, 230], [MX + 80, MY + 40, 1.1, 150]]} life={3} color="#e9e2d2" wind={30} />
      <StarBurst x={MX + 40} y={MY} r={190} fill="#ffb347" n={13} inner={0.5} sw={0} />
      <StarBurst x={MX + 70} y={MY} r={90} fill="#fff3c4" n={11} inner={0.55} sw={0} rot={10} />
      <Cannon t={1.5} x={660} y={1360} dir={1} scale={2.4} fire={[1.0]} />
    </>}
    host={{x: 240, y: 1150, head: 360, pose: {face: 0.7, lx: 1, eo: 0.25, mo: 0.7, brow: 1, smile: 0, a1: -1.0, a2: -3.3, b1: 1.0, b2: 3.3, lean: -0.12, tilt: -0.1}, outfit: OUTFITS.union}}
    front={<Debris x={MX} y={MY + 120} n={10} spread={[200, 80]} size={[10, 24]} colors={['#6b5a45', '#8a6a4a']} seed="gb" />}
    lines={[{text: '3 days at'}, {text: 'Gettysburg'}]} style="serif" textY={320} frame={false} vignette={0.6}
  />
);
