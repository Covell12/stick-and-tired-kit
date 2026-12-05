import React from 'react';
import {POSE} from '../../kit/acts';
import {QuizStage} from '../../kit/backgrounds';
import {ClaimCard, Shark, Snake} from '../../kit/quiz';
import {INK} from '../../kit/Stickman';
import {C, FONT} from '../../kit/props';
import {Thumb} from '../../kit/Thumb';

// Thumbnail: round one on the game-show screen, both cards up, no answer shown; the host squints at them, a big pink "?" stamp between.
// True of the video: round one is these two claims, one of them invented.
const Q: React.FC<{x: number; y: number; r: number; rot?: number}> = ({x, y, r, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <circle r={r} fill="#ff4fa3" stroke={INK} strokeWidth={14} />
    <text textAnchor="middle" y={r * 0.36} fontFamily={FONT} fontWeight={700} fontSize={r * 1.15} fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke">?</text>
  </g>
);
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<QuizStage t={2} round={1} />} blur={5} dim={0.3}
    back={<>
      <g transform="translate(540 790) rotate(-3) translate(-540 -790)"><ClaimCard t={0.5} x={70} y={690} w={940} h={205} lines={['Sharks are older', 'than trees']} icon={<g transform="scale(0.9)"><Shark t={0.5} /></g>} color="#7fd3ff" /></g>
      <g transform="translate(540 1010) rotate(2) translate(-540 -1010)"><ClaimCard t={0.9} x={70} y={910} w={940} h={205} lines={['Snakes are older', 'than dinosaurs']} icon={<g transform="scale(0.9)"><Snake t={0.9} /></g>} color="#9be38a" /></g>
    </>}
    host={{x: 820, y: 1460, head: 400, pose: {...POSE.think, face: -0.5, lx: -1, ly: -0.8, eo: 0.75, brow: -1, smile: -0.4, mo: 0}, sweat: 1}}
    front={<Q x={260} y={1360} r={150} rot={-12} />}
    lines={[{text: 'One is', fill: '#fff', size: 170}, {text: 'fake', fill: C.yel, size: 220}]} textY={295}
  />
);
