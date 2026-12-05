import React from 'react';
import {clamp, eback, lerp, rnd, seg} from './anim';
import {GROUND} from './backgrounds';
import {C, Txt} from './props';
import {INK} from './Stickman';

/**
 * Planets kit (added Dec 4, 2026 by planet-ranking: "every planet ranked by how long you'd last").
 *
 *   PlanetWorld  the SET: standing on (or falling into) one planet. kind = mercury | venus | earth | mars | jupiter | saturn | uranus |
 *                neptune | space. Full frame 1080x1920. Rocky kinds have ground from the horizon down, the host stands on GROUND (1400);
 *                gas kinds have no ground at all (the host falls through cloud bands; `sink` px scrolls the clouds up past him).
 *                Content area: the sky x 60-1020, y 140-700 is left plain enough for a board or a big label (the tier board sits there
 *                in planet-ranking); props and chips go in the left column x 60-560, y 720-1380, the host on the right (px 700-800).
 *                Moving parts: mars dust and a dust devil and Phobos; mercury sun corona, heat shimmer, frost glints, twinkling stars;
 *                earth clouds, swaying grass and a bird; jupiter and saturn wind streaks, a turning storm, Saturn's rings;
 *                uranus snow and its tipped ring; neptune racing white clouds; venus glowing cracks, heat haze, a smoking volcano.
 *                `split` (mercury) = x of the line between day and night. `wind` (gas kinds) scales the streak speed.
 *   PlanetIcon   small round icon for each kind (r = radius), for boards, tags and flights; `id` must be unique per frame.
 *   TierBoard    the tier list: a title strip and rows (S, A, B, C, D, F by default) with items that appear at `at` (row flash on landing)
 *                and an optional time label per row. `boardSlot(row, i)` gives the centre of slot i in a row, so a flying icon can land on it.
 *   Stopwatch    a stopwatch with a sweeping hand, a readout box and fast-forward chevrons (`ff`), a flash ring when it stops (`stopAt`).
 */

