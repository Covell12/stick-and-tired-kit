import React from 'react';
import {clamp, cues, lerp, Pose, REST, runPose, seg, smooth, STAND, Timing, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {INK, rig, Stickman} from '../../kit/Stickman';
import {GROUND} from '../../kit/backgrounds';
import {C, Dust, Float, Particles, Pill, Pop, Stars, Txt, Zzz} from '../../kit/props';
import {Outro, SfxCue, Short} from '../../kit/Short';
import {Ghost, GhostDefs, GhostDog, HeightLine, hostScale, JumpBar, PaperPlane, RecordBoard, RecordMarker, SandPit, SKey, Stadium, sView, sViewAt, SView, Ticks} from '../../kit/stadium';
import timingJson from './timing.json';

// Format: records (new, GUIDE 2b), "i tried to match world records". Look: full-colour ink athletics stadium by day (red track, crowd doing a
// Mexican wave, LED scoreboard counter at the top). New set: Stadium (src/kit/stadium.tsx), with a camera in METRES so every record stands
// at true scale next to the host (1.8 m). Each record: he tries, the board measures him, he fails, the record arrives as a ghost stickman
// (a white silhouette labelled "world record", never a drawing of the real person). Frame 1 is already mid-jump with the counter rolling.
// Ending: the usual lie-down outro; the last line ("then try the long jump again") loops back into frame 1.
const tm = timingJson as Timing;
const q = cues(tm);
const FPS = 30;

// ---------- cues ----------
const cutB = q.s('s3') - 0.12, cutC = q.s('s4') - 0.12, cutD = q.s('s5') - 0.12, cutE = q.s('s6') - 0.12, cutF = q.s('s7') - 0.12;
const cutEnd = q.e('s9') + 0.25, tAsleep = cutEnd + 0.25 + 0.38;
const win = (t: number, a: number, b: number, r = 0.12) => seg(t, a - r, a) * (1 - seg(t, b, b + r));
const ease = smooth;
const fmt = (x: number, d = 2) => x.toFixed(d);

// =====================================================================================================================
// A. LONG JUMP (s1, s2): mid-air at frame 1, face-plant at 3.10 m, the record ghost flies to 8.95 m
// =====================================================================================================================
const A_TAKE = -0.35, A_LAND = 0.55, A_MINE = 3.1, LJ = 8.95;
const gA2 = q.w('s1', 'nine') + 0.05, gA1 = gA2 - 0.8, gA0 = gA1 - 0.95;   // ghost: run from -9.5 m, take off at 0, land at 8.95
const tGetUp = gA0 - 0.55, tPassA = gA1 + 0.8 * (A_MINE / LJ);
const t1991 = q.w('s2', 'nineteen'), tFarther = q.w('s2', 'farther');
const aHostX = (t: number) => (t < A_LAND ? lerp(0, A_MINE, seg(t, A_TAKE, A_LAND)) : P.val('px', t) / 100);
const aHostAir = (t: number) => (t < A_LAND ? 0.55 * Math.sin(Math.PI * seg(t, A_TAKE, A_LAND)) : 0);
const aGhostX = (t: number) => (t < gA1 ? lerp(-9.5, 0, seg(t, gA0, gA1)) : t < gA2 ? lerp(0, LJ, seg(t, gA1, gA2)) : LJ + 0.25 * ease(seg(t, gA2, gA2 + 0.3)));
const aGhostAir = (t: number) => (t > gA1 && t < gA2 ? 1.1 * Math.sin(Math.PI * seg(t, gA1, gA2)) : 0);
const FLY: Pose = {kn: 1, face: 1, hy: 142, lean: 0.12, tilt: -0.1, lfx: 72, lfy: 92, rfx: 96, rfy: 80, a1: 1.3, a2: 1.7, b1: 1.9, b2: 1.6, eo: 1.5, mo: 0.6, brow: 1, rot: 0};
const SITLAND: Pose = {kn: 1, face: 1, hy: 58, lean: 0.25, tilt: 0.05, lfx: 92, lfy: 58, rfx: 112, rfy: 54, a1: 0.9, a2: 1.4, b1: 1.4, b2: 1.6, rot: 0};
const viewA = (t: number) => sViewAt(t, [[0, 1.9, 235], [A_LAND + 0.1, 3.3, 235, 'out'], [gA0 - 0.1, 3.4, 230, 'lin'], [gA2 + 0.15, 5.0, 100, 'io'], [q.s('s2') + 0.2, 5.1, 100, 'lin'], [q.e('s2'), 5.9, 108, 'io'], [cutB, 6.0, 110, 'lin']]);
const ghostPoseA = (t: number): Pose => {
  if (t < gA1) return {...STAND, ...REST, ...runPose((aGhostX(t) + 20) / 1.5)};
  if (t < gA2) return {...STAND, ...REST, ...FLY};
  return {...STAND, ...REST, ...SITLAND, ...(t > gA2 + 0.45 ? {hy: lerp(58, 142, ease(seg(t, gA2 + 0.45, gA2 + 0.8))), lfx: lerp(92, -32, ease(seg(t, gA2 + 0.45, gA2 + 0.8))), rfx: lerp(112, 32, ease(seg(t, gA2 + 0.45, gA2 + 0.8))), lfy: lerp(58, 142, ease(seg(t, gA2 + 0.45, gA2 + 0.8))), rfy: lerp(54, 142, ease(seg(t, gA2 + 0.45, gA2 + 0.8))), kn: 0, b1: 2.6, b2: 3.0} : {})};
};

// =====================================================================================================================
// B. HIGH JUMP (s3): the ghost flops over 2.45 m, he jumps and reaches, 65 cm short
// =====================================================================================================================
const HJ = 2.45, vB = sView(0, 300);
const gB1 = cutB + 0.5, gB2 = gB1 + 0.75;          // ghost take-off and landing on the mat
const tHJ = q.w('s3', 'two'), tWay = q.w('s3', 'way'), tHead3 = q.w('s3', 'head');
const tJumpB = Math.min(tWay - 0.05, cutC - 1.0);
const tWalkB = Math.min(Math.max(tHJ + 0.1, gB2 + 0.55), tJumpB - 0.68);
const bGhostX = (t: number) => (t < gB1 ? lerp(-3.4, -1.0, seg(t, cutB, gB1)) : t < gB2 ? lerp(-1.0, 1.25, seg(t, gB1, gB2)) : 1.25);
const bGhostAir = (t: number) => { const u = seg(t, gB1, gB2); return t < gB1 ? 0 : 0.62 * u + 2.05 * Math.sin(Math.PI * Math.min(1, u * 1.08)); };
const ghostPoseB = (t: number): Pose => {
  if (t < gB1) return {...STAND, ...REST, ...runPose((t - cutB) * 2.8)};
  const u = seg(t, gB1, gB2);
  return {...STAND, ...REST, rot: lerp(0, -1.5, ease(seg(u, 0, 0.45))), hy: lerp(142, 26, ease(seg(u, 0, 0.45))), kn: 1, face: 1,
    a1: -2.6, a2: -2.9, b1: 0.6, b2: 0.4, lfx: lerp(-32, 70, u), lfy: lerp(142, 120, u), rfx: lerp(32, 95, u), rfy: lerp(142, 110, u), tilt: -0.2};
};
const bHostAir = (t: number) => 0.42 * Math.sin(Math.PI * seg(t, tJumpB + 0.12, tJumpB + 0.62));

// =====================================================================================================================
// C. 100 M (s4): he sprints, the ghost passes at 37.6 km/h average
// =====================================================================================================================
const tGo = cutC + 0.25, tPass = q.w('s4', 'nine'), V_ME = 4.2, V_WR = 100 / 9.58;
const cHostX = (t: number) => { const u = Math.max(0, t - tGo); return u < 0.7 ? 0.5 * (V_ME / 0.7) * u * u : 0.5 * V_ME * 0.7 + V_ME * (u - 0.7); };
const cHostV = (t: number) => (t < tGo ? 0 : Math.min(V_ME, (V_ME / 0.7) * (t - tGo)));
const tStopC = tPass + 0.12;
const cHostXStop = (t: number) => (t < tStopC ? cHostX(t) : cHostX(tStopC) + V_ME * 0.35 * (1 - Math.exp(-(t - tStopC) / 0.35)));
const cGhostX = (t: number) => cHostX(tPass) + V_WR * (t - tPass);
const viewC = (t: number): SView => sView(cHostXStop(t) + 1.15, 230);
const RUN_M = 1.51;   // metres per run cycle at true size (RUN_STRIDE * scale / k)

// =====================================================================================================================
// D. POLE VAULT (s5): he runs with the pole, gets stuck on top of it and tips over; the ghost clears 6.31 m
// =====================================================================================================================
const PV = 6.31, BOX = 0.4, POLE = 4.4, PR = 2.25;
const tPlant = q.w('s5', 'record') - 0.05, tTop = tPlant + 0.55, tTip = Math.min(q.w('s5', 'six') + 0.55, cutE - 0.95), tCrash = tTip + 0.55;
const tAgain = q.w('s5', 'again'), tSix = q.w('s5', 'six');
const gD1 = tSix - 0.55, gD2 = tSix + 0.35;   // ghost take-off and landing; crosses the bar on "six"
const dRunX = (t: number) => lerp(-5.2, BOX - PR, ease(seg(t, cutD, tPlant)) * 0.4 + seg(t, cutD, tPlant) * 0.6);
const dAng = (t: number) => (t < tPlant ? Math.PI : t < tTop ? lerp(Math.PI, 1.63, ease(seg(t, tPlant, tTop))) : t < tTip ? 1.63 + 0.07 * Math.sin((t - tTop) * 9) : lerp(1.63 + 0.07 * Math.sin((tTip - tTop) * 9), Math.PI + 0.05, seg(t, tTip, tCrash) ** 2));
const dHand = (t: number) => (t < tPlant ? null : {x: BOX + PR * Math.cos(dAng(t)), h: PR * Math.sin(dAng(t))});
const viewD = (t: number) => sViewAt(t, [[cutD, -3.6, 250], [tPlant - 0.1, -1.4, 250, 'lin'], [tPlant + 0.6, 1.0, 110, 'io'], [cutE, 1.05, 111, 'lin']]);
const gDX = (t: number) => (t < gD1 ? lerp(-6, -1.2, seg(t, gD1 - 0.6, gD1)) : t < gD2 ? lerp(-1.2, 2.0, seg(t, gD1, gD2)) : 2.0);
const gDAir = (t: number) => (t < gD1 || t > gD2 + 0.1 ? (t > gD2 ? 0.8 : 0) : 0.8 * seg(t, gD1, gD2) + 6.05 * Math.sin(Math.PI * seg(t, gD1, gD2)));
const ghostPoseD = (t: number): Pose => {
  if (t < gD1) return {...STAND, ...REST, ...runPose(t * 2.9), b1: 1.4, b2: 1.2};
  const u = seg(t, gD1, gD2);
  return {...STAND, ...REST, kn: 1, face: 1, rot: lerp(0, -1.45, ease(seg(u, 0.2, 0.55))), hy: lerp(142, 26, ease(seg(u, 0.2, 0.55))), a1: -2.7, a2: -2.9, b1: 0.5, b2: 0.3, lfx: 70, lfy: 118, rfx: 92, rfy: 110};
};

// =====================================================================================================================
// E. DOG (s6): a ghost greyhound sails over 1.917 m, just over his head; he ducks
// =====================================================================================================================
const DOG = 1.917, vE = sView(0.2, 300);
const tDogPeak = q.w('s6', 'one') + 0.1, tDog0 = tDogPeak - 0.45, tDog1 = tDogPeak + 0.45;
const tHigher = q.w('s6', 'higher'), tHead6 = q.w('s6', 'head');
const eDogX = (t: number) => (t < tDog0 ? lerp(-4.2, -1.55, seg(t, cutE, tDog0)) : lerp(-1.55, 2.4, seg(t, tDog0, tDog1 + 0.2)));
const eDogH = (t: number) => (t < tDog0 || t > tDog1 + 0.2 ? 0 : (DOG + 0.08) * Math.sin(Math.PI * seg(t, tDog0, tDog1 + 0.2)));

// =====================================================================================================================
// F. PAPER PLANE (s7, s8, s9): his plane drops at his feet, the record plane flies 98.43 m; eleven long jumps; 55 of him
// =====================================================================================================================
const PP = 98.43, tThrow = q.w('s7', 'paper'), tMyPlane = tThrow + 0.75;
const gF1 = tMyPlane + 0.05, gF2 = Math.max(q.w('s7', 'eight') + 0.15, gF1 + 1.4);
const tEleven = q.w('s8', 'eleven'), tRec8 = q.w('s8', 'long'), tS9 = q.s('s9'), tLie = q.w('s9', 'lie');
const fPlaneU = (t: number) => seg(t, gF1, gF2);
const fPlaneX = (t: number) => 0.4 + (PP - 0.4) * (1 - (1 - fPlaneU(t)) ** 2.2);
const fPlaneH = (t: number) => { const u = fPlaneU(t); return 1.95 * (1 - u) + 3.2 * Math.sin(Math.PI * u) * (1 - 0.4 * u); };
const myPlane = (t: number) => { const u = seg(t, tThrow, tMyPlane); return {x: 0.4 + 0.9 * Math.sin(u * 2.2), h: 1.95 + 0.9 * Math.sin(Math.PI * u * 0.8) - 2.0 * u * u, rot: lerp(-10, 75, u * u)}; };
const viewF = (t: number): SView => {
  if (t < gF1) return sView(1.0, 300);
  if (t < tS9 - 0.1) {
    const u = ease(seg(t, gF1, gF2)), k = Math.exp(lerp(Math.log(300), Math.log(8.9), u)), d = lerp(260, 440, u);
    const follow = fPlaneX(t) - d / k;
    return sView(lerp(1.0, follow, ease(seg(t, gF1, gF1 + 0.35))), k);
  }
  // whip back to him: his screen x moves 90 -> 360 while k grows, so he stays in frame
  const u = ease(seg(t, tS9 - 0.1, tS9 + 0.55)), k = Math.exp(lerp(Math.log(8.9), Math.log(270), u)), hs = lerp(540 - (PP / 2 + 0.6) * 8.9, 380, u);
  return sView(0 - (hs - 540) / k, k);
};

// ---------- performance (P.px is the host's position in CENTIMETRES in the scene's world; converted per scene) ----------
const P = new Tracks({...REST, ...STAND, px: 0, face: 1, eo: 1, lx: 0, ly: 0, mo: 0, smile: 1, xe: 0, wink: 0, brow: 0, sq: 0});
// A: face-plant, gets up, recoils as the ghost flies past, shock at the record, walks over, shrugs
P.K(0, {...FLY, px: 0}, 'lin');
P.K(A_LAND, {px: A_MINE * 100, rot: 1.3, hy: 34, lean: 0.1, tilt: 0.1, kn: 1, lfx: -60, lfy: 110, rfx: -90, rfy: 70, a1: 2.3, a2: 2.0, b1: 2.6, b2: 2.3, eo: 1.9, mo: 0.7}, 'in');
P.H(tGetUp); act.getUp(P, tGetUp, A_MINE * 100, {face: 0.3, kn: 0, rot: 0, eo: 1.2, mo: 0.4});
P.K(tGetUp + 0.6, {...POSE.neutralFace, face: -0.6, lx: -1});
P.H(tPassA - 0.12); act.recoil(P, tPassA - 0.1, -25);
P.K(tPassA + 0.55, {face: 0.8, lx: 1, eo: 1.3});
P.H(gA2 - 0.05); act.shock(P, gA2, {face: 0.8});
P.K(gA2 + 0.6, {...POSE.neutralFace, face: 0.8, lx: 1, eo: 1.4});
act.walkTo(P, q.s('s2') + 0.05, 640, 1.0);
P.K(q.s('s2') + 1.3, {...POSE.lookRight, ...POSE.presentUp, b1: 1.9, b2: 1.6, ly: 0, eo: 1.2});
P.H(t1991 - 0.1); P.K(t1991 + 0.25, {...POSE.shrug, face: 0.3});
P.H(cutB - 0.05);
// B: watches the ghost flop, walks under the bar, jumps and reaches up, lands, stares at the gap
P.K(cutB, {...STAND, ...REST, ...POSE.neutralFace, px: 75, face: -0.7, lx: -1, rot: 0, eo: 1.2}, 'lin');
P.H(gB2 - 0.15); act.recoil(P, gB2 - 0.1, -12);
P.K(Math.min(gB2 + 0.5, tWalkB - 0.01), {face: 0.2, lx: 0, ly: -1, tilt: -0.1});
act.walkTo(P, tWalkB, -50, 0.5);
P.H(tJumpB, 'hy', 'lfy', 'rfy', 'a1', 'a2', 'b1', 'b2');
P.K(tJumpB + 0.12, {hy: 112, lfy: 112, rfy: 112, b1: 0.4, b2: 0.2, a1: -0.4, a2: -0.2, eo: 1.2, brow: -1, ly: -1}, 'io');
P.K(tJumpB + 0.35, {hy: 142, lfy: 150, rfy: 150, b1: 3.05, b2: 3.1, a1: -0.6, a2: -0.4, eo: 1.4, mo: 0.6, face: 0.3}, 'out');
P.K(tJumpB + 0.65, {hy: 124, lfy: 124, rfy: 124}, 'in'); P.K(tJumpB + 0.9, {...STAND, b1: 2.6, b2: 2.9, mo: 0, eo: 1, brow: 0, ly: -1, face: 0.2});
P.H(cutC - 0.05);
// C: sprint start, runs, the ghost passes: shock, hat flies, slides to a stop and slumps
P.K(cutC, {...STAND, ...REST, ...POSE.neutralFace, px: 0, face: 1, hy: 96, lfx: -40, lfy: 96, rfx: 60, rfy: 70, lean: 0.55, a1: 0.2, a2: 0.1, b1: 0.3, b2: 0.2, kn: 1, brow: -1}, 'lin');
P.H(tGo - 0.02);
P.K(tStopC, {...STAND, kn: 1, face: 1, lean: 0.3}, 'lin');
act.shock(P, tStopC, {face: -0.4, lx: -1});
P.K(tStopC + 0.55, {...STAND, ...POSE.ohNo, face: 0.8, lx: 1, kn: 0}, 'io');
P.H(Math.min(q.e('s4') - 0.2, cutD - 0.5)); act.slump(P, Math.min(q.e('s4') - 0.15, cutD - 0.45));
P.H(cutD - 0.05);
// D: runs with the pole, plants, clings to the top, wobbles, tips over backwards
P.K(cutD, {...STAND, ...REST, ...POSE.neutralFace, px: 0, face: 1, brow: -1, rot: 0}, 'lin');
P.H(tPlant);
P.K(tPlant + 0.25, {kn: 1, face: 1, hy: 140, lfx: 18, lfy: 128, rfx: -16, rfy: 134, a1: -2.9, a2: -3.05, b1: 2.9, b2: 3.05, lean: 0, eo: 1.5, mo: 0.6, brow: 1}, 'io');
P.H(tTip); P.K(tTip + 0.4, {rot: -1.2, eo: 1.9, mo: 1}, 'in');
P.K(tCrash, {...POSE.lying, xe: 1, mo: 0.4}, 'in');
P.H(cutE - 0.05);
// E: watches the dog come, ducks under it (hat pops), stands, follows it with his eyes, points up at the bar
P.K(cutE, {...STAND, ...REST, ...POSE.neutralFace, px: 55, face: -0.7, lx: -1, rot: 0, xe: 0, mo: 0}, 'lin');
P.H(tDogPeak - 0.3);
P.K(tDogPeak - 0.1, {hy: 86, lfy: 86, rfy: 86, lfx: -50, rfx: 50, a1: -1.0, a2: -3.3, b1: 1.0, b2: 3.3, eo: 1.9, mo: 0.8, brow: 1, tilt: 0.25}, 'out');
P.H(tDogPeak + 0.25); P.K(tDogPeak + 0.55, {...STAND, ...REST, face: 0.85, lx: 1, eo: 1.4, mo: 0.3, tilt: 0.05}, 'io');
P.H(tHigher - 0.05); P.K(tHigher + 0.25, {b1: 2.95, b2: 3.05, a1: -0.4, a2: 0.3, face: 0.1, ly: -1, lx: 0, eo: 1.2, mo: 0});
P.H(cutF - 0.05);
// F: winds up, throws, watches his plane flop, then the record one; slumps; sign-off
P.K(cutF, {...STAND, ...REST, ...POSE.neutralFace, px: 0, face: 1, rot: 0}, 'lin');
P.K(tThrow - 0.3, {b1: -1.6, b2: -2.3, a1: 0.8, a2: 1.2, lean: -0.12, eo: 1.1, brow: -1, tilt: -0.1}, 'io');
P.K(tThrow + 0.05, {b1: 1.9, b2: 1.6, a1: -0.6, a2: -0.3, lean: 0.2, brow: 0}, 'out');
P.K(tThrow + 0.5, {...REST, lean: 0, ly: 1, face: 0.9, lx: 1, tilt: 0.15});
P.H(tMyPlane); P.K(tMyPlane + 0.25, {...POSE.facepalm, face: 0.6});
P.H(gF1 + 0.2); P.K(gF1 + 0.45, {...STAND, ...REST, face: 0.9, lx: 1, ly: -0.6, eo: 1.5, mo: 0.4, tilt: 0}, 'io');
P.H(tS9 - 0.05); P.K(tS9 + 0.4, {...POSE.weary, ...POSE.lookCam}); act.slump(P, tLie);
P.H(cutEnd);
P.K(cutEnd + 0.01, {...STAND, ...POSE.weary, px: 640, face: 0, rot: 0}, 'lin');
act.sleep(P, cutEnd + 0.25, 640);

// ---------- camera (the metre camera does the travelling; this adds punches), shake, sound ----------
const CAM = new Tracks({z: 1, cx: 540, cy: 960});
const punch = (t: number, z = 1.08, cy = 960, hold = 0.35) => { CAM.H(t - 0.02).K(t + 0.12, {z, cy}, 'out').H(t + hold).K(t + hold + 0.3, {z: 1, cy: 960}, 'io'); };
punch(A_LAND, 1.07, 1100, 0.2); punch(gA2 + 0.05, 1.05, 960, 0.3);
punch(tStopC, 1.08, 1050, 0.25);
punch(tCrash, 1.06, 1200, 0.15);
punch(tDogPeak, 1.07, 900, 0.25);
punch(tMyPlane, 1.08, 1250, 0.25);
const IMPACTS: [number, number][] = [[A_LAND, 14], [gA2, 8], [gB2, 8], [tStopC, 10], [tCrash, 16], [tDogPeak - 0.1, 8], [tMyPlane, 8], [gF2, 10], [tAsleep, 12]];
const stepsIn = (a: number, b: number, rate: number) => Array.from({length: Math.max(0, Math.floor((b - a) * rate))}).map((_, i): SfxCue => [i % 2 ? 'step2' : 'step', a + i / rate, 0.35]);
const SFX: SfxCue[] = [
  ['crunch', A_LAND, 0.6], ['thud', A_LAND + 0.02, 0.5], ['spit', tGetUp + 0.25, 0.35],
  ['whoosh', gA0 + 0.3, 0.35], ...stepsIn(gA0, gA1, 6).map(([n, x]): SfxCue => [n, x, 0.25]), ['jump', gA1, 0.35], ['whoosh', tPassA - 0.1, 0.45],
  ['crunch', gA2, 0.45], ['applause', gA2 + 0.05, 0.35], ['stamp', gA2 + 0.08, 0.45], ['huh', gA2 + 0.2, 0.3],
  ...stepsIn(q.s('s2') + 0.05, q.s('s2') + 1.05, 5), ['pop', t1991, 0.4], ['sigh', t1991 + 0.25, 0.35],
  ...stepsIn(cutB + 0.05, gB1, 6).map(([n, x]): SfxCue => [n, x, 0.25]), ['jump', gB1, 0.35], ['whoosh', gB1 + 0.15, 0.3], ['thud', gB2, 0.45], ['applause', gB2 + 0.05, 0.3],
  ['pop', tHJ, 0.35], ['jump', tJumpB + 0.12, 0.4], ['thud', tJumpB + 0.62, 0.3], ['pop_hi', tWay + 0.1, 0.35],
  ['snap', tGo - 0.02, 0.6], ...stepsIn(tGo, tStopC, 5.5), ['whoosh', tPass - 0.15, 0.6], ['skid', tStopC + 0.1, 0.4], ['pop', q.w('s4', 'record'), 0.35], ['pop_hi', tPass + 0.1, 0.4], ['applause', tPass + 0.2, 0.25], ['sigh', q.e('s4') - 0.1, 0.3],
  ...stepsIn(cutD + 0.05, tPlant, 5.5), ['thud', tPlant, 0.35], ['boing', tPlant + 0.1, 0.4], ['pop', tAgain, 0.35],
  ...stepsIn(gD1 - 0.6, gD1, 6).map(([n, x]): SfxCue => [n, x, 0.2]), ['whoosh', gD1 + 0.1, 0.4], ['thud', gD2, 0.3], ['applause', gD2 + 0.05, 0.3], ['pop_hi', tSix + 0.3, 0.35],
  ['slide_down', tTip + 0.05, 0.3], ['fall', tCrash, 0.6],
  ...stepsIn(cutE, tDog0, 7).map(([n, x]): SfxCue => [n, x, 0.2]), ['whoosh', tDog0 + 0.05, 0.5], ['huh', tDogPeak + 0.1, 0.2], ['pop', Math.min(tDog1 + 0.05, cutF - 1.6), 0.35], ['pop_hi', tDog1, 0.35], ['applause', tDog1 + 0.1, 0.3],
  ['paper', tThrow - 0.25, 0.45], ['whoosh', tThrow, 0.3], ['crunch', tMyPlane, 0.35], ['rimshot', tMyPlane + 0.1, 0.3],
  ['whoosh', gF1 + 0.05, 0.45], ['whoosh_down', gF1 + 0.8, 0.3], ['paper', gF2, 0.35], ['stamp', gF2 + 0.05, 0.45], ['applause', gF2 + 0.1, 0.4],
  ...Array.from({length: 11}).map((_, i): SfxCue => ['tick', tEleven + 0.05 + i * 0.07, 0.25]), ['pop_hi', tRec8, 0.4],
  ['whoosh', tS9 - 0.08, 0.35], ['sigh', tS9 + 0.3, 0.3],
  ['slide_down', cutEnd + 0.3, 0.25], ['fall', tAsleep, 0.6], ['pop', cutEnd + 0.15], ['pop_hi', cutEnd + 0.33], ['bell', cutEnd + 0.6, 0.22],
];

// ---------- pieces ----------
const Chip: React.FC<{t: number; a: number; b: number; x?: number; y?: number; text: string; fill?: string; seed?: number; size?: number}> = ({t, a, b, x = 540, y = 540, text, fill = '#fff', seed = 0, size = 44}) => (
  <Pop t={t} at={a} out={b} x={x} y={y} rot={-2}><Float t={t} seed={seed}><Pill text={text} size={size} fill={fill} /></Float></Pop>
);
/** a vertical gap bracket with a label (screen px) */
const Gap: React.FC<{x: number; y0: number; y1: number; u: number}> = ({x, y0, y1, u}) => {
  if (u <= 0.01) return null;
  const y = lerp(y0, y1, u);
  return (
    <g>
      <line x1={x} y1={y0} x2={x} y2={y} stroke={INK} strokeWidth={14} strokeLinecap="round" /><line x1={x} y1={y0} x2={x} y2={y} stroke={C.yel} strokeWidth={7} strokeLinecap="round" />
      {[y0, y].map((yy, i) => <line key={i} x1={x - 26} y1={yy} x2={x + 26} y2={yy} stroke={INK} strokeWidth={9} strokeLinecap="round" />)}
    </g>
  );
};
/** the host drawn in a metre view (P.px is ignored; x and air are metres) */
const Host: React.FC<{p: Pose; t: number; v: SView; x: number; air?: number; handB?: React.ReactNode; shadow?: boolean}> = ({p, t, v, x, air = 0, handB, shadow = true}) => (
  <g>
    {air > 0.05 && shadow && <ellipse cx={v.sx(x)} cy={v.gy + 4} rx={Math.max(20, 0.35 * v.k)} ry={10} fill="#000" opacity={0.12} />}
    <Stickman p={{...p, px: v.sx(x)}} t={t} ground={v.sy(air)} scale={hostScale(v)} mouth={q.mouth(t)} shadow={shadow && air < 0.05} handB={handB} />
  </g>
);
const runBlend = (p: Pose, phase: number, amt: number) => { if (amt <= 0) return p; const r = runPose(phase); for (const k in r) p[k] = lerp(p[k], r[k], amt); return p; };

export const RecordScaleEpisode: React.FC = () => (
  <Short tm={tm} voice="record-scale/vo.wav" music="record-scale/music.mp3" musicVol={0.12} cam={CAM} impacts={IMPACTS} cuts={[cutB, cutC, cutD, cutE, cutF, cutEnd]} sfx={SFX} drift={0.02}>
    {(t) => {
      const p = alive(P, t);
      const scene = t < cutB ? 'A' : t < cutC ? 'B' : t < cutD ? 'C' : t < cutE ? 'D' : t < cutF ? 'E' : t < cutEnd ? 'F' : 'END';
      if (scene === 'END') return (
        <g>
          <Outro t={t} at={cutEnd} />
          <Dust t={t} at={tAsleep} x={330} y={GROUND} /><Dust t={t} at={tAsleep} x={700} y={GROUND} dir={-1} />
          <Stickman p={p} t={t} ground={GROUND} scale={1.55} mouth={q.mouth(t)} />
          <Zzz t={t} at={tAsleep + 0.2} x={p.px - 317} y={GROUND - 190} />
        </g>
      );
      // ---------------------------------------------------------------- A
      if (scene === 'A') {
        const v = viewA(t), hx = aHostX(t), gx = aGhostX(t), mine = Math.min(hx, A_MINE), rec = gx > A_MINE && t > gA1 ? Math.min(gx, LJ) : 0;
        const gold = rec > 0 ? 1 : 0;
        return (
          <g>
            <GhostDefs />
            <Stadium t={t} v={v} />
            <Ticks v={v} from={0} to={11} />
            <SandPit v={v} dents={[...(t > A_LAND ? [A_MINE] : []), ...(t > gA2 ? [LJ] : [])]} />
            <Particles t={t} at={A_LAND} x={v.sx(A_MINE + 0.4)} y={v.gy} n={22} seed="sandA" colors={['#f2d28b', '#d9b26a', '#fff1c4']} spread={[-160, -20]} speed={[300, 800]} grav={1800} life={0.8} size={10} />
            <Particles t={t} at={gA2} x={v.sx(LJ)} y={v.gy} n={16} seed="sandG" colors={['#f2d28b', '#d9b26a']} spread={[-160, -20]} speed={[200, 600]} grav={1800} life={0.7} size={7} />
            <RecordMarker v={v} x={LJ} dx={-40} t={t} label="8.95 m" sub="world record" s={seg(t, gA2, gA2 + 0.01) * (0.6 + 0.4 * Math.min(1, (t - gA2) * 5))} />
            {t > gA0 && <Ghost p={ghostPoseA(t)} t={t} v={v} x={gx} h={aGhostAir(t)} labelO={seg(t, gA0 + 0.2, gA0 + 0.4) * (1 - seg(t, gA2 - 0.1, gA2))} />}
            <Host p={p} t={t} v={v} x={hx} air={aHostAir(t)} />
            {/* sand on his face after the face-plant */}
            {t > tGetUp + 0.3 && t < q.s('s2') + 0.5 && (() => { const R = rig(p, t), S = hostScale(v); return <g>{[0, 1, 2, 3].map((i) => <circle key={i} cx={v.sx(hx) + S * (R.head[0] + 30 + i * 9)} cy={v.gy + S * (R.head[1] + 22 + (i % 2) * 8)} r={5} fill="#d9b26a" />)}</g>; })()}
            <RecordBoard t={t} title="LONG JUMP" value={`${fmt(rec > 0 ? rec : mine)} m`} tag={gold ? 'world record' : 'me'} gold={gold} bump={(t > A_LAND ? 1 - seg(t, A_LAND, A_LAND + 0.3) : 0) + (t > gA2 ? 1 - seg(t, gA2, gA2 + 0.3) : 0)} />
            <Chip t={t} a={t1991} b={cutB} y={560} text="Tokyo, 1991" seed={2} />
          </g>
        );
      }
      // ---------------------------------------------------------------- B
      if (scene === 'B') {
        const v = vB, gh = bGhostAir(t), hxB = p.px / 100;
        const recH = t < gB1 ? 0 : Math.min(HJ, Math.max(0, gh + (t > gB1 + 0.2 ? 0.4 : 0)));
        const shown = t > gB1 + 0.4 ? HJ : recH;
        return (
          <g>
            <GhostDefs />
            <Stadium t={t} v={v} />
            <JumpBar v={v} x={0} h={HJ} half={1.4} />
            <Ghost p={ghostPoseB(t)} t={t} v={v} x={bGhostX(t)} h={gh} opacity={0.92 * (1 - seg(t, tWay - 0.2, tWay + 0.2))} labelO={t < gB1 ? 1 : 1 - seg(t, gB1, gB1 + 0.15)} />
            <Host p={p} t={t} v={v} x={hxB} air={bHostAir(t)} />
            <Gap x={v.sx(0.32)} y0={v.sy(1.8)} y1={v.sy(HJ)} u={ease(seg(t, tWay, tWay + 0.3))} />
            <HeightLine v={v} h={1.8} x0={-1.05} x1={0.45} o={seg(t, tWay, tWay + 0.2)} />
            <Pop t={t} at={tWay + 0.15} x={v.sx(0.42)} y={v.sy(2.12) + 20} rot={-2}><Float t={t} seed={5}><Txt size={64} fill={C.yel} stroke={INK} sw={16} anchor="start">65 cm</Txt><Txt y={50} size={36} fill="#fff" stroke={INK} sw={10} anchor="start">over my head</Txt></Float></Pop>
            <RecordBoard t={t} title="HIGH JUMP" value={`${fmt(shown)} m`} tag="world record" gold={1} bump={t > gB1 + 0.4 ? 1 - seg(t, gB1 + 0.4, gB1 + 0.7) : 0} />
            <Chip t={t} a={q.w('s3', 'record')} b={cutC} y={540} text="Salamanca, 1993" seed={6} />
          </g>
        );
      }
      // ---------------------------------------------------------------- C
      if (scene === 'C') {
        const v = viewC(t), hx = cHostXStop(t), gx = cGhostX(t);
        const running = t >= tGo && t < tStopC + 0.05;
        const pc = runBlend({...p}, cHostX(t) / RUN_M, running ? seg(t, tGo, tGo + 0.15) * (1 - seg(t, tStopC - 0.05, tStopC + 0.05)) : 0);
        const ghostIn = t > tPass - 1.2 && v.sx(gx) < 1400;
        const after = t > tPass;
        const kmh = after ? 37.6 : cHostV(t) * 3.6;
        return (
          <g>
            <GhostDefs />
            <Stadium t={t} v={v} />
            <Ticks v={v} />
            <rect x={v.sx(0) - 6} y={v.gy} width={12} height={300} fill="#fff" />
            {ghostIn && <g>
              {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={v.sx(gx) - 120 - i * 50} y1={v.sy(0.3 + i * 0.32)} x2={v.sx(gx) - 320 - i * 70} y2={v.sy(0.3 + i * 0.32)} stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.7} />)}
              <Ghost p={{...STAND, ...REST, ...runPose(gx / RUN_M)}} t={t} v={v} x={gx} />
            </g>}
            <Host p={pc} t={t} v={v} x={hx} />
            {after && t < tPass + 1.4 && <Particles t={t} at={tPass + 0.02} x={v.sx(hx)} y={v.sy(1.6)} n={10} seed="wind" colors={['#fff']} spread={[-20, 20]} speed={[500, 900]} grav={0} life={0.5} size={6} />}
            <RecordBoard t={t} title="100 M" value={`${fmt(kmh, 1)} km/h`} tag={after ? 'world record average' : 'me'} gold={after ? 1 : 0} bump={after ? 1 - seg(t, tPass, tPass + 0.3) : 0} />
            <Chip t={t} a={q.w('s4', 'record')} b={cutD} y={540} text="Berlin, 2009" seed={7} />
            <Pop t={t} at={q.w('s4', 'seconds') - 0.1} x={540} y={730} rot={3}><Float t={t} seed={8}><Txt size={120} fill="#fff" stroke={INK} sw={26}>9.58 s</Txt></Float></Pop>
          </g>
        );
      }
      // ---------------------------------------------------------------- D
      if (scene === 'D') {
        const v = viewD(t), hand = dHand(t);
        const running = t < tPlant;
        const hx = running ? dRunX(t) : hand!.x, air = running ? 0 : Math.max(0, hand!.h - 1.75);
        const pd = runBlend({...p}, dRunX(t) / RUN_M, running ? 1 - seg(t, tPlant - 0.05, tPlant + 0.05) : 0);
        if (running) { pd.b1 = 1.2; pd.b2 = 0.9; }
        if (!running && t < tCrash) pd.rot = (pd.rot ?? 0) + (t < tTip ? 0.06 * Math.sin((t - tTop) * 9) : 0);
        // the pole: carried (tip forward and down), then from the box to his hands
        const S = hostScale(v), R = rig(pd, t), hxs = v.sx(hx) + S * R.bh[0], hys = v.sy(air) + S * R.bh[1];
        const tipX = running ? hxs + POLE * v.k * 0.97 : v.sx(BOX), tipY = running ? hys + POLE * v.k * 0.22 : v.gy;
        const dl = Math.hypot(hxs - tipX, hys - tipY) || 1, topX = running ? hxs : tipX + (hxs - tipX) * (POLE * v.k) / dl, topY = running ? hys : tipY + (hys - tipY) * (POLE * v.k) / dl;
        const myH = running ? 0 : Math.max(0, air);
        const gAir = gDAir(t), gx = gDX(t), gShown = t > (gD1 + gD2) / 2 ? PV : t > gD1 ? Math.min(PV, gAir + 0.4) : 0;
        const showRec = t > gD1 + 0.3;
        return (
          <g>
            <GhostDefs />
            <Stadium t={t} v={v} />
            <JumpBar v={v} x={BOX + 0.4} h={PV} half={1.6} mat={0.8} />
            <rect x={v.sx(BOX) - 0.25 * v.k} y={v.gy - 4} width={0.5 * v.k} height={16} fill="#888" stroke={INK} strokeWidth={4} />
            {/* 3.5 of me */}
            {t > tSix + 0.2 && <g>{[0, 1, 2, 3].map((i) => { const a = tSix + 0.2 + i * 0.12, u = ease(seg(t, a, a + 0.2)); if (u <= 0) return null;
              return <g key={i} clipPath={i === 3 ? 'url(#halfMe)' : undefined}><Stickman p={{...STAND, ...REST, px: v.sx(3.25), eo: 1, face: 0.2, lx: 0, ly: 0, mo: 0, smile: 1, xe: 0, wink: 0, brow: 0, sq: 0, rot: 0, tilt: 0, lean: 0}} t={t} ground={v.sy(i * 1.8) - (1 - u) * 60} scale={hostScale(v)} shadow={i === 0} hat={false} /></g>; })}
              <clipPath id="halfMe"><rect x={v.sx(3.25) - 200} y={v.sy(3 * 1.8 + 0.9)} width={400} height={0.9 * v.k} /></clipPath>
              <HeightLine v={v} h={PV} x0={2.5} x1={4.4} o={seg(t, tSix + 0.5, tSix + 0.7)} />
            </g>}
            <Pop t={t} at={tSix + 0.7} x={v.sx(3.25) + 70} y={v.sy(PV * 0.55)} rot={-3}><Float t={t} seed={9}><Txt size={76} fill={C.yel} stroke={INK} sw={18} anchor="start">3.5</Txt><Txt y={52} size={42} fill="#fff" stroke={INK} sw={11} anchor="start">of me</Txt></Float></Pop>
            {t > gD1 - 0.6 && t < gD2 + 0.9 && <g opacity={1 - seg(t, gD2 + 0.5, gD2 + 0.9)}>
              {t < gD2 && <line x1={v.sx(t < gD1 ? gx + 3.6 : BOX)} y1={t < gD1 ? v.sy(0.4) : v.gy} x2={v.sx(gx + 0.2)} y2={v.sy(gAir + (t < gD1 ? 1.2 : 0.4))} stroke="#eaf7ff" strokeWidth={7} strokeLinecap="round" opacity={t < gD1 ? 1 : 1 - seg(t, gD1, gD1 + 0.35)} />}
              <Ghost p={ghostPoseD(t)} t={t} v={v} x={gx} h={gAir} labelO={1 - seg(t, gD1, gD1 + 0.2)} />
            </g>}
            {t < tCrash + 0.05 && <line x1={topX} y1={topY} x2={tipX} y2={tipY} stroke={INK} strokeWidth={16} strokeLinecap="round" />}
            {t < tCrash + 0.05 && <line x1={topX} y1={topY} x2={tipX} y2={tipY} stroke="#ffb03a" strokeWidth={8} strokeLinecap="round" />}
            {t >= tCrash + 0.05 && <g><line x1={v.sx(-2.4)} y1={v.gy - 6} x2={v.sx(-2.4 - POLE)} y2={v.gy - 6} stroke={INK} strokeWidth={16} strokeLinecap="round" /><line x1={v.sx(-2.4)} y1={v.gy - 6} x2={v.sx(-2.4 - POLE)} y2={v.gy - 6} stroke="#ffb03a" strokeWidth={8} strokeLinecap="round" /></g>}
            <Host p={pd} t={t} v={v} x={hx} air={air} shadow={running || t > tCrash} />
            {t > tCrash + 0.1 && <Stars t={t} x={v.sx(hx) - 0.9 * v.k} y={v.gy - 80} />}
            <Dust t={t} at={tCrash} x={v.sx(hx) - 40} y={v.gy} />
            <RecordBoard t={t} title="POLE VAULT" value={`${fmt(showRec ? Math.max(gShown, 0) : myH)} m`} tag={showRec ? 'world record' : 'me'} gold={showRec ? 1 : 0} bump={t > gD1 + 0.5 ? 1 - seg(t, gD2, gD2 + 0.3) : 0} />
            <Chip t={t} a={tAgain} b={cutE} y={520} text="raised for the 15th time" size={40} seed={10} />
          </g>
        );
      }
      // ---------------------------------------------------------------- E
      if (scene === 'E') {
        const v = vE, dx = eDogX(t), dh = eDogH(t), leap = t > tDog0 && t < tDog1 + 0.2 ? Math.sin(Math.PI * seg(t, tDog0, tDog1 + 0.2)) : 0;
        const shown = t < tDog0 ? 0 : t < tDogPeak ? DOG * seg(t, tDog0, tDogPeak) : DOG;
        return (
          <g>
            <GhostDefs />
            <Stadium t={t} v={v} />
            <JumpBar v={v} x={0} h={DOG} half={1.0} mat={0.5} />
            <GhostDog v={v} x={dx} h={dh} run={(t - cutE) * 3.2} leap={leap} rot={-14 * Math.cos(Math.PI * seg(t, tDog0, tDog1 + 0.2)) * (leap > 0 ? 1 : 0)} label={t < tDog0 - 0.2 ? 'world record' : undefined} />
            <Host p={p} t={t} v={v} x={p.px / 100} />
            <HeightLine v={v} h={1.8} x0={-1.05} x1={0.45} o={seg(t, tHigher, tHigher + 0.2)} />
            <Pop t={t} at={tHigher} x={235} y={v.sy(1.8) + 58} rot={-2}><Txt size={44} fill="#fff" stroke={INK} sw={12} anchor="start">me 1.8 m</Txt></Pop>
            <RecordBoard t={t} title="DOG HIGH JUMP" value={`${(shown * 100).toFixed(1)} cm`} tag="world record" gold={t > tDogPeak ? 1 : 0} bump={t > tDogPeak ? 1 - seg(t, tDogPeak, tDogPeak + 0.3) : 0} />
            <Chip t={t} a={Math.min(tDog1 + 0.05, cutF - 1.6)} b={cutF} y={540} text="Maryland, 2017" seed={11} />
          </g>
        );
      }
      // ---------------------------------------------------------------- F
      const v = viewF(t), mp = myPlane(t), px = fPlaneX(t), ph = fPlaneH(t);
      const gold = t > gF1 + 0.1;
      const val = gold ? (t > gF2 ? PP : px) : Math.max(0, mp.x - 0.4) + (t > tThrow ? 0.5 : 0);
      const far = seg(v.k, 40, 15);   // 0 close up, 1 zoomed right out
      return (
        <g>
          <GhostDefs />
          <Stadium t={t} v={v} />
          <Ticks v={v} from={0} to={110} />
          <rect x={v.sx(0) - 4} y={v.gy} width={8} height={240} fill="#fff" />
          {/* eleven long jumps along the ground */}
          {t > tEleven && t < tS9 + 0.1 && Array.from({length: 11}).map((_, i) => { const a = tEleven + 0.05 + i * 0.07, u = seg(t, a, a + 0.12); if (u <= 0) return null;
            const x0 = v.sx(i * LJ), x1 = v.sx((i + 1) * LJ), w = x1 - x0, hgt = Math.min(90, w * 0.55) * u;
            return <g key={i} opacity={1 - seg(t, tS9 - 0.1, tS9 + 0.05)}><path d={`M${x0} ${v.gy} Q${(x0 + x1) / 2} ${v.gy - 2 * hgt} ${x1} ${v.gy}`} fill="none" stroke={INK} strokeWidth={12} /><path d={`M${x0} ${v.gy} Q${(x0 + x1) / 2} ${v.gy - 2 * hgt} ${x1} ${v.gy}`} fill="none" stroke={C.yel} strokeWidth={6} />
              <Txt x={(x0 + x1) / 2} y={v.gy - hgt - 20} size={34} fill="#fff" stroke={INK} sw={7} scale={u}>{`${i + 1}`}</Txt></g>; })}
          {/* 55 of him, head to toe */}
          {t > tRec8 && t < tS9 + 0.1 && Array.from({length: 55}).map((_, i) => { const a = tRec8 + i * 0.012, u = seg(t, a, a + 0.1); if (u <= 0) return null;
            const x0 = v.sx(i * 1.8), x1 = v.sx((i + 1) * 1.8), w = x1 - x0;
            return <g key={'m' + i} opacity={u * (1 - seg(t, tS9 - 0.1, tS9 + 0.05))}><line x1={x0 + w * 0.12} y1={v.gy - 8} x2={x0 + w * 0.7} y2={v.gy - 8} stroke={INK} strokeWidth={4} /><circle cx={x0 + w * 0.82} cy={v.gy - 8} r={w * 0.14} fill="#fff" stroke={INK} strokeWidth={2.5} /><circle cx={x0 + w * 0.92} cy={v.gy - 12} r={w * 0.06} fill="#2447d6" /></g>; })}
          <Pop t={t} at={tRec8 + 0.4} out={tS9 - 0.1} x={540} y={1300} rot={-2}><Float t={t} seed={13}><Pill text="55 of me" size={50} fill={C.yel} /></Float></Pop>
          <RecordMarker v={v} x={PP} dx={-130} t={t} label="98.43 m" sub="world record" s={t > gF2 ? Math.min(1, 0.5 + (t - gF2) * 3) : 0} />
          <Host p={p} t={t} v={v} x={0} />
          {/* his plane */}
          {t > tThrow - 0.02 && <g transform={`translate(${v.sx(mp.x)} ${v.sy(mp.h)}) rotate(${mp.rot})`}><PaperPlane size={Math.max(0.45, 0.0026 * v.k)} /></g>}
          {/* the record plane */}
          {t > gF1 && t < tS9 && <g transform={`translate(${v.sx(px)} ${v.sy(ph)}) rotate(${t < gF2 ? -8 + 14 * fPlaneU(t) : 0})`}>
            <PaperPlane size={Math.max(1.1, 0.003 * v.k)} ghost />
            {t < gF2 - 0.1 && [0, 1, 2].map((i) => <line key={i} x1={-80 - i * 30} y1={-12 + i * 12} x2={-200 - i * 50} y2={-12 + i * 12} stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.7} />)}
          </g>}
          <RecordBoard t={t} title="PAPER PLANE" value={`${fmt(val)} m`} tag={gold ? 'world record' : 'me'} gold={gold ? 1 : 0} o={1 - seg(t, tS9 + 0.2, tS9 + 0.4)} bump={t > gF2 ? 1 - seg(t, gF2, gF2 + 0.3) : t > tMyPlane && t < gF1 ? 1 - seg(t, tMyPlane, tMyPlane + 0.3) : 0} />
          <Chip t={t} a={q.w('s7', 'plane')} b={gF2 - 0.2 > q.w('s7', 'plane') + 1.6 ? gF2 - 0.2 : q.w('s7', 'plane') + 1.6} y={540} text="one A4 sheet, indoors" size={40} seed={12} />
          {far > 0 && t > tEleven && <Pop t={t} at={tEleven + 0.2} out={tS9 - 0.1} x={540} y={580} rot={3}><Float t={t} seed={14}><Txt size={88} fill="#fff" stroke={INK} sw={22}>{'11 long jumps'}</Txt></Float></Pop>}
        </g>
      );
    }}
  </Short>
);
export const duration = tm.duration;
