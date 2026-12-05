import React from 'react';
import {clamp, Pose, rnd, seg} from './anim';
import {GROUND} from './backgrounds';
import {SERIF} from './EditRun';
import {Hat, INK, rig} from './Stickman';

/**
 * "Pause the video" challenge kit (added Dec 4, 2026 by pause-challenge).
 *   SegDisplay     seven-segment digits (fixed width, dim ghost segments), for any readout that must be exact on every frame
 *   BigStopwatch   a big stopwatch: hand = one turn per 10 s, so it points straight up at 10.00; readout in seven-segment digits;
 *                  `hund` is the time in whole hundredths (an integer: compute it from the frame number, never from a float time)
 *   fmtHund        1000 -> "10.00", 8 -> " 0.08" (leading zero blank, like a real stopwatch)
 *   ClockShop      the set: a clock shop wall (content area x 120-960, y 220-720, where the stopwatch goes), grandfather clock on the left
 *                  with a swinging pendulum (host on the right, px 760-940), cuckoo clock that opens at `cuckoo` times, wall clocks that
 *                  tick, pocket watches swinging on hooks, warm window light with dust. `ct` = the clocks' own time (slow it down for a
 *                  slow-motion moment; defaults to t)
 *   ChallengeHead  the challenge line at the top in Instrument Serif (white, soft shadow, sentence case) with a small "Round n" tag and
 *                  a dark scrim behind it; cuts in with a short blur and bobs slightly
 *   SerifChip      a dark rounded label with white serif words (facts between rounds)
 *   hatSeat        where the host's hat sits for a pose: {x, y, ang}; draw <FreeHat> there and it matches the hat <Stickman> draws exactly
 *   FreeHat        the host's hat on its own at {x, y, ang} and scale (falling, bouncing, lying on the floor)
 */

// ---------- seven-segment digits ----------
const SEGS: Record<string, string> = {'0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg', '-': 'g', ' ': ''};
const segPoly = (s: string, w: number, h: number, th: number) => {
  const hw = th / 2, m = h / 2, g = th * 0.18;
  const hor = (y: number) => `${g + hw},${y} ${g + th},${y - hw} ${w - g - th},${y - hw} ${w - g - hw},${y} ${w - g - th},${y + hw} ${g + th},${y + hw}`;
  const ver = (x: number, y0: number, y1: number) => `${x},${y0 + g + hw} ${x + hw},${y0 + g + th} ${x + hw},${y1 - g - th} ${x},${y1 - g - hw} ${x - hw},${y1 - g - th} ${x - hw},${y0 + g + th}`;
  return ({a: hor(hw), g: hor(m), d: hor(h - hw), f: ver(hw, hw, m), b: ver(w - hw, hw, m), e: ver(hw, m, h - hw), c: ver(w - hw, m, h - hw)} as Record<string, string>)[s];
};
/** Seven-segment readout centred on (0,0), digit height h. Characters: digits, '.', ':', '-', ' ' (a blank digit). */
export const SegDisplay: React.FC<{text: string; h: number; on?: string; off?: string; glow?: boolean}> = ({text, h, on = '#7dffb0', off = 'rgba(125,255,176,0.05)', glow = true}) => {
  const w = h * 0.52, th = h * 0.15, adv = h * 0.7, dotAdv = h * 0.26;
  const total = [...text].reduce((a, ch) => a + (ch === '.' || ch === ':' ? dotAdv : adv), 0) - (adv - w);
  let x = -total / 2;
  const parts: React.ReactNode[] = [];
  [...text].forEach((ch, i) => {
    if (ch === '.' || ch === ':') {
      const cx = x + dotAdv * 0.3;
      if (ch === '.') parts.push(<rect key={i} x={cx - th / 2} y={h / 2 - th} width={th} height={th} rx={th * 0.2} fill={on} />);
      else parts.push(<g key={i}>{[-0.22, 0.22].map((k) => <rect key={k} x={cx - th / 2} y={k * h - th / 2} width={th} height={th} rx={th * 0.2} fill={on} />)}</g>);
      x += dotAdv; return;
    }
    const lit = SEGS[ch] ?? '';
    parts.push(
      <g key={i} transform={`translate(${x} ${-h / 2}) skewX(-6)`}>
        {'abcdefg'.split('').map((s) => <polygon key={s} points={segPoly(s, w, h, th)} fill={lit.includes(s) ? on : off} />)}
      </g>,
    );
    x += adv;
  });
  return <g style={glow ? {filter: `drop-shadow(0 0 ${h * 0.08}px ${on})`} : undefined}>{parts}</g>;
};

