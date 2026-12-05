import React from 'react';
import {POSE} from '../../kit/acts';
import {INK} from '../../kit/Stickman';
import {Host, Thumb} from '../../kit/Thumb';
import {rnd} from '../../kit/anim';

// Thumbnail (edit lettering): looking up a stack of $100 notes that runs out of the sky into space, the host at its foot gaping up.
// True of the video: Anthropic's $81.3B IPO stacked as $100 notes is 88.8 km tall.
const Sky: React.FC = () => (
  <g>
    <defs><linearGradient id="isSky" x1={0} x2={0} y1={0} y2={1}><stop offset={0} stopColor="#03040c" /><stop offset={0.45} stopColor="#10204e" /><stop offset={0.78} stopColor="#4a5fa8" /><stop offset={1} stopColor="#f2a46a" /></linearGradient>
      <linearGradient id="isTower" x1={0} x2={1} y1={0} y2={0}><stop offset={0} stopColor="#3f9a52" /><stop offset={0.5} stopColor="#9be38a" /><stop offset={1} stopColor="#2f7a40" /></linearGradient></defs>
    <rect width={1080} height={1920} fill="url(#isSky)" />
    {Array.from({length: 70}).map((_, i) => <circle key={i} cx={rnd('is' + i) * 1080} cy={rnd('iy' + i) * 800} r={1.5 + rnd('ir' + i) * 3} fill="#fff" opacity={0.4 + rnd('io' + i) * 0.6} />)}
    <path d="M-20 1640 Q300 1560 540 1600 T1100 1620 V1920 H-20Z" fill="#1b2233" />
  </g>
);
const Tower: React.FC = () => {
  // perspective: wide at the bottom, narrowing to a point high above the frame
  const L = (y: number) => 690 - (y - 1700) * -0.0 + 0, w = (y: number) => 60 + (y + 400) * 0.18;
  const ys = Array.from({length: 26}).map((_, i) => 1680 - (1 - Math.pow(1 - i / 26, 2.2)) * 2050);
  return (
    <g>
      <path d={`M${L(-400) - w(-400) / 2} -400 L${L(1700) - w(1700) / 2} 1700 L${L(1700) + w(1700) / 2} 1700 L${L(-400) + w(-400) / 2} -400Z`} fill="url(#isTower)" stroke={INK} strokeWidth={12} />
      {ys.map((y, i) => <line key={i} x1={L(y) - w(y) / 2} y1={y} x2={L(y) + w(y) / 2} y2={y} stroke="#1f5a2c" strokeWidth={Math.max(2, 7 - i * 0.2)} />)}
      <rect x={L(800) - w(800) * 0.35} y={-400} width={w(800) * 0.12} height={2100} fill="#fff" opacity={0.18} />
    </g>
  );
};
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<><Sky /><Tower /><g fill="none" stroke="#fff" strokeWidth={5} opacity={0.75} strokeDasharray="22 16"><line x1={0} y1={430} x2={1080} y2={430} /></g>
      <text x={60} y={410} fontFamily="Instrument Serif" fontStyle="italic" fontSize={52} fill="#fff" opacity={0.85}>Edge of space</text></>}
    vignette={0.4}
    back={<Host x={330} y={1430} head={400} pose={{...POSE.lookUp, ...POSE.presentUp, face: 0.6, lx: 0.9, ly: -1, eo: 1.8, mo: 1, tilt: -0.2}} shock={1} />}
    lines={[{text: '$81.3 billion'}, {text: 'in $100 bills', italic: true, size: 150}]} style="serif" textY={600} textW={860} frame={false}
  />
);
