import React from 'react';
import {clamp, cues, lerp, Pose, REST, runPose, seg, smooth, STAND, Timing, Tracks, RUN_STRIDE} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {INK, rig, Stickman} from '../../kit/Stickman';
import {GROUND} from '../../kit/backgrounds';
import {BigWord, C, Dust, Float, Particles, Pill, Pop, Txt, Zzz} from '../../kit/props';
import {Outro, SfxCue, Short} from '../../kit/Short';
import {OUTFITS} from '../../kit/outfits';
import {Shovel} from '../../kit/earth';
import {Coin, Cornu, DayClock, Furca, HandMill, Mule, RomanWorld, Scutum} from '../../kit/roman';
import timingJson from './timing.json';

// Format: day (new, GUIDE 2b), "a day in the life, history edition": one day of a Roman legionary of the early Empire (first century AD), told in
// time order from the trumpet to night, with a day clock in the corner (sun to moon) running the whole time. Look: full-colour ink, the sky set
// by the hour (pink dawn, blue day, orange dusk, navy night). New set: RomanWorld (src/kit/roman.tsx), three views of one day: the road, the
// marching camp (ditch, rampart, stakes, fire) and the inside of the eight-man tent. The host plays the legionary in costume (OUTFITS.legionary).
// Frame 1: he is already marching with the clock running and the hook "1 day as a Roman soldier" up. Payoff: the pay, what came out of it, and
// at least twenty years of it. Ending: the usual lie-down outro, next to the mule.
const tm = timingJson as Timing;
const q = cues(tm);
const S = 1.55, CAD = 1.55, MARCH_V = RUN_STRIDE * S * CAD;
const LEG = OUTFITS.legionary, LEG_BARE = {...OUTFITS.legionary, hat: undefined, crest: undefined};

class SafeTracks extends Tracks {
  K(t: number, vals: Pose, ease = 'back') { for (const k in vals) { const l = this.tr[k]; if (!l) throw new Error(`unknown pose parameter "${k}"`); l.push([Math.max(t, l[l.length - 1][0] + 0.004), vals[k], ease]); } return this; }
}

// ---------- cues ----------
const cutB = q.s('s2') - 0.12, cutC = q.s('s3') - 0.12, cutD = q.s('s5') - 0.12, cutF = q.s('s7') - 0.12, cutG = q.s('s9') - 0.12;
const cutEnd = q.e('s10') + 0.3, tAsleep = cutEnd + 0.25 + 0.38;
const tTrumpet = q.w('s1', 'trumpet'), tWoke = q.w('s1', 'woke');
const tSeven = q.w('s2', 'seven'), tMule = q.w('s2', 'mule');
const tMilesA = q.w('s3', 'march'), tMilesB = Math.max(q.w('s3', 'hours') + 0.2, tMilesA + 1.2), tTwenty = q.w('s3', 'twenty');
const tPack = q.w('s4', 'pack'), tSixty = q.w('s4', 'sixty'), tWeapons = q.w('s4', 'weapons');
const tDigA = q.w('s5', 'dig') - 0.15, tWalled = q.w('s5', 'walled'), tDigB = Math.max(q.e('s5') - 0.1, tDigA + 1.2);
const tWheat = q.w('s6', 'wheat'), tGrind = q.w('s6', 'grind'), tMill = q.w('s6', 'mill');
const tPay = q.w('s7', 'pay'), t225 = q.w('s7', 'two'), tYear7 = q.w('s7', 'year');
const tTac = q.s('s7b'), tTen = q.w('s7b', 'ten');
const tBoots = q.w('s8', 'boots'), tTent = q.w('s8', 'tent');
const tTwenty9 = q.w('s9', 'twenty'), tYears = q.w('s9', 'years');
const tLie = q.w('s10', 'lie'), tMule10 = q.w('s10', 'mule');
const win = (t: number, a: number, b: number, r = 0.15) => seg(t, a - r, a) * (1 - seg(t, b, b + r));

// ---------- the hour of the day (drives the sky and the clock) ----------
const hourAt = (t: number) => {
  if (t < cutB) return lerp(6.1, 6.9, t / cutB);
  if (t < cutC) return t < cutB + 0.5 ? lerp(6.9, 4.5, smooth(seg(t, cutB, cutB + 0.5))) : lerp(4.5, 4.9, seg(t, cutB + 0.5, cutC));   // the clock winds back to before dawn
  if (t < cutD) return lerp(7.6, 13.4, seg(t, cutC, cutD));
  if (t < q.s('s6') - 0.1) return lerp(15.6, 18.2, seg(t, cutD, q.s('s6') - 0.1));
  if (t < cutF) return lerp(18.2, 19.7, seg(t, q.s('s6') - 0.1, cutF));
  if (t < cutG) return lerp(21, 22.4, seg(t, cutF, cutG));
  // twenty years: the days race by during s9, then settle on a night
  const a = cutG + 0.25, b = Math.max(q.e('s9') + 0.1, a + 1.2);
  if (t < a) return 22.6;
  if (t < b) return 22.6 + 24 * 5 * smooth(seg(t, a, b));
  return 22.6 + 24 * 5 + 0.4 * seg(t, b, cutEnd);
};
const spinAt = (t: number) => (t > cutB && t < cutB + 0.55 ? 1 : 0) + win(t, cutG + 0.35, Math.max(q.e('s9'), cutG + 1.4), 0.2);

