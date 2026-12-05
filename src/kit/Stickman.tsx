import React from 'react';
import {clamp, Pose, rnd} from './anim';
import {Caligae, HeadWear, Outfit, Sleeve, Torso, TrouserLeg} from './outfits';

export const INK = '#1b1b1f';
const L1 = 78, BODY = 140, HR = 66;
type Pt = [number, number];
/** Which way a leg bends and its foot points: -1 left, +1 right. Standing (kn = 0) the legs bow outwards; kn = 1 turns both to the right
 *  (running, lying), kn = -1 both to the left. It is a smooth value, so legs never snap from one side to the other. */
export const legDir = (p: Pose, side: number) => { const kn = p.kn ?? 0; return side + (Math.sign(kn) - side) * Math.min(1, Math.abs(kn)); };

/** Joint positions in the character's own space: feet on y=0, up is negative. */
/** boil = hand-drawn line jitter in px (0 = steady lines, the default; 1.3 gives a sketchy wobble) */
export function rig(p: Pose, t: number, boil = 0) {
  const D = (a: number, l: number): Pt => [Math.sin(a) * l, Math.cos(a) * l];
  const neck: Pt = [Math.sin(p.lean) * BODY, -Math.cos(p.lean) * BODY];
  const sh: Pt = [neck[0] * 0.9, neck[1] * 0.9];
  const hd: Pt = [neck[0] + Math.sin(p.lean + p.tilt) * (HR + 2), neck[1] - Math.cos(p.lean + p.tilt) * (HR + 2)];
  const arm = (a1: number, a2: number): [Pt, Pt] => { const e: Pt = [sh[0] + D(a1, L1)[0], sh[1] + D(a1, L1)[1]]; return [e, [e[0] + D(a2, L1)[0], e[1] + D(a2, L1)[1]]]; };
  const [ae, ah] = arm(p.a1, p.a2), [be, bh] = arm(p.b1, p.b2);
  const leg = (fx: number, fy: number, side: number): [Pt, Pt] => {
    const d = Math.hypot(fx, fy), d2 = clamp(d, 20, 2 * L1 - 0.5);
    if (d > 0) { fx = (fx * d2) / d; fy = (fy * d2) / d; }
    const base = Math.atan2(fy, fx), a = Math.acos(d2 / (2 * L1));
    const kd = legDir(p, side);
    const ang = base - a * kd * 0.999;
    return [[Math.cos(ang) * L1, Math.sin(ang) * L1], [fx, fy]];
  };
  const [lk, lf] = leg(p.lfx, p.lfy, -1), [rk, rf] = leg(p.rfx, p.rfy, 1);
  const cr = Math.cos(p.rot), sr = Math.sin(p.rot);
  const fr = Math.floor(t * 12); // line boil at 12 fps
  const W = (pt: Pt, name: string, k = 1): Pt => { const j = boil * k; return [pt[0] * cr - pt[1] * sr + (j ? rnd(name + 'x' + fr, -j, j) : 0), -p.hy + pt[0] * sr + pt[1] * cr + (j ? rnd(name + 'y' + fr, -j, j) : 0)]; };
  return {hip: W([0, 0], 'hip'), neck: W(neck, 'nk'), sh: W(sh, 'sh'), head: W(hd, 'hd', 0.5), ae: W(ae, 'ae'), ah: W(ah, 'ah'), be: W(be, 'be'), bh: W(bh, 'bh'),
    lk: W(lk, 'lk'), lf: W(lf, 'lf'), rk: W(rk, 'rk'), rf: W(rf, 'rf'), ang: p.rot + p.lean + p.tilt};
}

const noodle = (a: Pt, m: Pt, b: Pt) => `M${a[0]} ${a[1]} Q${2 * m[0] - 0.5 * (a[0] + b[0])} ${2 * m[1] - 0.5 * (a[1] + b[1])} ${b[0]} ${b[1]}`;
const deg = (r: number) => (r * 180) / Math.PI;

