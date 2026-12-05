import React from 'react';
import {clamp, lerp, Pose, rnd, seg} from './anim';
import {BowTie, Face, Hat, INK, legDir, rig} from './Stickman';
import {GROUND} from './backgrounds';
import {C, Txt} from './props';

/**
 * Money kit (added Dec 4, 2026 by dollar-pov, the first POV story).
 *   BillArt     a plain cartoon $1 note: pale green paper, fine border, "1" in the corners, ONE on both sides, an empty oval in the middle.
 *               NO portrait, seals, serial numbers or emblems (do not add any). wear 0..1 (greys, creases, torn corner), back (green back),
 *               powder 0..1 (white traces), germs 0..1 (cartoon microbes), oval false hides the oval.
 *   BillHost    the host played by a $1 note: the bill is his body, his face sits in the oval, hat on top, bow tie under the face, stick arms
 *               from the sides and legs from the bottom edge. Takes the same Pose and act moves as <Stickman>. fold -1..1 folds the right
 *               half over (1) or behind (-1) the left half; wear, powder, germs as BillArt; squash 0..1 flattens him (press gag).
 *               At scale 1.5 he is 480 px wide and his hat top is near y 905.
 *   BillSheet   a sheet of fifty notes (5 x 10) with one slot `you` highlighted; `printed` 0..1 prints the rows top to bottom.
 *   PressPlate  the press head on two pistons, its bottom edge at y (screen px), centred on x.
 *   GrabHand    a cartoon hand reaching from off screen: wrist at the origin, pointing along +x (rotate it); grip 0..1 closes it; skin by seed.
 *   Microbe     cute blob with eyes. Shirt  a T-shirt to hold (handBUp). CottonBoll.
 *   Shredder    currency shredder, origin at the middle of the slot on top, strips out of the chute on the right; on 0..1 lights it.
 *   Strips      shredded green strips falling from a point (t, at) and a heap that grows with `pile`.
 *   LifeHud     the POV hud at the top of the frame: a life bar in years and a hands counter.
 * Set:
 *   PrintWorks  currency press hall. Content area: the inspection light table x 120-960, y 220-720 (children are drawn on it).
 *               Moving parts: the press cylinders turn, sheets ride the delivery belt, the amber beacon turns, the lamps sway.
 *               `run` 0..1 runs the machinery (0 = stopped). Keep the host's hat under the board (it ends at y 744).
 */

export const BILL = {w: 320, h: 136};
const PAPER = '#d7e6c6', PAPER_OLD = '#c7c9ae', LINE = '#4f7a52', LINE2 = '#8db487', BACKC = '#a9cf9c';
const mixHex = (a: string, b: string, u: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(lerp(v, pb[i], clamp(u))).toString(16).padStart(2, '0')).join('');
};

