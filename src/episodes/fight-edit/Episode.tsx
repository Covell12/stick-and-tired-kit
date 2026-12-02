import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, lerp, seg, STAND, Tracks} from '../../kit/anim';
import {act, POSE} from '../../kit/acts';
import {Stickman} from '../../kit/Stickman';
import {OUTFITS} from '../../kit/outfits';
import {Outro} from '../../kit/Short';
import {Sfx, Zzz} from '../../kit/props';
import {EditShort, Shade, Words} from '../../kit/Edit';
import {CutOverlays, Grain, Letterbox} from '../../kit/EditFx';
import {beatsOf, EditData, Layout, SerifLines, SerifTag} from '../../kit/EditRun';
import {Cam, FightFrame, Fighter, fighterPose, fighterTracks, FocusLines, FP, FShot, bladeHit, follow, headAt, hipAt, mixPt, ramp, Sparks, Sweat, swordAt, timeWarp, Trail} from '../../kit/fight';
import {Rooftop} from '../../kit/rooftop';
import edit from './edit.json';

// STICKMAN EDIT (GUIDE 2c): Sam Altman vs Dario Amodei as a sword fight on a night rooftop. Music in the file: "Volatile Reaction", Kevin MacLeod
// (CC BY 3.0), 155 BPM, drop on beat 16. Look: cold grey lead-in with letterbox and eye close-ups; full colour from the drop; washed-out blue for the
// slow-motion twist. Every move is a real, dated event (sources.md). The comic turn: in September both CEOs said the industry should slow down,
// so the fight drops into slow motion. No winner: it ends on a draw, both flat on their backs, then the host falls asleep.
const E = edit as unknown as EditData;
const N = beatsOf(E), DUR = N(55), END = N(48);
const FREEZE0 = N(24) + 0.067, FREEZE1 = N(25);
const TAU = timeWarp([[FREEZE0, 0], [FREEZE1, 1], [N(28), 0.1, 0.3], [N(38), 1, 0.12]]);
const TB = (b: number) => TAU(N(b));
const A = OUTFITS.altman, B = OUTFITS.amodei;

