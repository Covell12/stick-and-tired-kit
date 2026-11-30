import React from 'react';
import {AbsoluteFill} from 'remotion';
import {DEF, Pose} from './anim';
import {POSE} from './acts';
import {INK, Stickman} from './Stickman';
import {BigWord, C, Pill} from './props';

export type ThumbLine = {text: string; fill?: string; max?: number};

/**
 * Custom thumbnail for a Short: 1080x1920 still. One per episode, in src/episodes/<name>/thumb.tsx, rendered by tools/thumb.sh.
 *   bg     a set (usually dimmed by the built-in shade); wrap it in <Mono> to match a black-and-white episode
 *   lines  2 or 3 lines, 1 to 2 words each, 9 words at most in all. Each line is fitted to the width. Give ONE line a colour.
 *   pose   his reaction; it must be readable at stamp size: POSE.shock, POSE.ohNo, POSE.facepalm, POSE.shrug, POSE.smug
 *   tag    optional small label (a date, a name, a number) on a yellow pill beside his head
 * The headline sits in the upper middle and his face in the lower middle, because feeds crop the top and bottom of a 9:16 image.
 */
export const Thumb: React.FC<{bg: React.ReactNode; lines: ThumbLine[]; pose?: Pose; tag?: string; tagFill?: string; shade?: number; burst?: string; extra?: React.ReactNode}> = ({bg, lines, pose = POSE.shock, tag, tagFill = C.yel, shade = 0.38, burst = C.yel, extra}) => {
  const fit = (s: string, max: number) => Math.min(max, 940 / (s.length * 0.7 + 0.3));
  let y = 300;
  const rows = lines.map((l) => { const size = fit(l.text, l.max ?? 250); y += size * 0.98; return {...l, size, y: y - size * 0.12}; });
  const scale = 3.1, hat = Math.max(0, (pose.eo ?? 1) - 1.45) * 70;
  const headY = Math.max(1150, y + 400 + hat * scale);   // middle of his face, clear of the headline
  const ground = headY + 372 * scale;                     // his head centre is about 372 px above the ground at scale 1
  const star = Array.from({length: 36}).map((_, i) => { const a = (i * Math.PI) / 18, r = i % 2 ? 470 : 640; return `${540 + Math.cos(a) * r},${headY + Math.sin(a) * r}`; }).join(' ');
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%">
        {bg}
        <rect width={1080} height={1920} fill="#000" opacity={shade} />
        <polygon points={star} fill={burst} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
        <Stickman p={{...DEF, face: 0, ...pose, px: 540} as Pose} t={0} ground={ground} scale={scale} shadow={false} />
        {extra}
        <g transform="rotate(-4 540 500)">
          {rows.map((l, i) => <g key={i} transform={`translate(540 ${l.y})`}><BigWord size={l.size} fill={l.fill ?? '#fff'}>{l.text}</BigWord></g>)}
        </g>
        {tag && <g transform={`translate(${1040 - (tag.length * 58 * 0.62 + 56) / 2} ${headY + 330}) rotate(-6)`}><Pill text={tag} size={58} fill={tagFill} /></g>}
        <rect x={8} y={8} width={1064} height={1904} fill="none" stroke={INK} strokeWidth={16} />
      </svg>
    </AbsoluteFill>
  );
};
