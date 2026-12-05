import React from 'react';
import {DEF, Pose, REST, STAND} from '../../kit/anim';
import {POSE} from '../../kit/acts';
import {rig, Stickman} from '../../kit/Stickman';
import {Invert, StareDot, SunnyHill} from '../../kit/afterimage';
import {Thumb} from '../../kit/Thumb';

// Thumbnail (music-only, so serif lettering, no frame): the stare picture exactly as it opens the video (the negative of the host waving
// on the sunny hill, with the red dot and the countdown ring on 20), pushed in a little so his head is about 400 px. True of the video.
const Z = 1.12, CX = 540, CY = 1010, DY = 420;   // pushed in and lowered so the words sit on open sky above the hat
const p: Pose = {...DEF, px: 540, ...STAND, ...REST, ...POSE.waveHi, a1: -1.05, a2: -1.75, face: 0, tilt: 0.06, eo: 1.1, smile: 1.6, mo: 0.45, lx: 0, ly: 0, brow: 0} as Pose;
const R = rig(p, 0);
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<g><rect width={1080} height={1920} fill="#d06819" />{/* the negative of the sky's top colour, above the lowered picture */}<g transform={`translate(${CX} ${CY + DY}) scale(${Z}) translate(${-CX} ${-CY})`}>
      <Invert id="thNeg">
        <SunnyHill t={0} period={10} hand={[540 + R.ah[0] * 2.4, 1600 + R.ah[1] * 2.4]} id="thSet" />
        <Stickman p={p} t={0} ground={1600} scale={2.4} />
      </Invert>
      <g transform="translate(540 1030) scale(1.5)"><StareDot frac={0.04} left={20} /></g>
    </g></g>}
    vignette={0.3} scrim={0.35}
    lines={[{text: 'Stare for'}, {text: '20 seconds'}]} style="serif" textY={300} frame={false}
  />
);