// ---------------------------------------------------------------- choreography (action time; both keyed as if facing right) ----------------------------------------------------------------
const PA = fighterTracks({...FP.low, px: -150, face: 0.8});
const PB = fighterTracks({...FP.low, px: 1230, face: 0.8});
// lead-in: the stare
PA.H(TB(5.2)).K(TB(5.6), {lx: 1, face: 1}, 'io').K(TB(6.6), {eo: 0.6, smile: -0.2}, 'io').H(TB(7.6)).K(TB(7.75), {eo: 1.35}, 'out');
PB.H(TB(9.2)).K(TB(9.6), {lx: 1, face: 1}, 'io').K(TB(10.6), {eo: 0.6, smile: -0.2}, 'io').H(TB(11.6)).K(TB(11.75), {eo: 1.35}, 'out');
// swords up, crouch, charge
PA.K(TB(12.7), {...FP.guard, px: -150}).K(TB(14.4), {hy: 108, lfy: 108, rfy: 108, lean: 0.28}, 'io').K(TB(15.85), {px: 300, ...FP.guard}, 'lin');
PB.K(TB(12.9), {...FP.guard, px: 1230}).K(TB(14.4), {hy: 108, lfy: 108, rfy: 108, lean: 0.28}, 'io').K(TB(15.7), {px: 740}, 'lin').K(TB(15.82), FP.raise, 'out');
const RUNS: [number, number][] = [[TB(14.55), TB(15.8)]];
// 16 DROP: Amodei's overhead strike on Altman's high block
PA.K(TB(15.97), FP.blockHigh, 'out');
PB.K(TB(16), {...FP.strike, px: 700}, 'in');
// 17: Amodei thrusts, Altman dodges back
PB.K(TB(16.55), {...FP.guard, px: 720}, 'io').K(TB(17), {...FP.thrust, px: 610}, 'in');
PA.K(TB(16.6), FP.guard, 'io').K(TB(17.05), {px: 190, lean: -0.38, hy: 124, lfy: 124, rfy: 124, eo: 1.6, brow: 1, mo: 0.6}, 'out');
// 18: Altman parries, 19: rising slash, Amodei leans back
PB.K(TB(17.6), {...FP.guard, px: 650}, 'io').K(TB(18), {...FP.strike, px: 610}, 'in');
PA.K(TB(17.75), {...FP.guard, px: 230}, 'io').K(TB(18), {...FP.blockMid, px: 250}, 'out');
PA.K(TB(18.55), {...FP.slash, px: 270, grip: 10}, 'io').K(TB(19), {...FP.rise, px: 330}, 'in');
PB.K(TB(18.7), {...FP.guard, px: 640}, 'io').K(TB(19.02), {lean: -0.5, hy: 118, lfy: 118, rfy: 118, tilt: -0.3, eo: 1.7, brow: 1, mo: 0.7, px: 680}, 'out');
// 20: Amodei swings back, Altman blocks high
PB.K(TB(19.55), {...FP.raise, px: 660}, 'io').K(TB(20), {...FP.strike, px: 590}, 'in');
PA.K(TB(19.6), {...FP.guard, px: 300}, 'io').K(TB(19.95), {...FP.blockHigh, px: 290}, 'out');
// 21-22: Altman's spinning slash into Amodei's block
PA.K(TB(20.6), {...FP.guard, px: 250}, 'io').K(TB(21), {a1: -0.6, a2: -0.4, b1: 1.65, b2: 1.6, grip: 0, lean: 0.15, hy: 130, lfy: 130, rfy: 130}, 'out');
PA.K(TB(21.9), {spin: Math.PI * 2, px: 330}, 'io').K(TB(22), {...FP.slash, grip: -40, b1: 1.5, b2: 1.45, px: 340}, 'out');
PB.K(TB(20.6), {...FP.guard, px: 640}, 'io').K(TB(21.7), {...FP.blockMid, px: 650}, 'io');
// 23-24: Altman jumps; overhead strike lands on 24 (impact frame, then the photo freeze)
PA.K(TB(22.5), {...FP.guard, px: 330, spin: Math.PI * 2}, 'io').K(TB(22.85), {hy: 96, lfy: 96, rfy: 96, lean: 0.3}, 'io');
PA.K(TB(23.15), {...FP.raise, hy: 330, lfy: 250, rfy: 230, lfx: -40, rfx: 50, px: 400}, 'out').K(TB(23.5), {hy: 400, lfy: 300, rfy: 280, px: 450}, 'io');
PA.K(TB(24), {...FP.strike, px: 480}, 'in');
PB.K(TB(23.3), {...FP.blockHigh, px: 700}, 'io').K(TB(24.02), {hy: 96, lfy: 96, rfy: 96, eo: 1.7}, 'out');
// 25-26: blade lock (the punch-ins land on Altman); 26: Amodei shoves free and leaps; 27: his downward slash on Altman's block
PA.K(TB(25) + 0.12, {...FP.lock, px: 470}, 'io').K(TB(25.9), {px: 485, mo: 0.5}, 'io');
PB.K(TB(25) + 0.12, {...FP.lock, px: 700}, 'io').K(TB(25.9), {px: 690}, 'io');
PA.K(TB(26.2), {...FP.blockMid, px: 330, lean: -0.3, eo: 1.6, brow: 1}, 'out').K(TB(26.75), {...FP.blockHigh, px: 320}, 'io');
PB.K(TB(26.15), {...FP.raise, hy: 92, lfy: 92, rfy: 92, lean: 0.3}, 'io').K(TB(26.5), {hy: 360, lfy: 270, rfy: 250, lfx: -40, rfx: 50, px: 620}, 'out');
PB.K(TB(27), {...FP.slash, b1: 1.6, b2: 1.4, px: 530}, 'in');
PA.K(TB(27.05), {hy: 92, lfy: 92, rfy: 92, eo: 1.8, mo: 0.8}, 'out');
// 27-28: they spring apart; 28: both wind up and run at each other... and slow motion hits (pace the frontier)
PA.K(TB(27.55), {...FP.guard, px: 230}, 'out').K(TB(27.95), {...FP.charge, px: 240}, 'io');
PB.K(TB(27.55), {...FP.guard, px: 820}, 'out').K(TB(27.95), {...FP.charge, px: 810}, 'io');
const SLOW_RUN: [number, number] = [TB(28.1), TB(36.2)];
// in slow motion: Amodei's face goes calm while he runs; Altman nods (his "I agree with Dario")
PB.H(TB(34), 'a1', 'a2', 'b1', 'b2', 'grip', 'lean', 'hy', 'lfy', 'rfy', 'lfx', 'rfx', 'kn').K(TB(28.6), {eo: 1.0}, 'io').K(TB(29.4), {eo: 0.35, brow: 0, mo: 0, smile: 0.5}, 'io').H(TB(33.6), 'eo', 'brow', 'mo', 'smile').K(TB(36), {...FP.raise, eo: 1.2}, 'io');
PA.H(TB(34.3), 'a1', 'a2', 'b1', 'b2', 'grip', 'lean', 'hy', 'lfy', 'rfy', 'lfx', 'rfx', 'kn').K(TB(31.4), {eo: 1.0, smile: 0.6}, 'io').K(TB(32.1), {tilt: 0.32}, 'io').K(TB(32.8), {tilt: -0.05}, 'io').K(TB(33.5), {tilt: 0.3}, 'io').K(TB(34.2), {tilt: 0}, 'io').K(TB(36), {...FP.raise}, 'io');
PA.K(TB(36.2), {px: 395}, 'lin'); PB.K(TB(36.2), {px: 650}, 'lin');
// 37: the slow clash; 38: back to speed, both drop
PA.K(TB(37), {...FP.strike, px: 410}, 'in'); PB.K(TB(37), {...FP.strike, px: 640}, 'in');
PA.K(TB(38.3), {...FP.tired, px: 390}, 'io'); PB.K(TB(38.3), {...FP.tired, px: 660}, 'io');
PA.K(TB(39.0), {hy: 80, lfy: 80, rfy: 80, lean: 0.55, eo: 0.3}, 'io').K(TB(39.6), {...FP.down, px: 410}, 'in');
PB.K(TB(39.1), {hy: 80, lfy: 80, rfy: 80, lean: 0.55, eo: 0.3}, 'io').K(TB(39.7), {...FP.down, px: 670}, 'in');
const DOWN_A = N(39.6), DOWN_B = N(39.7);