export const Microbe: React.FC<{r?: number; color?: string; t?: number; seed?: number}> = ({r = 22, color = '#8ad35a', t = 0, seed = 0}) => {
  const n = 9, pts = Array.from({length: n}).map((_, i) => { const a = (i / n) * Math.PI * 2, rr = r * (1 + 0.16 * Math.sin(t * 6 + i * 2.3 + seed)); return [Math.cos(a) * rr, Math.sin(a) * rr * 0.86]; });
  const d = pts.map((p, i) => { const q = pts[(i + 1) % n]; return `${i ? '' : `M${(p[0] + q[0]) / 2} ${(p[1] + q[1]) / 2}`}Q${q[0]} ${q[1]} ${(q[0] + pts[(i + 2) % n][0]) / 2} ${(q[1] + pts[(i + 2) % n][1]) / 2}`; }).join('') + 'Z';
  return (
    <g>
      <path d={d} fill={color} stroke={INK} strokeWidth={Math.max(2.5, r * 0.16)} strokeLinejoin="round" />
      {[-1, 1].map((s) => <ellipse key={s} cx={s * r * 0.3} cy={-r * 0.12} rx={r * 0.14} ry={r * 0.22} fill={INK} />)}
      <path d={`M${-r * 0.22} ${r * 0.28} Q0 ${r * 0.45} ${r * 0.22} ${r * 0.28}`} stroke={INK} strokeWidth={Math.max(2, r * 0.1)} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** A plain cartoon $1 note centred on the origin (no portrait, no seals). */
export const BillArt: React.FC<{w?: number; h?: number; wear?: number; back?: boolean; oval?: boolean; powder?: number; germs?: number; t?: number; seed?: string}> =
  ({w = BILL.w, h = BILL.h, wear = 0, back = false, oval = true, powder = 0, germs = 0, t = 0, seed = 'b'}) => {
    const k = w / BILL.w, paper = mixHex(back ? BACKC : PAPER, PAPER_OLD, wear * 0.8);
    const sw = Math.max(2.5, 7 * k);
    return (
      <g>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6 * k} fill={paper} stroke={INK} strokeWidth={sw} />
        <rect x={-w / 2 + 10 * k} y={-h / 2 + 10 * k} width={w - 20 * k} height={h - 20 * k} fill="none" stroke={LINE} strokeWidth={4 * k} />
        <rect x={-w / 2 + 16 * k} y={-h / 2 + 16 * k} width={w - 32 * k} height={h - 32 * k} fill="none" stroke={LINE2} strokeWidth={2 * k} strokeDasharray={`${6 * k} ${4 * k}`} />
        {/* fine lines either side of the oval */}
        {[-1, 1].map((s) => [0, 1, 2, 3].map((i) => <path key={s + '' + i} d={`M${s * 70 * k} ${(-30 + i * 20) * k} Q${s * 100 * k} ${(-40 + i * 20) * k} ${s * 128 * k} ${(-30 + i * 20) * k}`} stroke={LINE2} strokeWidth={2 * k} fill="none" />))}
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => (
          <g key={i} transform={`translate(${sx * (w / 2 - 32 * k)} ${sy * (h / 2 - 30 * k)})`}>
            <circle r={17 * k} fill={back ? LINE2 : '#e9f2dc'} stroke={LINE} strokeWidth={3 * k} />
            <Txt y={9 * k} size={26 * k} fill={LINE} weight={800}>1</Txt>
          </g>
        ))}
        {back ? <Txt y={30 * k} size={88 * k} fill={LINE} weight={800}>ONE</Txt> : <g>
          <Txt x={-98 * k} y={44 * k} size={22 * k} fill={LINE} weight={800}>ONE</Txt>
          <Txt x={98 * k} y={44 * k} size={22 * k} fill={LINE} weight={800}>ONE</Txt>
        </g>}
        {oval && !back && <g>
          <ellipse rx={64 * k} ry={64 * k} fill="none" stroke={LINE2} strokeWidth={4 * k} />
          <ellipse rx={56 * k} ry={58 * k} fill="#f1f6e6" stroke={LINE} strokeWidth={5 * k} />
        </g>}
        {/* red and blue fibres in the paper */}
        {Array.from({length: 10}).map((_, i) => { const x = rnd(seed + 'fx' + i, -0.45, 0.45) * w, y = rnd(seed + 'fy' + i, -0.4, 0.4) * h, a = rnd(seed + 'fa' + i, 0, 180);
          return Math.abs(x) < 70 * k && Math.abs(y) < 62 * k ? null : <path key={i} d={`M${-6 * k} 0 q${3 * k} ${-4 * k} ${6 * k} 0 t${6 * k} 0`} stroke={i % 2 ? '#d9534f' : '#3f6fd8'} strokeWidth={1.6 * k} fill="none" transform={`translate(${x} ${y}) rotate(${a})`} />; })}
        {/* wear: creases, a stain, a torn corner */}
        {wear > 0.05 && <g opacity={clamp(wear * 1.4)}>
          <path d={`M${-8 * k} ${-h / 2} L${4 * k} ${h / 2}`} stroke="#6f7559" strokeWidth={3 * k} />
          <path d={`M${-w / 2} ${-10 * k} L${w / 2} ${6 * k}`} stroke="#6f7559" strokeWidth={2.5 * k} opacity={0.8} />
          <path d={`M${-w / 2} ${-h / 2 + 30 * k} L${-w / 2 + 90 * k} ${h / 2}`} stroke="#6f7559" strokeWidth={2 * k} opacity={0.7} />
          <ellipse cx={95 * k} cy={-22 * k} rx={26 * k} ry={17 * k} fill="#8f7a4a" opacity={0.28} />
        </g>}
        {wear > 0.6 && <path d={`M${w / 2 + 2} ${h / 2 - 34 * k} l${-14 * k} ${8 * k} l${6 * k} ${8 * k} l${-12 * k} ${7 * k} l${8 * k} ${13 * k} L${w / 2 + 2} ${h / 2 + 2}Z`} fill={INK} opacity={0.85} />}
        {/* traces: white specks */}
        {powder > 0.01 && Array.from({length: 26}).map((_, i) => <circle key={'p' + i} cx={rnd(seed + 'px' + i, -0.46, 0.46) * w} cy={rnd(seed + 'py' + i, -0.42, 0.42) * h} r={rnd(seed + 'pr' + i, 1.6, 3.6) * k * clamp(powder * 26 - i)} fill="#fff" stroke="#b9c2b0" strokeWidth={0.8 * k} />)}
        {germs > 0.01 && Array.from({length: 12}).map((_, i) => { const u = clamp(germs * 12 - i); if (u <= 0) return null;
          const x = rnd(seed + 'gx' + i, -0.44, 0.44) * w, y = rnd(seed + 'gy' + i, -0.36, 0.36) * h;
          return <g key={'g' + i} transform={`translate(${x} ${y}) scale(${u})`}><Microbe r={rnd(seed + 'gr' + i, 9, 15) * k} color={['#8ad35a', '#c78bff', '#ffb347', '#5fd0d0'][i % 4]} t={t} seed={i} /></g>; })}
      </g>
    );
  };

