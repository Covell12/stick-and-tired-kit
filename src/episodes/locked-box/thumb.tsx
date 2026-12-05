import React from 'react';
import {POSE} from '../../kit/acts';
import {Meadow, Painted} from '../../kit/painted';
import {INK} from '../../kit/Stickman';
import {C, FONT} from '../../kit/props';
import {Thumb} from '../../kit/Thumb';

// Thumbnail: the explainer's own picture, the locked glove box: your question sealed inside, gloves reaching in, a big padlock; the host stunned.
// True of the video: the chatbot answers without ever reading the question (fully homomorphic encryption, Craig Gentry's glove box).
const Box: React.FC = () => (
  <g transform="translate(560 880)">
    <rect x={-330} y={-250} width={660} height={480} rx={30} fill="#8e9bb0" stroke={INK} strokeWidth={14} />
    <rect x={-280} y={-200} width={560} height={300} rx={18} fill="#cfefff" stroke={INK} strokeWidth={10} />
    <g transform="translate(0 -60)"><rect x={-110} y={-70} width={220} height={130} rx={30} fill="#fff" stroke={INK} strokeWidth={9} /><path d="M-30 58 L-50 100 L10 60Z" fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <text textAnchor="middle" y={35} fontFamily={FONT} fontWeight={700} fontSize={110} fill={INK}>?</text></g>
    {[-1, 1].map((s) => <g key={s}><circle cx={s * 330} cy={-50} r={70} fill="#5b6170" stroke={INK} strokeWidth={10} />
      <path d={`M${s * 300} -60 Q${s * 200} -40 ${s * 150} 20`} stroke={INK} strokeWidth={70} fill="none" strokeLinecap="round" />
      <path d={`M${s * 300} -60 Q${s * 200} -40 ${s * 150} 20`} stroke="#2a2a30" strokeWidth={52} fill="none" strokeLinecap="round" /></g>)}
    <g transform="translate(0 175)"><path d="M-55 -30 V-75 A55 55 0 0 1 55 -75 V-30" fill="none" stroke={INK} strokeWidth={36} /><path d="M-55 -30 V-75 A55 55 0 0 1 55 -75 V-30" fill="none" stroke="#c7ccd6" strokeWidth={20} />
      <rect x={-90} y={-40} width={180} height={140} rx={20} fill={C.yel} stroke={INK} strokeWidth={10} /><circle cy={20} r={16} fill={INK} /><rect x={-6} y={20} width={12} height={40} fill={INK} /></g>
  </g>
);
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<Painted wobble={6}><Meadow t={2} time="day" /></Painted>} blur={4} dim={0.1}
    back={<Box />}
    host={{x: 280, y: 1400, head: 410, pose: {...POSE.ohNo, face: 0.6, lx: 1, ly: -0.6, eo: 1.8, mo: 1}, shock: 1}}
    lines={[{text: "Can't", fill: '#fff', size: 200}, {text: 'read it', fill: C.yel}]} textY={330}
  />
);