const poseA = (tau: number) => fighterPose(PA, tau, {runs: [...RUNS, SLOW_RUN], seed: 0, pant: [TB(39.8), 1]});
const poseB = (tau: number) => fighterPose(PB, tau, {runs: [...RUNS, SLOW_RUN], seed: 1.7, pant: [TB(39.9), 1]});
const pA = (t: number) => poseA(TAU(t)), pB = (t: number) => poseB(TAU(t));
const swA = (tau: number) => swordAt(poseA(tau), 1), swB = (tau: number) => swordAt(poseB(tau), -1);
const hitAt = (tau: number) => bladeHit(swA(tau), swB(tau));
const CLASH = [16, 18, 20, 22, 24, 27].map(TB);
const SLOW_CLASH = TB(37);
const GRIND = Array.from({length: 7}, (_, i) => TB(25) + 0.13 + i * 0.11);
const SPARKS: [number, [number, number], number][] = [...CLASH.map((c): [number, [number, number], number] => [c, hitAt(c), 1]), ...GRIND.map((c): [number, [number, number], number] => [c, hitAt(c), 0.45]), [SLOW_CLASH, hitAt(SLOW_CLASH), 1.5]];

// ---------------------------------------------------------------- the world ----------------------------------------------------------------
const SOFT: [number, number][] = [[N(4), N(12)], [N(28), N(34)]];
const world = (t: number, v: Cam) => {
  const tau = TAU(t), a = poseA(tau), b = poseB(tau);
  const soft = SOFT.some(([x, y]) => t >= x && t < y) ? 2.2 : 0;
  const glint = seg(tau, TB(12.9), TB(13.9)), span = Math.max(0.004, tau - TAU(t - 0.09));   // smear length follows real time, so it shrinks in slow motion
  return (
    <g>
      <Rooftop t={tau} cx={v.x} cy={v.y} soft={soft} region={[v.x - 1150 / v.z, v.y - 1150 / v.z, 2300 / v.z, 2300 / v.z]} />
      <Fighter p={a} t={tau} dir={1} outfit={A} glint={glint > 0 && glint < 1 ? glint : -1} />
      <Fighter p={b} t={tau} dir={-1} outfit={B} glint={glint > 0 && glint < 1 ? glint : -1} />
      <Trail at={swA} tau={tau} span={span} tint="#ffe3b0" />
      <Trail at={swB} tau={tau} span={span} tint="#bfe3ff" />
      {SPARKS.map(([at, [x, y], s], i) => <Sparks key={i} tau={tau} at={at} x={x} y={y} size={s} seed={'k' + i} />)}
      {[TB(17), TB(22), TB(24)].map((at, i) => { const h = headAt(poseB(at), -1); return <Sweat key={'b' + i} tau={tau} at={at} x={h[0]} y={h[1] - 60} seed={'sb' + i} dir={1} />; })}
      {[TB(19), TB(25.5), TB(27)].map((at, i) => { const h = headAt(poseA(at), 1); return <Sweat key={'a' + i} tau={tau} at={at} x={h[0]} y={h[1] - 60} seed={'sa' + i} dir={-1} />; })}
      {[TB(39.9), TB(40.6)].map((at, i) => <g key={'p' + i}><Sweat tau={tau} at={at} x={headAt(poseA(at), 1)[0]} y={headAt(poseA(at), 1)[1] - 40} seed={'pa' + i} dir={-1} /><Sweat tau={tau} at={at + 0.2} x={headAt(poseB(at), -1)[0]} y={headAt(poseB(at), -1)[1] - 40} seed={'pb' + i} dir={1} /></g>)}
    </g>
  );
};

