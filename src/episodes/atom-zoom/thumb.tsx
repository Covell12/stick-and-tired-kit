import React from 'react';
import {POSE} from '../../kit/acts';
import {MicroWorld, mView, Nucleus} from '../../kit/micro';
import {INK} from '../../kit/Stickman';
import {C} from '../../kit/props';
import {Focus, Thumb} from '../../kit/Thumb';

// Thumbnail: a giant magnifying glass over the host's own hand; inside the lens, the carbon nucleus. He stares into it.
// True of the video: the zoom goes from a hand to a carbon nucleus, "zoom x13 trillion" on its counter.
const Lens: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
  <g>
    <path d={`M${x + r * 0.62} ${y + r * 0.62} L${x + r * 1.15} ${y + r * 1.35}`} stroke={INK} strokeWidth={92} strokeLinecap="round" />
    <path d={`M${x + r * 0.62} ${y + r * 0.62} L${x + r * 1.15} ${y + r * 1.35}`} stroke="#c0392b" strokeWidth={64} strokeLinecap="round" />
    <clipPath id="lensClip"><circle cx={x} cy={y} r={r} /></clipPath>
    <g clipPath="url(#lensClip)">
      <rect x={x - r} y={y - r} width={2 * r} height={2 * r} fill="#120d2e" />
      {[1.0, 0.78, 0.56].map((k, i) => <ellipse key={i} cx={x} cy={y} rx={r * k} ry={r * k * 0.45} transform={`rotate(${i * 60 - 30} ${x} ${y})`} fill="none" stroke="#7fb8ff" strokeWidth={10} opacity={0.55} />)}
      {[[0.9, -0.2], [-0.55, 0.62], [0.1, -0.82]].map(([a, b], i) => <circle key={i} cx={x + a * r * 0.8} cy={y + b * r * 0.6} r={18} fill="#7fd3ff" stroke={INK} strokeWidth={6} />)}
      <Nucleus x={x} y={y} k={44} t={1.2} />
      <ellipse cx={x - r * 0.4} cy={y - r * 0.5} rx={r * 0.35} ry={r * 0.14} transform={`rotate(-35 ${x - r * 0.4} ${y - r * 0.5})`} fill="#fff" opacity={0.25} />
    </g>
    <circle cx={x} cy={y} r={r} fill="none" stroke={INK} strokeWidth={40} />
    <circle cx={x} cy={y} r={r} fill="none" stroke="#e8e8ee" strokeWidth={22} />
  </g>
);
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<MicroWorld t={2} v={mView(0.0016, 540, 1000)} />} blur={6} dim={0.15}
    back={<Focus cx={640} cy={960} inner={360} n={50} opacity={0.4} />}
    host={{x: 250, y: 1400, head: 400, pose: {...POSE.shock, face: 0.7, lx: 1, ly: -0.8, eo: 1.8, mo: 1, a1: -2.0, a2: -2.6, b1: 1.5, b2: 2.6}, shock: 1}}
    front={<Lens x={600} y={900} r={290} />}
    lines={[{text: 'Zoom', fill: '#fff', size: 150}, {text: '×13 trillion', fill: C.yel}]} textY={300}
  />
);