export const Face: React.FC<{p: Pose; mouth: number}> = ({p, mouth}) => {
  const fx = p.face * 19 + p.lx * 5, fy = 3 + p.ly * 6;
  const mo = clamp(Math.max(p.mo, p.xe > 0.5 ? 0 : mouth * 0.95));
  const mx = fx, my = fy + 25;
  const mw = 12 + 6 * mo, mh = 4 + 18 * mo;
  return (
    <g>
      <ellipse cx={fx - 34} cy={fy + 17} rx={11} ry={7} fill="#ff9aa6" opacity={0.8} />
      <ellipse cx={fx + 34} cy={fy + 17} rx={11} ry={7} fill="#ff9aa6" opacity={0.8} />
      {[-1, 1].map((s) => {
        const ex = fx + s * 22, ey = fy - 10;
        const eo = s === 1 && p.wink > 0.5 ? 0.05 : p.eo;
        const big = Math.min(eo, 1.8);
        return (
          <g key={s}>
            {p.xe > 0.5 ? (
              <path d={`M${ex - 9} ${ey - 9}L${ex + 9} ${ey + 9}M${ex - 9} ${ey + 9}L${ex + 9} ${ey - 9}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
            ) : eo < 0.3 ? (
              <path d={`M${ex - 10} ${ey} Q${ex} ${ey + 8} ${ex + 10} ${ey}`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />
            ) : (
              <>
                <ellipse cx={ex} cy={ey} rx={8.5 * (1 + 0.25 * (big - 1))} ry={12.5 * big} fill={INK} />
                <circle cx={ex + 3 + p.lx * 1.5} cy={ey - 12.5 * big * 0.4 + p.ly * 2} r={3.6} fill="#fff" />
              </>
            )}
            {Math.abs(p.brow) > 0.3 && (
              <line x1={ex - 11} y1={ey - 12.5 * Math.max(1, big) - 10 + (p.brow < 0 ? 5 * p.brow * s : -3)} x2={ex + 11} y2={ey - 12.5 * Math.max(1, big) - 10 - (p.brow < 0 ? 5 * p.brow * s : 3)}
                stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
            )}
          </g>
        );
      })}
      {mo > 0.12 ? (
        <g>
          <clipPath id="mouthclip"><ellipse cx={mx} cy={my + mh * 0.3} rx={mw} ry={mh * 0.7} /></clipPath>
          <ellipse cx={mx} cy={my + mh * 0.3} rx={mw} ry={mh * 0.7} fill={INK} />
          <ellipse cx={mx} cy={my + mh * 1.0} rx={mw * 0.75} ry={mh * 0.5} fill="#f0646e" clipPath="url(#mouthclip)" />
        </g>
      ) : (
        <path d={`M${mx - 12} ${my} Q${mx} ${my + 10 * p.smile} ${mx + 12} ${my}`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />
      )}
    </g>
  );
};

/** Signature hat: royal blue with a gold band. Sits on the head, hops up a little when he is startled. */
export const Hat: React.FC<{lift?: number}> = ({lift = 0}) => (
  <g transform={`translate(6 ${-HR + 16 - lift}) rotate(${-9 - lift * 0.25})`} stroke={INK} strokeLinejoin="round">
    <path d="M-42 0 L-37 -66 Q0 -76 37 -66 L42 0Z" fill="#2447d6" strokeWidth={8} />
    <path d="M-41.4 -8 L-39.6 -30 Q0 -22 39.6 -30 L41.4 -8 Q0 0 -41.4 -8Z" fill="#f5c236" strokeWidth={5} />
    <path d="M-27 -58 Q-30 -44 -30 -36" stroke="#6f8bf2" strokeWidth={6} fill="none" strokeLinecap="round" />
    <ellipse cy={0} rx={64} ry={13} fill="#2447d6" strokeWidth={8} />
  </g>
);

export const BowTie: React.FC = () => (
  <g stroke={INK} strokeWidth={5} strokeLinejoin="round" fill="#e23e3e">
    <path d="M0 0L-24 -14L-24 14Z" /><path d="M0 0L24 -14L24 14Z" /><circle r={6.5} strokeWidth={4} />
  </g>
);

/** The channel character. x = where the feet are, ground = floor y, scale = size. handA / handB are things held in the back / front hand.
 *  back: seen from behind (added by backrooms-loop): no face and no bow tie; when he turns his head (`face` towards -1 or 1) the edge of his face
 *  comes round the side of his head, clipped to it, so a head turn reads from behind. */
export const Stickman: React.FC<{p: Pose; t: number; ground: number; scale?: number; mouth?: number; handA?: React.ReactNode; handB?: React.ReactNode; handBUp?: React.ReactNode; shadow?: boolean; hat?: boolean; boil?: number; outfit?: Outfit; back?: boolean}> = ({p, t, ground, scale = 1.55, mouth = 0, handA, handB, handBUp, shadow = true, hat = true, boil = 0, outfit, back = false}) => {
  // in costume (playing a real person, see outfits.tsx) the host's own hat and bow tie come off
  if (outfit) hat = false;
  const R = rig(p, t, boil);
  const st = {stroke: INK, strokeWidth: 15, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const lying = p.rot < -0.5;
  const lift = clamp(1 - (p.hy - 150) / 200, 0.4, 1);
  const cr = Math.cos(p.rot), sr = Math.sin(p.rot);
  const fore = (e: Pt, h: Pt) => deg(Math.atan2(h[1] - e[1], h[0] - e[0]));
  const sq = 1 + p.sq;
  return (
    <g transform={`translate(${p.px} ${ground}) scale(${scale})`}>
      {shadow && <ellipse cx={lying ? -95 : 0} cy={4} rx={lying ? 190 : 92 * lift} ry={13} fill="#000" opacity={0.13} />}
      <path d={noodle(R.sh, R.ae, R.ah)} {...st} />
      {outfit && <Sleeve o={outfit} sh={R.sh} el={R.ae} hand={R.ah} />}
      <circle cx={R.ah[0]} cy={R.ah[1]} r={outfit?.gloves ? 12 : 10.5} fill={outfit?.gloves ?? INK} stroke={INK} strokeWidth={outfit?.gloves ? 4 : 0} />
      {handA && <g transform={`translate(${R.ah[0]} ${R.ah[1]})`}>{handA}</g>}
      {([['lk', 'lf', -1], ['rk', 'rf', 1]] as const).map(([k, f, side]) => { const fd = 25 * legDir(p, side); return (
        <g key={k}>
          {outfit?.pants ? <TrouserLeg o={outfit} d={noodle(R.hip, R[k], R[f])} /> : <path d={noodle(R.hip, R[k], R[f])} {...st} />}
          <line x1={R[f][0]} y1={R[f][1]} x2={R[f][0] + fd * cr} y2={R[f][1] + fd * sr} {...st} stroke={outfit?.shoes ?? INK} />
          {outfit?.caligae && <Caligae k={R[k]} f={R[f]} color={outfit.shoes} />}
        </g>
      ); })}
      <line x1={R.hip[0]} y1={R.hip[1]} x2={R.neck[0]} y2={R.neck[1]} {...st} />
      {outfit && <Torso o={outfit} hip={R.hip} neck={R.neck} />}
      <g transform={`translate(${R.head[0]} ${R.head[1]}) rotate(${deg(R.ang)}) scale(${1 / sq} ${sq})`}>
        <circle r={HR} fill="#fff" stroke={INK} strokeWidth={12} />
        {back ? (
          <g clipPath="url(#stkBackHead)">
            <clipPath id="stkBackHead"><circle r={HR - 5} /></clipPath>
            <Face p={{...p, lx: 0, face: ((p.face >= 0 ? 1 : -1) * (110 - 60 * clamp((Math.abs(p.face) - 0.3) / 0.6))) / 19}} mouth={mouth} />
          </g>
        ) : <Face p={p} mouth={mouth} />}
        {hat && <Hat lift={Math.max(0, p.eo - 1.45) * 70} />}
        {outfit && <HeadWear o={outfit} face={p.face} mouth={mouth} />}
      </g>
      {!outfit && !back && <g transform={`translate(${R.neck[0]} ${R.neck[1] + 4}) rotate(${deg(p.rot + p.lean)})`}><BowTie /></g>}
      {handB && <g transform={`translate(${R.bh[0]} ${R.bh[1]}) rotate(${fore(R.be, R.bh)})`}>{handB}</g>}
      {handBUp && <g transform={`translate(${R.bh[0]} ${R.bh[1]})`}>{handBUp}</g>}
      <path d={noodle(R.sh, R.be, R.bh)} {...st} />
      {outfit && <Sleeve o={outfit} sh={R.sh} el={R.be} hand={R.bh} />}
      <circle cx={R.bh[0]} cy={R.bh[1]} r={outfit?.gloves ? 12 : 10.5} fill={outfit?.gloves ?? INK} stroke={INK} strokeWidth={outfit?.gloves ? 4 : 0} />
    </g>
  );
};