export type PlanetKind = 'mercury' | 'venus' | 'earth' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune' | 'space';
export const PLANET_NAME: Record<PlanetKind, string> = {mercury: 'Mercury', venus: 'Venus', earth: 'Earth', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune', space: 'empty space'};
const GAS: PlanetKind[] = ['jupiter', 'saturn', 'uranus', 'neptune'];
export const isGas = (k: PlanetKind) => GAS.includes(k);

// ---------- icons ----------
export const PlanetIcon: React.FC<{kind: PlanetKind; r?: number; id?: string}> = ({kind, r = 40, id = 'pi'}) => {
  const cid = `pic-${id}-${kind}`;
  const ring = (front: boolean, rx: number, ry: number, rot: number, col: string) => (
    <path d={front ? `M${-rx} 0 A${rx} ${ry} 0 0 0 ${rx} 0` : `M${-rx} 0 A${rx} ${ry} 0 0 1 ${rx} 0`} transform={`rotate(${rot})`} fill="none" stroke={col} strokeWidth={r * 0.16} strokeLinecap="round" />
  );
  const ringInk = (front: boolean, rx: number, ry: number, rot: number) => (
    <path d={front ? `M${-rx} 0 A${rx} ${ry} 0 0 0 ${rx} 0` : `M${-rx} 0 A${rx} ${ry} 0 0 1 ${rx} 0`} transform={`rotate(${rot})`} fill="none" stroke={INK} strokeWidth={r * 0.16 + 9} strokeLinecap="round" />
  );
  const body: Record<PlanetKind, React.ReactNode> = {
    mercury: <g><circle r={r} fill="#aaa49b" />{[[-0.35, -0.3, 0.22], [0.3, 0.1, 0.28], [-0.1, 0.5, 0.16], [0.45, -0.45, 0.12]].map(([x, y, s], i) => <circle key={i} cx={x * r} cy={y * r} r={s * r} fill="#8b857c" stroke="#77716a" strokeWidth={r * 0.05} />)}</g>,
    venus: <g><circle r={r} fill="#f1d38a" />{[-0.5, -0.05, 0.4].map((y, i) => <path key={i} d={`M${-r} ${y * r} Q${-0.3 * r} ${(y - 0.25) * r} ${0.2 * r} ${y * r} T${r * 1.1} ${y * r}`} fill="none" stroke="#dcae55" strokeWidth={r * 0.16} />)}</g>,
    earth: <g><circle r={r} fill="#3d8bf0" /><path d={`M${-0.7 * r} ${-0.5 * r} q${0.4 * r} ${-0.3 * r} ${0.7 * r} 0 q${0.1 * r} ${0.4 * r} ${-0.3 * r} ${0.6 * r} q${-0.3 * r} ${0.1 * r} ${-0.4 * r} ${-0.6 * r}z`} fill="#3fae5a" /><path d={`M${0.2 * r} ${0.15 * r} q${0.5 * r} ${-0.1 * r} ${0.6 * r} ${0.3 * r} q${-0.1 * r} ${0.45 * r} ${-0.45 * r} ${0.35 * r} q${-0.25 * r} ${-0.3 * r} ${-0.15 * r} ${-0.65 * r}z`} fill="#3fae5a" /><path d={`M${-0.9 * r} ${0.25 * r} q${0.5 * r} ${-0.15 * r} ${0.9 * r} ${0.05 * r}`} stroke="#fff" strokeWidth={r * 0.1} fill="none" strokeLinecap="round" /></g>,
    mars: <g><circle r={r} fill="#d9653b" /><path d={`M${-0.6 * r} ${-0.1 * r} q${0.3 * r} ${-0.25 * r} ${0.6 * r} ${0.05 * r} q${0.3 * r} ${0.25 * r} ${0.6 * r} ${0}`} stroke="#a8452a" strokeWidth={r * 0.2} fill="none" strokeLinecap="round" /><circle cx={-0.25 * r} cy={0.45 * r} r={0.16 * r} fill="#b4502f" /><ellipse cx={0} cy={-0.86 * r} rx={0.42 * r} ry={0.16 * r} fill="#fff" /></g>,
    jupiter: <g><circle r={r} fill="#f3dcb0" />{[-0.62, -0.3, 0.12, 0.45].map((f, i) => <rect key={i} x={-r} y={f * r} width={2 * r} height={r * (i % 2 ? 0.16 : 0.22)} fill={i % 2 ? '#c9874f' : '#b56a3c'} />)}<ellipse cx={r * 0.3} cy={r * 0.3} rx={r * 0.24} ry={r * 0.13} fill="#d2452e" stroke={INK} strokeWidth={r * 0.05} /></g>,
    saturn: <g><circle r={r} fill="#ecd492" />{[-0.45, 0.05, 0.4].map((f, i) => <rect key={i} x={-r} y={f * r} width={2 * r} height={r * 0.14} fill="#d4b064" />)}</g>,
    uranus: <g><circle r={r} fill="#a7e6ec" /><circle cx={-0.3 * r} cy={-0.3 * r} r={0.35 * r} fill="#c4f1f4" /></g>,
    neptune: <g><circle r={r} fill="#3b62e0" /><ellipse cx={-0.25 * r} cy={0.1 * r} rx={0.28 * r} ry={0.17 * r} fill="#1d3496" /><path d={`M${-0.1 * r} ${-0.15 * r} q${0.3 * r} ${-0.08 * r} ${0.55 * r} 0`} stroke="#fff" strokeWidth={r * 0.09} fill="none" strokeLinecap="round" /><path d={`M${-0.7 * r} ${0.5 * r} q${0.4 * r} ${-0.1 * r} ${0.8 * r} 0`} stroke="#8fb0ff" strokeWidth={r * 0.1} fill="none" strokeLinecap="round" /></g>,
    space: <g><circle r={r} fill="#10121c" />{[[-0.4, -0.3], [0.35, -0.5], [0.1, 0.2], [-0.2, 0.55], [0.55, 0.3], [-0.6, 0.15]].map(([x, y], i) => <circle key={i} cx={x * r} cy={y * r} r={r * (i % 2 ? 0.05 : 0.08)} fill="#fff" />)}</g>,
  };
  return (
    <g>
      {kind === 'saturn' && <g>{ringInk(false, r * 1.75, r * 0.5, -16)}{ring(false, r * 1.75, r * 0.5, -16, '#e9cf8a')}</g>}
      {kind === 'uranus' && <g>{ring(false, r * 0.45, r * 1.5, 0, '#dff9fb')}</g>}
      <defs><clipPath id={cid}><circle r={r} /></clipPath></defs>
      <g clipPath={`url(#${cid})`}>{body[kind]}<circle cx={0.35 * r} cy={0.35 * r} r={r} fill="#000" opacity={0.12} /></g>
      <circle r={r} fill="none" stroke={INK} strokeWidth={Math.max(4, r * 0.14)} />
      {kind === 'saturn' && <g>{ringInk(true, r * 1.75, r * 0.5, -16)}{ring(true, r * 1.75, r * 0.5, -16, '#e9cf8a')}</g>}
      {kind === 'uranus' && <g>{ring(true, r * 0.45, r * 1.5, 0, '#dff9fb')}</g>}
    </g>
  );
};

// ---------- the set ----------
const mixHex = (a: string, b: string, u: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b), k = clamp(u);
  return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join('');
};
const Stars: React.FC<{t: number; n?: number; seed?: string; y1?: number}> = ({t, n = 60, seed = 'st', y1 = 1250}) => (
  <g>{Array.from({length: n}).map((_, i) => {
    const x = rnd(seed + 'x' + i, 0, 1080), y = rnd(seed + 'y' + i, 0, y1), s = rnd(seed + 's' + i, 2, 5), tw = 0.5 + 0.5 * Math.sin(t * rnd(seed + 'f' + i, 2, 5) + i);
    return <circle key={i} cx={x} cy={y} r={s * (0.6 + 0.4 * tw)} fill="#fff" opacity={0.4 + 0.6 * tw} />;
  })}</g>
);
const wrap = (x: number, w: number) => ((x % w) + w) % w;