const deg = (r: number) => (r * 180) / Math.PI;
type Pt = [number, number];

/** The host played by a $1 note. Same Pose / act moves as <Stickman>. */
export const BillHost: React.FC<{p: Pose; t: number; ground: number; scale?: number; mouth?: number; wear?: number; fold?: number; squash?: number;
  powder?: number; germs?: number; hat?: boolean; handA?: React.ReactNode; handB?: React.ReactNode; handBUp?: React.ReactNode; shadow?: boolean; id?: string}> =
  ({p, t, ground, scale = 1.5, mouth = 0, wear = 0, fold = 0, squash = 0, powder = 0, germs = 0, hat = true, handA, handB, handBUp, shadow = true, id = 'bh'}) => {
    const R = rig(p, t);
    const {w, h} = BILL;
    const ax = R.neck[0] - R.hip[0], ay = R.neck[1] - R.hip[1], al = Math.hypot(ax, ay) || 1;
    // lying down (rot towards -1.38): the bill does not turn on its edge, it falls flat on its back, seen from the front (squashed in
    // height, to the left of the hips, the legs out along the floor), so the face stays visible on the end card
    const lie = clamp(-p.rot / 1.38);
    const hh = h * (1 - 0.55 * squash) * (1 - 0.42 * lie), ww = w * (1 + 0.25 * squash);
    const ang0 = Math.atan2(ax / al, -ay / al), ang = ang0 * (1 - lie);
    const u: Pt = [Math.sin(ang), -Math.cos(ang)], n: Pt = [-u[1], u[0]];
    const cs: Pt = [R.hip[0] + (ax / al) * (h / 2 + 4), R.hip[1] + (ay / al) * (h / 2 + 4)], cl: Pt = [R.hip[0] - ww / 2 + 36, -hh / 2 - 4];
    const c: Pt = lie > 0 ? [lerp(cs[0], cl[0], lie), lerp(cs[1], cl[1], lie)] : [R.hip[0] + u[0] * (hh / 2 + 4), R.hip[1] + u[1] * (hh / 2 + 4)];
    const fk = Math.cos(Math.PI * clamp(Math.abs(fold), 0, 1));
    const ar = p.rot * (1 - lie), cr = Math.cos(ar), sr = Math.sin(ar);
    const dir = (a: number, l: number): Pt => { const x = Math.sin(a) * l, y = Math.cos(a) * l; return [x * cr - y * sr, x * sr + y * cr]; };
    const L1 = 78;
    const shL: Pt = [c[0] - n[0] * (ww / 2 - 6) + u[0] * 8, c[1] - n[1] * (ww / 2 - 6) + u[1] * 8];
    const rx = (ww / 2 - 6) * fk;
    const shR: Pt = [c[0] + n[0] * rx + u[0] * 8, c[1] + n[1] * rx + u[1] * 8];
    const arm = (sh: Pt, a1: number, a2: number): [Pt, Pt] => { const e: Pt = [sh[0] + dir(a1, L1)[0], sh[1] + dir(a1, L1)[1]]; return [e, [e[0] + dir(a2, L1)[0], e[1] + dir(a2, L1)[1]]]; };
    // lying flat, the arms spread out sideways along the floor
    const [ae, ah] = arm(shL, lerp(p.a1, -1.9, lie), lerp(p.a2, -1.7, lie)), [be, bh] = arm(shR, lerp(p.b1, 1.9, lie), lerp(p.b2, 1.7, lie));
    const st = {stroke: INK, strokeWidth: 15, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
    const noodle = (a: Pt, m: Pt, b: Pt) => `M${a[0]} ${a[1]} Q${2 * m[0] - 0.5 * (a[0] + b[0])} ${2 * m[1] - 0.5 * (a[1] + b[1])} ${b[0]} ${b[1]}`;
    const hipL: Pt = [R.hip[0] - n[0] * 40 * (1 - lie), R.hip[1] - n[1] * 40 - 14 * lie], hipR: Pt = [R.hip[0] + n[0] * 40 * (1 - lie), R.hip[1] + n[1] * 40 + 10 * lie];
    const off = (base: Pt, pt: Pt): Pt => [base[0] + pt[0] - R.hip[0], base[1] + pt[1] - R.hip[1]];
    const legs: [Pt, Pt, Pt, number][] = [[hipL, off(hipL, R.lk), off(hipL, R.lf), -1], [hipR, off(hipR, R.rk), off(hipR, R.rf), 1]];
    const lying = p.rot < -0.5;
    const fore = (e: Pt, hd: Pt) => deg(Math.atan2(hd[1] - e[1], hd[0] - e[0]));
    const sq = 1 + p.sq;
    const faceP = {...p, face: p.face * 0.6, lx: p.lx * 0.8};
    const faceG = (
      <g transform={`rotate(${deg(p.tilt) * 0.6}) scale(${0.84 / sq} ${0.84 * sq})`}>
        <Face p={faceP} mouth={mouth} />
      </g>
    );
    const half = (side: 'L' | 'R', back: boolean) => (
      <g clipPath={`url(#${id}${side})`}>
        <BillArt w={ww} h={hh} wear={wear} back={back} powder={back ? 0 : powder} germs={back ? 0 : germs} t={t} seed={id} />
        {!back && faceG}
      </g>
    );
    return (
      <g transform={`translate(${p.px} ${ground}) scale(${scale})`}>
        {shadow && <ellipse cx={lying ? -110 : 0} cy={4} rx={lying ? 210 : 150} ry={14} fill="#000" opacity={0.13} />}
        <path d={noodle(shL, ae, ah)} {...st} />
        <circle cx={ah[0]} cy={ah[1]} r={10.5} fill={INK} />
        {handA && <g transform={`translate(${ah[0]} ${ah[1]})`}>{handA}</g>}
        {legs.map(([hp, k, f, side], i) => { const fd = 25 * legDir(p, side); return (
          <g key={i}>
            <path d={noodle(hp, k, f)} {...st} />
            <line x1={f[0]} y1={f[1]} x2={f[0] + fd * Math.cos(p.rot)} y2={f[1] + fd * Math.sin(p.rot)} {...st} />
          </g>
        ); })}
        <g transform={`translate(${c[0]} ${c[1]}) rotate(${deg(ang)})`}>
          <defs>
            <clipPath id={id + 'L'}><rect x={-ww / 2 - 30} y={-hh / 2 - 30} width={ww / 2 + 30} height={hh + 60} /></clipPath>
            <clipPath id={id + 'R'}><rect x={0} y={-hh / 2 - 30} width={ww / 2 + 30} height={hh + 60} /></clipPath>
          </defs>
          {fold < 0 && <g transform={`scale(${fk} 1)`}>{half('R', fk < 0)}</g>}
          {half('L', false)}
          {fold >= 0 && <g transform={`scale(${fk} 1)`}>{half('R', fk < 0)}</g>}
          {Math.abs(fold) > 0.02 && <line x1={0} y1={-hh / 2} x2={0} y2={hh / 2} stroke={INK} strokeWidth={4} opacity={0.6} />}
          {hat && <g transform={`translate(0 ${-hh / 2 + 8}) rotate(${deg(p.tilt) * 0.6})`}><g transform="translate(0 50) scale(0.9)"><Hat lift={Math.max(0, p.eo - 1.45) * 70} /></g></g>}
          {Math.abs(fold) < 0.3 && <g transform={`translate(0 ${hh / 2 - 6}) scale(0.85)`}><BowTie /></g>}
        </g>
        {handB && <g transform={`translate(${bh[0]} ${bh[1]}) rotate(${fore(be, bh)})`}>{handB}</g>}
        {handBUp && <g transform={`translate(${bh[0]} ${bh[1]})`}>{handBUp}</g>}
        <path d={noodle(shR, be, bh)} {...st} />
        <circle cx={bh[0]} cy={bh[1]} r={10.5} fill={INK} />
      </g>
    );
  };

/** Sheet of fifty $1 notes, 5 across and 10 down, centred on the origin (about 560 x 490). printed 0..1 inks the rows; `you` = the highlighted slot. */
export const BillSheet: React.FC<{printed?: number; you?: number; glow?: number; w?: number}> = ({printed = 1, you = -1, glow = 0, w = 100}) => {
  const h = w / 2.35, gx = 8, gy = 6, W = 5 * w + 4 * gx + 40, H = 10 * h + 9 * gy + 40;
  return (
    <g>
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={8} fill="#eef3e4" stroke={INK} strokeWidth={7} />
      {Array.from({length: 50}).map((_, i) => { const c = i % 5, r = Math.floor(i / 5), x = -W / 2 + 20 + c * (w + gx) + w / 2, y = -H / 2 + 20 + r * (h + gy) + h / 2;
        const ink = clamp(printed * 10 - r);
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            {ink > 0.02 ? <g opacity={0.25 + 0.75 * ink}><BillArt w={w} h={h} seed={'s' + i} /></g> : <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#f7f9f2" stroke="#c9d2bd" strokeWidth={2} />}
            {i === you && glow > 0 && <rect x={-w / 2 - 6} y={-h / 2 - 6} width={w + 12} height={h + 12} rx={6} fill="none" stroke={C.yel} strokeWidth={8} opacity={glow} />}
          </g>
        );
      })}
    </g>
  );
};

/** The press head: a steel plate on two pistons. x = centre, y = bottom edge of the plate (screen px), top = where the pistons start
 *  (744 in PrintWorks, just under the light table, so the board stays readable). Rest it at y 870 and slam it down. */
export const PressPlate: React.FC<{x: number; y: number; w?: number; top?: number}> = ({x, y, w = 560, top = 744}) => (
  <g>
    {[-1, 1].map((s) => <g key={s}><rect x={x + s * w * 0.3 - 22} y={top} width={44} height={Math.max(0, y - 100 - top)} fill="#b8c0c8" stroke={INK} strokeWidth={8} /><rect x={x + s * w * 0.3 - 34} y={top - 10} width={68} height={40} rx={6} fill="#6d7783" stroke={INK} strokeWidth={8} /></g>)}
    <rect x={x - w / 2} y={y - 120} width={w} height={90} rx={10} fill="#5b6672" stroke={INK} strokeWidth={9} />
    {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={x - w / 2 + 40 + i * ((w - 80) / 5)} cy={y - 75} r={9} fill="#9aa4ae" stroke={INK} strokeWidth={4} />)}
    <rect x={x - w / 2 + 16} y={y - 34} width={w - 32} height={34} rx={4} fill="#3f8a55" stroke={INK} strokeWidth={8} />
    <path d={`M${x - w / 2 + 30} ${y - 18} h${w - 60}`} stroke="#9fd3a9" strokeWidth={6} strokeDasharray="18 12" />
  </g>
);