// ---------- marching (a walk built from the run cycle: lower lift, upright, the back arm swings, the front hand holds the pole) ----------
const marchPose = (ph: number): Pose => {
  const r = runPose(ph), hy = 140 + 4 * Math.cos(4 * Math.PI * ph), sw = Math.cos(2 * Math.PI * (ph - 0.08));
  return {...r, hy, lean: 0.07, tilt: -0.04, lfy: hy - (r.hy - r.lfy) * 0.42, rfy: hy - (r.hy - r.rfy) * 0.42, a1: 0.28 * sw - 0.2, a2: 0.28 * sw + 0.35, b1: 0.7 + 0.04 * sw, b2: -1.1, eo: 1, sq: 0};
};
const blend = (p: Pose, q2: Pose, u: number) => { if (u <= 0) return p; for (const k in q2) p[k] = lerp(p[k] ?? 0, q2[k], u); return p; };
const scrollA = (t: number) => MARCH_V * (t + 3);
const scrollC = (t: number) => MARCH_V * (t - cutC) * (t < q.s('s4') ? 1 : lerp(1, 0.55, seg(t, q.s('s4'), q.s('s4') + 0.6)));
const marchingA = (t: number) => t < cutB;
const marchingC = (t: number) => t >= cutC && t < cutD;

// ---------- digging (from earth-dig's dig cycle) ----------
const DIG_RATE = 1.7;
const digPose = (t: number): Pose => {
  const u = ((t * DIG_RATE) % 1 + 1) % 1;
  const Kf: [number, number, number, number, number][] = [[0, 2.1, 2.5, -0.05, 142], [0.33, 0.5, 0.2, 0.3, 120], [0.48, 0.65, 0.95, 0.22, 124], [0.78, 2.35, 2.75, -0.12, 144], [1, 2.1, 2.5, -0.05, 142]];
  let i = 0; while (u > Kf[i + 1][0]) i++;
  const [u0, b10, b20, l0, h0] = Kf[i], [u1, b11, b21, l1, h1] = Kf[i + 1], e = (1 - Math.cos(Math.PI * (u - u0) / (u1 - u0))) / 2;
  const b1 = lerp(b10, b11, e), b2 = lerp(b20, b21, e), lean = lerp(l0, l1, e), hy = lerp(h0, h1, e);
  return {b1, b2, a1: b1 * 0.75 - 0.15, a2: b2 * 0.8 + 0.2, lean, hy, lfy: 142 - (142 - hy) * 0.15, rfy: 142 - (142 - hy) * 0.15, lfx: -40, rfx: 40, face: 0.55, ly: 0.7, tilt: 0.08};
};
const strokeTimes = (a: number, b: number) => { const out: number[] = []; for (let k = Math.ceil(a * DIG_RATE - 0.33); (k + 0.33) / DIG_RATE < b; k++) if ((k + 0.33) / DIG_RATE > a) out.push((k + 0.33) / DIG_RATE); return out; };
const throws = strokeTimes(tDigA, tDigB).map((x) => x + 0.42 / DIG_RATE);
const MILL_RATE = 1.3, millTurn = (t: number) => (t < tWheat - 0.2 ? 0 : (t - tWheat + 0.2) * MILL_RATE);

