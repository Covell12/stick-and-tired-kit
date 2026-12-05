import React from 'react';
import {Rooftop} from '../../kit/rooftop';
import {bladeHit, Fighter, FP, swordAt} from '../../kit/fight';
import {DEF, Pose} from '../../kit/anim';
import {OUTFITS} from '../../kit/outfits';
import {Debris, Focus, StarBurst, Thumb} from '../../kit/Thumb';

// Thumbnail (edit lettering): night rooftop, the two CEOs in costume mid-clash, close up, blades crossing over their heads with sparks.
// True of the video: Altman vs Amodei as a stickman sword fight (it ends in a draw).
const S = 1.6, OX = 540, OY = 618;
const A = {...DEF, ...FP.strike, px: 380, eo: 1.3, mo: 0.8, lean: 0.15} as Pose;
const B = {...DEF, ...FP.blockHigh, px: 700, eo: 1.6, mo: 0.7, brow: 0} as Pose;
const hit = bladeHit(swordAt(A, 1), swordAt(B, -1));
const hx = OX + (hit[0] - OX) * S, hy = OY + (hit[1] - OY) * S;
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<Rooftop t={3} cx={540} cy={900} soft={1} />} blur={3} dim={0.2}
    back={<>
      <Focus cx={hx} cy={hy} inner={230} n={64} opacity={0.5} />
      <StarBurst x={hx} y={hy} r={170} fill="#fff6c2" n={12} inner={0.42} sw={8} />
      <g transform={`translate(${OX} ${OY}) scale(${S}) translate(${-OX} ${-OY})`}>
        <Fighter p={A} t={0} dir={1} outfit={OUTFITS.altman} glint={0.5} />
        <Fighter p={B} t={0} dir={-1} outfit={OUTFITS.amodei} glint={0.5} />
      </g>
    </>}
    front={<Debris x={hx} y={hy} n={14} kind="spark" spread={[200, 150]} size={[14, 32]} colors={['#fff6c2', '#ffc93c', '#ffffff']} seed="fe" />}
    lines={[{text: 'Altman'}, {text: 'vs Amodei'}]} style="serif" textY={300} frame={false} vignette={0.6}
  />
);