// ---------------------------------------------------------------- the shots (real time) ----------------------------------------------------------------
type Pt = [number, number];
const eyeA = (t: number): Pt => { const h = headAt(pA(t), 1); return [h[0] + 14, h[1] - 14]; };
const eyeB = (t: number): Pt => { const h = headAt(pB(t), -1); return [h[0] - 14, h[1] - 14]; };
const mid = (t: number): Pt => mixPt(hipAt(pA(t), 1), hipAt(pB(t), -1), 0.5);
const hitNow = (t: number) => hitAt(TAU(t));
/** a point beyond Altman's eye as seen from the blade lock, so a punch-in (which moves 60% of the way) ends with his face in the middle */
const past = (t: number): Pt => { const e = eyeA(t), h = hitNow(t); return [e[0] + 0.7 * (e[0] - h[0]), e[1] + 0.7 * (e[1] - h[1])]; };
const deg = (r: number) => (r * 180) / Math.PI;
const blade = (sw: ReturnType<typeof swordAt>) => mixPt(sw.mid, sw.tip, 0.4);
const pulse = (t: number) => {   // the picture breathes on every beat after the drop (not in slow motion)
  let m = 1; if (t < N(16) || (t >= N(28) && t < N(38))) return m;
  for (let b = 16; b < 48; b++) { const u = t - N(b); if (u >= 0 && u < 0.4) m += (b % 4 === 0 ? 0.05 : 0.025) * Math.exp(-u / 0.08); }
  return m;
};
const frozen = (t: number) => (t >= FREEZE0 ? FREEZE0 : t);
const SHOTS0: FShot[] = [
  {a: 0, b: N(4), look: 'lead', cam: (t) => ({x: 540, y: ramp(t, 0, N(4), 1010, 990), z: ramp(t, 0, N(4), 0.6, 0.67), r: ramp(t, 0, N(4), -1.5, 1)})},
  {a: N(4), b: N(8), look: 'lead', inT: 'fade', cam: follow(eyeA, (t) => ramp(t, N(4), N(8), 4.3, 5.4, 'in'), (t) => ramp(t, N(4), N(8), -3, 0))},
  {a: N(8), b: N(12), look: 'lead', inT: 'fade', cam: follow(eyeB, (t) => ramp(t, N(8), N(12), 4.3, 5.4, 'in'), (t) => ramp(t, N(8), N(12), 3, 0))},
  {a: N(12), b: N(14), look: 'lead', inT: 'fade', cam: follow((t) => mixPt(swordAt(pA(t), 1).hand, swordAt(pA(t), 1).tip, 0.45), (t) => ramp(t, N(12), N(14), 2.3, 2.8), -6)},
  {a: N(14), b: N(16), look: 'lead', cam: (t) => ({x: 540, y: 1080, z: ramp(t, N(14), N(16), 0.78, 1.7, 'in'), r: ramp(t, N(14), N(16), 0, -7, 'in')})},
  // the drop
  {a: N(16), b: N(17), inT: 'zoom', look: 'hot', cam: (t) => { const h = hitAt(CLASH[0]); return {x: lerp(h[0], 520, 0.4), y: h[1] + 90, z: ramp(t, N(16), N(17), 1.3, 1.15, 'out'), r: ramp(t, N(16), N(17), 5, 0, 'out')}; }},
  {a: N(17), b: N(18), inT: 'whipL', mb: 0.5, cam: follow((t) => mixPt(mid(t), blade(swordAt(pB(t), -1)), 0.55), 1.55, (t) => clamp(-(deg(swordAt(pB(t), -1).ang) + 180) * 0.25, -18, 18))},
  {a: N(18), b: N(19.5), inT: 'whipR', mb: 0.45, cam: follow((t) => mixPt(mid(t), blade(swordAt(pA(t), 1)), 0.4), 1.45, (t) => clamp((deg(swordAt(pA(t), 1).ang) + 60) * 0.22, -20, 20))},
  {a: N(19.5), b: N(21), inT: 'whipU', cam: (t) => { const m = mid(t); return {x: m[0], y: m[1] - 80, z: ramp(t, N(19.5), N(21), 1.0, 1.12), r: -2}; }, punches: [[N(20), 1.2, hitAt(CLASH[2])]]},
  {a: N(21), b: N(22.5), inT: 'spin', cam: (t) => { const h = hipAt(pA(t), 1); return {x: lerp(h[0], 520, 0.5), y: h[1] - 120, z: 1.2, r: ramp(t, N(21), N(22), 0, 360)}; }, punches: [[N(22), 1.25, hitAt(CLASH[3])]]},
  {a: N(22.5), b: FREEZE0, cam: (t) => { const h = hipAt(pA(t), 1); return {x: lerp(h[0], 590, 0.4), y: lerp(h[1], 1150, 0.35) - 80, z: 1.05, r: ramp(t, N(22.5), N(24), 3, -3)}; }, punches: [[N(24), 1.3, hitAt(CLASH[4])]]},
  {a: FREEZE0, b: FREEZE1, photo: [FREEZE0, FREEZE1], cam: () => { const h = hipAt(pA(FREEZE0 - 0.001), 1), c = hitAt(CLASH[4]); return {x: lerp(lerp(h[0], 590, 0.4), c[0], 0.6), y: lerp(lerp(h[1], 1150, 0.35) - 80, c[1], 0.6), z: 1.05 * 1.3, r: -3}; }},
  {a: FREEZE1, b: N(26), inT: 'zoom', look: 'hot', cam: (t) => { const h = hitNow(t); return {x: h[0], y: h[1], z: 2.1, r: 3}; },
    punches: [[N(25.25), 1.3, past(N(25.25))], [N(25.5), 1.6, past(N(25.5))], [N(25.75), 2.0, past(N(25.75))]]},
  {a: N(26), b: N(28), inT: 'whipU', mb: 0.5, cam: follow((t) => mixPt(mid(t), blade(swordAt(pB(t), -1)), 0.5), (t) => ramp(t, N(26), N(28), 1.5, 1.3), (t) => clamp(-(deg(swordAt(pB(t), -1).ang) + 120) * 0.15, -16, 16)), punches: [[N(27), 1.25, hitAt(CLASH[5])]]},
  // slow motion
  {a: N(28), b: N(31), look: 'slow', cam: follow(eyeB, (t) => ramp(t, N(28), N(31), 3.9, 4.6), (t) => ramp(t, N(28), N(31), -4, 2))},
  {a: N(31), b: N(34), look: 'slow', inT: 'whipL', cam: follow(eyeA, (t) => ramp(t, N(31), N(34), 3.9, 4.6), (t) => ramp(t, N(31), N(34), 3, -2))},
  {a: N(34), b: N(38), look: 'slow', inT: 'whipR', cam: (t) => { const m = mid(t); return {x: m[0], y: m[1] - 90, z: ramp(t, N(34), N(38), 0.95, 1.12), r: ramp(t, N(34), N(38), -5, 4)}; }, punches: [[N(37), 1.12, hitAt(SLOW_CLASH)]]},
  // back to speed: both go down
  {a: N(38), b: N(41), look: 'pop', cam: (t) => ({x: 540, y: ramp(t, N(38), N(41), 1150, 1260), z: ramp(t, N(38), N(41), 0.98, 0.84), r: 0}), punches: [[DOWN_A, 1.05]]},
  {a: N(41), b: END, look: 'pop', cam: (t) => ({x: 540, y: ramp(t, N(41), END, 1300, 1000), z: ramp(t, N(41), END, 0.84, 0.62), r: 0})},
];
const SHOTS: FShot[] = SHOTS0.map((s) => ({...s, cam: (t: number) => { const c = s.cam(s.photo ? frozen(t) : t); return {...c, z: c.z * pulse(t)}; }}));