// ---------- performance ----------
const P = new SafeTracks({...REST, ...STAND, px: 430, face: 1, eo: 1, lx: 0, ly: 0, mo: 0, smile: 1, xe: 0, wink: 0, brow: 0, sq: 0});
// A: marching (the cycle is blended in at draw time); the trumpet makes him jump
P.K(0, {px: 430, face: 1}, 'lin');
P.H(tTrumpet); P.K(tTrumpet + 0.12, {eo: 1.8, mo: 0.8, brow: 1}, 'out'); P.K(tTrumpet + 0.7, {eo: 1, mo: 0, brow: 0});
P.H(tWoke); P.K(tWoke + 0.3, {eo: 0.55, brow: 0, smile: 0.2});
P.H(cutB - 0.05);
// B: in the tent before dawn: sits up, stands, counts the sleepers, the mule puts its head in
P.K(cutB, {...STAND, ...REST, px: 470, face: 0, eo: 0.5, smile: 0.4, hy: 70, lfx: 60, lfy: 70, rfx: 90, rfy: 70, kn: 1, lean: 0.15, rot: 0}, 'lin');
P.H(cutB + 0.25); P.K(cutB + 0.7, {...STAND, ...REST, eo: 1, face: -0.6, lx: -1});
act.lookAround(P, cutB + 0.75, 1);
P.K(Math.max(tSeven, cutB + 1.8), {...POSE.presentUp, face: -0.7, lx: -1, b1: 2.2, b2: 2.6});
P.H(tMule - 0.1); act.recoil(P, tMule, 40);
P.K(tMule + 0.65, {...POSE.shrug, face: 0.6, lx: 1});
P.H(cutC - 0.05);
// C: marching again; at "pack" the weight bends him; at "weapons" he points down at the shield
P.K(cutC, {...STAND, ...REST, px: 430, face: 1, eo: 1, smile: 1, brow: 0, mo: 0, lx: 0, ly: 0}, 'lin');
P.H(tPack); P.K(tSixty + 0.2, {eo: 1.5, mo: 0.5, brow: 1});
P.H(tWeapons - 0.1); P.K(tWeapons + 0.25, {eo: 1, mo: 0, brow: -1, ly: 1});
P.H(cutD - 0.05);
// D: digs the ditch, looks at the wall, walks to the mill and turns it
P.K(cutD, {...STAND, ...REST, px: 470, face: 0.7, lx: 1, eo: 1, brow: -1, ly: 0.5, smile: 0.4}, 'lin');
P.H(tDigB + 0.05); P.K(tDigB + 0.3, {...STAND, ...REST, face: 0.9, lx: 1, ly: -0.4, eo: 1.3, brow: 0, smile: 1});
act.walkTo(P, Math.max(tDigB + 0.35, q.s('s6') - 0.25), 590, 0.5);
P.K(Math.max(tDigB + 0.9, q.s('s6') + 0.3), {face: -0.8, lx: -1, lean: 0.18, hy: 128, lfy: 128, rfy: 128, a1: -0.9, a2: -1.3, ly: 0.6, brow: 0});
P.H(cutF - 0.05);
// F: in the tent at night: pay arrives, he cheers, then it drains away
P.K(cutF, {...STAND, ...REST, px: 380, face: 0.5, lx: 1, lean: 0, eo: 1, ly: 0, smile: 1, brow: 0}, 'lin');
P.H(t225 - 0.1); act.bounce(P, t225, 2);
P.K(t225 + 0.7, {...POSE.presentUp, face: 0.4, eo: 1.4, smile: 1.5, mo: 0.3});
P.H(tTen - 0.1); P.K(tTen + 0.2, {...STAND, ...REST, ...POSE.think, face: 0.6});
P.H(tBoots - 0.15); act.recoil(P, tBoots - 0.1, 30);
P.K(tBoots + 0.6, {...POSE.ohNo, face: 0.6});
P.H(tTent); P.K(tTent + 0.35, {...STAND, ...POSE.facepalm, face: 0.4});
P.H(cutG - 0.05);
// G: on guard as the years race by; he droops a little more each year; then walks off to the mule
P.K(cutG, {...STAND, ...REST, b1: 0.5, b2: 0.2, px: 380, face: 0.3, lx: 0, eo: 1, smile: 0.8, brow: 0, tilt: 0, lean: 0}, 'lin');
P.H(tTwenty9 - 0.1); P.K(Math.max(q.e('s9'), tTwenty9 + 0.5), {eo: 0.5, tilt: 0.16, lean: 0.05, smile: 0.1, face: 0.2}, 'io');
P.H(Math.max(q.s('s10') + 0.1, q.e('s9') + 0.05)); act.walkTo(P, Math.max(q.s('s10') + 0.15, q.e('s9') + 0.1), 560, 0.8);
P.K(Math.max(tLie, q.s('s10') + 1.0), {eo: 0.55, smile: 0.1, ...POSE.lookCam, tilt: 0.16});
P.H(cutEnd);
P.K(cutEnd + 0.01, {...STAND, ...REST, ...POSE.weary, px: 560, face: 0, rot: 0, hy: 142}, 'lin');
act.sleep(P, cutEnd + 0.25, 560);

