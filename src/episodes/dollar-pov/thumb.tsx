import React from 'react';
import {DEF, Pose} from '../../kit/anim';
import {POSE} from '../../kit/acts';
import {ServerRoom} from '../../kit/backgrounds';
import {C} from '../../kit/props';
import {BillHost, LifeHud, Shredder} from '../../kit/money';
import {Focus, Thumb} from '../../kit/Thumb';

// Thumbnail: the host as the $1 bill, panicking, half way into the Federal Reserve shredder, shreds flying, his LIFE bar full at
// 7.2 of 7.2 years. True of the video: the average $1 lasts 7.2 years (Fed, May 2025) and worn ones are shredded (scene 4).
const S = 2.6, BILL_BOTTOM = 1300, SLOT = 1245;
const strip = (x: number, y: number, r: number, i: number) => (
  <rect key={i} x={-46} y={-9} width={92} height={18} fill={['#9fc98f', '#cfe0bf', '#7fae73'][i % 3]} stroke="#1b1b1f" strokeWidth={5} transform={`translate(${x} ${y}) rotate(${r})`} />
);
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<ServerRoom t={2} />} blur={6} dim={0.35} vignette={0.5}
    back={<>
      <Focus cx={540} cy={1050} inner={520} n={48} color="#ff6b6b" opacity={0.45} />
      <g transform="translate(0 440)"><LifeHud age={7.2} max={7.2} hands={8} /></g>
    </>}
    front={<>
      <clipPath id="thSlot"><rect x={-200} y={0} width={1480} height={SLOT} /></clipPath>
      <g clipPath="url(#thSlot)"><BillHost p={{...DEF, ...POSE.shock, px: 540, face: 0, eo: 1.6, mo: 1, brow: 1, tilt: -0.06, a1: -2.0, a2: -2.6, b1: 2.0, b2: 2.6} as Pose} t={0} ground={BILL_BOTTOM + 142 * S} scale={S} wear={0.8} shadow={false} id="th" /></g>
      <g transform="translate(540 1275)"><Shredder t={0.31} on={1} w={1000} /></g>
      {[[200, 1180, -30], [880, 1150, 25], [130, 1050, 60], [960, 1020, -50], [300, 1110, 15], [770, 1100, -12]].map(([x, y, r], i) => strip(x, y, r, i))}
    </>}
    lines={[{text: '7.2 YEARS', fill: C.yel, size: 210}]} textY={330}
  />
);