const RGB_HITS = [N(15), N(15.5), N(16), N(18), N(20), N(22), N(24), N(25.75), N(27), N(28), N(37)];
const rgb = (t: number) => RGB_HITS.reduce((v, h) => (t >= h && t < h + 0.2 ? Math.max(v, 22 * (1 - (t - h) / 0.2)) : v), 0);
const IMPACTS = [N(16), N(24)];
const SHAKE: [number, number][] = [[N(16), 18], [N(17), 5], [N(18), 7], [N(20), 8], [N(22), 9], [N(24), 22], [N(25.25), 4], [N(25.5), 5], [N(25.75), 7], [N(27), 12], [N(37), 9], [DOWN_A, 8]];
const FLASHES: [number, number][] = [[N(16), 0.9], [N(24), 0.6], [FREEZE0, 0.85], [N(25.25), 0.3], [N(25.5), 0.4], [N(25.75), 0.5], [N(37), 0.45], [N(38), 0.35]];
const M = (f: string) => `lib/impact/${f}.ogg`;
const SFX: [string, number, number][] = [
  ['heartbeat', 0.1, 0.55], ['heartbeat', N(4), 0.6], ['heartbeat', N(8), 0.7], ['whoosh', N(3.8), 0.3], ['whoosh', N(7.8), 0.3],
  [M('impact_metal_light_000'), N(12.6), 0.5], ['whoosh', N(12.4), 0.35], ...[12, 12.5, 13, 13.5, 14, 14.5, 15, 15.5].map((n): [string, number, number] => ['tick', N(n), 0.4]),
  ['step', N(14.7), 0.5], ['step2', N(15.0), 0.5], ['step', N(15.3), 0.5], ['whoosh', N(15.55), 0.6],
  ['boom', N(16), 0.95], [M('impact_metal_heavy_000'), N(16), 0.9],
  ['whoosh', N(16.85), 0.5], [M('impact_metal_heavy_001'), N(18), 0.85], ['whoosh', N(18.8), 0.55],
  [M('impact_metal_medium_001'), N(20), 0.85], ['whoosh_down', N(21.05), 0.5], ['whoosh', N(21.6), 0.45], [M('impact_metal_heavy_002'), N(22), 0.85],
  ['jump', N(22.9), 0.4], ['whoosh', N(23.6), 0.5], ['boom', N(24), 0.9], [M('impact_metal_heavy_003'), N(24), 0.9], ['shutter', FREEZE0, 0.9],
  [M('impact_metal_light_002'), N(25.05), 0.5], ['shutter', N(25.25), 0.7], ['shutter', N(25.5), 0.75], ['shutter', N(25.75), 0.8],
  ['whoosh_down', N(26.1), 0.5], [M('impact_metal_heavy_004'), N(27), 0.85], ['thud', N(27), 0.5],
  ['record_stop', N(28), 0.85], ['heartbeat', N(29), 0.7], ['heartbeat', N(32), 0.7], ['heartbeat', N(35), 0.75],
  ['gong', N(37), 0.5], [M('impact_metal_heavy_000'), N(37), 0.6],
  ['fall', DOWN_A, 0.7], [M('impact_metal_light_003'), DOWN_A + 0.08, 0.45], [M('impact_metal_light_004'), DOWN_B + 0.1, 0.45], ['sigh', N(41.5), 0.45],
  ['snore', END + 1.2, 0.3],
];