/** Horizon ground for the rocky kinds: a band from `hz` down with a few rocks, colour top -> bottom */
const Ground: React.FC<{hz: number; top: string; bot: string; rock: string; seed: string; n?: number}> = ({hz, top, bot, rock, seed, n = 9}) => (
  <g>
    <defs><linearGradient id={'pg' + seed} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={bot} /></linearGradient></defs>
    <path d={`M-40 ${hz} Q540 ${hz - 40} 1120 ${hz} L1120 1960 L-40 1960Z`} fill={`url(#pg${seed})`} stroke={INK} strokeWidth={8} />
    {Array.from({length: n}).map((_, i) => {
      const y = lerp(hz + 40, 1880, (i + 0.5) / n) + rnd(seed + 'ry' + i, -30, 30), x = rnd(seed + 'rx' + i, 40, 1040), s = lerp(0.5, 1.6, (y - hz) / (1900 - hz));
      if (x > 620 && x < 900 && y > 1330 && y < 1460) return null;   // keep the host's feet clear
      return <path key={i} d={`M${x - 34 * s} ${y} Q${x - 30 * s} ${y - 26 * s} ${x - 6 * s} ${y - 30 * s} Q${x + 26 * s} ${y - 28 * s} ${x + 36 * s} ${y} Z`} fill={rock} stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
    })}
  </g>
);

