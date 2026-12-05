import React from 'react';
import {POSE} from '../../kit/acts';
import {C} from '../../kit/props';
import {FoldWorld, fView, PaperStack} from '../../kit/fold';
import {Streaks, Thumb} from '../../kit/Thumb';

// Thumbnail: the stack of folded paper shooting up out of the Earth into black space with the Moon beside it, and the host clinging to it
// in panic. True of the video: at fold 42 the stack (439,805 km) passes the Moon (scenes A and B), with him hanging on.
const v = fView(2.2e6, 830, 1760, 260);
const Moon: React.FC = () => (
  <g>
    <defs><radialGradient id="thMoonGlow"><stop offset={0.6} stopColor="#fff6d8" stopOpacity={0.4} /><stop offset={1} stopColor="#fff6d8" stopOpacity={0} /></radialGradient></defs>
    <circle cx={250} cy={470} r={250} fill="url(#thMoonGlow)" />
    <circle cx={250} cy={470} r={150} fill="#ece6d2" stroke="#1b1b1f" strokeWidth={10} />
    {[[-50, -30, 34], [45, 40, 26], [10, -80, 20], [-40, 70, 16], [75, -25, 14]].map(([x, y, r], i) => <circle key={i} cx={250 + x} cy={470 + y} r={r} fill="#bdb49b" stroke="#a59c82" strokeWidth={3} />)}
  </g>
);
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<FoldWorld t={3} v={v} />}
    blur={0} dim={0} vignette={0.35}
    back={<>
      <Moon />
      <Streaks x0={520} x1={1060} y0={0} y1={1900} dir={90} n={18} color="#ffffff" opacity={0.35} w={8} />
      <g transform="translate(0 0)"><PaperStack v={fView(1, 830, 1760, 0)} h={2.6} minW={170} maxW={170} glow={0.8} /></g>
    </>}
    host={{x: 540, y: 720, head: 400, pose: {...POSE.shock, a1: 1.3, a2: 1.9, b1: 1.5, b2: 2.2, eo: 1.8, mo: 1, face: 0.5, lx: -1, ly: -0.6, tilt: 0.1, lfx: -10, lfy: 150, rfx: 40, rfy: 130}, shock: 1, sweat: 2}}
    lines={[{text: '42 FOLDS', fill: C.yel, size: 220}]} textY={1330} scrimLow={0.6}
  />
);
