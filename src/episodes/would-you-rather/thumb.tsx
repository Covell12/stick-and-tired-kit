import React from 'react';
import {POSE} from '../../kit/acts';
import {BigWord, C} from '../../kit/props';
import {Thumb} from '../../kit/Thumb';
import {CashStack, OrBadge, VoteStudio, WYR} from '../../kit/wyr';
import {INK} from '../../kit/Stickman';

// Thumbnail: the round-one split as the whole picture. $1M on the red half, one penny on the blue half, the OR badge between, and the host
// big and shocked under it, eyes on the penny. True of the video: round one is exactly this choice, and the penny wins.
const Penny: React.FC<{r: number}> = ({r}) => (
  <g>
    <circle r={r * 1.35} fill="#fff3a8" opacity={0.45} />
    <circle r={r} fill="#d9824b" stroke={INK} strokeWidth={14} />
    <circle r={r * 0.78} fill="none" stroke="#a85a2c" strokeWidth={9} />
    <path d={`M${-r * 0.55} ${-r * 0.5} Q${-r * 0.2} ${-r * 0.8} ${r * 0.2} ${-r * 0.72}`} stroke="#f6c39a" strokeWidth={12} fill="none" strokeLinecap="round" />
  </g>
);
const Panel: React.FC<{x: number; fill: string; children: React.ReactNode}> = ({x, fill, children}) => (
  <g transform={`translate(${x} 330)`}>
    <rect x={-235} y={0} width={470} height={560} rx={40} fill={fill} stroke={INK} strokeWidth={12} />
    <rect x={-217} y={18} width={434} height={524} rx={28} fill="none" stroke="#ffffff88" strokeWidth={6} />
    {children}
  </g>
);
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<VoteStudio t={2} votes={0.85} raise={1} />} blur={4} dim={0.25} vignette={0.5}
    back={<>
      <Panel x={290} fill={WYR.redCard}>
        <g transform="translate(0 300) scale(1.6)"><CashStack t={0.3} /></g>
        <g transform="translate(0 150)"><BigWord size={170} fill="#fff">$1M</BigWord></g>
      </Panel>
      <Panel x={790} fill={WYR.blueCard}>
        <g transform="translate(0 290)"><Penny r={120} /></g>
        <g transform="translate(0 150)"><BigWord size={170} fill={C.yel}>1¢</BigWord></g>
        <g transform="translate(0 498)"><BigWord size={78} fill="#fff">×2 A DAY</BigWord></g>
      </Panel>
      <g transform="scale(1.6) translate(-202 -230)"><OrBadge t={0} x={540} y={600} /></g>
    </>}
    host={{x: 430, y: 1240, head: 430, pose: {...POSE.shock, eo: 1.8, mo: 1, face: 0.5, lx: 1, ly: -1, a1: -1.7, a2: -2.3, b1: 2.2, b2: 2.5}, shock: 1, sweat: 2}}
    lines={[]}
  />
);
