import React from 'react';
import {clamp, lerp, Pose, rnd, seg, smooth} from './anim';
import {INK, Stickman} from './Stickman';
import {C, Pill, Txt} from './props';

/**
 * STADIUM (added Dec 4, 2026 by record-scale): an athletics stadium by day, seen from the side, with a camera in METRES so world records
 * can be drawn to true scale next to the host.
 *
 *   sView(x0, k, gy)        x0 = the metre at the centre of the screen, k = px per metre, gy = screen y of the ground (default 1400)
 *                           v.sx(m) screen x of a distance, v.sy(h) screen y of a height. The host at true size: scale = hostScale(v) (1.8 m)
 *   sViewAt(t, keys)        keyed camera [t, x0, k, ease, gy]; k is interpolated in log space, so a pull-back from 3 m to 100 m feels steady
 *   <Stadium t v>           the set: sky with drifting clouds, two floodlight towers, a roofed stand full of crowd (heads bob, a Mexican wave
 *                           runs along it, pennants flap on the roof), the front wall, the red track with lane lines, the green infield.
 *                           The stand and towers move with the camera at reduced speed (parallax); the track ticks with the camera.
 *                           Content area: the sky, x 120-960, y 220-720 (above the roof at y gy - 680). Floor at gy (1400).
 *   <Ticks v>               metre marks along the ground edge (every 1, 5 or 10 m depending on the zoom), numbers under the line
 *   <SandPit v from to>     long-jump pit with its white take-off board at 0 m; `dents` = [m, ...] footprints in the sand
 *   <JumpBar v x h>         two striped uprights 4 m apart with a bar at h metres and a blue landing mat; `drop` 0..1 knocks the bar down
 *   <Ghost p t v x>         a stickman drawn as a plain white silhouette with a blue edge (no face, no hat, no bow tie), labelled "world record";
 *                           this is how a record is shown without drawing the real person who set it. h = height of the feet in metres.
 *   <GhostDog v x h run leap>  a cartoon greyhound in the same ghost style, true size (0.7 m at the shoulder)
 *   <PaperPlane size ghost> a folded paper plane, nose to the right
 *   <RecordMarker v x label sub dx>  flag on the ground at x metres with a label pill (dx shifts the pills sideways near an edge)
 *   <HeightLine v h x0 x1 label>  dashed line at h metres between two distances, with a label
 *   <RecordBoard ...>       the live counter as a stadium LED board (screen space, top of the frame): event, number, and who it is ("me" or
 *                           "world record"); `gold` 0..1 turns it into the record colours, `bump` swells it on a landing
 *   GhostDefs               the SVG filter the ghosts use; draw it once per frame before any ghost
 */
export type SView = {x0: number; k: number; gy: number; sx: (m: number) => number; sy: (h: number) => number};
export const sView = (x0: number, k: number, gy = 1400): SView => ({x0, k, gy, sx: (m) => 540 + (m - x0) * k, sy: (h) => gy - h * k});
export const hostScale = (v: SView, metres = 1.8) => (metres * v.k) / 416;
const EASE: Record<string, (u: number) => number> = {lin: (u) => u, in: (u) => u ** 3, out: (u) => 1 - (1 - u) ** 3, io: (u) => smooth(u)};
export type SKey = [t: number, x0: number, k: number, ease?: 'io' | 'in' | 'out' | 'lin', gy?: number];
export const sViewAt = (t: number, keys: SKey[]): SView => {
  const at = (i: number) => sView(keys[i][1], keys[i][2], keys[i][4] ?? 1400);
  if (t <= keys[0][0]) return at(0);
  for (let i = 1; i < keys.length; i++) {
    const [t1, x1, k1, e = 'io', g1 = 1400] = keys[i], [t0, x0, k0, , g0 = 1400] = keys[i - 1];
    if (t < t1) { const u = EASE[e](seg(t, t0, t1)); return sView(lerp(x0, x1, u), Math.exp(lerp(Math.log(k0), Math.log(k1), u)), lerp(g0, g1, u)); }
  }
  return at(keys.length - 1);
};
const mod = (x: number, m: number) => ((x % m) + m) % m;

