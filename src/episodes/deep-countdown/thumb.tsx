import React from 'react';
import {POSE} from '../../kit/acts';
import {HoleClose} from '../../kit/depth';
import {C} from '../../kit/props';
import {Debris, Host, Tag, Thumb} from '../../kit/Thumb';

// Thumbnail: the host stuck in the Kola borehole up to his neck, at true scale (the hole is 23 cm wide, his head isn't),
// arms flailing; the ground cut away shows the thin shaft going down into the heat.
// True of the video: the deepest hole, over 12 km, is 23 centimetres (9 inches) wide.
const GL = 1260, K = 640, HX = 540, HW = (0.23 * K) / 2;
const host = {x: HX, y: GL - 215, head: 410, pose: {...POSE.shock, eo: 1.8, mo: 1, face: 0, a1: -2.5, a2: -3.3, b1: 2.5, b2: 3.3, lfx: -14, rfx: 14, lfy: 150, rfy: 150}, shock: 1, sweat: 2};
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<HoleClose t={1} k={K} x={HX} gl={GL} />}
    back={<>
      <defs>
        <clipPath id="dcClip"><rect x={0} y={0} width={1080} height={GL + 2} /><rect x={HX - HW} y={GL} width={HW * 2} height={900} /></clipPath>
        <linearGradient id="dcHeat" x1={0} x2={0} y1={0} y2={1}><stop offset={0.35} stopColor="#ff5a1f" stopOpacity={0} /><stop offset={1} stopColor="#ff5a1f" stopOpacity={0.95} /></linearGradient>
      </defs>
      <rect x={HX - HW} y={GL} width={HW * 2} height={760} fill="url(#dcHeat)" />
      <g clipPath="url(#dcClip)"><Host {...host} /></g>
    </>}
    front={<>
      <Debris x={HX} y={GL - 60} n={10} spread={[300, 70]} size={[14, 30]} seed="dc" />
      <Tag x={290} y={1520} text="12 KM DOWN" size={54} fill="#ff8a3c" rot={-3} />
    </>}
    lines={[{text: '23 cm', fill: C.yel, size: 210}, {text: 'wide', fill: '#fff', size: 150}]} textY={295}
  />
);
