import React from 'react';
import {clamp, lerp, rnd, seg} from './anim';
import {INK} from './Stickman';
import {C, Txt} from './props';

/**
 * Crowd kit (added Dec 4, 2026 by everyone-jumps). Everything here is drawn in the 1080x1920 frame.
 *
 *  CrowdIsland  the set: a packed field of tiny stickmen running to the horizon under a giant countdown screen, with the sea on the
 *               horizon, a lighthouse whose beam turns, gulls and drifting clouds. Content area: the screen, x 120-960, y 200-640
 *               (children are drawn there). The host stands in front on GROUND (1400); the front row ends at y 1360.
 *               air   0..1  how high the whole crowd is in its jump (arms go up while airborne; each person is a little off the beat)
 *               view  'near' (horizon y 900, 13 rows) or 'wide' (horizon y 770, 18 smaller rows, a pulled-back look)
 *               face  -1..1 which way the crowd looks (1 = towards the camera, -1 = away, as when they all head home)
 *               flash 0..1  the screen frame lights up (countdown ticks)
 *  ThudRings    sound rings spreading over the crowd from far-off spots after a landing: t, at, view
 *  MiniPerson   one tiny crowd stickman (x, y = feet, s = scale, shirt, air, arms 0..1, face -1..1, full = false draws head and shirt only)
 *  MoveGauge    the "EARTH MOVED" gauge for the top of the frame: value in nanometres, six decimals, a needle and a scale bar
 *  Countdown    a giant number with a ring that drains over one second, for the screen
 */

const mod = (x: number, m: number) => ((x % m) + m) % m;
const SHIRTS = ['#e23e3e', '#4682eb', '#ffc93c', '#26a05a', '#ff8a3d', '#9b5de5', '#f15bb5', '#00bbf9', '#ffffff'];

export type CrowdView = 'near' | 'wide';
const VIEW = {near: {hz: 900, rows: 13, s0: 0.1, s1: 0.82, front: 1360}, wide: {hz: 770, rows: 18, s0: 0.06, s1: 0.55, front: 1360}};