const Cloud: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" stroke={INK} strokeWidth={6 / s} strokeLinejoin="round">
    <path d="M-110 30 Q-140 30 -135 0 Q-130 -30 -95 -25 Q-85 -70 -35 -62 Q-5 -100 45 -72 Q95 -80 105 -35 Q145 -30 138 5 Q135 30 105 30Z" />
  </g>
);
const SHIRTS = ['#e23e3e', '#ffc93c', '#4682eb', '#26a05a', '#ff8fb1', '#ffffff', '#8a5cf0', '#ff9a3c'];
const TIER = 64, TILE = 1200;

/** The set. Moving parts: clouds, the crowd (bobbing heads and a Mexican wave), flapping pennants, twinkling floodlights. */
export const Stadium: React.FC<{t: number; v: SView}> = ({t, v}) => {
  const gy = v.gy, pan = v.x0 * v.k, top = gy - 680;
  const wave = mod(t * 620, 2200) - 400;   // screen x of the Mexican wave
  const standPan = mod(pan * 0.16, TILE), wallPan = mod(pan * 0.55, 360);
  return (
    <g>
      <defs><linearGradient id="stadSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#62b8ff" /><stop offset="1" stopColor="#d6efff" /></linearGradient></defs>
      <rect x={-300} y={-300} width={1680} height={gy + 300} fill="url(#stadSky)" />
      {[150, 380, 560].map((y, i) => <Cloud key={i} x={mod(i * 470 + 90 + t * 16 * (1 + i * 0.3) - pan * 0.03, 1600) - 260} y={y} s={0.7 + (i % 2) * 0.25} />)}
      {/* floodlight towers, far away */}
      {[0, 1].map((i) => { const x = mod(260 + i * 620 - pan * 0.08, 1500) - 210, tw = 0.5 + 0.5 * Math.sin(t * 3 + i * 2);
        return (
          <g key={i} transform={`translate(${x} ${top + 10})`}>
            <path d="M-14 0 L-6 -330 L6 -330 L14 0Z" fill="#9aa6b8" stroke={INK} strokeWidth={5} />
            <rect x={-70} y={-420} width={140} height={92} rx={8} fill="#5c6678" stroke={INK} strokeWidth={6} />
            {[0, 1, 2, 3, 4, 5].map((j) => <circle key={j} cx={-44 + (j % 3) * 44} cy={-396 + Math.floor(j / 3) * 42} r={15} fill="#fff6c2" opacity={0.75 + 0.25 * (j % 2 ? tw : 1 - tw)} stroke={INK} strokeWidth={3} />)}
          </g>
        ); })}
      {/* the stand: roof, tiers of seats with the crowd, pennants */}
      <g>
        <rect x={-300} y={top} width={1680} height={gy - top} fill="#3d4a66" />
        {[0, 1, 2].map((r) => (
          <g key={r} transform={`translate(${-standPan + (r - 1) * TILE} 0)`}>
            {Array.from({length: 8}).map((_, row) => {
              const y = top + 70 + row * TIER, n = 24;
              return (
                <g key={row}>
                  <rect x={0} y={y + 24} width={TILE} height={TIER - 22} fill={row % 2 ? '#2f63c8' : '#3a72dc'} />
                  {Array.from({length: n}).map((__, i) => {
                    const x = i * (TILE / n) + (row % 2) * 25, sx = x - standPan + (r - 1) * TILE;
                    const lift = Math.exp(-(((sx - wave) / 85) ** 2)) * 16 + 2.5 * Math.sin(t * 5 + i * 1.7 + row);
                    const shirt = SHIRTS[Math.floor(rnd(`sh${row}-${i}`) * SHIRTS.length)];
                    return (
                      <g key={i} transform={`translate(${x} ${y + 26 - lift})`}>
                        <rect x={-12} y={-6} width={24} height={26} rx={9} fill={shirt} stroke={INK} strokeWidth={3} />
                        <circle cy={-16} r={11} fill="#fff" stroke={INK} strokeWidth={3} />
                        {lift > 9 && <path d="M-10 -8 L-18 -34 M10 -8 L18 -34" stroke={INK} strokeWidth={4} strokeLinecap="round" />}
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </g>
        ))}
        <rect x={-300} y={top} width={1680} height={gy - top} fill="#cfe9ff" opacity={0.22} />
        <rect x={-300} y={top - 28} width={1680} height={74} fill="#e8ecf2" stroke={INK} strokeWidth={7} />
        {[0, 1, 2].map((r) => (
          <g key={r} transform={`translate(${-standPan + (r - 1) * TILE} 0)`}>
            {[0, 1, 2, 3, 4, 5].map((i) => { const x = 100 + i * 200, f = Math.sin(t * 7 + i), col = [C.red, C.yel, C.blue, C.green, '#ff8fb1', '#8a5cf0'][i];
              return (
                <g key={i}>
                  <line x1={x} y1={top - 28} x2={x} y2={top - 120} stroke={INK} strokeWidth={6} />
                  <path d={`M${x} ${top - 118} Q${x + 30} ${top - 112 + 6 * f} ${x + 62} ${top - 100 + 9 * f} Q${x + 30} ${top - 94 + 4 * f} ${x} ${top - 84}Z`} fill={col} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
                </g>
              ); })}
          </g>
        ))}
      </g>
      {/* front wall with plain boards */}
      <rect x={-300} y={gy - 92} width={1680} height={92} fill="#1f7a4a" stroke={INK} strokeWidth={7} />
      {Array.from({length: 6}).map((_, i) => <rect key={i} x={-wallPan + i * 360 - 300} y={gy - 74} width={300} height={56} rx={8} fill={i % 2 ? '#fff' : '#ffd75e'} stroke={INK} strokeWidth={5} />)}
      {/* the track and infield */}
      <rect x={-300} y={gy} width={1680} height={560} fill="#d9573f" />
      {[0, 34, 82, 146, 226, 322, 434].map((d, i) => <rect key={i} x={-300} y={gy + d} width={1680} height={i ? 5 + i : 0} fill="#fbe9e2" opacity={0.85} />)}
      <rect x={-300} y={gy + 560} width={1680} height={800} fill="#5cb85c" />
      <line x1={-300} y1={gy + 560} x2={1380} y2={gy + 560} stroke={INK} strokeWidth={7} />
      <line x1={-300} y1={gy} x2={1380} y2={gy} stroke={INK} strokeWidth={8} />
    </g>
  );
};

/** metre marks along the ground edge; the step grows as the camera pulls back */
export const Ticks: React.FC<{v: SView; from?: number; to?: number; opacity?: number}> = ({v, from = -1e9, to = 1e9, opacity = 1}) => {
  const step = v.k > 60 ? 1 : v.k > 14 ? 5 : 10, every = v.k > 60 ? 1 : 2;
  const a = Math.max(from, Math.ceil(v.x0 - 640 / v.k)), b = Math.min(to, v.x0 + 640 / v.k), out: React.ReactNode[] = [];
  for (let m = Math.ceil(a / step) * step; m <= b; m += step) {
    const x = v.sx(m), big = Math.round(m / step) % every === 0;
    out.push(<g key={m}><line x1={x} y1={v.gy + 4} x2={x} y2={v.gy + (big ? 30 : 18)} stroke="#fff" strokeWidth={5} />{big && <Txt x={x} y={v.gy + 62} size={26} fill="#fff" stroke={INK} sw={7}>{`${m}`}</Txt>}</g>);
  }
  return <g opacity={opacity}>{out}</g>;
};

/** long-jump pit from `from` to `to` metres; the white take-off board sits just before 0 */
export const SandPit: React.FC<{v: SView; from?: number; to?: number; dents?: number[]}> = ({v, from = 0.8, to = 10.5, dents = []}) => (
  <g>
    <rect x={v.sx(-0.2)} y={v.gy - 4} width={0.2 * v.k} height={22} fill="#fff" stroke={INK} strokeWidth={4} />
    <path d={`M${v.sx(from)} ${v.gy - 2} L${v.sx(to)} ${v.gy - 2} L${v.sx(to) - 10} ${v.gy + 46} L${v.sx(from) + 10} ${v.gy + 46}Z`} fill="#f2d28b" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {Array.from({length: 40}).map((_, i) => { const m = lerp(from + 0.2, to - 0.2, rnd('sp' + i)); return <circle key={i} cx={v.sx(m)} cy={v.gy + 6 + rnd('spy' + i) * 34} r={2.5} fill="#c9a35c" />; })}
    {dents.map((m, i) => <ellipse key={i} cx={v.sx(m)} cy={v.gy + 4} rx={Math.max(6, 0.25 * v.k)} ry={Math.max(3, 0.05 * v.k)} fill="#c9a35c" />)}
  </g>
);

/** high jump or pole vault: uprights `half` metres either side of x, bar at h, blue mat behind. drop 0..1 = the bar falls */
export const JumpBar: React.FC<{v: SView; x: number; h: number; half?: number; drop?: number; mat?: number}> = ({v, x, h, half = 2, drop = 0, mat = 0.7}) => {
  const post = (m: number) => { const px = v.sx(m), top = v.sy(h + 0.25), w = Math.max(8, 0.06 * v.k);
    return <g><rect x={px - w / 2} y={top} width={w} height={v.gy - top} fill="#fff" stroke={INK} strokeWidth={5} />
      {Array.from({length: Math.floor((h + 0.25) / 0.25)}).map((_, i) => i % 2 ? <rect key={i} x={px - w / 2} y={v.sy((i + 1) * 0.25)} width={w} height={0.25 * v.k} fill={C.red} stroke={INK} strokeWidth={3} /> : null)}
      <rect x={px - w * 0.9} y={v.gy - 10} width={w * 1.8} height={12} rx={4} fill={INK} /></g>; };
  const y = lerp(v.sy(h), v.gy - 6, drop * drop), rot = drop * 14;
  return (
    <g>
      <rect x={v.sx(x - half - 0.4)} y={v.sy(mat)} width={(2 * half + 0.8) * v.k} height={mat * v.k} rx={Math.min(30, 0.1 * v.k)} fill="#2f7fe0" stroke={INK} strokeWidth={6} />
      <rect x={v.sx(x - half - 0.4) + 10} y={v.sy(mat) + 8} width={(2 * half + 0.8) * v.k - 20} height={Math.max(6, 0.12 * v.k)} rx={6} fill="#5fa3f2" />
      {post(x - half)}{post(x + half)}
      <g transform={`rotate(${rot} ${v.sx(x)} ${y})`}>
        {Array.from({length: 8}).map((_, i) => <line key={i} x1={v.sx(x - half + (i * 2 * half) / 8)} y1={y} x2={v.sx(x - half + ((i + 1) * 2 * half) / 8)} y2={y} stroke={INK} strokeWidth={Math.max(10, 0.05 * v.k) + 8} strokeLinecap="round" />)}
        {Array.from({length: 8}).map((_, i) => <line key={'c' + i} x1={v.sx(x - half + (i * 2 * half) / 8)} y1={y} x2={v.sx(x - half + ((i + 1) * 2 * half) / 8)} y2={y} stroke={i % 2 ? '#fff' : C.yel} strokeWidth={Math.max(10, 0.05 * v.k)} />)}
      </g>
    </g>
  );
};

export const GhostDefs: React.FC = () => (
  <defs>
    <filter id="ghostF" x="-30%" y="-30%" width="160%" height="160%">
      <feMorphology in="SourceAlpha" operator="dilate" radius="5" result="d" />
      <feFlood floodColor="#1f5fa8" result="c1" /><feComposite in="c1" in2="d" operator="in" result="edge" />
      <feFlood floodColor="#f2fbff" result="c2" /><feComposite in="c2" in2="SourceAlpha" operator="in" result="fill" />
      <feGaussianBlur in="d" stdDeviation="9" result="g" /><feFlood floodColor="#9fe0ff" result="c3" /><feComposite in="c3" in2="g" operator="in" result="glow" />
      <feMerge><feMergeNode in="glow" /><feMergeNode in="edge" /><feMergeNode in="fill" /></feMerge>
    </filter>
  </defs>
);

/** the record as a plain ghost stickman (white silhouette, blue edge), labelled "world record" */
export const Ghost: React.FC<{p: Pose; t: number; v: SView; x: number; h?: number; label?: string; labelO?: number; opacity?: number; handB?: React.ReactNode}> =
  ({p, t, v, x, h = 0, label = 'world record', labelO = 1, opacity = 0.92, handB}) => {
    const S = hostScale(v), px = v.sx(x), g = v.sy(h);
    return (
      <g opacity={opacity}>
        <g filter="url(#ghostF)"><Stickman p={{...p, px}} t={t} ground={g} scale={S} hat={false} shadow={false} handB={handB} /></g>
        {labelO > 0.01 && <g transform={`translate(${px} ${g - S * 470 - 36}) scale(${labelO})`}><Pill text={label} size={30} fill="#eaf7ff" color="#1f5fa8" /></g>}
      </g>
    );
  };

/** cartoon greyhound in the ghost style. x = middle of the body in metres, h = height of the paws, run = gait phase, leap 0..1 stretches it out */
export const GhostDog: React.FC<{v: SView; x: number; h?: number; run?: number; leap?: number; rot?: number; opacity?: number; label?: string}> = ({v, x, h = 0, run = 0, leap = 0, rot = 0, opacity = 0.92, label}) => {
  const s = v.k / 100;   // drawn in centimetres: 1 unit = 1 cm
  const sw = Math.sin(run * Math.PI * 2), cw = Math.cos(run * Math.PI * 2);
  const leg = (hx: number, hy: number, a: number, len = 70) => `M${hx} ${hy} L${hx + Math.sin(a) * len * 0.55} ${hy + Math.cos(a) * len * 0.5} L${hx + Math.sin(a) * len} ${hy + Math.cos(a) * len * 0.98}`;
  const fa = lerp(0.6 * sw, 1.25, leap), ba = lerp(-0.6 * sw, -1.3, leap), fa2 = lerp(0.6 * cw, 1.05, leap), ba2 = lerp(-0.6 * cw, -1.1, leap);
  const K = {stroke: INK, strokeWidth: 9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none'};
  return (
    <g opacity={opacity}>
      <g filter="url(#ghostF)" transform={`translate(${v.sx(x)} ${v.sy(h)}) scale(${s}) rotate(${rot}) translate(0 -72)`}>
        <path d={leg(32, 0, fa2)} {...K} /><path d={leg(-36, 0, ba2)} {...K} />
        <path d="M-50 -8 Q-56 -32 -30 -34 Q10 -42 36 -30 Q52 -22 50 2 Q40 20 26 14 Q-4 2 -26 8 Q-46 14 -50 -8Z" fill={INK} />
        <path d="M-50 -16 Q-80 -10 -96 14" {...K} strokeWidth={7} />
        <path d="M38 -26 L60 -62 L70 -60 L54 -22Z" fill={INK} />
        <path d="M56 -70 Q66 -80 84 -72 L104 -60 Q100 -54 86 -56 L66 -56 Q56 -58 56 -70Z" fill={INK} />
        <path d="M62 -72 L56 -86 L70 -76Z" fill={INK} />
        <path d={leg(36, 0, fa)} {...K} /><path d={leg(-34, 0, ba)} {...K} />
      </g>
      {label && <g transform={`translate(${v.sx(x)} ${v.sy(h) - 1.15 * v.k - 30})`}><Pill text={label} size={30} fill="#eaf7ff" color="#1f5fa8" /></g>}
    </g>
  );
};

export const PaperPlane: React.FC<{size?: number; ghost?: boolean}> = ({size = 1, ghost}) => (
  <g transform={`scale(${size})`} filter={ghost ? 'url(#ghostF)' : undefined} strokeLinejoin="round">
    <path d="M70 0 L-55 -30 L-30 0Z" fill="#fff" stroke={INK} strokeWidth={6} />
    <path d="M70 0 L-30 0 L-44 22Z" fill="#dfe6ee" stroke={INK} strokeWidth={6} />
    <path d="M70 0 L-55 -30" stroke={INK} strokeWidth={4} />
  </g>
);

export const RecordMarker: React.FC<{v: SView; x: number; label: string; sub?: string; s?: number; t: number; dx?: number}> = ({v, x, label, sub, s = 1, t, dx = 0}) => {
  if (s <= 0.01) return null;
  const px = v.sx(x), f = Math.sin(t * 8);
  return (
    <g transform={`translate(${px} ${v.gy}) scale(${s})`}>
      <line x1={0} y1={0} x2={0} y2={-190} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <path d={`M0 -190 Q40 ${-184 + 5 * f} 78 ${-170 + 7 * f} Q40 ${-160 + 4 * f} 0 -150Z`} fill={C.yel} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <g transform={`translate(${dx} -250)`}><Pill text={label} size={46} fill={C.yel} /></g>
      {sub && <g transform={`translate(${dx} -320)`}><Pill text={sub} size={30} fill="#fff" /></g>}
    </g>
  );
};

export const HeightLine: React.FC<{v: SView; h: number; x0: number; x1: number; label?: string; color?: string; o?: number}> = ({v, h, x0, x1, label, color = '#fff', o = 1}) => (
  <g opacity={o}>
    <line x1={v.sx(x0)} y1={v.sy(h)} x2={v.sx(x1)} y2={v.sy(h)} stroke={INK} strokeWidth={10} strokeDasharray="26 16" />
    <line x1={v.sx(x0)} y1={v.sy(h)} x2={v.sx(x1)} y2={v.sy(h)} stroke={color} strokeWidth={5} strokeDasharray="26 16" />
    {label && <g transform={`translate(${v.sx(x1) - 10} ${v.sy(h) - 34})`}><Txt size={34} fill={color} stroke={INK} sw={9} anchor="end">{label}</Txt></g>}
  </g>
);

/** the live counter: a stadium LED board at the top of the frame (screen space) */
export const RecordBoard: React.FC<{t: number; title: string; value: string; tag: string; gold?: number; bump?: number; y?: number; o?: number}> = ({t, title, value, tag, gold = 0, bump = 0, y = 300, o = 1}) => {
  const w = 760, h = 232, n = 30, on = (i: number) => (Math.floor(t * 14) + i) % 6 < 3;
  const valFill = gold > 0.5 ? '#ffd75e' : '#ffffff';
  return o <= 0.01 ? null : (
    <g transform={`translate(540 ${y}) scale(${(1 + 0.1 * bump) * o})`}>
      <rect x={-w / 2 - 14} y={-h / 2 - 14} width={w + 28} height={h + 28} rx={34} fill={gold > 0.5 ? '#c99a1e' : '#2a3550'} stroke={INK} strokeWidth={9} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={24} fill="#141925" stroke={INK} strokeWidth={6} />
      {Array.from({length: n}).map((_, i) => { const u = i / n, top = i < n / 2, x = top ? lerp(-w / 2 + 24, w / 2 - 24, u * 2) : lerp(w / 2 - 24, -w / 2 + 24, u * 2 - 1);
        return <circle key={i} cx={x} cy={top ? -h / 2 - 7 : h / 2 + 7} r={5} fill={on(i) ? '#fff3b0' : '#6b5a2a'} />; })}
      <Txt y={-58} size={38} fill="#ffcf5a">{title}</Txt>
      <Txt y={44} size={104} fill={valFill} stroke={INK} sw={8}>{value}</Txt>
      <g transform={`translate(0 ${h / 2 + 46})`}><Pill text={tag} size={36} fill={gold > 0.5 ? '#ffd75e' : '#bfe6ff'} /></g>
    </g>
  );
};