export const PlanetWorld: React.FC<{t: number; kind: PlanetKind; sink?: number; split?: number; wind?: number; ground?: number}> = ({t, kind, sink = 0, split = 540, wind = 1, ground = GROUND}) => {
  const hz = ground - 150;
  if (kind === 'mars') {
    const dd = wrap(t * 190 + 60, 1500) - 220;   // a dust devil crossing the plain
    return (
      <g>
        <defs><linearGradient id="pwMarsSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e9b48c" /><stop offset="1" stopColor="#f6d2ad" /></linearGradient></defs>
        <rect x={-60} y={-60} width={1200} height={2040} fill="url(#pwMarsSky)" />
        {/* Phobos drifting across */}
        <g transform={`translate(${wrap(820 + t * 22, 1300) - 110} 790)`}><ellipse rx={30} ry={22} fill="#8d7a6c" stroke={INK} strokeWidth={6} /><circle cx={-8} cy={-4} r={6} fill="#76655a" /></g>
        <path d={`M-40 ${hz + 10} L60 ${hz - 120} L210 ${hz - 128} L250 ${hz - 60} L420 ${hz - 70} L470 ${hz + 10}Z`} fill="#c57a55" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d={`M620 ${hz + 10} L700 ${hz - 90} L900 ${hz - 96} L960 ${hz - 40} L1120 ${hz - 50} L1120 ${hz + 10}Z`} fill="#b96b48" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <Ground hz={hz} top="#d97b4b" bot="#b5532f" rock="#9c4a2c" seed="mars" />
        {/* dust devil */}
        <g transform={`translate(${dd} ${hz + 90})`} opacity={0.8}>{[0, 1, 2, 3, 4, 5, 6].map((i) => <ellipse key={i} cx={14 * Math.sin(t * 6 + i)} cy={-i * 52} rx={18 + i * 17} ry={7 + i * 3} fill="none" stroke="#f3c9a4" strokeWidth={9} strokeDasharray={`${24 + i * 10} 16`} strokeDashoffset={-t * 300} />)}</g>
        {/* blowing dust */}
        {Array.from({length: 34}).map((_, i) => { const y = rnd('md' + i, 700, 1880), x = wrap(rnd('mx' + i, 0, 1200) + t * (520 + 420 * rnd('mv' + i)), 1300) - 110; return <line key={i} x1={x} y1={y} x2={x + 70} y2={y - 5} stroke="#fbe3cc" strokeWidth={6} strokeLinecap="round" opacity={0.7} />; })}
      </g>
    );
  }
  if (kind === 'mercury') {
    return (
      <g>
        <rect x={-60} y={-60} width={1200} height={2040} fill="#0b0c16" />
        <Stars t={t} seed="me" y1={hz} />
        {/* the Sun, low on the left, with a turning corona */}
        <g transform={`translate(-70 ${hz - 330})`}>
          {Array.from({length: 14}).map((_, i) => { const a = (i / 14) * Math.PI * 2 + t * 0.25, l = 330 + 25 * Math.sin(t * 3 + i); return <line key={i} x1={Math.cos(a) * 250} y1={Math.sin(a) * 250} x2={Math.cos(a) * l} y2={Math.sin(a) * l} stroke="#ffe680" strokeWidth={14} strokeLinecap="round" opacity={0.7} />; })}
          <circle r={270} fill="#fff2a8" opacity={0.25 + 0.05 * Math.sin(t * 4)} />
          <circle r={240} fill="#fff6c8" stroke={INK} strokeWidth={9} />
        </g>
        <defs>
          <linearGradient id="pwMerc" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#f0ebdf" /><stop offset={clamp((split - 90) / 1080)} stopColor="#d8d0c0" /><stop offset={clamp((split + 90) / 1080)} stopColor="#3b4258" /><stop offset="1" stopColor="#2a3044" />
          </linearGradient>
        </defs>
        <path d={`M-40 ${hz} Q540 ${hz - 40} 1120 ${hz} L1120 1960 L-40 1960Z`} fill="url(#pwMerc)" stroke={INK} strokeWidth={8} />
        {[[160, hz + 120, 90], [420, hz + 330, 130], [900, hz + 160, 80], [990, hz + 420, 120], [240, hz + 560, 150]].map(([x, y, w], i) => <ellipse key={i} cx={x} cy={y} rx={w} ry={w * 0.28} fill={x < split ? '#c9c0ae' : '#262c3d'} stroke={INK} strokeWidth={6} />)}
        <line x1={split} y1={hz - 18} x2={split} y2={1960} stroke="#ffe680" strokeWidth={7} strokeDasharray="26 18" strokeDashoffset={-t * 60} opacity={0.85} />
        {/* heat shimmer on the day side, frost glints on the night side */}
        {Array.from({length: 7}).map((_, i) => { const x = 60 + i * ((split - 140) / 6), u = (t * 0.8 + i * 0.37) % 1; return <path key={'h' + i} d={`M${x} ${hz + 200 - u * 260} q14 -20 0 -40 q-14 -20 0 -40`} fill="none" stroke="#fff" strokeWidth={5} opacity={0.6 * (1 - u)} strokeLinecap="round" />; })}
        {Array.from({length: 10}).map((_, i) => { const x = rnd('fr' + i, split + 40, 1060), y = rnd('fy' + i, hz + 30, 1880), tw = Math.max(0, Math.sin(t * 3 + i * 1.7)); return <path key={'f' + i} d={`M${x - 12 * tw} ${y} L${x + 12 * tw} ${y} M${x} ${y - 12 * tw} L${x} ${y + 12 * tw}`} stroke="#cfe8ff" strokeWidth={4} strokeLinecap="round" />; })}
      </g>
    );
  }
  if (kind === 'earth') {
    return (
      <g>
        <defs><linearGradient id="pwEarthSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7cc8ff" /><stop offset="1" stopColor="#d4f0ff" /></linearGradient></defs>
        <rect x={-60} y={-60} width={1200} height={2040} fill="url(#pwEarthSky)" />
        <circle cx={940} cy={810} r={70} fill="#ffe15c" stroke={INK} strokeWidth={8} />
        {[0, 1, 2].map((i) => { const x = wrap(i * 420 + t * 28, 1400) - 200, y = 760 + i * 90; return <g key={i} transform={`translate(${x} ${y})`}><path d="M-90 20 Q-90 -20 -50 -20 Q-40 -55 0 -50 Q40 -70 60 -30 Q100 -30 95 20Z" fill="#fff" stroke={INK} strokeWidth={7} strokeLinejoin="round" /></g>; })}
        {/* bird */}
        {(() => { const x = wrap(t * 160, 1500) - 200, y = 900 + 30 * Math.sin(t * 1.5), f = Math.sin(t * 14) * 16; return <path d={`M${x - 26} ${y - f} Q${x - 12} ${y - 10} ${x} ${y} Q${x + 12} ${y - 10} ${x + 26} ${y - f}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />; })()}
        <path d={`M-40 ${hz + 30} Q200 ${hz - 120} 480 ${hz + 10} Q760 ${hz - 110} 1120 ${hz + 20} L1120 1960 L-40 1960Z`} fill="#7fd07a" stroke={INK} strokeWidth={8} />
        <path d={`M-40 ${hz + 70} Q540 ${hz + 20} 1120 ${hz + 70} L1120 1960 L-40 1960Z`} fill="#5dbb5a" stroke={INK} strokeWidth={8} />
        {/* tree */}
        <g transform={`translate(150 ${hz + 60}) rotate(${1.5 * Math.sin(t * 1.3)})`}>
          <rect x={-18} y={-170} width={36} height={170} fill="#8a5a3a" stroke={INK} strokeWidth={7} />
          <circle cx={0} cy={-230} r={95} fill="#3f9f4f" stroke={INK} strokeWidth={8} /><circle cx={-60} cy={-180} r={60} fill="#46ab55" stroke={INK} strokeWidth={7} /><circle cx={60} cy={-185} r={62} fill="#46ab55" stroke={INK} strokeWidth={7} />
        </g>
        {Array.from({length: 16}).map((_, i) => { const x = rnd('gx' + i, 20, 1060), y = rnd('gy' + i, hz + 120, 1880), s = lerp(0.8, 1.6, (y - hz) / 500), sw = 6 * Math.sin(t * 2 + i); if (x > 620 && x < 900 && y < 1470) return null;
          return <path key={i} d={`M${x - 14 * s} ${y} Q${x - 10 * s + sw} ${y - 20 * s} ${x - 16 * s + sw} ${y - 34 * s} M${x} ${y} Q${x + sw} ${y - 26 * s} ${x + 2 * s + sw} ${y - 44 * s} M${x + 14 * s} ${y} Q${x + 10 * s + sw} ${y - 20 * s} ${x + 18 * s + sw} ${y - 32 * s}`} fill="none" stroke="#2f7f3a" strokeWidth={6} strokeLinecap="round" />; })}
      </g>
    );
  }
  if (kind === 'venus') {
    const glow = 0.6 + 0.4 * Math.sin(t * 5);
    return (
      <g>
        <defs><linearGradient id="pwVenusSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e7a33e" /><stop offset="1" stopColor="#f6cf6a" /></linearGradient></defs>
        <rect x={-60} y={-60} width={1200} height={2040} fill="url(#pwVenusSky)" />
        {/* the cloud ceiling, rolling */}
        {Array.from({length: 9}).map((_, i) => { const x = wrap(i * 150 + t * 40, 1350) - 140; return <circle key={i} cx={x} cy={720 + (i % 2) * 30} r={110 + (i % 3) * 20} fill="#e0b050" opacity={0.55} />; })}
        {/* volcano with smoke and lava */}
        <path d={`M560 ${hz + 10} L760 ${hz - 230} L840 ${hz - 230} L1120 ${hz + 10}Z`} fill="#6a3c2c" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d={`M770 ${hz - 228} L800 ${hz - 120} L790 ${hz - 40} M828 ${hz - 228} L850 ${hz - 150}`} stroke="#ff7a1e" strokeWidth={10} strokeLinecap="round" opacity={glow} fill="none" />
        {[0, 1, 2, 3].map((i) => { const u = (t * 0.5 + i / 4) % 1; return <circle key={i} cx={800 + 40 * Math.sin(u * 5 + i) + u * 80} cy={hz - 250 - u * 300} r={30 + u * 60} fill="#8c6a4a" opacity={0.55 * (1 - u)} stroke={INK} strokeWidth={4} />; })}
        <path d={`M-40 ${hz} Q540 ${hz - 40} 1120 ${hz} L1120 1960 L-40 1960Z`} fill="#4a2e26" stroke={INK} strokeWidth={8} />
        {/* glowing cracks */}
        {[[40, hz + 90, 330, hz + 170, 520, hz + 120], [120, hz + 330, 380, hz + 290, 600, hz + 380], [560, hz + 240, 900, hz + 300, 1080, hz + 220], [20, hz + 520, 300, hz + 460, 640, hz + 560]].map(([a, b, c, d, e, f], i) => (
          <g key={i}><path d={`M${a} ${b} L${c} ${d} L${e} ${f}`} fill="none" stroke="#ff9a2a" strokeWidth={22} opacity={0.35 * glow} strokeLinejoin="round" /><path d={`M${a} ${b} L${c} ${d} L${e} ${f}`} fill="none" stroke="#ffd36a" strokeWidth={8} strokeLinejoin="round" /></g>))}
        {/* heat haze */}
        {Array.from({length: 9}).map((_, i) => { const x = 60 + i * 120, u = (t * 0.9 + i * 0.29) % 1; return <path key={i} d={`M${x} ${hz + 120 - u * 420} q16 -24 0 -48 q-16 -24 0 -48`} fill="none" stroke="#fff2c0" strokeWidth={5} opacity={0.55 * (1 - u)} strokeLinecap="round" />; })}
      </g>
    );
  }
  if (kind === 'space') {
    return (
      <g>
        <rect x={-60} y={-60} width={1200} height={2040} fill="#07080f" />
        <g transform={`translate(${-wrap(t * 60, 1080)} 0)`}><Stars t={t} n={70} seed="sp" y1={1920} /><g transform="translate(1080 0)"><Stars t={t} n={70} seed="sp" y1={1920} /></g></g>
        <g transform={`translate(${180 + 10 * Math.sin(t * 0.5)} 1700)`}><g transform={`rotate(${t * 20})`}><PlanetIcon kind="earth" r={95} id="spEarth" /></g></g>
        {/* drifting dust */}
        {Array.from({length: 14}).map((_, i) => { const y = rnd('sd' + i, 700, 1880), x = wrap(rnd('sx' + i, 0, 1100) - t * 50, 1160) - 40; return <circle key={i} cx={x} cy={y} r={3} fill="#9fb3ff" opacity={0.7} />; })}
      </g>
    );
  }
  // ---- gas and ice giants: no ground, bands of cloud that scroll up as he sinks ----
  const pal: Record<string, {bands: string[]; streak: string; deep: string}> = {
    jupiter: {bands: ['#f3dcb0', '#d9a36a', '#f0d6a8', '#b56a3c', '#ead0a0', '#c9874f'], streak: '#fff3dc', deep: '#7a3e22'},
    saturn: {bands: ['#f4e3b0', '#e3c27a', '#f1dda6', '#d1aa5e', '#efd9a0', '#c99d52'], streak: '#fffbe8', deep: '#8a6a30'},
    uranus: {bands: ['#c9f2f2', '#a9e3e8', '#c2eef0', '#93d6de', '#bdebee', '#8ccfd8'], streak: '#ffffff', deep: '#4f97a6'},
    neptune: {bands: ['#4a73e8', '#2f56d0', '#4369e0', '#2446b8', '#3d63da', '#1f3ea6'], streak: '#e8f0ff', deep: '#0f1f66'},
  };
  const P = pal[kind];
  const BH = 260, s = sink * 0.6, n0 = Math.floor(s / BH), dark = clamp(sink / 2600);
  return (
    <g>
      <rect x={-60} y={-60} width={1200} height={2040} fill={P.bands[0]} />
      {Array.from({length: 10}).map((_, j) => {
        const idx = n0 + j, yy = idx * BH - s - BH / 2, col = P.bands[((idx % P.bands.length) + P.bands.length) % P.bands.length];
        const w = 16 * Math.sin(t * 0.8 + idx);
        return <path key={j} d={`M-60 ${yy} Q270 ${yy + w} 540 ${yy} T1140 ${yy} L1140 ${yy + BH + 2} L-60 ${yy + BH + 2}Z`} fill={col} />;
      })}
      {/* turning storm */}
      {kind !== 'uranus' && (
        <g transform={`translate(${kind === 'neptune' ? 860 : kind === 'jupiter' ? 560 : 240} ${1250 - wrap(sink * 0.35, 2600)})`}>
          <ellipse rx={150} ry={80} fill={kind === 'jupiter' ? '#d2452e' : kind === 'neptune' ? '#142a80' : '#e9d6a0'} stroke={INK} strokeWidth={8} />
          {[0, 1, 2].map((i) => <ellipse key={i} rx={120 - i * 35} ry={62 - i * 18} fill="none" stroke={kind === 'jupiter' ? '#f08a64' : '#ffffff'} strokeWidth={5} strokeDasharray="40 22" strokeDashoffset={(i % 2 ? 1 : -1) * t * 90} opacity={0.8} />)}
        </g>
      )}
      {/* Saturn's rings across the sky, Uranus's ring standing on end */}
      {kind === 'saturn' && <g transform="translate(540 820) rotate(-14)" opacity={0.95}>{[0, 1, 2, 3].map((i) => <ellipse key={i} rx={900 + i * 60} ry={170 + i * 14} fill="none" stroke={i % 2 ? '#d8bd7c' : '#f3e2b0'} strokeWidth={36} />)}<ellipse rx={870} ry={160} fill="none" stroke={INK} strokeWidth={6} /><ellipse rx={1110} ry={222} fill="none" stroke={INK} strokeWidth={6} /></g>}
      {kind === 'uranus' && <g transform="translate(880 900)" opacity={0.7}><ellipse rx={90} ry={520} fill="none" stroke="#ecfdff" strokeWidth={22} /><ellipse rx={90} ry={520} fill="none" stroke={INK} strokeWidth={4} /></g>}
      {/* puffs rising past him as he sinks */}
      {Array.from({length: 8}).map((_, i) => {
        const x = rnd(kind + 'px' + i, -40, 1120), y = wrap(rnd(kind + 'py' + i, 0, 2400) - sink * (0.9 + 0.3 * rnd(kind + 'pk' + i)), 2400) - 240;
        return <g key={i} transform={`translate(${x} ${y})`} opacity={0.85}><circle r={70} fill={P.streak} opacity={0.5} /><circle cx={60} cy={10} r={55} fill={P.streak} opacity={0.5} /><circle cx={-55} cy={14} r={50} fill={P.streak} opacity={0.5} /></g>;
      })}
      {/* wind streaks */}
      {Array.from({length: 16}).map((_, i) => {
        const y = rnd(kind + 'wy' + i, 700, 1900), sp = (900 + 900 * rnd(kind + 'ws' + i)) * wind, len = 160 + 220 * rnd(kind + 'wl' + i), x = wrap(rnd(kind + 'wx' + i, 0, 1600) + t * sp, 1700) - 400;
        return <line key={i} x1={x} y1={y} x2={x + len} y2={y} stroke={P.streak} strokeWidth={7} strokeLinecap="round" opacity={0.7} />;
      })}
      {kind === 'uranus' && Array.from({length: 26}).map((_, i) => { const x = wrap(rnd('sn' + i, 0, 1100) + t * 140, 1160) - 40, y = wrap(rnd('sny' + i, 0, 1920) + t * 260 - sink * 0.5, 1960) - 20; return <path key={'sn' + i} d={`M${x - 8} ${y} L${x + 8} ${y} M${x} ${y - 8} L${x} ${y + 8}`} stroke="#fff" strokeWidth={4} strokeLinecap="round" />; })}
      {/* it gets darker the deeper he goes */}
      <rect x={-60} y={-60} width={1200} height={2040} fill={P.deep} opacity={0.55 * dark} />
    </g>
  );
};

// ---------- the tier board ----------
export const TIERS = [
  {tier: 'S', color: '#ff7f7f'}, {tier: 'A', color: '#ffbf7f'}, {tier: 'B', color: '#ffdf7f'},
  {tier: 'C', color: '#e6f57a'}, {tier: 'D', color: '#8fd6ff'}, {tier: 'F', color: '#c3a0ff'},
];
export const BOARD = {x: 60, y: 140, w: 960, title: 66, rowH: 78, letterW: 112, slot0: 72, slotW: 92};
export const boardSlot = (row: number, i: number): [number, number] =>
  [BOARD.x + BOARD.letterW + BOARD.slot0 + i * BOARD.slotW, BOARD.y + BOARD.title + row * BOARD.rowH + BOARD.rowH / 2];
export type BoardItem = {kind: PlanetKind; at: number; slot?: number};
export type BoardRow = {items: BoardItem[]; label?: string; labelAt?: number; extra?: React.ReactNode};

export const TierBoard: React.FC<{t: number; title: string; rows: BoardRow[]; glow?: number; id?: string}> = ({t, title, rows, glow = -1, id = 'tb'}) => {
  const {x, y, w, title: th, rowH, letterW} = BOARD, h = th + rowH * TIERS.length;
  return (
    <g>
      <rect x={x + 10} y={y + 14} width={w} height={h} rx={26} fill="#000" opacity={0.25} />
      <rect x={x} y={y} width={w} height={h} rx={26} fill="#262833" stroke={INK} strokeWidth={9} />
      {/* title strip with a shine running across it */}
      <defs><clipPath id={id + 'clip'}><rect x={x} y={y} width={w} height={h} rx={26} /></clipPath></defs>
      <g clipPath={`url(#${id}clip)`}>
        <rect x={x} y={y} width={w} height={th} fill="#1b1b1f" />
        <rect x={x - 200 + wrap(t * 260, w + 600)} y={y} width={70} height={th} fill="#fff" opacity={0.08} transform={`skewX(-20)`} />
        {TIERS.map((T, r) => {
          const ry = y + th + r * rowH, row = rows[r] ?? {items: []};
          const landed = row.items.filter((it) => t >= it.at), last = landed.length ? Math.max(...landed.map((it) => it.at)) : -9;
          const flash = 1 - seg(t, last, last + 0.45);
          return (
            <g key={T.tier}>
              <rect x={x} y={ry} width={letterW} height={rowH} fill={T.color} stroke={INK} strokeWidth={5} />
              <Txt x={x + letterW / 2} y={ry + rowH * 0.7} size={52} fill={INK}>{T.tier}</Txt>
              <rect x={x + letterW} y={ry} width={w - letterW} height={rowH} fill={r % 2 ? '#2e303d' : '#333645'} stroke={INK} strokeWidth={5} />
              {glow === r && <rect x={x + letterW} y={ry} width={w - letterW} height={rowH} fill={T.color} opacity={0.18 + 0.1 * Math.sin(t * 8)} />}
              {flash > 0 && t >= last && <rect x={x} y={ry} width={w} height={rowH} fill="#fff" opacity={0.55 * flash} />}
              {row.label && row.labelAt !== undefined && t >= row.labelAt && (
                <Txt x={x + w - 22} y={ry + rowH * 0.64} size={30} anchor="end" fill={T.color} scale={eback(seg(t, row.labelAt, row.labelAt + 0.3))}>{row.label}</Txt>
              )}
              {row.extra}
              {row.items.map((it, i) => {
                if (t < it.at) return null;
                const [cx, cy] = boardSlot(r, it.slot ?? i), s = lerp(1.45, 1, eback(seg(t, it.at, it.at + 0.25))), bob = 3 * Math.sin(t * 2.2 + i + r);
                return <g key={i} transform={`translate(${cx} ${cy + bob}) scale(${s})`}><PlanetIcon kind={it.kind} r={29} id={`${id}${r}-${i}`} /></g>;
              })}
            </g>
          );
        })}
      </g>
      <rect x={x} y={y} width={w} height={h} rx={26} fill="none" stroke={INK} strokeWidth={9} />
      <Txt x={x + w / 2} y={y + th * 0.74} size={44} fill="#fff">{title}</Txt>
    </g>
  );
};

// ---------- stopwatch ----------
/** Stopwatch centred on (0,0), radius r. sweep = hand angle in turns. text = readout. ff = fast-forward chevrons blink. stopAt = flash ring. */
export const Stopwatch: React.FC<{t: number; r?: number; sweep: number; text: string; ff?: boolean; stopAt?: number; accent?: string}> = ({t, r = 100, sweep, text, ff = false, stopAt, accent = C.red}) => {
  const a = sweep * Math.PI * 2, fl = stopAt !== undefined && t >= stopAt ? 1 - seg(t, stopAt, stopAt + 0.5) : 0;
  const press = stopAt !== undefined && t >= stopAt && t < stopAt + 0.15 ? 8 : 0;
  return (
    <g>
      {fl > 0 && <circle r={r * (1.1 + 0.6 * (1 - fl))} fill="none" stroke="#fff" strokeWidth={14 * fl} opacity={fl} />}
      <rect x={-r * 0.16} y={-r * 1.36 + press} width={r * 0.32} height={r * 0.3} rx={6} fill="#c9ccd6" stroke={INK} strokeWidth={7} />
      <rect x={-r * 0.3} y={-r * 1.12} width={r * 0.6} height={r * 0.2} rx={6} fill="#9aa0b0" stroke={INK} strokeWidth={7} />
      <g transform={`rotate(40)`}><rect x={-r * 0.1} y={-r * 1.22} width={r * 0.2} height={r * 0.26} rx={5} fill="#c9ccd6" stroke={INK} strokeWidth={6} /></g>
      <circle r={r} fill="#e9ecf4" stroke={INK} strokeWidth={10} />
      <circle r={r * 0.86} fill="#fff" stroke={INK} strokeWidth={4} />
      {Array.from({length: 12}).map((_, i) => { const an = (i / 12) * Math.PI * 2; return <line key={i} x1={Math.sin(an) * r * 0.72} y1={-Math.cos(an) * r * 0.72} x2={Math.sin(an) * r * 0.82} y2={-Math.cos(an) * r * 0.82} stroke={INK} strokeWidth={i % 3 ? 4 : 7} strokeLinecap="round" />; })}
      <rect x={-r * 0.62} y={r * 0.14} width={r * 1.24} height={r * 0.44} rx={10} fill="#1d2230" stroke={INK} strokeWidth={5} />
      <Txt y={r * 0.48} size={r * (text.length > 6 ? 0.3 : 0.36)} fill="#7dffb0">{text}</Txt>
      <line x1={0} y1={0} x2={Math.sin(a) * r * 0.74} y2={-Math.cos(a) * r * 0.74} stroke={INK} strokeWidth={13} strokeLinecap="round" />
      <line x1={0} y1={0} x2={Math.sin(a) * r * 0.72} y2={-Math.cos(a) * r * 0.72} stroke={accent} strokeWidth={7} strokeLinecap="round" />
      <circle r={r * 0.09} fill={accent} stroke={INK} strokeWidth={5} />
      {ff && Math.floor(t * 6) % 2 === 0 && <g transform={`translate(${r * 0.02} ${-r * 0.36})`}><path d={`M${-r * 0.3} ${-r * 0.13} L${-r * 0.06} 0 L${-r * 0.3} ${r * 0.13}Z M${-r * 0.04} ${-r * 0.13} L${r * 0.2} 0 L${-r * 0.04} ${r * 0.13}Z`} fill={accent} stroke={INK} strokeWidth={4} strokeLinejoin="round" /></g>}
    </g>
  );
};