export const MiniPerson: React.FC<{x: number; y: number; s: number; shirt: string; air: number; arms: number; face: number; full: boolean}> = ({x, y, s, shirt, air, arms, face, full}) => {
  const hr = 20 * s, body = 46 * s, leg = 40 * s, w = Math.max(1.6, 6 * s);
  const hipY = y - leg, neckY = hipY - body, headY = neckY - hr * 1.05;
  const up = arms, armL = 34 * s;
  const ax = (side: number) => x + side * armL * lerp(0.55, 0.45, up);
  const ay = lerp(neckY + armL * 0.85, neckY - armL * 0.9, up);
  const tuck = air > 0.05 ? 0.5 : 0;
  if (!full) return <g><line x1={x} y1={neckY} x2={x} y2={hipY} stroke={shirt} strokeWidth={w * 2.2} /><circle cx={x} cy={headY} r={hr} fill="#fff" stroke={INK} strokeWidth={w * 0.7} /></g>;
  return (
    <g>
      <path d={`M${x - 11 * s} ${y - tuck * 10 * s} L${x} ${hipY} L${x + 11 * s} ${y - tuck * 10 * s}`} stroke={INK} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${ax(-1)} ${ay} L${x} ${neckY + 6 * s} L${ax(1)} ${ay}`} stroke={INK} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <line x1={x} y1={neckY} x2={x} y2={hipY} stroke={INK} strokeWidth={w * 2.6} strokeLinecap="round" />
      <line x1={x} y1={neckY + 3 * s} x2={x} y2={hipY - 4 * s} stroke={shirt} strokeWidth={w * 1.5} strokeLinecap="round" />
      <circle cx={x} cy={headY} r={hr} fill="#fff" stroke={INK} strokeWidth={w * 0.8} />
      {face > -0.3 && <g fill={INK}><ellipse cx={x + face * 5 * s - 6 * s} cy={headY - 2 * s} rx={2.4 * s} ry={3.6 * s} /><ellipse cx={x + face * 5 * s + 6 * s} cy={headY - 2 * s} rx={2.4 * s} ry={3.6 * s} /></g>}
      {air > 0.3 && face > -0.3 && <ellipse cx={x + face * 5 * s} cy={headY + 8 * s} rx={4 * s} ry={4.5 * s} fill={INK} />}
    </g>
  );
};

const Cloud: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-90 20 Q-110 -20 -60 -26 Q-50 -66 0 -58 Q40 -80 70 -40 Q118 -40 104 10 Q100 30 60 30 H-70 Q-96 30 -90 20Z" fill="#fff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  </g>
);

export const CrowdIsland: React.FC<{t: number; air?: number; view?: CrowdView; face?: number; flash?: number; children?: React.ReactNode}> = ({t, air = 0, view = 'near', face = 1, flash = 0, children}) => {
  const V = VIEW[view], hz = V.hz;
  const rows = Array.from({length: V.rows}).map((_, r) => {
    const u = r / (V.rows - 1), k = u ** 1.55;
    return {r, y: lerp(hz + 10, V.front, k), s: lerp(V.s0, V.s1, k)};
  });
  const beam = t * 1.6;
  return (
    <g>
      <defs>
        <linearGradient id="ciSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6fc3f7" /><stop offset="1" stopColor="#d6f0ff" /></linearGradient>
        <linearGradient id="ciGrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fcf6a" /><stop offset="1" stopColor="#5aa848" /></linearGradient>
      </defs>
      <rect x={-60} y={-60} width={1200} height={2040} fill="url(#ciSky)" />
      {/* sun and clouds */}
      <circle cx={140} cy={hz - 330} r={70} fill="#ffe680" stroke={INK} strokeWidth={8} />
      {[[0.0, 150, 0.9], [0.45, 320, 0.7], [0.8, 90, 0.6]].map(([o, y, s], i) => <Cloud key={i} x={mod(o * 1400 + t * (18 + i * 6), 1400) - 160} y={y + (view === 'wide' ? -40 : 0)} s={s} />)}
      {/* sea on the horizon with moving wave dashes */}
      <rect x={-60} y={hz - 46} width={1200} height={60} fill="#3f8fd8" stroke={INK} strokeWidth={6} />
      {Array.from({length: 9}).map((_, i) => <line key={i} x1={mod(i * 140 + t * 40, 1260) - 90} y1={hz - 26 + (i % 2) * 14} x2={mod(i * 140 + t * 40, 1260) - 50} y2={hz - 26 + (i % 2) * 14} stroke="#bfe3ff" strokeWidth={5} strokeLinecap="round" />)}
      {/* lighthouse on a rock, beam turning */}
      <g transform={`translate(${view === 'wide' ? 1000 : 985} ${hz - 40}) scale(${view === 'wide' ? 0.7 : 1})`}>
        <path d="M-70 0 Q-60 -30 -20 -34 Q30 -40 70 -10 L74 4Z" fill="#7d7f8a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M-26 -30 L-18 -190 H18 L26 -30Z" fill="#fff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M-23 -80 L-21 -112 H21 L23 -80Z M-20 -142 L-19 -168 H19 L20 -142Z" fill={C.red} />
        <rect x={-26} y={-228} width={52} height={40} rx={6} fill="#fff3a6" stroke={INK} strokeWidth={6} />
        <path d="M-32 -228 L0 -258 L32 -228Z" fill={C.red} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M0 -208 L${-520 * Math.cos(beam)} ${-208 - 60 - 40 * Math.sin(beam)} L${-520 * Math.cos(beam)} ${-208 + 60 - 40 * Math.sin(beam)}Z`} fill="#fff6b0" opacity={0.28 + 0.22 * Math.abs(Math.cos(beam))} />
      </g>
      {/* gulls */}
      {[0, 1, 2].map((i) => { const x = mod(i * 470 - t * (60 + i * 15), 1400) - 160, y = hz - 220 - i * 70 + 12 * Math.sin(t * 2 + i), f = 10 * Math.sin(t * 9 + i * 2);
        return <path key={i} d={`M${x - 26} ${y + f} Q${x - 12} ${y - 10} ${x} ${y} Q${x + 12} ${y - 10} ${x + 26} ${y + f}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />; })}
      {/* screen on two legs */}
      <rect x={250} y={600} width={26} height={hz - 600} fill="#5a6577" stroke={INK} strokeWidth={6} />
      <rect x={804} y={600} width={26} height={hz - 600} fill="#5a6577" stroke={INK} strokeWidth={6} />
      <rect x={96} y={176} width={888} height={488} rx={22} fill="#1c2333" stroke={INK} strokeWidth={10} />
      {Array.from({length: 22}).map((_, i) => { const x = 116 + i * 40.5; const on = Math.floor(t * 8 + i) % 3 === 0 || flash > 0.3;
        return <g key={i}><circle cx={x} cy={188} r={6} fill={on ? C.yel : '#5a6577'} /><circle cx={x} cy={652} r={6} fill={on ? C.yel : '#5a6577'} /></g>; })}
      <rect x={120} y={200} width={840} height={440} rx={10} fill="#0c1220" stroke={INK} strokeWidth={5} />
      {flash > 0 && <rect x={120} y={200} width={840} height={440} rx={10} fill="#fff" opacity={0.25 * flash} />}
      <g clipPath="url(#ciScreen)"><defs><clipPath id="ciScreen"><rect x={120} y={200} width={840} height={440} rx={10} /></clipPath></defs>{children}</g>
      {/* ground */}
      <rect x={-60} y={hz} width={1200} height={1980 - hz} fill="url(#ciGrass)" />
      {/* the crowd, far rows first */}
      {rows.map(({r, y, s}) => {
        const gap = Math.max(7, 58 * s), n = Math.ceil(1240 / gap) + 1, off = rnd('row' + r, 0, gap);
        if (s <= 0.2) {
          // far rows: one path per shirt colour and one for all the heads, so a frame stays a few thousand elements light
          const shirts: string[] = SHIRTS.map(() => ''), w = Math.max(1.6, 6 * s), hr = 20 * s;
          let heads = '';
          for (let i = 0; i < n; i++) {
            const id = r * 1000 + i, x = -80 + off + i * gap + rnd('jx' + id, -0.25, 0.25) * gap;
            const a = clamp(air * rnd('lag' + id, 0.85, 1.12)), yy = y + Math.sin(t * 5 + id) * 2.2 * s * (1 - a) - a * 120 * s;
            const hipY = yy - 40 * s, neckY = hipY - 46 * s, headY = neckY - hr * 1.05;
            shirts[Math.floor(rnd('sh' + id, 0, SHIRTS.length))] += `M${x.toFixed(1)} ${neckY.toFixed(1)}V${hipY.toFixed(1)}`;
            heads += `M${(x - hr).toFixed(1)} ${headY.toFixed(1)}a${hr.toFixed(1)} ${hr.toFixed(1)} 0 1 0 ${(2 * hr).toFixed(1)} 0a${hr.toFixed(1)} ${hr.toFixed(1)} 0 1 0 ${(-2 * hr).toFixed(1)} 0`;
          }
          return <g key={r}>{shirts.map((d, k) => (d ? <path key={k} d={d} stroke={SHIRTS[k]} strokeWidth={w * 2.2} /> : null))}<path d={heads} fill="#fff" stroke={INK} strokeWidth={w * 0.7} /></g>;
        }
        return (
          <g key={r}>
            {Array.from({length: n}).map((_, i) => {
              const id = r * 1000 + i, x = -80 + off + i * gap + rnd('jx' + id, -0.25, 0.25) * gap;
              const lag = rnd('lag' + id, 0.85, 1.12), a = clamp(air * lag);
              const bob = Math.sin(t * 5 + id) * 2.2 * s * (1 - a);
              return <MiniPerson key={i} x={x} y={y + bob - a * 120 * s} s={s} shirt={SHIRTS[Math.floor(rnd('sh' + id, 0, SHIRTS.length))]} air={a} arms={clamp(a * 3)} face={face} full={s > 0.2} />;
            })}
          </g>
        );
      })}
      {/* trampled front edge */}
      <rect x={-60} y={V.front + 6} width={1200} height={1980 - V.front} fill="#5aa848" />
      <path d={`M-60 ${V.front + 6} H1140`} stroke="#4b923c" strokeWidth={6} />
    </g>
  );
};

/** Sound rings: expanding ellipses on the crowd plane from spots across the field, starting `at`, for about 1.6 s each. */
export const ThudRings: React.FC<{t: number; at: number; view?: CrowdView; n?: number}> = ({t, at, view = 'near', n = 9}) => {
  const V = VIEW[view];
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const t0 = at + i * 0.22, u = seg(t, t0, t0 + 1.6);
        if (u <= 0 || u >= 1) return null;
        const yy = lerp(V.hz + 30, V.front - 40, rnd('ry' + i, 0, 1) ** 1.6), x = rnd('rx' + i, 80, 1000), k = lerp(0.25, 1, (yy - V.hz) / (V.front - V.hz));
        return <g key={i}>{[0, 0.18].map((d) => { const w = clamp(u - d); return w > 0 ? <ellipse key={d} cx={x} cy={yy} rx={(40 + 520 * w) * k} ry={(12 + 150 * w) * k} fill="none" stroke="#fff" strokeWidth={10 * k * (1 - w) + 1} opacity={1 - w} /> : null; })}</g>;
      })}
    </g>
  );
};

/** Giant countdown number for the screen. n = number shown, u = 0..1 progress through its second (the ring drains, the number punches in). */
export const Countdown: React.FC<{n: string; u: number; x?: number; y?: number; r?: number; color?: string}> = ({n, u, x = 540, y = 400, r = 150, color = C.yel}) => {
  const pin = 1 + 0.35 * Math.max(0, 1 - u / 0.18) ** 2, a = (1 - u) * Math.PI * 2;
  const end = [x + Math.sin(a) * r, y - Math.cos(a) * r];
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="none" stroke="#263049" strokeWidth={22} />
      {u < 0.999 && <path d={`M${x} ${y - r} A${r} ${r} 0 ${a > Math.PI ? 1 : 0} 1 ${end[0]} ${end[1]}`} fill="none" stroke={color} strokeWidth={22} strokeLinecap="round" />}
      <g transform={`translate(${x} ${y + r * 0.42}) scale(${pin})`}><Txt size={r * 1.25} fill="#fff" stroke={INK} sw={20}>{n}</Txt></g>
    </g>
  );
};

/** The "EARTH MOVED" gauge for the top of the frame (x 60-940, y 40-200). nm = the value shown; peak = the full-scale value of the bar. */
export const MoveGauge: React.FC<{t: number; nm: number; peak?: number; x?: number; y?: number; hot?: number}> = ({t, nm, peak = 0.0000214, x = 70, y = 44, hot = 0}) => {
  const u = clamp(nm / peak), w = 860;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={0} y={0} width={w} height={150} rx={26} fill="#10131c" stroke={INK} strokeWidth={9} />
      {hot > 0 && <rect x={0} y={0} width={w} height={150} rx={26} fill="none" stroke={C.yel} strokeWidth={10 * hot} opacity={hot} />}
      <Txt x={34} y={56} size={36} fill="#9fb3d6" anchor="start">EARTH MOVED</Txt>
      <Txt x={w - 34} y={108} size={64} fill={u > 0.02 ? C.yel : '#fff'} anchor="end">{`${nm.toFixed(6)} nm`}</Txt>
      <rect x={34} y={80} width={300} height={36} rx={18} fill="#263049" />
      <rect x={34} y={80} width={Math.max(36, 300 * u)} height={36} rx={18} fill={u > 0.02 ? C.yel : '#3a4766'} />
      {Array.from({length: 6}).map((_, i) => <line key={i} x1={34 + i * 60} y1={120} x2={34 + i * 60} y2={130} stroke="#5f6f94" strokeWidth={4} />)}
      <circle cx={w - 22} cy={22} r={8} fill={Math.floor(t * 3) % 2 ? '#ff5a5a' : '#5a1f1f'} />
    </g>
  );
};
