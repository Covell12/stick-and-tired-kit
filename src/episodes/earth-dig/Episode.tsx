import React from 'react';
import {clamp, cues, lerp, Pose, REST, seg, STAND, Timing, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {rig, Stickman, INK} from '../../kit/Stickman';
import {GROUND} from '../../kit/backgrounds';
import {DepthMark, DKey, viewAt} from '../../kit/depth';
import {CMB, Compass, DigCounter, EarthColumn, EarthSlice, FarSea, ICB, KOLA_KM, layerAt, MOHO, R_EARTH, SeaFront, Shovel, SunBall, tempAt, THROUGH} from '../../kit/earth';
import {C, Dust, Float, Particles, Pill, Pop, slam, Txt, Zzz} from '../../kit/props';
import {Outro, SfxCue, Short} from '../../kit/Short';
import timingJson from './timing.json';

// Format: list (GUIDE 2b), one continuous journey with a live counter, the shape of deep-countdown. Look: full-colour ink cross-section of
// the Earth that heats up as he digs (brown crust, dark red mantle, orange liquid outer core, white-hot inner core), a true-scale cutaway of
// the whole planet in space at the centre, then bright open sea on the far side. New set: EarthColumn + EarthSlice + FarSea (src/kit/earth.tsx).
// Opening: no run-in (Dec 3 brief from the channel numbers): frame 1 is already the hook, the host digging fast with the counters running.
// Ending: the usual lie-down outro; the last line ("then dig back home") loops back into frame 1.
const tm = timingJson as Timing;
const q = cues(tm);
const Y = 1300;            // the dig front (his feet) sits here on screen; the counter shows the distance at this line
const HX = 330;            // the host and the shaft
const BORE_X = 880;        // the Kola borehole, to the right of his shaft

// ---------- cues ----------
const tCrust = q.w('s2', 'crust'), tThirty = q.w('s2', 'thirty');
const tKola = q.w('s3', 'twelve') + 0.1, tGave = q.w('s3', 'gave');
const tMoho = q.w('s4', 'moho'), tLine = q.w('s4', 'line');
const tMantle = q.w('s5', 'mantle'), tSolid = q.w('s5', 'solid'), tNails = q.w('s5', 'fingernails');
const tS6 = q.s('s6'), tWhile = q.w('s6', 'while');
const tOuter = q.w('s7', 'outer') + 0.05, tIron = q.w('s7', 'iron'), tMag = q.w('s7', 'magnetic');
const tInner = q.w('s8', 'inner') + 0.08, tAgain = q.w('s8', 'again'), tHot = q.w('s8', 'hot'), tSun = q.w('s8', 'suns');
const tCentre = tHot - 0.05;
const cutG = q.w('s9', 'take') - 0.1, tMinutes = q.w('s9', 'minutes');
const tChina = q.w('s11', 'china'), tBut = q.w('s11', 'but'), tUS = q.w('s11', 'us');
const cutS = q.w('s11', 'you') - 0.12, tOut = q.w('s11', 'out'), tIndian = q.w('s11', 'indian');
const tS12 = q.s('s12'), tLie = q.w('s12', 'lie');
const cutEnd = q.e('s12') + 0.25, tAsleep = cutEnd + 0.25 + 0.38;

// ---------- camera through the Earth: [time, km at Y, px per km] (log space; widths are free, depths are true) ----------
const VIEW: DKey[] = [
  [0, 0.004, 90000], [q.e('s1') + 0.1, 1.4, 360, 'lin'], [tThirty, 6, 120, 'lin'],
  [tKola, KOLA_KM, 80], [tGave, 12.9, 80, 'lin'],
  [tMoho, MOHO, 36], [q.e('s4') + 0.1, 31.5, 36, 'lin'],
  [tNails - 0.25, 400, 4], [q.e('s5') + 0.1, 430, 4, 'lin'],
  [tWhile, 2600, 0.62], [q.s('s7'), 2700, 0.62, 'lin'],
  [tOuter, CMB, 0.6, 'out'], [q.e('s7'), 3700, 0.5, 'lin'],
  [tInner, ICB, 0.3], [tAgain + 0.2, 5300, 0.3, 'lin'], [tCentre, R_EARTH, 0.24],
];
const view = (t: number) => viewAt(t, VIEW, Y);
const FPS = 30, NF = Math.ceil(tm.duration * FPS) + 2;
const SPEED: number[] = [], SCROLL: number[] = [];
for (let i = 0, s = 0; i < NF; i++) { const t = i / FPS, a = view(t - 0.02), b = view(t + 0.02), sp = b.k * (b.D - a.D) / 0.04; SPEED.push(sp); s += sp / FPS; SCROLL.push(s); }
const at = (arr: number[], t: number) => arr[clamp(Math.round(t * FPS), 0, NF - 1)];
const ARR = [tKola, tMoho, tOuter, tInner, tCentre];
const bump = (t: number) => ARR.reduce((b, a) => Math.max(b, t >= a ? 1 - seg(t, a, a + 0.35) : 0), 0);

// ---------- what he is doing: dig (shovel strokes), swim (liquid outer core), float (the centre) ----------
const win = (t: number, a: number, b: number, r = 0.15) => seg(t, a - r, a) * (1 - seg(t, b, b + r));
const RATE = 2.4;    // strokes a second
const digAmt = (t: number) => Math.max(win(t, -1, tKola - 0.05), win(t, tGave + 0.1, tMoho - 0.1), win(t, tMoho + 0.35, tNails - 0.15), win(t, tS6 + 0.1, tWhile - 0.1), win(t, tWhile + 0.4, tOuter - 0.1), win(t, tAgain, tCentre - 0.1));
const swimAmt = (t: number) => win(t, tOuter + 0.25, tInner - 0.1);
const digPose = (t: number): Pose => {
  const u = ((t * RATE) % 1 + 1) % 1;
  // plunge (0 to .35), lever (.35 to .5), throw over the shoulder (.5 to .8), back (.8 to 1)
  const K: [number, number, number, number, number][] = [[0, 2.1, 2.5, -0.05, 142], [0.33, 0.5, 0.2, 0.3, 120], [0.48, 0.65, 0.95, 0.22, 124], [0.78, 2.35, 2.75, -0.12, 144], [1, 2.1, 2.5, -0.05, 142]];
  let i = 0; while (u > K[i + 1][0]) i++;
  const [u0, b10, b20, l0, h0] = K[i], [u1, b11, b21, l1, h1] = K[i + 1], e = (1 - Math.cos(Math.PI * (u - u0) / (u1 - u0))) / 2;
  const b1 = lerp(b10, b11, e), b2 = lerp(b20, b21, e), lean = lerp(l0, l1, e), hy = lerp(h0, h1, e);
  return {b1, b2, a1: b1 * 0.75 - 0.15, a2: b2 * 0.8 + 0.2, lean, hy, lfy: 142 - (142 - hy) * 0.15, rfy: 142 - (142 - hy) * 0.15, lfx: -40, rfx: 40, face: 0.55, ly: 0.7, tilt: 0.08};
};
const strokeTimes = (a: number, b: number) => { const out: number[] = []; for (let k = Math.ceil(a * RATE - 0.33); (k + 0.33) / RATE < b; k++) out.push((k + 0.33) / RATE); return out; };
const throwTimes = (a: number, b: number) => strokeTimes(a, b).map((x) => x + 0.42 / RATE);
const swimPose = (t: number): Pose => {
  const w = Math.sin(t * 7);
  return {b1: 1.4 + 0.7 * w, b2: 1.9 + 0.7 * w, a1: -1.2 + 0.6 * w, a2: -1.6 + 0.6 * w, lean: 0.12, lfx: -30 + 22 * w, rfx: 30 - 22 * w, lfy: 128 + 14 * w, rfy: 128 - 14 * w, hy: 142, eo: 1.25, face: 0.5};
};

// ---------- performance (the base poses; the dig and swim cycles are blended on top in the render) ----------
const P = new Tracks();
P.K(0, {px: HX, ...STAND, eo: 1.1, mo: 0, brow: -1, face: 0.55}, 'lin');
// Kola: stops, looks over at the old borehole, little salute, back to work
P.H(tKola - 0.1); P.K(tKola + 0.2, {...REST, ...STAND, ...POSE.lookRight, eo: 1.3}); act.leanIn(P, tKola + 0.35, 1);
P.K(tGave - 0.15, {...STAND, b1: 2.5, b2: 3.2, tilt: 0.12, eo: 0.9, brow: 0, face: 0.8});
// Moho: lands on the line with a stomp
P.H(tMoho - 0.12); act.stomp(P, tMoho - 0.27); P.K(tMoho + 0.3, {...POSE.lookCam, brow: 0, eo: 1});
// mantle: stops digging, looks at his fingernails
P.H(tNails - 0.2); P.K(tNails + 0.1, {...STAND, b1: 0.35, b2: 0.15, a1: -0.9, a2: -2.75, tilt: 0.15, face: -0.35, lx: -1, ly: 0.4, eo: 1.2, brow: -1}); P.K(tNails + 0.6, {a2: -2.55, tilt: 0.22, eo: 0.9}, 'io'); P.H(q.e('s5'));
P.K(tS6 + 0.2, {...STAND, ...REST, ...POSE.neutralFace, brow: -1, face: 0.55});
// "so I'm here a while": stops, slumps, sighs
P.H(tWhile - 0.15); act.slump(P, tWhile - 0.1); P.K(tWhile + 0.4, {...STAND, ...POSE.weary, ...POSE.lookCam});
// outer core: drops into the liquid, eyes wide
P.H(tOuter - 0.1); P.K(tOuter + 0.1, {...POSE.shock, hy: 160, lfy: 140, rfy: 140}); P.K(tOuter + 0.5, {...POSE.neutralFace, eo: 1.3, mo: 0.2, brow: 1}, 'io');
// magnetic field: holds the compass up (back hand), stares at it
P.H(tMag - 0.25); P.K(tMag + 0.05, {a1: -1.0, a2: -2.7, face: -0.4, lx: -1, ly: -0.6, eo: 1.6});
// inner core: CLANG, lands on solid metal
P.H(tInner - 0.08); P.K(tInner + 0.05, {...STAND, hy: 112, lfy: 112, rfy: 112, a1: -1.3, a2: -1.6, b1: 1.3, b2: 1.6, eo: 1.7, mo: 0.7, brow: 1, face: 0.4, lx: 0, ly: 0}, 'in');
P.K(tInner + 0.35, {...STAND, ...REST, eo: 1.2, mo: 0, brow: -1});
// the centre: floats, weightless, slowly turning head over heels
P.H(tCentre); P.K(tCentre + 0.5, {px: 430, ...REST, a1: -1.9, a2: -2.2, b1: 1.9, b2: 2.2, lfx: -50, lfy: 120, rfx: 50, rfy: 132, eo: 1.5, mo: 0.4, face: 0.2, smile: 1.4}, 'io');
P.H(cutG);
// the far side: pops out of the sea, spits water, looks around, gives up
P.K(cutS + 0.01, {...STAND, ...REST, ...POSE.neutralFace, px: 430, face: 0.3, rot: 0}, 'lin');
P.H(tOut - 0.05); act.shock(P, tOut, {face: 0.2}); act.spitTake(P, tOut + 0.5); P.K(tOut + 0.85, {...STAND, ...REST, eo: 1.2, mo: 0, brow: 0, tilt: 0, lean: 0, face: 0.4});
act.lookAround(P, tOut + 0.9, 1);
P.H(tS12 + 0.1); P.K(tS12 + 0.35, {...POSE.weary, ...POSE.lookCam}); act.slump(P, tLie); P.H(cutEnd);
P.K(cutEnd + 0.01, {...STAND, ...POSE.weary, px: 640, face: 0, rot: 0, hy: 142}, 'lin');
act.sleep(P, cutEnd + 0.25, 640);

// ---------- camera, shake, sound ----------
/** keyed camera plus a slow float while he digs (the counter at the top must stay whole: no punch-ins in the dig) */
class FloatCam extends Tracks { pose(t: number) { const c = super.pose(t), k = t < cutG ? 1 : 0; return {...c, cy: c.cy + 12 * k * Math.sin(t * 2.1), cx: c.cx + 8 * k * Math.sin(t * 1.5 + 1)}; } }
const CAM = new FloatCam({z: 1, cx: 540, cy: 960});
CAM.H(cutG + 0.01).K(cutG + 0.02, {z: 1, cx: 540, cy: 960}, 'lin').K(tMinutes, {z: 1.04, cx: 540, cy: 1000}, 'io').H(tBut - 0.02).K(tBut + 0.12, {z: 1.08, cx: 560, cy: 1000}, 'out')
  .H(cutS - 0.02).K(cutS, {z: 1, cx: 540, cy: 960}, 'lin').H(tOut + 0.45).K(tOut + 0.6, {z: 1.12, cx: 480, cy: 900}, 'out').H(tOut + 1.2).K(tOut + 1.6, {z: 1.02, cx: 540, cy: 960}, 'io')
  .H(cutEnd - 0.02).K(cutEnd, {z: 1, cx: 540, cy: 960}, 'lin');
const IMPACTS: [number, number][] = [[tKola, 6], [tMoho, 12], [tOuter, 20], [tInner, 26], [tAgain + 0.1, 10], [tBut + 0.05, 12], [tOut, 18], [tAsleep, 12]];
const DIG_HITS = [[-1, tKola - 0.05], [tGave + 0.1, tMoho - 0.1], [tMoho + 0.35, tNails - 0.15], [tS6 + 0.1, tWhile - 0.1], [tWhile + 0.4, tOuter - 0.1]].flatMap(([a, b]) => strokeTimes(Math.max(0, a), b));
const CORE_HITS = strokeTimes(tAgain, tCentre - 0.1);
const SFX: SfxCue[] = [
  ...DIG_HITS.map((x, i): SfxCue => [`lib/impact/impact_mining_00${i % 5}.ogg`, x, x < 4 ? 0.32 : 0.2]),
  ...CORE_HITS.map((x, i): SfxCue => [`lib/impact/impact_metal_light_00${i % 5}.ogg`, x, 0.3]),
  ['pop', tCrust, 0.3], ['pop', tThirty + 0.1, 0.25],
  ['thud', tKola, 0.35], ['pop', tKola + 0.05, 0.35], ['pop_hi', tGave - 0.1, 0.3],
  ['thud', tMoho, 0.55], ['stamp', tMoho + 0.02, 0.35], ['pop', tLine, 0.3],
  ['whoosh_down', tSolid - 0.3, 0.35], ['pop', tSolid + 0.1, 0.3], ['pop_hi', tNails, 0.35],
  ['whoosh_down', tS6 + 0.1, 0.35], ['sigh', tWhile - 0.05, 0.5],
  ['whoosh_down', q.s('s7') - 0.1, 0.4], ['boom', tOuter, 0.4], ['pop_lo', tOuter + 0.02, 0.5], ['pop', tOuter + 0.25, 0.3], ['pop', tOuter + 0.5, 0.25], ['pop', tIron, 0.3], ['boing', tMag + 0.05, 0.3],
  ['lib/impact/impact_metal_heavy_002.ogg', tInner, 0.7], ['lib/impact/impact_bell_heavy_001.ogg', tInner + 0.02, 0.3], ['lib/impact/impact_soft_heavy_000.ogg', tAgain + 0.1, 0.5], ['pop', tAgain + 0.15, 0.3],
  ['whoosh', tCentre - 0.2, 0.3], ['pop', tCentre, 0.35], ['pop_hi', tSun, 0.3],
  ['whoosh_down', cutG + 0.2, 0.35], ['tick', cutG + 0.4, 0.2], ['tick', cutG + 0.7, 0.2], ['tick', cutG + 1.0, 0.2], ['pop', tMinutes + 0.2, 0.35], ['pop', tMinutes + 0.4, 0.3],
  ['pop', tChina, 0.35], ['huh', tChina + 0.2, 0.25], ['stamp', tBut + 0.05, 0.55], ['pop_hi', tUS, 0.3],
  ['boom', tOut, 0.3], ['pop_lo', tOut + 0.02, 0.5], ['spit', tOut + 0.55, 0.45], ['pop', tIndian, 0.35], ['pop', q.e('s11') + 0.1, 0.3],
  ['slide_down', cutEnd + 0.3, 0.25], ['fall', tAsleep, 0.6], ['pop', cutEnd + 0.15], ['pop_hi', cutEnd + 0.33], ['bell', cutEnd + 0.6, 0.22],
];

// ---------- pieces ----------
const Chip: React.FC<{t: number; a: number; b: number; x?: number; y?: number; text: string; fill?: string; seed?: number; size?: number}> = ({t, a, b, x = 540, y = 520, text, fill = '#fff', seed = 0, size = 44}) => (
  <Pop t={t} at={a} out={b} x={x} y={y} rot={-2}><Float t={t} seed={seed}><Pill text={text} size={size} fill={fill} /></Float></Pop>
);
/** world position of the shovel blade for pose p (for dirt and sparks) */
const bladeAt = (p: Pose, t: number, S: number, ground: number) => {
  const R = rig(p, t), dx = R.bh[0] - R.be[0], dy = R.bh[1] - R.be[1], l = Math.hypot(dx, dy) || 1;
  return [p.px + S * (R.bh[0] + (dx / l) * 200), ground + S * (R.bh[1] + (dy / l) * 200)];
};
/** a stop's name in sticker lettering with a pill under it, on the rock right of the shaft */
const StopLabel: React.FC<{t: number; a: number; b: number; lines: string[]; sub?: string; fill: string; seed?: number; x?: number; y?: number; size?: number}> = ({t, a, b, lines, sub, fill, seed = 0, x = 700, y = 860, size = 56}) => (
  <Pop t={t} at={a} out={b} x={x} y={y} rot={-2}><Float t={t} seed={seed}>
    {lines.map((l, i) => <Txt key={i} y={i * size * 1.14} size={size} fill={fill} stroke={INK} sw={18}>{l}</Txt>)}
    {sub && <g transform={`translate(0 ${lines.length * size * 1.14 + 18})`}><Pill text={sub} size={36} fill="#fff" /></g>}
  </Float></Pop>
);
/** magnetic field lines: loops round him that draw themselves in */
const FieldLines: React.FC<{t: number; at: number; x: number; y: number}> = ({t, at, x, y}) => {
  const u = seg(t, at, at + 0.6); if (u <= 0) return null;
  return <g opacity={0.85}>{[0, 1, 2].map((i) => { const w = 260 + i * 120, h = 420 + i * 140, L = 2 * Math.PI * Math.sqrt((w * w + h * h) / 2);
    return <g key={i}>{[-1, 1].map((s) => <ellipse key={s} cx={x + s * w * 0.5} cy={y} rx={w * 0.5} ry={h * 0.5} fill="none" stroke="#d8f0ff" strokeWidth={6} strokeDasharray={`${L * u} ${L}`} strokeDashoffset={-t * 80} opacity={0.7 - i * 0.15} />)}</g>; })}</g>;
};

export const EarthDigEpisode: React.FC = () => (
  <Short tm={tm} voice="earth-dig/vo.wav" music="earth-dig/music.mp3" musicVol={0.12} cam={CAM} impacts={IMPACTS} cuts={[cutG, cutS, cutEnd]} sfx={SFX} drift={0.03}>
    {(t) => {
      const v = view(t), sp = at(SPEED, t), sc = at(SCROLL, t);
      const p = alive(P, t);
      const scene = t < cutG ? 'DIG' : t < cutS ? 'GLOBE' : t < cutEnd ? 'SEA' : 'END';
      const dA = scene === 'DIG' ? digAmt(t) : 0, sA = scene === 'DIG' ? swimAmt(t) : 0;
      if (dA > 0) { const d = digPose(t); for (const k in d) p[k] = lerp(p[k], d[k], dA); }
      if (sA > 0) { const d = swimPose(t); for (const k in d) if (!(t > tMag - 0.25 && (k === 'a1' || k === 'a2'))) p[k] = lerp(p[k], d[k], sA); }
      const floatA = scene === 'DIG' ? seg(t, tCentre, tCentre + 0.5) : 0;
      if (floatA > 0) p.rot = -0.85 * (t - tCentre) * floatA;
      const S = scene === 'DIG' ? 1.3 : scene === 'SEA' ? 1.4 : 1.55;
      const inLiquid = sA > 0.01 || (scene === 'DIG' && t >= tOuter && t < tInner);
      const ground = scene === 'DIG' ? Y + (inLiquid ? 14 * Math.sin(t * 3) - 20 : 0) - 150 * floatA + 20 * floatA * Math.sin(t * 2) : scene === 'SEA' ? 1180 + 255 + lerp(520, 0, seg(t, tOut - 0.12, tOut + 0.12)) + 16 * Math.sin(t * 2.4) : GROUND;
      const L = layerAt(v.D), T = tempAt(v.D);
      const lo = (b: number) => 1 - seg(t, b, b + 0.3);
      // squish under 3.6 million atmospheres (a gag on "again")
      const squish = scene === 'DIG' ? 1 - 0.22 * seg(t, tAgain, tAgain + 0.12) * (1 - seg(t, tAgain + 0.7, tAgain + 1.0)) : 1;
      const glow = clamp((T - 1500) / 4000);
      const throws = scene === 'DIG' ? throwTimes(t - 1.0, t + 0.01).filter((x) => digAmt(x) > 0.5) : [];
      const host = (
        <g transform={`translate(${p.px} ${ground}) scale(${1 + (1 - squish) * 0.6} ${squish}) translate(${-p.px} ${-ground})`}>
          <Stickman p={p} t={t} ground={ground} scale={S} mouth={q.mouth(t)} shadow={scene !== 'DIG' ? scene === 'END' : !inLiquid && floatA < 0.1}
            handB={scene === 'END' ? undefined : <Shovel glow={scene === 'DIG' ? glow : 0} />}
            handA={scene === 'DIG' && t > tMag - 0.25 && t < tInner ? <g transform="scale(0.9)"><Compass spin={(t - tMag) * 14 + 3 * Math.sin(t * 9)} /></g> : undefined} />
        </g>
      );
      return (
        <g>
          {scene === 'DIG' && (
            <g>
              <EarthColumn t={t} v={v} shaftX={HX} shaftW={250} dug={v.D} scroll={sc} speed={sp} bore={{x: BORE_X, bottom: KOLA_KM, o: 1}} />
              {/* the stop lines (their labels are drawn over the host, below) */}
              {[KOLA_KM, MOHO, CMB, ICB, R_EARTH].map((d) => <DepthMark key={d} t={t} v={v} d={d} at={0} x0={480} lineO={d === KOLA_KM ? 1 - seg(t, tMoho - 0.3, tMoho) : 1} />)}
              {/* dirt (or sparks in the inner core) thrown from the blade */}
              {throws.map((x, i) => { const pp = alive(P, x), d = digPose(x), a = digAmt(x); for (const k in d) pp[k] = lerp(pp[k], d[k], a); const [bx, by] = bladeAt(pp, x, S, Y); const lay = layerAt(view(x).D);
                const cols = lay === 'crust' ? ['#8a5a3a', '#6e4a33', '#b07a46'] : lay === 'mantle' ? ['#7a2a1c', '#c24a2a', '#ffcf6e'] : ['#fff6c8', '#ffd36e', '#ffffff'];
                return <Particles key={x} t={t} at={x} x={bx} y={by} n={12} seed={'dirt' + Math.round(x * 100)} colors={cols} spread={[-150, -40]} speed={[420, 900]} grav={1800} life={0.9} size={lay === 'inner' ? 7 : 11} rect={lay !== 'inner'} />; })}
              {CORE_HITS.filter((x) => t >= x && t < x + 0.5).map((x) => { const pp = alive(P, x), d = digPose(x); for (const k in d) pp[k] = d[k]; const [bx, by] = bladeAt(pp, x, S, Y);
                return <Particles key={'s' + x} t={t} at={x} x={bx} y={Math.min(by, Y)} n={14} seed={'spark' + Math.round(x * 100)} colors={['#fff', '#ffe36a', '#ff9a2e']} spread={[-175, -5]} speed={[300, 760]} grav={1200} life={0.5} size={6} rect />; })}
              <Particles t={t} at={tOuter} x={HX} y={Y - 40} n={26} seed="splash" colors={['#ffb53a', '#ffe08a', '#ff8a1e']} spread={[-160, -20]} speed={[500, 1100]} grav={2000} life={0.8} size={16} />
              <Particles t={t} at={tInner} x={HX + 60} y={Y} n={22} seed="clang" colors={['#fff', '#ffe36a']} spread={[-180, 0]} speed={[400, 900]} grav={1500} life={0.6} size={7} rect />
              {t >= tMag && t < tInner + 0.2 && <g opacity={1 - seg(t, tInner - 0.1, tInner + 0.2)}><FieldLines t={t} at={tMag} x={p.px} y={ground - 330} /></g>}
              {host}
              {t > tNails + 0.1 && t < q.e('s5') && (() => { const R = rig(p, t), hx = p.px + S * R.ah[0], hy = ground + S * R.ah[1], k = 0.6 + 0.4 * Math.sin(t * 12);
                return <g transform={`translate(${hx + 26} ${hy - 30}) scale(${k}) rotate(${t * 120})`}><path d="M0 -28 L7 -7 L28 0 L7 7 L0 28 L-7 7 L-28 0 L-7 -7Z" fill="#fff" stroke={INK} strokeWidth={4} /></g>; })()}
              {/* stop labels and layer names, on the rock to the right of the shaft */}
              <StopLabel t={t} a={tKola} b={tMoho - 0.3} lines={['Kola Superdeep', 'Borehole']} sub="12,262 m" fill="#ffb07a" seed={13} x={712} size={50} />
              <StopLabel t={t} a={tMoho} b={tSolid} lines={['Moho']} sub="found in 1909" fill="#ffb070" seed={14} />
              <StopLabel t={t} a={tOuter} b={tInner - 0.1} lines={['outer core']} sub="2,200 km thick" fill="#ffb53a" seed={15} />
              <StopLabel t={t} a={tInner} lines={['inner core']} sub="solid" fill="#ffe36a" seed={16} b={tCentre - 0.35} />
              <StopLabel t={t} a={tCentre} b={cutG + 0.3} lines={['centre of', 'the Earth']} sub="6,371 km" fill="#fff6cf" seed={17} x={760} y={800} />
              <Pop t={t} at={tCrust} out={tKola - 0.2} x={720} y={1190} rot={3}><Float t={t} seed={11}><Pill text="crust" size={60} fill="#c09062" /></Float></Pop>
              <Pop t={t} at={tMantle} out={tS6 + 0.6} x={720} y={1190} rot={-3}><Float t={t} seed={12}><Pill text="mantle" size={60} fill="#e2642f" /></Float></Pop>
            </g>
          )}
          {scene === 'GLOBE' && (() => {
            const cx = 540, cy = 980, r = 370, fu = seg(t, cutG + 0.15, tMinutes + 0.25), fy = cy - r * Math.cos(Math.PI * fu) + (fu >= 1 ? 8 * Math.sin(t * 5) : 0);
            return (
              <g>
                <EarthSlice t={t} cx={cx} cy={cy} r={r} hole={0.5 + 0.5 * fu} labels={1 - seg(t, tChina - 0.3, tChina)} />
                {/* he falls straight through: slow at the ends, fastest at the centre */}
                <g transform={`translate(${cx} ${fy}) rotate(${(t - cutG) * 260})`}><Stickman p={{...p, px: 0, ...REST, a1: -2.2, a2: -2.6, b1: 2.2, b2: 2.6, eo: 1.6, mo: 0.6, rot: 0}} t={t} ground={70} scale={0.36} shadow={false} handB={<Shovel />} /></g>
                <Particles t={t} at={tMinutes + 0.25} x={cx} y={cy + r} n={18} seed="exit" colors={['#bfe6ff', '#fff', '#3b8fe0']} spread={[-160, -20]} speed={[250, 600]} grav={1400} life={0.7} size={9} />
                <g transform="translate(540 330)"><Txt size={140} fill="#fff" stroke={INK} sw={28}>{`${Math.round(38 * Math.min(1, fu * 1.02))} min`}</Txt></g>
                <Chip t={t} a={cutG + 0.3} b={cutS} y={455} text="McGill study, 2015" seed={21} />
                <Pop t={t} at={cutG + 0.45} x={cx + 130} y={cy - r - 30} rot={-3}><g transform={`scale(${1 + 0.25 * (t >= tUS ? 1 - seg(t, tUS, tUS + 0.35) : 0)})`}><Float t={t} seed={22}><Pill text="US" size={50} fill="#5cbd55" /></Float></g></Pop>
                <Pop t={t} at={tChina} x={cx + 210} y={cy + r + 20} rot={3}><Float t={t} seed={23}><Pill text="China" size={52} fill={C.yel} /></Float></Pop>
                {t >= tBut - 0.1 && (() => { const s = slam(t, tBut + 0.05); return <g transform={`translate(${cx + 210} ${cy + r + 4}) scale(${s.s}) rotate(-12)`} opacity={s.o}><path d="M-90 -50 L90 50 M-90 50 L90 -50" stroke={C.red} strokeWidth={14} strokeLinecap="round" opacity={0.9} /></g>; })()}
              </g>
            );
          })()}
          {scene === 'SEA' && <FarSea t={t} wl={1180} />}
          {scene === 'END' && <Outro t={t} at={cutEnd} />}
          {(scene === 'SEA' || scene === 'END') && host}
          {scene === 'SEA' && <g>
            <SeaFront t={t} wl={1180} />
            {t < tOut && Array.from({length: 8}).map((_, i) => { const u = ((t - cutS) * 1.6 + i / 8) % 1; return <circle key={i} cx={430 + 50 * Math.sin(i * 2.3 + t * 3)} cy={1180 + 60 - u * 70} r={8 + 10 * u} fill="#e8f7ff" stroke="#fff" strokeWidth={3} opacity={(1 - u) * seg(t, cutS, cutS + 0.2)} />; })}
            <Particles t={t} at={tOut} x={p.px} y={1170} n={30} seed="seasplash" colors={['#bfe6ff', '#fff', '#5fb6f0']} spread={[-165, -15]} speed={[500, 1200]} grav={2000} life={0.9} size={14} />
            <Particles t={t} at={tOut + 0.62} x={p.px + 60} y={ground - 430} n={16} seed="spit" colors={['#bfe6ff', '#fff']} spread={[-30, 20]} speed={[500, 900]} grav={900} life={0.7} size={9} />
            <DigCounter d={lerp(R_EARTH, THROUGH, seg(t, cutS, tOut))} y={235} bump={t >= tOut ? 1 - seg(t, tOut, tOut + 0.35) : 0} />
            <Chip t={t} a={tIndian} b={cutEnd} y={470} text="Indian Ocean" fill="#7cc7ff" size={56} seed={31} />
            <Chip t={t} a={q.e('s11') + 0.1} b={cutEnd} y={590} text="most land comes out in water" size={40} seed={32} />
          </g>}
          {scene === 'DIG' && <g>
            {/* hook, counters and chips (screen space, drawn over the host) */}
            {t < q.e('s1') + 0.4 && <g opacity={1 - seg(t, q.e('s1') + 0.1, q.e('s1') + 0.4)}>
              <Float t={t} seed={1} amp={5}><Txt x={540} y={475} size={92} fill="#fff" stroke={INK} sw={22} rot={-2}>12,742 km</Txt><Txt x={540} y={560} size={60} fill={C.yel} stroke={INK} sw={18} rot={-2}>to the other side</Txt></Float>
            </g>}
            <DigCounter d={v.D} temp={T} y={220} bump={bump(t)} hot={clamp(T / 6000)} />
            <Chip t={t} a={tThirty} b={tKola + 0.6} y={470} text="under the ocean only 5 km" size={40} seed={2} />
            <Chip t={t} a={tLine} b={tSolid + 0.6} y={470} text="from earthquake waves" seed={3} />
            <Chip t={t} a={tSolid + 0.1} b={tWhile} y={470} text="84% of the Earth" fill="#ffb59a" seed={4} />
            <Chip t={t} a={tNails} b={tWhile + 0.3} y={580} text="2 to 3 cm a year" seed={5} />
            <Chip t={t} a={tIron} b={tInner} y={470} text="liquid iron" fill="#ffb53a" seed={6} />
            <Chip t={t} a={tAgain} b={cutG} y={470} text="3.6 million atmospheres" size={40} seed={7} />
            <Pop t={t} at={tSun} x={540} y={600} rot={-2}><Float t={t} seed={8}><g><Pill text="Sun's surface 5,500 °C" size={38} fill="#ffd84a" /><g transform="translate(-330 -6) scale(0.6)"><SunBall t={t} /></g></g></Float></Pop>
            <Dust t={t} at={tMoho} x={p.px + 80} y={Y} /><Dust t={t} at={tMoho} x={p.px - 80} y={Y} dir={-1} />
          </g>}
          <Dust t={t} at={tAsleep} x={330} y={GROUND} /><Dust t={t} at={tAsleep} x={700} y={GROUND} dir={-1} />
          <Zzz t={t} at={tAsleep + 0.2} x={p.px - 317} y={GROUND - 190} />
        </g>
      );
    }}
  </Short>
);
export const duration = tm.duration;
