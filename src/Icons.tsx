import React from 'react';
import {AbsoluteFill} from 'remotion';
import {DEF, Pose} from './kit/anim';
import {Rays} from './kit/backgrounds';
import {Mic, Mug} from './kit/props';
import {INK, Stickman} from './kit/Stickman';

/** Channel icon drafts. Each is a 1024x1024 still; YouTube crops icons to a circle, so the face stays inside the middle. */
const V: Record<string, {bg: [string, string]; pose: Partial<Pose>; scale: number; x: number; ground: number; mouth?: number; held?: 'mic' | 'mug'}> = {
  wave: {bg: ['#ffd24d', '#ffe07a'], pose: {b1: 2.1, b2: 2.75, face: 0.1, tilt: 0.1, mo: 0.55, smile: 1.6}, scale: 3.1, x: 500, ground: 1560},
  wink: {bg: ['#4682eb', '#6a9cf2'], pose: {wink: 1, face: 0, tilt: -0.1, smile: 1.8, a1: -0.5, a2: 1.2, b1: 0.5, b2: -1.2}, scale: 3.9, x: 512, ground: 1930},
  shock: {bg: ['#e23e3e', '#ee6a5f'], pose: {eo: 1.8, mo: 1, brow: 1, face: 0, a1: -1.0, a2: -3.3, b1: 1.0, b2: 3.3, tilt: 0.05}, scale: 3.4, x: 512, ground: 1700},
  anchor: {bg: ['#26a05a', '#4cbb7a'], pose: {face: 0.25, tilt: 0.08, mo: 0.6, b1: 0.9, b2: 3.0, a1: -0.4, a2: 0.4, brow: 0}, scale: 3.2, x: 480, ground: 1620, held: 'mic'},
};
export const iconIds = Object.keys(V);
export const Icon: React.FC<{variant: string}> = ({variant}) => {
  const v = V[variant];
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1024 1024" width={1024} height={1024}>
        <Rays t={1.2} color={v.bg[0]} color2={v.bg[1]} w={1024} h={1024} />
        <circle cx={512} cy={512} r={500} fill="none" stroke={INK} strokeWidth={0} />
        <Stickman p={{...DEF, ...v.pose, px: v.x} as Pose} t={0} ground={v.ground} scale={v.scale} mouth={v.mouth ?? 0} shadow={false}
          handBUp={v.held === 'mic' ? <Mic /> : v.held === 'mug' ? <Mug t={0} /> : undefined} />
      </svg>
    </AbsoluteFill>
  );
};