// ---------- camera, shake, sound ----------
const CAM = new SafeTracks({z: 1, cx: 540, cy: 960});
const punch = (t: number, z = 1.08, cy = 960, hold = 0.35, cx = 540) => { CAM.H(t - 0.02).K(t + 0.12, {z, cy, cx}, 'out').H(t + hold).K(t + hold + 0.3, {z: 1, cy: 960, cx: 540}, 'io'); };
punch(tTrumpet, 1.07, 900, 0.3);
punch(tSeven, 1.06, 1100, 0.3); punch(tMule, 1.08, 1000, 0.3, 700);
punch(tTwenty, 1.07, 800, 0.35);
punch(tSixty, 1.1, 900, 0.4, 470);
punch(tWalled, 1.07, 1150, 0.4, 700);
CAM.H(q.s('s6') - 0.1).K(q.s('s6') + 0.5, {cx: 460, z: 1.06, cy: 1080}, 'io').H(q.e('s6') - 0.3).K(Math.min(q.e('s6'), cutF - 0.1), {cx: 540, z: 1, cy: 960}, 'io');
punch(t225, 1.08, 800, 0.35);
punch(tTen, 1.06, 820, 0.3);
punch(tBoots, 1.05, 900, 0.25);
punch(tYears, 1.08, 800, 0.35);
const IMPACTS: [number, number][] = [[tTrumpet, 8], [tMule, 10], [tSixty, 10], [tWalled + 0.2, 8], [t225, 8], [tBoots, 8], [tTent, 8], [tYears, 10], [tAsleep, 12]];
const stepsIn = (a: number, b: number, rate: number, vol = 0.3) => Array.from({length: Math.max(0, Math.floor((b - a) * rate))}).map((_, i): SfxCue => [i % 2 ? 'step2' : 'step', a + i / rate, vol]);
const SFX: SfxCue[] = [
  ...stepsIn(0.05, cutB - 0.1, CAD * 2), ['fanfare', tTrumpet - 0.05, 0.35], ['pop', tTrumpet, 0.35], ['huh', tTrumpet + 0.2, 0.25],
  ['snore', cutB + 0.1, 0.3], ['pop', cutB + 0.2, 0.3], ...Array.from({length: 8}).map((_, i): SfxCue => ['pop_hi', tSeven - 0.25 + i * 0.09, 0.22]), ['boing', tMule, 0.35], ['snore', tMule + 0.3, 0.25],
  ...stepsIn(cutC + 0.05, q.s('s4') + 0.3, CAD * 2), ...stepsIn(q.s('s4') + 0.3, cutD - 0.1, CAD * 1.1, 0.28), ['pop', tTwenty, 0.35], ['pop_hi', tMilesB, 0.35],
  ['thud', tSixty, 0.5], ['sigh', tSixty + 0.4, 0.3], ['pop', tWeapons, 0.35],
  ...throws.map((x): SfxCue => ['crunch', x - 0.1, 0.3]), ...Array.from({length: 9}).map((_, i): SfxCue => ['thud', tWalled - 0.3 + i * 0.1, 0.2]), ['stamp', tWalled + 0.2, 0.35],
  ...Array.from({length: 4}).map((_, i): SfxCue => ['crunch', tWheat + i / MILL_RATE, 0.18]), ['pop', tMill, 0.3],
  ['coins', t225, 0.55], ['applause', t225 + 0.15, 0.2], ['pop_hi', tYear7, 0.3], ['pop', tTen, 0.35], ['rimshot', tTen + 0.5, 0.25],
  ['coins', tBoots, 0.4], ['coins', tTent, 0.35], ['paper', tBoots + 0.4, 0.35], ['sigh', tTent + 0.3, 0.3],
  ...Array.from({length: 12}).map((_, i): SfxCue => ['tick', cutG + 0.3 + i * 0.12, 0.22]), ['stamp', tYears, 0.45], ['pop', q.e('s9') - 0.2, 0.3],
  ...stepsIn(q.s('s10') + 0.15, q.s('s10') + 0.95, 5, 0.25),
  ['slide_down', cutEnd + 0.3, 0.25], ['fall', tAsleep, 0.6], ['pop', cutEnd + 0.15], ['pop_hi', cutEnd + 0.33], ['bell', cutEnd + 0.6, 0.22],
];

// ---------- pieces ----------
const Chip: React.FC<{t: number; a: number; b: number; x?: number; y?: number; text: string; fill?: string; seed?: number; size?: number; rot?: number}> = ({t, a, b, x = 540, y = 560, text, fill = '#fff', seed = 0, size = 42, rot = -2}) => (
  <Pop t={t} at={a} out={b} x={x} y={y} rot={rot}><Float t={t} seed={seed}><Pill text={text} size={size} fill={fill} /></Float></Pop>
);
const Big: React.FC<{t: number; a: number; b: number; x?: number; y: number; text: string; size: number; fill?: string; seed?: number; rot?: number}> = ({t, a, b, x = 540, y, text, size, fill = '#fff', seed = 0, rot = 0}) => (
  <Pop t={t} at={a} out={b} x={x} y={y} rot={rot}><Float t={t} seed={seed}><BigWord size={size} fill={fill}>{text}</BigWord></Float></Pop>
);
/** a host or soldier with the pole and pack behind his front hand, and the shield at his side */
const Legionary: React.FC<{p: Pose; t: number; ground?: number; scale?: number; mouth?: number; furca?: boolean; load?: number; shield?: boolean; outfit?: typeof LEG; handB?: React.ReactNode; bump?: number}> =
({p, t, ground = GROUND, scale = S, mouth = 0, furca = false, load = 1, shield = true, outfit = LEG, handB, bump = 0}) => {
  const R = rig(p, t);
  return (
    <g>
      {furca && <g transform={`translate(${p.px} ${ground}) scale(${scale}) translate(${R.bh[0]} ${R.bh[1]}) scale(${1 + bump})`}><Furca load={load} t={t} /></g>}
      <Stickman p={p} t={t} ground={ground} scale={scale} mouth={mouth} outfit={outfit} handA={shield ? <g transform="translate(-6 40)"><Scutum s={0.62} rot={-4} /></g> : undefined} handB={handB} />
    </g>
  );
};
const soldierAt = (t: number, px: number, ph: number, face = 1): Pose => ({...STAND, ...REST, ...marchPose(t * CAD + ph), px, face, eo: 1, lx: 0, ly: 0, mo: 0, smile: 0.6, xe: 0, wink: 0, brow: 0, sq: 0, rot: 0});
const SLEEP: Pose = {...STAND, ...REST, ...POSE.lying, eo: 0.1, lx: 0, ly: 0, mo: 0, smile: 1, xe: 0, wink: 0, brow: 0, sq: 0, face: 0, px: 0};
const Boot: React.FC = () => (
  <g strokeLinejoin="round"><path d="M-30 -70 L10 -70 L12 -20 L60 -8 Q70 10 50 14 L-30 14Z" fill="#7a4a26" stroke={INK} strokeWidth={6} />
    <path d="M-28 -50 L10 -46 M-28 -30 L12 -26 M12 -16 L40 -4" stroke="#4a2e1a" strokeWidth={5} />{[-20, 0, 20, 40].map((x) => <circle key={x} cx={x} cy={14} r={4} fill="#b8c0cb" stroke={INK} strokeWidth={1.5} />)}</g>
);
const TentIcon: React.FC = () => (
  <g strokeLinejoin="round"><path d="M-80 30 L-50 -60 L50 -60 L80 30Z" fill="#c79a62" stroke={INK} strokeWidth={6} /><path d="M-16 30 L0 -40 L16 30Z" fill="#5a3d22" stroke={INK} strokeWidth={5} /></g>
);
/** 15 coins in a heap: rows of 5, 4, 3, 2, 1 from the floor up; [x, unused, row] */
const coinPile = (n: number, x: number, _y: number) => { const out: [number, number, number][] = []; for (let row = 0; row < 5; row++) for (let k = 0; k < 5 - row; k++) out.push([x + (k - (4 - row) / 2) * 62, 0, row]); return out.slice(0, n); };