// lettering: names under the eyes on the close-ups, numbers and quotes in the sky above the fight
const LAYOUT: Record<number, Layout> = {0: {y: 640}, 1: {y: 1430}, 2: {y: 1430}, 3: {y: 700}, 4: {y: 520}, 5: {y: 520}, 6: {y: 520}, 7: {y: 500}, 8: {y: 500}, 9: {y: 1460}, 10: {y: 1460}, 11: {y: 520}, 13: {y: 560}};

// the end card: the host lies down and sleeps (as in every episode)
const PH = new Tracks();
PH.K(0, {...STAND, ...POSE.weary, px: 640, face: 0}, 'lin');
act.sleep(PH, END + 0.05, 640);

export const FightEditEpisode: React.FC = () => (
  <EditShort duration={DUR} music="fight-edit/music.mp3" musicVol={0.95} shake={SHAKE}>
    {(t) => (
      <>
        {t < END && <FightFrame t={t} shots={SHOTS} world={world} impacts={IMPACTS} rgb={rgb} />}
        {t >= END && <AbsoluteFill><svg viewBox="0 0 1080 1920" width="100%" height="100%"><Outro t={t} at={END} /><Stickman p={PH.pose(t)} t={t} ground={1400} scale={1.55} mouth={0} /><Zzz t={t} at={END + 0.9} x={330} y={1250} /></svg></AbsoluteFill>}
        {t < END && <Shade mid={0.05} />}
        {t < END && <Grain t={t} amount={t < N(16) ? 0.12 : t >= N(28) && t < N(38) ? 0.1 : 0.05} />}
        <Letterbox t={t} until={N(16)} />
        <Words>
          {t < END && <FocusLines t={t} a={N(16)} b={N(16.6)} />}
          {t < END && <FocusLines t={t} a={N(24)} b={FREEZE0} color="#000" />}
          {t < END && <FocusLines t={t} a={N(27)} b={N(27.3)} />}
          {E.cards.map((c, i) => (c.tag ? <SerifTag key={'g' + i} t={t} at={N(c.at?.[0] ?? c.beats[0])} out={N(c.beats[1])} y={N(c.beats[0]) < N(16) ? 340 : 250}>{c.tag}</SerifTag> : null))}
          {E.cards.map((c, i) => (c.end ? null : <SerifLines key={i} t={t} c={c} N={N} L={LAYOUT[i] ?? {}} />))}
        </Words>
        <CutOverlays t={t} shots={[{a: N(48), b: DUR, inT: 'flash'}]} flashes={FLASHES} />
        {SFX.map(([name, at, vol], i) => <Sfx key={i} name={name} at={at} vol={vol} />)}
      </>
    )}
  </EditShort>
);
export const duration = DUR;