/** whole hundredths -> stopwatch text, leading zero blank: 8 -> " 0.08", 999 -> " 9.99", 1000 -> "10.00" */
export const fmtHund = (hund: number) => {
  const s = Math.floor(hund / 100), c = hund % 100;
  return `${s < 10 ? ' ' : ''}${s}.${c < 10 ? '0' : ''}${c}`;
};

/** Big stopwatch centred on (0,0), radius r. hund = time in whole hundredths. press 0..1 pushes the crown in; knock tilts it (degrees). */
export const BigStopwatch: React.FC<{r?: number; hund: number; press?: number; accent?: string; knock?: number; face?: string}> = ({r = 280, hund, press = 0, accent = '#e23e3e', knock = 0, face = '#fffdf6'}) => {
  const a = ((hund % 1000) / 1000) * Math.PI * 2;
  return (
    <g transform={`rotate(${knock})`}>
      {/* crown, ring and side button */}
      <rect x={-r * 0.13} y={-r * 1.37 + press * r * 0.08} width={r * 0.26} height={r * 0.24} rx={r * 0.04} fill="#d9dce6" stroke={INK} strokeWidth={9} />
      <rect x={-r * 0.24} y={-r * 1.16} width={r * 0.48} height={r * 0.2} rx={r * 0.04} fill="#a3a9ba" stroke={INK} strokeWidth={9} />
      <circle cy={-r * 1.47 + press * r * 0.08} r={r * 0.11} fill="none" stroke={INK} strokeWidth={9} />
      <g transform="rotate(42)"><rect x={-r * 0.09} y={-r * 1.2} width={r * 0.18} height={r * 0.24} rx={r * 0.03} fill="#d9dce6" stroke={INK} strokeWidth={8} /></g>
      <circle r={r * 1.0} fill="#c7ccd8" stroke={INK} strokeWidth={12} />
      <circle r={r * 0.93} fill="#eef0f6" stroke={INK} strokeWidth={5} />
      <path d={`M${-r * 0.8} ${-r * 0.45} A${r * 0.92} ${r * 0.92} 0 0 1 ${r * 0.2} ${-r * 0.9}`} stroke="#fff" strokeWidth={r * 0.05} fill="none" strokeLinecap="round" opacity={0.8} />
      <circle r={r * 0.86} fill={face} stroke={INK} strokeWidth={6} />
      {/* 50 small ticks, 10 big ones with numbers (the hand goes round once every 10 s) */}
      {Array.from({length: 50}).map((_, i) => {
        const an = (i / 50) * Math.PI * 2, big = i % 5 === 0, r0 = r * (big ? 0.7 : 0.76);
        return <line key={i} x1={Math.sin(an) * r0} y1={-Math.cos(an) * r0} x2={Math.sin(an) * r * 0.82} y2={-Math.cos(an) * r * 0.82} stroke={INK} strokeWidth={big ? 7 : 3.5} strokeLinecap="round" />;
      })}
      {Array.from({length: 10}).map((_, i) => {
        const an = (i / 10) * Math.PI * 2;
        return <text key={i} x={Math.sin(an) * r * 0.58} y={-Math.cos(an) * r * 0.58 + r * 0.06} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={r * 0.15} fill={INK}>{i === 0 ? 10 : i}</text>;
      })}
      {/* the hand goes UNDER the readout window */}
      <line x1={-Math.sin(a) * r * 0.16} y1={Math.cos(a) * r * 0.16} x2={Math.sin(a) * r * 0.8} y2={-Math.cos(a) * r * 0.8} stroke={INK} strokeWidth={15} strokeLinecap="round" />
      <line x1={-Math.sin(a) * r * 0.14} y1={Math.cos(a) * r * 0.14} x2={Math.sin(a) * r * 0.78} y2={-Math.cos(a) * r * 0.78} stroke={accent} strokeWidth={8} strokeLinecap="round" />
      <circle r={r * 0.07} fill={accent} stroke={INK} strokeWidth={6} />
      <rect x={-r * 0.66} y={r * 0.16} width={r * 1.32} height={r * 0.46} rx={r * 0.07} fill="#141a24" stroke={INK} strokeWidth={8} />
      <rect x={-r * 0.6} y={r * 0.2} width={r * 1.2} height={r * 0.07} rx={r * 0.03} fill="#fff" opacity={0.06} />
      <g transform={`translate(${r * 0.02} ${r * 0.39})`}><SegDisplay text={fmtHund(hund)} h={r * 0.33} /></g>
    </g>
  );
};