export const RomanDayEpisode: React.FC = () => (
  <Short tm={tm} voice="roman-day/vo.wav" music="roman-day/music.mp3" musicVol={0.17} cam={CAM} impacts={IMPACTS} cuts={[cutB, cutC, cutD, cutF, cutG, cutEnd]} sfx={SFX} drift={0.03}>
    {(t) => {
      const p0 = alive(P, t), h = hourAt(t), mouth = q.mouth(t);
      const clock = <DayClock t={t} h={h} x={900} y={235} r={80} spin={clamp(spinAt(t))} pill={28} />;
      const scene = t < cutB ? 'A' : t < cutC ? 'B' : t < cutD ? 'C' : t < cutF ? 'D' : t < cutG ? 'F' : t < cutEnd ? 'G' : 'END';
      if (scene === 'END') return (
        <g>
          <Outro t={t} at={cutEnd} />
          <Mule t={t} x={930} y={GROUND} s={0.8} lie={1} flip />
          <Dust t={t} at={tAsleep} x={250} y={GROUND} /><Dust t={t} at={tAsleep} x={620} y={GROUND} dir={-1} />
          <Stickman p={p0} t={t} ground={GROUND} scale={S} mouth={mouth} outfit={LEG} />
          <Zzz t={t} at={tAsleep + 0.2} x={p0.px - 317} y={GROUND - 190} />
        </g>
      );
      // ------------------------------------------------------------ A: on the road at dawn, the hook
      if (scene === 'A') {
        const p = blend({...p0}, marchPose(t * CAD), 1);
        p.eo = p0.eo; p.mo = p0.mo; p.brow = p0.brow; p.smile = p0.smile;
        if (t > tTrumpet && t < tTrumpet + 0.4) p.hy += 26 * Math.sin(Math.PI * seg(t, tTrumpet, tTrumpet + 0.4));
        return (
          <g>
            <RomanWorld t={t} h={h} kind="road" scroll={scrollA(t)} />
            <Mule t={t} x={110} y={GROUND} s={0.85} walk={t * CAD * 1.1} />
            <Legionary p={soldierAt(t, 880, 0.37)} t={t} furca />
            <Legionary p={p} t={t} mouth={mouth} furca />
            <Pop t={t} at={-0.6} out={cutB - 0.25} x={520} y={480} rot={-3}><Float t={t} seed={1}><BigWord size={100} fill="#fff">1 DAY AS A</BigWord></Float></Pop>
            <Pop t={t} at={-0.45} out={cutB - 0.2} x={540} y={605} rot={2}><Float t={t} seed={2}><BigWord size={94} fill={C.red}>ROMAN SOLDIER</BigWord></Float></Pop>
            <Pop t={t} at={tTrumpet - 0.05} out={cutB - 0.15} x={190} y={230} rot={-8}><g transform={`rotate(${6 * Math.sin(t * 20)})`}><Cornu s={0.7} /></g></Pop>
            <Particles t={t} at={tTrumpet} x={250} y={230} n={10} seed="notes" colors={['#fff', C.yel]} spread={[-40, 40]} speed={[200, 420]} grav={-200} life={0.9} size={10} />
            <Chip t={t} a={tTrumpet - 0.3} b={cutB} x={420} y={260} text="first century AD" seed={3} rot={2} />
            {clock}
          </g>
        );
      }
      // ------------------------------------------------------------ B: inside the tent before dawn
      if (scene === 'B') {
        const back = [290, 560, 830, 1100], front = [340, 690, 1040];
        const muleIn = seg(t, tMule - 0.35, tMule);
        const sleeper = (x: number, g: number, sc: number, i: number) => <Stickman key={i} p={{...SLEEP, px: x, hy: SLEEP.hy + 3 * Math.sin(t * 2 + i), a1: SLEEP.a1 + 0.1 * Math.sin(t + i)}} t={t} ground={g} scale={sc} outfit={LEG_BARE} shadow={false} />;
        const heads = [...back.map((x) => [x - (0.85 * 317) / 1.55, 1255 - 40] as const), ...front.map((x) => [x - 317 / 1.55, 1565 - 50] as const)];
        return (
          <g>
            <RomanWorld t={t} h={h} kind="tent" />
            {back.map((x, i) => <rect key={'r' + i} x={x - 330 * 0.85} y={1238} width={330 * 0.85} height={34} rx={14} fill="#7f6a4a" stroke={INK} strokeWidth={5} />)}
            {back.map((x, i) => sleeper(x, 1255, 0.85, i))}
            <Legionary p={p0} t={t} mouth={mouth} shield={false} outfit={LEG_BARE} />
            <g transform={`translate(${lerp(1360, 1110, smooth(muleIn))} 0)`}><Mule t={t} x={0} y={1400} s={1.0} flip /></g>
            {front.map((x, i) => sleeper(x, 1565, 1.0, i + 4))}
            {heads.map(([x, y], i) => <Pop key={i} t={t} at={tSeven - 0.25 + i * 0.09} out={cutC - 0.15} x={x} y={y - 70}><Txt size={54} fill={C.yel} stroke={INK} sw={14}>{String(i + 1)}</Txt></Pop>)}
            <Pop t={t} at={tSeven - 0.25 + 7 * 0.09} out={cutC - 0.15} x={p0.px + 90} y={560}><Txt size={70} fill={C.yel} stroke={INK} sw={16}>8</Txt></Pop>
            <Pop t={t} at={q.s('s2') + 0.15} out={cutC - 0.15} x={450} y={300} rot={-2}><Float t={t} seed={4}><Pill text="contubernium, 8 men" size={50} fill="#fff" /></Float></Pop>
            {t > cutB + 0.1 && t < cutB + 1.6 && <Txt x={380} y={420 - 30 * seg(t, cutB, cutB + 1.6)} size={56} fill="#fff" stroke={INK} sw={12} opacity={1 - seg(t, cutB + 1.1, cutB + 1.6)}>z</Txt>}
            {clock}
          </g>
        );
      }
      // ------------------------------------------------------------ C: the march, miles and the pack
      if (scene === 'C') {
        const slow = seg(t, q.s('s4'), q.s('s4') + 0.6), cad = lerp(CAD, CAD * 0.55, slow);
        const ph = t < q.s('s4') ? (t - cutC) * CAD : (q.s('s4') - cutC) * CAD + (t - q.s('s4')) * cad;
        const p = blend({...p0}, marchPose(ph), 1);
        const sag = seg(t, tPack, tSixty + 0.3);
        p.hy -= 14 * sag; p.lfy -= 14 * sag; p.rfy -= 14 * sag; p.lean += 0.22 * sag; p.tilt += 0.12 * sag;
        p.eo = p0.eo; p.mo = p0.mo; p.brow = p0.brow; p.ly = p0.ly;
        const miles = 20 * smooth(seg(t, tMilesA, tMilesB)), lb = 60 * smooth(seg(t, tPack, tSixty + 0.15));
        const bump = tPack < t && t < tSixty + 0.4 ? 0.05 * Math.abs(Math.sin((t - tPack) * 9)) : 0;
        const wGlow = win(t, tWeapons, cutD - 0.1);
        return (
          <g>
            <RomanWorld t={t} h={h} kind="road" scroll={MARCH_V * ph / CAD} />
            <Mule t={t} x={110} y={GROUND} s={0.85} walk={ph * 1.1} />
            <Legionary p={{...soldierAt(t, 880, 0), ...marchPose(ph + 0.37)}} t={t} furca />
            <Legionary p={p} t={t} mouth={mouth} furca bump={bump} />
            {wGlow > 0 && (() => { const R = rig(p, t); return <g opacity={wGlow}><circle cx={p.px + S * (R.ah[0] - 6)} cy={GROUND + S * (R.ah[1] + 40)} r={150} fill="none" stroke={C.yel} strokeWidth={10} strokeDasharray="22 16" /></g>; })()}
            <Pop t={t} at={Math.min(tWeapons + 0.1, tSixty + 0.9)} out={cutD - 0.1} x={610} y={1120} rot={-3}><Float t={t} seed={9}><Pill text="not counted" size={36} fill={C.yel} /></Float></Pop>
            {/* counters */}
            <Pop t={t} at={tMilesA - 0.3} out={q.s('s4') - 0.05} x={400} y={330} rot={-2}><Float t={t} seed={5}><g>
              <BigWord size={150} fill="#fff">{String(Math.round(miles))}</BigWord><Txt y={70} size={44} fill="#fff" stroke={INK} sw={11}>Roman miles</Txt>
            </g></Float></Pop>
            <Chip t={t} a={tTwenty + 0.25} b={q.s('s4') - 0.05} x={400} y={510} text="about 30 km" fill={C.yel} size={46} seed={6} />
            <Chip t={t} a={Math.min(tMilesB, q.s('s4') - 1.6)} b={q.s('s4') - 0.05} x={420} y={630} text="full step, 24 miles" seed={7} rot={2} />
            <Pop t={t} at={tPack - 0.2} out={cutD - 0.1} x={400} y={330} rot={2}><Float t={t} seed={8}><g>
              <BigWord size={150} fill="#fff">{String(Math.round(lb))}</BigWord><Txt y={70} size={44} fill="#fff" stroke={INK} sw={11}>Roman pounds</Txt>
            </g></Float></Pop>
            <Chip t={t} a={tSixty + 0.3} b={cutD - 0.1} x={400} y={510} text="about 20 kg" fill={C.yel} size={46} seed={10} />
            <Chip t={t} a={tSixty + 0.6} b={cutD - 0.1} x={640} y={625} text="carried on a pole, the furca" size={34} seed={11} rot={2} />
            {sag > 0.5 && [0, 1].map((i) => { const a = (t * 1.3 + i * 0.5) % 1; const R = rig(p, t); return <path key={i} d="M0 0 Q-8 14 0 22 Q8 14 0 0Z" transform={`translate(${p.px + S * R.head[0] + 70 - i * 140} ${GROUND + S * R.head[1] - 40 + a * 60})`} fill="#8fd0ff" stroke={INK} strokeWidth={3} opacity={1 - a} />; })}
            {clock}
          </g>
        );
      }
      // ------------------------------------------------------------ D: the camp at dusk, digging, then the hand mill by the fire
      if (scene === 'D') {
        const dA = win(t, tDigA, tDigB, 0.2);
        const p = blend({...p0}, digPose(t), dA);
        const ditch = smooth(seg(t, tDigA, tDigB)), rampart = smooth(seg(t, tDigA + 0.2, tDigB + 0.1)), stakes = seg(t, tWalled - 0.35, tWalled + 0.6);
        const fire = seg(t, q.s('s6') - 0.3, q.s('s6') + 0.3);
        const millA = t > tWheat - 0.25 ? 1 : 0;
        if (millA) { const a = millTurn(t) * Math.PI * 2; p.a1 = -1.0 + 0.22 * Math.cos(a); p.a2 = -1.35 + 0.3 * Math.cos(a); p.lean = 0.2 + 0.04 * Math.sin(a); }
        const dirt = throws.filter((x) => t >= x && t < x + 0.9);
        return (
          <g>
            <RomanWorld t={t} h={h} kind="camp" ditch={ditch} rampart={rampart} stakes={stakes} fireX={180} fire={fire} />
            {/* two mates by the fire, eating */}
            {fire > 0 && [[80, -1], [280, 1]].map(([x, f], i) => <g key={i} opacity={fire}><Stickman p={{...STAND, ...REST, px: x, face: f * 0.6, hy: 78, lfx: 40 * f, lfy: 78, rfx: 70 * f, rfy: 74, kn: f, eo: 1, lx: 0, ly: 0, mo: 0, smile: 1, xe: 0, wink: 0, brow: 0, sq: 0, rot: 0, lean: 0, tilt: 0, b1: f > 0 ? 0.9 : 0.4, b2: f > 0 ? 3.0 - 0.3 * Math.abs(Math.sin(t * 3 + i)) : 0.4} as Pose} t={t} ground={1395} scale={1.1} outfit={LEG} shadow={false} /></g>)}
            <g transform={`translate(400 1400)`}><HandMill turn={millTurn(t)} /></g>
            {t > tWheat - 0.25 && t < cutF && <Particles t={t} at={tWheat} x={295} y={1390} n={14} seed="flour" colors={['#fffaf0', '#f4ecd6']} spread={[-170, -110]} speed={[60, 160]} grav={120} life={1.6} size={7} />}
            <Legionary p={p} t={t} mouth={mouth} shield={false} handB={dA > 0.05 ? <Shovel /> : undefined} />
            {dirt.map((x) => <Particles key={x} t={t} at={x} x={760} y={1340} n={10} seed={'d' + Math.round(x * 100)} colors={['#8a5a3a', '#6e4a33', '#b07a46']} spread={[-80, -30]} speed={[420, 760]} grav={1800} life={0.8} size={12} />)}
            <Big t={t} a={q.s('s5') + 0.1} b={q.s('s6') - 0.1} x={520} y={520} text="EVERY NIGHT" size={92} fill={C.yel} rot={-3} seed={12} />
            <Chip t={t} a={tWalled - 0.1} b={tGrind - 0.1} x={700} y={615} text="stakes on the rampart" size={40} seed={13} rot={2} />
            <Chip t={t} a={tGrind} b={cutF - 0.1} x={540} y={560} text="everyone eats together" size={44} seed={14} />
            <Pop t={t} at={tWheat + 0.05} out={cutF - 0.1} x={400} y={1200}><Float t={t} seed={15}><Txt size={44} fill="#fff" stroke={INK} sw={11}>wheat</Txt></Float></Pop>
            {clock}
          </g>
        );
      }
      // ------------------------------------------------------------ F: back in the tent at night, the pay
      if (scene === 'F') {
        const n = Math.round(15 * smooth(seg(t, t225 - 0.1, tYear7 + 0.2))), lost = Math.round(6 * seg(t, tBoots - 0.05, tBoots + 0.3) + 5 * seg(t, tTent - 0.05, tTent + 0.3));
        const pile = coinPile(15, 760, 1395);
        const pay = Math.round(225 * smooth(seg(t, t225 - 0.1, tYear7 + 0.1)));
        return (
          <g>
            <RomanWorld t={t} h={h} kind="tent" />
            {pile.map(([x, , row], i) => { if (i >= n) return null; const gone = i >= 15 - lost; const ta = gone ? (i < 15 - 5 * seg(t, tTent - 0.05, tTent + 0.3) ? tBoots : tTent) : 0;
              const fly = gone ? seg(t, ta - 0.05 + (i % 6) * 0.04, ta + 0.5 + (i % 6) * 0.04) : 0, dest = ta === tBoots ? [190, 620] : [880, 640];
              const y = 1395 - 34 - row * 52, fx = lerp(x, dest[0], smooth(fly)), fy = lerp(y, dest[1], smooth(fly)) - 160 * Math.sin(Math.PI * fly);
              return fly >= 1 ? null : <g key={i} transform={`translate(${fx} ${fy - (1 - seg(t, t225 - 0.1 + i * 0.04, t225 + 0.1 + i * 0.04)) * 300})`}><Coin s={0.8} spin={t * 3 + i} /></g>; })}
            <Legionary p={p0} t={t} mouth={mouth} shield={false} outfit={LEG_BARE} />
            <Pop t={t} at={tPay - 0.1} out={tTac - 0.05} x={470} y={330} rot={-2}><Float t={t} seed={16}><g>
              <BigWord size={150} fill="#fff">{String(pay)}</BigWord><Txt y={72} size={46} fill="#fff" stroke={INK} sw={11}>denarii a year</Txt>
            </g></Float></Pop>
            <Chip t={t} a={t225 + 0.5} b={tTac + 0.05} x={470} y={520} text="300 after Domitian" size={42} seed={17} rot={2} />
            <Pop t={t} at={tTac + 0.3} out={q.s('s8') - 0.05} x={470} y={340} rot={2}><Float t={t} seed={18}><g>
              <BigWord size={120} fill={C.yel}>10 COINS</BigWord><Txt y={74} size={48} fill="#fff" stroke={INK} sw={12}>a day</Txt>
            </g></Float></Pop>
            <Chip t={t} a={tTac + 0.1} b={q.s('s8') - 0.05} x={470} y={540} text="Tacitus, Annals, book 1" size={38} seed={19} />
            <Pop t={t} at={q.s('s8') + 0.35} out={cutG - 0.1} x={190} y={620}><Float t={t} seed={20}><g><Boot /><Txt y={80} size={40} fill="#fff" stroke={INK} sw={10}>boots</Txt></g></Float></Pop>
            <Pop t={t} at={q.s('s8') + 0.5} out={cutG - 0.1} x={880} y={640}><Float t={t} seed={21}><g><TentIcon /><Txt y={86} size={40} fill="#fff" stroke={INK} sw={10}>tent</Txt></g></Float></Pop>
            <Pop t={t} at={q.s('s8') + 0.2} out={cutG - 0.1} x={520} y={330} rot={-2}><Float t={t} seed={22}><g>
              <rect x={-330} y={-80} width={660} height={190} rx={18} fill="#fbf6ea" stroke={INK} strokeWidth={8} />
              <Txt y={-14} size={44} fill={INK}>"almost exceeded</Txt><Txt y={42} size={44} fill={INK}>the soldier's salary"</Txt>
              <Txt y={92} size={28} fill="#8a6238">payslip from Masada, AD 72</Txt>
            </g></Float></Pop>
            {clock}
          </g>
        );
      }
      // ------------------------------------------------------------ G: on guard as the years go by, then off to the mule
      const yrs = Math.round(20 * smooth(seg(t, cutG + 0.3, tYears + 0.1)));
      const muleX = lerp(1260, 860, smooth(seg(t, q.s('s10') - 0.2, q.s('s10') + 0.8)));
      return (
        <g>
          <RomanWorld t={t} h={h} kind="camp" fireX={170} fire={0.8} />
          <Mule t={t} x={muleX} y={GROUND} s={0.85} flip walk={t < q.s('s10') + 0.8 ? t * 1.6 : 0} />
          <Legionary p={p0} t={t} mouth={mouth} handB={<g transform="rotate(-158)"><line x1={-40} y1={0} x2={260} y2={0} stroke={INK} strokeWidth={14} strokeLinecap="round" /><line x1={-40} y1={0} x2={260} y2={0} stroke="#a0703e" strokeWidth={7} strokeLinecap="round" /><path d="M255 -10 L320 0 L255 10Z" fill="#b8c0cb" stroke={INK} strokeWidth={5} /></g>} />
          <Pop t={t} at={cutG + 0.2} out={q.s('s10') + 0.4} x={440} y={360} rot={-2}><Float t={t} seed={23}><g>
            <BigWord size={170} fill="#fff">{String(yrs)}</BigWord><Txt y={76} size={50} fill="#fff" stroke={INK} sw={12}>years</Txt>
          </g></Float></Pop>
          <Pop t={t} at={tTwenty9 - 0.1} out={q.s('s10') + 0.4} x={440} y={210}><Txt size={48} fill={C.yel} stroke={INK} sw={12}>at least</Txt></Pop>
          <Chip t={t} a={Math.min(tYears + 0.3, q.e('s9'))} b={cutEnd - 0.1} x={440} y={590} text="bonus at the end, 3,000 denarii" size={36} seed={24} rot={2} />
          {clock}
        </g>
      );
    }}
  </Short>
);
export const duration = tm.duration;