const SKIN = ['#f1c7a2', '#d9a27a', '#a8714c', '#7a4e33', '#f5d6bd', '#c58c63'];
const CUFF = ['#4682eb', '#e23e3e', '#ffc93c', '#26a05a', '#8a5cd6', '#f08a3c'];
/** A cartoon hand reaching in. Wrist at the origin, fingers along +x; rotate the group to aim it. grip 0 = open, 1 = closed. */
export const GrabHand: React.FC<{grip?: number; seed?: number; s?: number}> = ({grip = 0, seed = 0, s = 1}) => {
  const skin = SKIN[seed % SKIN.length], cuff = CUFF[(seed * 7 + 3) % CUFF.length], g = clamp(grip);
  return (
    <g transform={`scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
      <rect x={-520} y={-46} width={520} height={92} fill={cuff} stroke={INK} strokeWidth={9} />
      <rect x={-34} y={-54} width={34} height={108} rx={8} fill="#fff" stroke={INK} strokeWidth={8} />
      {[-36, -12, 12, 36].map((fy, i) => { const len = lerp(86, 40, g) - Math.abs(fy) * 0.25, curl = g * 46;
        return <g key={i}>
          <path d={`M60 ${fy} q${len * 0.6} ${-6 + curl * 0.2} ${len} ${curl * 0.55}`} stroke={INK} strokeWidth={30} fill="none" />
          <path d={`M60 ${fy} q${len * 0.6} ${-6 + curl * 0.2} ${len} ${curl * 0.55}`} stroke={skin} strokeWidth={19} fill="none" />
        </g>; })}
      <ellipse cx={46} cy={0} rx={54} ry={56} fill={skin} stroke={INK} strokeWidth={9} />
      <path d={`M40 -44 q${lerp(30, 34, g)} ${lerp(-40, -8, g)} ${lerp(64, 74, g)} ${lerp(-46, -14, g)}`} stroke={INK} strokeWidth={30} fill="none" />
      <path d={`M40 -44 q${lerp(30, 34, g)} ${lerp(-40, -8, g)} ${lerp(64, 74, g)} ${lerp(-46, -14, g)}`} stroke={skin} strokeWidth={19} fill="none" />
    </g>
  );
};

/** T-shirt, about 150 px wide, origin at the bottom middle (for handBUp). */
export const Shirt: React.FC<{color?: string}> = ({color = '#f4f1e6'}) => (
  <g transform="translate(0 -20)" strokeLinejoin="round">
    <path d="M-40 -120 Q0 -100 40 -120 L80 -98 L62 -62 L44 -70 L44 0 L-44 0 L-44 -70 L-62 -62 L-80 -98Z" fill={color} stroke={INK} strokeWidth={8} />
    <path d="M-22 -114 Q0 -96 22 -114" stroke={INK} strokeWidth={6} fill="none" />
    <Txt y={-36} size={26} fill={LINE} weight={800}>$1</Txt>
  </g>
);

export const CottonBoll: React.FC<{r?: number}> = ({r = 40}) => (
  <g>
    {[[-0.5, 0.2], [0.5, 0.2], [0, -0.35], [-0.3, -0.1], [0.3, -0.1]].map(([x, y], i) => <circle key={i} cx={x * r} cy={y * r} r={r * 0.55} fill="#fff" stroke={INK} strokeWidth={r * 0.12} />)}
    <path d={`M${-r * 0.6} ${r * 0.55} L0 ${r * 0.95} L${r * 0.6} ${r * 0.55} Q0 ${r * 0.4} ${-r * 0.6} ${r * 0.55}Z`} fill="#8a5a3c" stroke={INK} strokeWidth={r * 0.1} />
  </g>
);

/** Currency shredder: origin at the middle of the slot on top (slot 400 wide); strips leave by the chute on the right at (300, 230). */
export const Shredder: React.FC<{t: number; on?: number; w?: number}> = ({t, on = 0, w = 440}) => {
  const lit = on > 0.5 && Math.floor(t * 6) % 2 === 0;
  return (
    <g strokeLinejoin="round">
      <rect x={-w / 2 - 30} y={-40} width={w + 60} height={52} rx={10} fill="#7d8792" stroke={INK} strokeWidth={9} />
      <rect x={-w / 2 + 10} y={-24} width={w - 20} height={20} rx={4} fill={INK} />
      {Array.from({length: 18}).map((_, i) => <path key={i} d={`M${-w / 2 + 20 + i * ((w - 40) / 18)} -6 l${(w - 40) / 36} -12 l${(w - 40) / 36} 12`} fill="#c9d0d6" stroke={INK} strokeWidth={2} transform={`translate(${(t * 140 * on) % ((w - 40) / 18)} 0)`} />)}
      <rect x={-w / 2} y={12} width={w} height={300} rx={14} fill="#9aa4ae" stroke={INK} strokeWidth={9} />
      <rect x={-w / 2 + 30} y={52} width={170} height={64} rx={8} fill="#2b3240" stroke={INK} strokeWidth={6} />
      <Txt x={-w / 2 + 115} y={96} size={34} fill={on > 0.5 ? '#ff6b6b' : '#5b6270'} weight={800}>UNFIT</Txt>
      <circle cx={w / 2 - 60} cy={84} r={26} fill={lit ? '#ff4d4d' : '#7a2a2a'} stroke={INK} strokeWidth={6} />
      {Array.from({length: 6}).map((_, i) => <line key={i} x1={-w / 2 + 40} y1={150 + i * 24} x2={w / 2 - 40} y2={150 + i * 24} stroke="#7d8792" strokeWidth={8} strokeLinecap="round" />)}
      <path d={`M${w / 2 - 10} 180 L${w / 2 + 90} 210 L${w / 2 + 90} 270 L${w / 2 - 10} 260Z`} fill="#7d8792" stroke={INK} strokeWidth={8} />
      <rect x={-w / 2 + 20} y={312} width={40} height={GROUND - 1060 - 312 + 30} fill="#5b6672" stroke={INK} strokeWidth={7} />
      <rect x={w / 2 - 60} y={312} width={40} height={GROUND - 1060 - 312 + 30} fill="#5b6672" stroke={INK} strokeWidth={7} />
    </g>
  );
};

/** Shredded strips: a stream from (x, y) between a and b, landing on a heap at (hx, ground) that grows with pile 0..1. */
export const Strips: React.FC<{t: number; a: number; b: number; x: number; y: number; hx: number; ground?: number; pile: number; brown?: number}> = ({t, a, b, x, y, hx, ground = GROUND, pile, brown = 0}) => {
  const col = (i: number) => mixHex(['#9fc98f', '#cfe0bf', '#7fae73'][i % 3], ['#6b4a2b', '#7d5634', '#5a3d22'][i % 3], brown);
  const H = 150 * pile, W = 200 + 140 * pile;
  return (
    <g>
      {pile > 0.01 && <g>
        <path d={`M${hx - W / 2} ${ground} Q${hx - W / 4} ${ground - H * 1.1} ${hx} ${ground - H} Q${hx + W / 4} ${ground - H * 1.1} ${hx + W / 2} ${ground}Z`} fill={mixHex('#a9cf9c', '#6b4a2b', brown)} stroke={INK} strokeWidth={8} />
        {Array.from({length: 22}).map((_, i) => { const u = rnd('sp' + i, -0.42, 0.42), v = rnd('sv' + i, 0.1, 0.85);
          return <rect key={i} x={hx + u * W - 18} y={ground - v * H * (1 - Math.abs(u) * 1.4) - 3} width={36} height={7} fill={col(i)} stroke={INK} strokeWidth={2.5} transform={`rotate(${rnd('sr' + i, -40, 40)} ${hx + u * W} ${ground - v * H})`} />; })}
      </g>}
      {t > a && t < b + 0.8 && Array.from({length: 26}).map((_, i) => {
        const t0 = a + ((b - a) * i) / 26, u = t - t0; if (u < 0 || u > 0.8) return null;
        const px = x + u * rnd('sx' + i, 120, 260), py = y + u * 160 + 0.5 * 1800 * u * u; if (py > ground - H * 0.6) return null;
        return <rect key={'f' + i} x={-24} y={-4} width={48} height={8} fill={col(i)} stroke={INK} strokeWidth={2.5} transform={`translate(${px + (hx - x) * Math.min(1, u * 1.2) * 0.6} ${py}) rotate(${u * 600 + i * 37})`} />;
      })}
    </g>
  );
};

/** POV hud at the top: a life bar in years and a hands counter. age and hands are the values to show; bump 0..1 swells the hands counter. */
export const LifeHud: React.FC<{age: number; max: number; hands: number; bump?: number; o?: number; title?: string}> = ({age, max, hands, bump = 0, o = 1, title = 'LIFE'}) => {
  if (o <= 0.01) return null;
  const u = clamp(age / max), col = u < 0.6 ? C.green : u < 0.85 ? C.yel : C.red;
  return (
    <g opacity={o}>
      <rect x={40} y={52} width={1000} height={132} rx={30} fill="#13221b" fillOpacity={0.86} stroke={INK} strokeWidth={8} />
      <Txt x={78} y={104} size={34} fill="#bfe6b8" anchor="start" weight={800}>{title}</Txt>
      <rect x={78} y={122} width={560} height={40} rx={20} fill="#2c3b33" stroke="#0b130f" strokeWidth={5} />
      <rect x={84} y={128} width={Math.max(28, 548 * u)} height={28} rx={14} fill={col} />
      <Txt x={634} y={106} size={36} fill="#fff" anchor="end" weight={800}>{`${age.toFixed(1)} / ${max} yrs`}</Txt>
      <line x1={680} y1={72} x2={680} y2={164} stroke="#3d5246" strokeWidth={5} />
      <Txt x={850} y={104} size={30} fill="#bfe6b8" weight={800}>HANDS</Txt>
      <Txt x={850} y={162} size={58 * (1 + 0.25 * bump)} fill={C.yel} stroke={INK} sw={8} weight={800}>{String(hands)}</Txt>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------------------------
/** Currency press hall. Content area: light table x 120-960, y 220-720 (children drawn on it). run 0..1 runs the machinery. */
export const PrintWorks: React.FC<{t: number; run?: number; children?: React.ReactNode}> = ({t, run = 1, children}) => {
  const turn = t * 140 * run;
  const belt = (t * 260 * run) % 260;
  return (
    <g strokeLinejoin="round">
      <defs><linearGradient id="pwWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#173a33" /><stop offset="1" stopColor="#2c6656" /></linearGradient>
        <radialGradient id="pwLamp"><stop offset="0" stopColor="#fff6d0" stopOpacity="0.5" /><stop offset="1" stopColor="#fff6d0" stopOpacity="0" /></radialGradient></defs>
      <rect width={1080} height={1920} fill="url(#pwWall)" />
      {/* wall panels with rivets */}
      {Array.from({length: 6}).map((_, i) => <g key={i}><line x1={i * 216} y1={0} x2={i * 216} y2={GROUND} stroke="#123029" strokeWidth={6} />
        {Array.from({length: 12}).map((_, j) => <circle key={j} cx={i * 216 + 14} cy={40 + j * 112} r={5} fill="#3f7c69" />)}</g>)}
      {/* lamps */}
      {[180, 540, 900].map((x, i) => { const sway = 4 * Math.sin(t * 1.4 + i); return (
        <g key={x} transform={`rotate(${sway} ${x} 0)`}>
          <line x1={x} y1={0} x2={x} y2={70} stroke={INK} strokeWidth={6} />
          <ellipse cx={x} cy={150} rx={190} ry={120} fill="url(#pwLamp)" />
          <path d={`M${x - 60} 108 Q${x} 58 ${x + 60} 108Z`} fill="#e8d36a" stroke={INK} strokeWidth={7} />
        </g>
      ); })}
      {/* light table (content area x 120-960, y 220-720) */}
      <rect x={96} y={196} width={888} height={548} rx={18} fill="#46525c" stroke={INK} strokeWidth={10} />
      <rect x={120} y={220} width={840} height={500} rx={6} fill="#f4f8ec" stroke={INK} strokeWidth={5} />
      {Array.from({length: 7}).map((_, i) => <line key={i} x1={120 + i * 140} y1={222} x2={120 + i * 140} y2={718} stroke="#e1ead4" strokeWidth={3} />)}
      {children}
      {/* the press behind the floor: side frames, turning cylinders, ink fountain */}
      <rect x={30} y={780} width={1020} height={540} rx={20} fill="#355a4f" stroke={INK} strokeWidth={9} />
      <rect x={60} y={760} width={150} height={560} rx={14} fill="#5d6b72" stroke={INK} strokeWidth={8} />
      <rect x={870} y={760} width={150} height={560} rx={14} fill="#5d6b72" stroke={INK} strokeWidth={8} />
      {[[330, 920, 110], [750, 920, 110], [540, 1110, 130]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle r={r} fill="#a7b2bb" stroke={INK} strokeWidth={9} />
          <circle r={r - 26} fill="#c8d0d6" stroke="#6d7783" strokeWidth={4} />
          <g transform={`rotate(${(i % 2 ? -1 : 1) * turn})`}>{[0, 60, 120, 180, 240, 300].map((a) => <line key={a} x1={0} y1={0} x2={0} y2={-(r - 30)} stroke="#6d7783" strokeWidth={12} strokeLinecap="round" transform={`rotate(${a})`} />)}</g>
          <circle r={22} fill="#5d6b72" stroke={INK} strokeWidth={6} />
        </g>
      ))}
      <path d="M230 1010 Q540 980 850 1010" stroke="#3f8a55" strokeWidth={22} fill="none" />
      {/* amber beacon on the right frame */}
      <g transform="translate(945 730)">
        <rect x={-30} y={-6} width={60} height={30} rx={6} fill="#5d6b72" stroke={INK} strokeWidth={6} />
        <path d="M-24 -6 Q-24 -56 0 -56 Q24 -56 24 -6Z" fill="#ffb02e" stroke={INK} strokeWidth={6} />
        <g opacity={0.45 * run}><path d={`M0 -32 L${Math.cos(t * 5) * 260} ${-32 + Math.sin(t * 5) * 60} L${Math.cos(t * 5 + 0.3) * 260} ${-32 + Math.sin(t * 5 + 0.3) * 60}Z`} fill="#ffd36b" /></g>
      </g>
      {/* gauges */}
      {[135, 945].map((x, i) => <g key={x} transform={`translate(${x} 900)`}><circle r={38} fill="#fff" stroke={INK} strokeWidth={6} /><line x1={0} y1={0} x2={0} y2={-28} stroke={C.red} strokeWidth={6} strokeLinecap="round" transform={`rotate(${-60 + 120 * (0.5 + 0.45 * Math.sin(t * (2 + i) * run))})`} /></g>)}
      {/* delivery belt at floor level with sheets riding it */}
      <rect x={0} y={1296} width={1080} height={70} fill="#2f3a40" stroke={INK} strokeWidth={8} />
      {Array.from({length: 6}).map((_, i) => <rect key={i} x={-260 + i * 260 + belt} y={1300} width={190} height={22} rx={3} fill="#e6efd9" stroke={INK} strokeWidth={4} />)}
      {Array.from({length: 12}).map((_, i) => <circle key={i} cx={(i * 96 + belt * 0.4) % 1152 - 30} cy={1350} r={12} fill="#7d8792" stroke={INK} strokeWidth={4} />)}
      {/* floor */}
      <rect y={GROUND} width={1080} height={520} fill="#4c5a52" />
      {Array.from({length: 7}).map((_, i) => <line key={i} x1={0} y1={GROUND + 40 + i * i * 11} x2={1080} y2={GROUND + 40 + i * i * 11} stroke="#3d4942" strokeWidth={5} />)}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <path key={i} d={`M${i * 140 - 40} ${GROUND + 6} l40 0 l-24 26 l-40 0Z`} fill={C.yel} opacity={0.85} />)}
      <line x1={0} y1={GROUND} x2={1080} y2={GROUND} stroke={INK} strokeWidth={9} />
    </g>
  );
};