// ---------- the set ----------
const mod = (a: number, n: number) => ((a % n) + n) % n;
const WallClock: React.FC<{x: number; y: number; r: number; ct: number; ph: number; frame: string; face?: string; square?: boolean}> = ({x, y, r, ct, ph, frame, face = '#fff8e6', square}) => {
  const sec = Math.floor(ct + ph), wob = Math.exp(-((ct + ph - sec) * 18)) * 0.06;   // ticks once a second with a tiny overshoot
  const sa = ((sec / 60) + wob / (2 * Math.PI)) * Math.PI * 2, ma = ((ph * 7) % 60) / 60 * Math.PI * 2, ha = ((ph * 3) % 12) / 12 * Math.PI * 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      {square ? <rect x={-r * 1.12} y={-r * 1.12} width={r * 2.24} height={r * 2.24} rx={r * 0.18} fill={frame} stroke={INK} strokeWidth={7} /> : <circle r={r * 1.12} fill={frame} stroke={INK} strokeWidth={7} />}
      <circle r={r * 0.92} fill={face} stroke={INK} strokeWidth={4} />
      {Array.from({length: 12}).map((_, i) => { const an = (i / 12) * Math.PI * 2; return <line key={i} x1={Math.sin(an) * r * 0.72} y1={-Math.cos(an) * r * 0.72} x2={Math.sin(an) * r * 0.84} y2={-Math.cos(an) * r * 0.84} stroke={INK} strokeWidth={i % 3 ? 2.5 : 5} strokeLinecap="round" />; })}
      <line x1={0} y1={0} x2={Math.sin(ha) * r * 0.45} y2={-Math.cos(ha) * r * 0.45} stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <line x1={0} y1={0} x2={Math.sin(ma) * r * 0.68} y2={-Math.cos(ma) * r * 0.68} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <line x1={-Math.sin(sa) * r * 0.15} y1={Math.cos(sa) * r * 0.15} x2={Math.sin(sa) * r * 0.78} y2={-Math.cos(sa) * r * 0.78} stroke="#e23e3e" strokeWidth={3} strokeLinecap="round" />
      <circle r={r * 0.08} fill={INK} />
    </g>
  );
};
const PocketWatch: React.FC<{x: number; y: number; len: number; ct: number; ph: number; col: string}> = ({x, y, len, ct, ph, col}) => {
  const a = 0.22 * Math.sin(ct * 2.4 + ph);
  return (
    <g transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI})`}>
      <circle r={9} fill="#6b4a2b" stroke={INK} strokeWidth={4} />
      <line x1={0} y1={0} x2={0} y2={len} stroke="#d6b04a" strokeWidth={5} strokeDasharray="7 5" />
      <g transform={`translate(0 ${len + 34})`}><circle cy={-38} r={10} fill="none" stroke={INK} strokeWidth={5} /><circle r={34} fill={col} stroke={INK} strokeWidth={6} /><circle r={25} fill="#fff8e6" stroke={INK} strokeWidth={3} /><line x1={0} y1={0} x2={0} y2={-18} stroke={INK} strokeWidth={4} strokeLinecap="round" /><line x1={0} y1={0} x2={12} y2={6} stroke={INK} strokeWidth={4} strokeLinecap="round" /></g>
    </g>
  );
};

/** Clock shop. Content area (the wall between the clocks): x 120-960, y 220-720. Grandfather clock x 20-215 (left), host on the right. */
export const ClockShop: React.FC<{t: number; ct?: number; cuckoo?: number[]; children?: React.ReactNode}> = ({t, ct, cuckoo = [], children}) => {
  const c = ct ?? t;
  const pend = 0.28 * Math.sin(c * Math.PI * 1.0);   // one swing a second
  const ck = cuckoo.reduce((m, at) => Math.max(m, t >= at && t < at + 0.9 ? Math.sin(Math.PI * seg(t, at, at + 0.9)) : 0), 0);
  return (
    <g>
      {/* wallpaper and stripes */}
      <rect width={1080} height={1920} fill="#2e6b66" />
      {Array.from({length: 14}).map((_, i) => <rect key={i} x={i * 80 + 22} y={0} width={30} height={1110} fill="#2a625d" />)}
      {Array.from({length: 14}).map((_, i) => <circle key={'d' + i} cx={i * 80 + 62} cy={60 + (i % 2) * 40} r={5} fill="#3b7e77" />)}
      {/* window light from the top right, with dust drifting in it */}
      <polygon points="1080,80 1080,420 260,1400 -120,1400" fill="#fff3c4" opacity={0.08} />
      {Array.from({length: 18}).map((_, i) => {
        const u = mod(t * 0.05 + rnd('cdu' + i), 1), x = 1060 - u * 900 + 40 * Math.sin(t * 0.7 + i), y = 160 + u * 1000 + 60 * Math.sin(t * 0.9 + i * 2) + rnd('cdy' + i, -120, 120);
        return <circle key={'m' + i} cx={x} cy={y} r={rnd('cdr' + i, 2.5, 5)} fill="#fff6cf" opacity={0.55 * Math.sin(Math.PI * u)} />;
      })}
      {/* crown moulding */}
      <rect y={-10} width={1080} height={44} fill="#5b3a22" stroke={INK} strokeWidth={7} />
      {/* wall clocks round the content area */}
      <WallClock x={1010} y={300} r={52} ct={c} ph={0.3} frame="#c9873f" />
      <WallClock x={1012} y={520} r={44} ct={c} ph={0.71} frame="#7d5bb3" square />
      <WallClock x={1004} y={735} r={50} ct={c} ph={0.12} frame="#d8564a" />
      <WallClock x={70} y={245} r={40} ct={c} ph={0.55} frame="#e0b341" square />
      {/* pocket watches swinging from hooks under the moulding */}
      <PocketWatch x={150} y={40} len={46} ct={c} ph={0} col="#d6b04a" />
      <PocketWatch x={930} y={40} len={70} ct={c} ph={1.7} col="#b8bcc8" />
      {/* cuckoo clock, upper left: the door opens and the bird pops out at the `cuckoo` times */}
      <g transform="translate(110 470)" stroke={INK} strokeLinejoin="round">
        <path d="M-82 -70 L0 -142 L82 -70Z" fill="#7a4b2a" strokeWidth={7} />
        <rect x={-70} y={-74} width={140} height={150} rx={6} fill="#a86a3a" strokeWidth={7} />
        <rect x={-22} y={-62} width={44} height={40} fill="#3a2414" strokeWidth={5} />
        <g transform={`translate(0 -42) scale(${0.3 + 0.7 * ck})`} opacity={ck > 0.05 ? 1 : 0}><circle cx={6} r={16} fill="#f2c94c" strokeWidth={4} /><path d="M20 -2 L34 2 L20 6Z" fill="#e9893a" strokeWidth={3} /><circle cx={10} cy={-4} r={3} fill={INK} stroke="none" /></g>
        <path d={`M-22 -62 L${-22 - 30 * ck} -66 L${-22 - 30 * ck} -18 L-22 -22Z`} fill="#c98b4f" strokeWidth={4} />
        <circle cy={20} r={34} fill="#fff8e6" strokeWidth={5} />
        <line x1={0} y1={20} x2={0} y2={0} strokeWidth={5} strokeLinecap="round" /><line x1={0} y1={20} x2={16} y2={28} strokeWidth={4} strokeLinecap="round" />
        <g transform={`translate(0 76) rotate(${pend * 40})`}><line y2={90} strokeWidth={4} /><circle cy={96} r={14} fill="#d6b04a" strokeWidth={4} /></g>
        {[-36, 36].map((x, i) => <g key={x}><line x1={x} y1={76} x2={x} y2={150 + 30 * Math.sin(c * 0.4 + i * 2)} strokeWidth={3} /><rect x={x - 9} y={150 + 30 * Math.sin(c * 0.4 + i * 2)} width={18} height={44} rx={4} fill="#5b3a22" strokeWidth={4} /></g>)}
      </g>
      {/* wood panelling and skirting */}
      <rect y={1090} width={1080} height={320} fill="#8a5a36" stroke={INK} strokeWidth={8} />
      {Array.from({length: 6}).map((_, i) => <rect key={i} x={30 + i * 180} y={1130} width={140} height={230} rx={10} fill="#7a4e2e" stroke="#5b3a22" strokeWidth={5} />)}
      {/* floorboards */}
      <rect y={GROUND} width={1080} height={520} fill="#b07a45" />
      {Array.from({length: 7}).map((_, i) => <line key={i} x1={0} y1={GROUND + 30 + i * i * 12} x2={1080} y2={GROUND + 30 + i * i * 12} stroke="#946232" strokeWidth={5} />)}
      {[-3, -2, -1, 0, 1, 2, 3].map((i) => <line key={'r' + i} x1={540 + i * 180} y1={GROUND} x2={540 + i * 420} y2={1920} stroke="#946232" strokeWidth={5} />)}
      <line x1={0} y1={GROUND} x2={1080} y2={GROUND} stroke={INK} strokeWidth={9} />
      {/* grandfather clock, left, pendulum swinging behind the glass */}
      <g transform={`translate(118 ${GROUND})`} stroke={INK} strokeLinejoin="round">
        <rect x={-92} y={-30} width={184} height={30} fill="#4f2f1a" strokeWidth={7} />
        <rect x={-74} y={-560} width={148} height={530} fill="#6b3f22" strokeWidth={8} />
        <rect x={-48} y={-520} width={96} height={430} rx={46} fill="#2a1a10" strokeWidth={6} />
        <g transform={`translate(0 -520) rotate(${(pend * 180) / Math.PI})`}><line y2={340} stroke="#d6b04a" strokeWidth={6} /><circle cy={350} r={30} fill="#e7c25a" strokeWidth={6} /><circle cx={-8} cy={342} r={8} fill="#fff6cf" stroke="none" opacity={0.8} /></g>
        <rect x={-48} y={-520} width={96} height={430} rx={46} fill="#fff" opacity={0.07} stroke="none" />
        <path d="M-92 -560 L-92 -700 Q0 -780 92 -700 L92 -560Z" fill="#6b3f22" strokeWidth={8} />
        <circle cy={-640} r={62} fill="#fff8e6" strokeWidth={6} />
        {Array.from({length: 12}).map((_, i) => { const an = (i / 12) * Math.PI * 2; return <line key={i} x1={Math.sin(an) * 46} y1={-640 - Math.cos(an) * 46} x2={Math.sin(an) * 54} y2={-640 - Math.cos(an) * 54} strokeWidth={i % 3 ? 2.5 : 5} />; })}
        <line x1={0} y1={-640} x2={Math.sin(c * 0.11) * 40} y2={-640 - Math.cos(c * 0.11) * 40} strokeWidth={6} strokeLinecap="round" />
        <line x1={0} y1={-640} x2={Math.sin((Math.floor(c) / 60) * Math.PI * 2) * 50} y2={-640 - Math.cos((Math.floor(c) / 60) * Math.PI * 2) * 50} stroke="#e23e3e" strokeWidth={3} strokeLinecap="round" />
        <rect x={-100} y={-722} width={200} height={20} rx={8} fill="#4f2f1a" strokeWidth={6} />
      </g>
      {children}
    </g>
  );
};

// ---------- lettering ----------
/** Serif words with a soft shadow, centred at (0,0). */
export const SerifText: React.FC<{size: number; italic?: boolean; fill?: string; blur?: number; children: string}> = ({size, italic, fill = '#fff', blur = 0, children}) => (
  <g>
    <text textAnchor="middle" fontFamily={SERIF} fontStyle={italic ? 'italic' : 'normal'} fontSize={size} fill="#000" opacity={0.6} transform="translate(0 4)" style={{filter: 'blur(9px)', whiteSpace: 'pre'}}>{children}</text>
    <text textAnchor="middle" fontFamily={SERIF} fontStyle={italic ? 'italic' : 'normal'} fontSize={size} letterSpacing={-size * 0.01} fill={fill} style={{filter: blur > 0.2 ? `blur(${blur}px)` : undefined, whiteSpace: 'pre'}}>{children}</text>
  </g>
);

/** Screen-space challenge line at the top: dark scrim, small "Round n" tag, the line itself. Cuts in at `at` (short blur), out at `out`. */
export const ChallengeHead: React.FC<{t: number; at: number; out?: number; round?: number; text: string; size?: number; accent?: string}> = ({t, at, out = 1e9, round, text, size = 86, accent = '#ffd75e'}) => {
  if (t < at - 0.001 || t >= out) return null;
  const u = clamp((t - at) / 0.12), bob = 4 * Math.sin(t * 2.1), sc = 1 + 0.06 * (1 - u);
  return (
    <g>
      <defs><linearGradient id="chScrim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0.62" /><stop offset="0.7" stopColor="#000" stopOpacity="0.32" /><stop offset="1" stopColor="#000" stopOpacity="0" /></linearGradient></defs>
      <rect x={0} y={0} width={1080} height={400} fill="url(#chScrim)" />
      <g transform={`translate(540 ${150 + bob * 0.5})`} opacity={u}>
        {round !== undefined && <g><rect x={-92} y={-44} width={184} height={60} rx={30} fill={accent} stroke={INK} strokeWidth={5} /><text textAnchor="middle" y={4} fontFamily={SERIF} fontStyle="italic" fontSize={46} fill={INK}>Round {round}</text></g>}
      </g>
      <g transform={`translate(540 ${262 + bob}) scale(${sc})`} opacity={u}><SerifText size={size} blur={(1 - u) * 6}>{text}</SerifText></g>
    </g>
  );
};

/** Dark rounded label with white serif words, centred on (0,0). Width from the text length (Instrument Serif is about 0.43 em a letter). */
export const SerifChip: React.FC<{text: string; size?: number; fill?: string; edge?: string}> = ({text, size = 64, fill = '#17141f', edge = '#ffd75e'}) => {
  const w = text.length * size * 0.43 + size * 1.1, h = size * 1.45;
  return (
    <g>
      <rect x={-w / 2 + 6} y={-h / 2 + 8} width={w} height={h} rx={h / 2} fill="#000" opacity={0.3} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={fill} stroke={edge} strokeWidth={5} />
      <g transform={`translate(0 ${size * 0.3})`}><SerifText size={size}>{text}</SerifText></g>
    </g>
  );
};

// ---------- the hat on its own ----------
/** World transform of the hat the Stickman draws for pose p at (p.px, ground) and scale. Keep p.sq at 0 and p.eo at 1.45 or less (no hop). */
export const hatSeat = (p: Pose, ground: number, scale: number) => {
  const R = rig(p, 0);
  return {x: p.px + scale * R.head[0], y: ground + scale * R.head[1], ang: (R.ang * 180) / Math.PI};
};
/** The host's hat at a hatSeat-style transform; `spin` (degrees) turns it about its own middle (a tumbling hat), 0 = as seated. */
export const FreeHat: React.FC<{x: number; y: number; ang: number; scale: number; spin?: number}> = ({x, y, ang, scale, spin = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${ang}) rotate(${spin} 1 -82)`}><Hat lift={0} /></g>
);
