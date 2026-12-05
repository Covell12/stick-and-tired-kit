import React from 'react';
import {clamp, cues, ein, eout, lerp, Pose, REST, seg, smooth, STAND, Timing, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {INK} from '../../kit/Stickman';
import {Boardroom, GROUND, ServerRoom, Street} from '../../kit/backgrounds';
import {BigWord, Burst, C, CountUp, Dust, Float, Magnifier, Pill, Pop, slam, Stamp, Stars, Txt, Zzz} from '../../kit/props';
import {Outro, SfxCue, Short} from '../../kit/Short';
import {BillArt, BillHost, BillSheet, CottonBoll, GrabHand, LifeHud, Microbe, PressPlate, PrintWorks, Shirt, Shredder, Strips} from '../../kit/money';
import timingJson from './timing.json';

// Format: pov (new, GUIDE 2b), "POV: you're a $1 bill". The host IS the bill: a plain cartoon note (no portrait, no seals) with his face in
// the oval, hat and bow tie kept. Look: full-colour ink. New set: PrintWorks (src/kit/money.tsx), the currency press hall, used twice:
// frame 1 is him under the press with the LIFE bar and HANDS counter already on screen, and the last scene prints a new one, so the end
// of the story is its start. In between: the Street (hands pass him along), the Boardroom as the lab (germs, the fold test) and the
// ServerRoom as the Federal Reserve cash office (scan, UNFIT, shredder, compost). The HANDS counter counts the hands seen in this video.
const tm = timingJson as Timing;
const q = cues(tm);
const S = 1.5, SD = 1.0;                       // host scale; smaller in the Fed scene so he fits the shredder slot
const MAXAGE = 7.2;

// ---------- cues ----------
const cutB = q.s('s4') - 0.12, cutC = q.s('s6') - 0.12, cutD = q.s('s8') - 0.12, cutE = q.s('s10') - 0.15, cutEnd = q.e('s10') + 0.3;
const tAsleep = cutEnd + 0.25 + 0.38;
// A: the press
const PLATE_REST = 870, PLATE_DOWN = 1089;
const slam1 = 0.02, tFour = q.w('s1', 'four'), tBill = q.w('s1', 'bill');
const tHits = q.w('s2', 'hits'), tTons = q.w('s2', 'tons'), tSheet = q.w('s2', 'sheet'), tFifty = q.w('s2', 'fifty');
const tSheetIn = Math.min(tTons + 0.35, tSheet - 0.2);
const tCotton = q.w('s3', 'cotton'), tLinen = q.w('s3', 'linen'), tBasic = q.w('s3', 'basically'), tShirt = q.w('s3', 'shirt');
const slamE = cutE + 0.12;
const SLAMS = [slam1, tHits, slamE];
// B: the street
const tSeven = q.w('s4', 'seven'), tYears = q.w('s4', 'years');
const tChem = q.w('s5', 'chemists'), tCoke = q.w('s5', 'cocaine'), tTraces = q.w('s5', 'traces'), tNine = q.w('s5', 'nine'), tAbout5 = q.w('s5', 'about');
const G0 = cutB + 0.3, GSTEP = 0.55;
const NG = Math.max(3, Math.min(8, Math.floor((tCoke - 0.55 - G0) / GSTEP)));
const GRABS = Array.from({length: NG}).map((_, i) => ({at: G0 + i * GSTEP, rel: i === NG - 1 ? G0 + i * GSTEP + 0.45 : G0 + (i + 1) * GSTEP + 0.1, side: i % 2 ? 1 : -1, seed: i + 1}));
const tDrop = GRABS[NG - 1].rel, tLand = tDrop + 0.28;
// C: the lab
const tKinds = q.w('s6', 'kinds'), t3000 = q.w('s6', '3000'), tBact = q.w('s6', 'bacteria'), tLab = q.w('s6', 'lab');

const tTakes = q.w('s7', 'takes'), tFolds = q.w('s7', 'folds'), tTear = q.w('s7', 'tear');
const tGrabF = q.s('s7') - 0.05, tFold0 = tTakes + 0.1, tRelF = Math.min(tTear + 0.35, cutD - 0.45);
// D: the Federal Reserve
const tRes = q.w('s8', 'reserve'), tMachine = q.w('s8', 'machine'), tWorn = q.w('s8', 'worn'), tShreds = q.w('s8', 'shreds');
const SLOT_X = 580, SLOT_Y = 1060, HEAP_X = 880, DX = 180;
const tYank = tShreds - 0.15, tOver = tYank + 0.45, tGone = tYank + 1.0;
const tGarden = q.w('s9', 'garden'), tCompost = q.w('s9', 'compost');
// E: a new one
const tPrintE = q.w('s10', 'print'), tBillion = q.w('s10', 'billion'), tLie = q.w('s10', 'lie');

// ---------- the LIFE bar and the HANDS counter ----------
const HANDS_AT = [...GRABS.map((g) => g.at), tGrabF + 0.1, tGrabF + 0.18];
const handsAt = (t: number) => (t >= cutE ? 0 : HANDS_AT.filter((x) => t >= x).length);
const handsBump = (t: number) => { if (t >= cutE) return 0; const last = HANDS_AT.filter((x) => t >= x).pop(); return last === undefined ? 0 : 1 - seg(t, last, last + 0.3); };
const AGE: [number, number][] = [[cutB + 0.2, 0], [q.e('s4'), 1.6], [q.e('s5'), 3.4], [q.e('s6'), 4.8], [tRelF, 6.5], [tYank + 0.5, MAXAGE]];
const ageAt = (t: number) => {
  if (t >= cutE) return 0;
  if (t <= AGE[0][0]) return 0;
  for (let i = 1; i < AGE.length; i++) if (t <= AGE[i][0]) return lerp(AGE[i - 1][1], AGE[i][1], seg(t, AGE[i - 1][0], AGE[i][0]));
  return MAXAGE;
};
const wearAt = (t: number) => (t >= cutE || t < cutB ? 0 : t < cutC ? 0.25 * seg(t, cutB, cutC) : t < cutD ? lerp(0.3, 0.7, seg(t, tFold0, tTear)) + (t > tTear ? 0.2 : 0) : 0.9);
const powderAt = (t: number) => (t >= cutE ? 0 : t < cutC ? seg(t, tCoke, tTraces + 0.4) : 0.55);
const germsAt = (t: number) => (t >= cutE || t < cutC ? 0 : t < cutD ? seg(t, tKinds - 0.2, tBact + 0.3) : 0.6);
// the press plate (bottom edge y) and how flat it squashes him
const plateY = (t: number) => {
  let y = PLATE_REST;
  for (const s of SLAMS) { if (t > s - 0.2 && t < s + 0.75) y = Math.max(y, t < s ? lerp(PLATE_REST, PLATE_DOWN, ein(seg(t, s - 0.2, s))) : t < s + 0.25 ? PLATE_DOWN : lerp(PLATE_DOWN, PLATE_REST, eout(seg(t, s + 0.25, s + 0.7)))); }
  return y;
};
const squashAt = (t: number) => clamp((plateY(t) - 977) / (PLATE_DOWN - 977));
// fold test: fold value over time, both hands holding
const foldAt = (t: number) => (t < tFold0 || t > tTear ? 0 : 0.88 * Math.sin((t - tFold0) * Math.PI * 2 * (2.2 + 1.6 * seg(t, tFold0, tTear))) * smooth(seg(t, tFold0, tFold0 + 0.2)));

// keys never throw when a voice squeezes a sentence: a late key moves just after the previous one (as in planet-ranking)
class SafeTracks extends Tracks {
  K(t: number, vals: Pose, ease = 'back') { for (const k in vals) { const l = this.tr[k]; if (!l) throw new Error(`unknown pose parameter "${k}"`); l.push([Math.max(t, l[l.length - 1][0] + 0.004), vals[k], ease]); } return this; }
}
// ---------- performance ----------
const P = new SafeTracks({...REST, ...STAND, px: 540, face: 0, eo: 1, lx: 0, ly: 0, mo: 0, smile: 1, xe: 0, wink: 0, brow: 0, sq: 0, kn: 0});
// A: squashed at frame 1, springs up, looks at the board, squashed again, walks left to the sheet, walks right and holds up a shirt
P.K(0, {eo: 0.1, mo: 0.5, brow: 1, face: 0}, 'lin');
P.H(0.62); act.shock(P, 0.62, {face: 0.1});
P.K(1.35, {...POSE.neutralFace, ...POSE.lookUp, face: 0.3, eo: 1.2});
P.H(tFour - 0.25); P.K(tFour, {...POSE.presentUp, face: 0.4, eo: 1.4, mo: 0.4}, 'back');
P.H(tHits - 0.55); P.K(tHits - 0.3, {...REST, ...POSE.lookUp, face: 0, eo: 1.6, mo: 0.3, brow: 1});
P.K(tHits + 0.02, {eo: 0.1, mo: 0.7, xe: 0}, 'in');
P.H(tHits + 0.45); P.K(tHits + 0.6, {xe: 1, eo: 1, mo: 0.4, brow: 0, tilt: 0.15}, 'out');
P.H(Math.min(tHits + 1.1, tSheetIn - 0.3)); act.walkTo(P, Math.min(tHits + 1.12, tSheetIn - 0.28), 330, 0.7);
P.K(Math.min(tHits + 1.95, tSheet), {...POSE.presentUp, xe: 0, face: 0.2, eo: 1.2, tilt: -0.1}, 'back');
P.H(q.e('s2') - 0.1); act.walkTo(P, q.e('s2'), 470, 0.5);
P.K(q.e('s2') + 0.85, {...POSE.pointLeft, face: -0.6, a1: -2.2, a2: -2.4, eo: 1.1});
P.H(tBasic - 0.2); P.K(tBasic + 0.1, {a1: -0.4, a2: 0.2, b1: 2.3, b2: 2.8, face: 0.4, lx: 1, eo: 1.2});
P.H(tShirt); P.K(tShirt + 0.25, {a1: -1.25, a2: -2.1, brow: 1, tilt: 0.12, face: 0, lx: 0, eo: 0.7, smile: 0.4});
P.H(cutB - 0.05);
// B: carried by hands (pose while dangling), dropped, specks appear, brushes himself off, shock at the nine-in-ten row
P.K(cutB, {...STAND, ...REST, ...POSE.neutralFace, px: 540, face: 0, tilt: 0, lean: 0, xe: 0, smile: 1}, 'lin');
P.H(G0 - 0.1); P.K(G0 + 0.12, {a1: -2.0, a2: -2.6, b1: 2.0, b2: 2.6, eo: 1.6, mo: 0.6, lfy: 160, rfy: 160, lfx: -20, rfx: 20, brow: 1}, 'out');
for (let i = 1; i < NG; i++) { const g = GRABS[i]; P.K(g.at + 0.1, {face: g.side * 0.7, lx: g.side, tilt: g.side * 0.08, mo: i % 2 ? 0.8 : 0.3}, 'io'); }
P.H(tDrop); P.K(tLand, {...STAND, ...REST, face: 0, lx: 0, tilt: 0, eo: 1.8, mo: 0.8}, 'in');
P.K(tLand + 0.3, {...POSE.neutralFace, ly: 1, tilt: 0.2, face: 0.2, eo: 1.2}, 'io');
P.H(tCoke + 0.1); act.scratch(P, tCoke + 0.1, 0.9);
P.H(tNine - 0.15); act.shock(P, tNine - 0.1, {face: 0.2});
P.K(tNine + 0.55, {...POSE.ohNo, face: 0.3});
P.H(cutC - 0.05);
// C: inspects with the magnifier, sees germs on himself and recoils, then two hands fold him; he tears
P.K(cutC, {...STAND, ...REST, ...POSE.neutralFace, ...POSE.magnifyUp, px: 560, face: 0.4, rot: 0}, 'lin');
P.H(tKinds - 0.1); P.K(tKinds + 0.2, {b1: 0.9, b2: 0.2, ly: 1, tilt: 0.25, lean: 0.05, brow: 1, eo: 1.4, face: 0.2}, 'io');
P.H(tBact); act.recoil(P, tBact, 70);
P.K(tGrabF + 0.2, {...POSE.shock, px: 540, lean: 0, face: 0, eo: 1.5}, 'out');
P.H(tTear - 0.05); P.K(tTear + 0.1, {eo: 1.9, mo: 1, brow: 1, xe: 0, tilt: -0.15}, 'out');
P.H(tRelF + 0.05); P.K(tRelF + 0.35, {...STAND, ...REST, ...POSE.weary, face: 0, eo: 0.8, tilt: 0.25}, 'io');
P.H(cutD - 0.05);
// D: walks into the cash office, gets scanned, UNFIT shock, yanked into the shredder (path below)
P.K(cutD, {...STAND, ...REST, ...POSE.neutralFace, px: 10, face: 0.8, rot: 0, tilt: 0, lean: 0}, 'lin');
act.walkTo(P, cutD + 0.05, DX, Math.max(0.6, Math.min(1.0, tMachine - cutD - 0.3)));
P.K(tMachine + 0.1, {...POSE.lookUp, face: 0.1, eo: 1.3, a1: -0.5, b1: 0.5});
P.H(tWorn - 0.1); act.shock(P, tWorn - 0.05, {face: 0.6});
P.K(tYank + 0.1, {...STAND, a1: -2.6, a2: -3.0, b1: 2.6, b2: 3.0, eo: 1.9, mo: 1, face: 0.8, lfy: 160, rfy: 160}, 'out');
P.H(cutE - 0.05);
// E: a new one is printed: squashed, pops up, looks at the counter, slumps on "lie"
P.K(cutE, {...STAND, ...REST, ...POSE.neutralFace, px: 540, face: 0, eo: 1, mo: 0, xe: 0, rot: 0, tilt: 0}, 'lin');
P.H(slamE - 0.05); P.K(slamE, {eo: 0.1, mo: 0.5}, 'in');
const tHopE = slamE + 0.45, tLookE = tHopE + 0.45, tWearyE = Math.max(tLie + 0.1, tLookE + 0.35);
P.H(tHopE); act.hop(P, tHopE, 26);
P.K(tLookE, {...POSE.lookUp, face: 0.2, eo: 1.2});
P.K(tWearyE, {...POSE.weary, ...POSE.lookCam}); act.slump(P, tWearyE + 0.05);
P.H(cutEnd);
P.K(cutEnd + 0.01, {...STAND, ...POSE.weary, px: 640, face: 0, rot: 0, lean: 0}, 'lin');
act.sleep(P, cutEnd + 0.25, 640);

// carried in B: sideways offset and lift while hands pass him along
const carry = (t: number) => {
  if (t < G0 - 0.05 || t > tLand) return {dx: 0, lift: 0, rot: 0};
  let dx = 0, rot = 0;
  for (const g of GRABS) { const u = smooth(seg(t, g.at, g.at + 0.3)); dx = lerp(dx, g.side * 120, u); rot = lerp(rot, -g.side * 0.12, u); }
  const lift = t < tDrop ? 230 * eout(seg(t, G0 - 0.05, G0 + 0.25)) + 30 * Math.sin((t - G0) * 5.7) : 230 * (1 - ein(seg(t, tDrop, tLand)));
  return {dx: t < tDrop ? dx : lerp(dx, 0, seg(t, tDrop, tLand)), lift, rot: t < tDrop ? rot : lerp(rot, 0, seg(t, tDrop, tLand))};
};
// yanked in D: up and over to the slot, then down into it

const yank = (t: number, px: number) => {
  if (t < tYank) return {x: px, g: GROUND};
  if (t < tOver) { const u = seg(t, tYank, tOver); return {x: lerp(px, SLOT_X, smooth(u)), g: lerp(GROUND, SLOT_Y - 20, smooth(u)) - 80 * Math.sin(Math.PI * u)}; }
  return {x: SLOT_X, g: SLOT_Y - 20 + 520 * ein(seg(t, tOver, tGone))};
};

// ---------- camera, shake, sound ----------
const CAM = new SafeTracks({z: 1, cx: 540, cy: 960});
const punch = (t: number, z = 1.1, cy = 960, hold = 0.35, cx = 540) => { CAM.H(t - 0.02).K(t + 0.12, {z, cy, cx}, 'out').H(t + hold).K(t + hold + 0.3, {z: 1, cy: 960, cx: 540}, 'io'); };
punch(tFour, 1.1, 560, 0.45);
punch(tHits + 0.02, 1.12, 1050, 0.3);
CAM.H(tSheetIn - 0.05).K(tSheetIn + 0.5, {cx: 470}, 'io').H(q.e('s2')).K(q.e('s2') + 0.6, {cx: 500}, 'io').H(cutB - 0.3).K(cutB - 0.02, {cx: 540}, 'io');
punch(tSeven, 1.08, 600, 0.4);
punch(tNine, 1.1, 640, 0.4);
punch(t3000, 1.1, 520, 0.4);
punch(tTear + 0.02, 1.07, 960, 0.3);
CAM.H(cutD).K(cutD + 0.01, {cx: 500}, 'lin').K(tMachine, {cx: 440}, 'io');
punch(tWorn, 1.08, 600, 0.35, 470);
CAM.H(tYank).K(tOver, {cx: 600, cy: 1000, z: 1.06}, 'io').H(tGone + 0.1).K(tCompost, {cx: 640, cy: 1000, z: 1.06}, 'io').H(cutE - 0.25).K(cutE - 0.02, {cx: 540, cy: 960, z: 1}, 'io');
punch(slamE + 0.02, 1.08, 1050, 0.25);
punch(tBillion, 1.08, 520, 0.4);

const IMPACTS: [number, number][] = [[slam1, 18], [tHits, 26], [tLand, 12], [tNine, 8], [tTear, 14], [tWorn, 10], [tOver + 0.1, 12], [slamE, 16], [tAsleep, 12]];
const stepsIn = (a: number, b: number, rate: number, v = 0.35) => Array.from({length: Math.max(0, Math.floor((b - a) * rate))}).map((_, i): SfxCue => [i % 2 ? 'step2' : 'step', a + i / rate, v]);
const SFX: SfxCue[] = [
  ['lib/impact/impact_metal_heavy_000.ogg', slam1, 0.7], ['thud', slam1 + 0.01, 0.5], ['boing', 0.62, 0.35],
  ['pop', tBill, 0.35], ['coins', tFour, 0.45], ['pop_hi', tFour + 0.05, 0.3],
  ['huh', tHits - 0.3, 0.3], ['lib/impact/impact_metal_heavy_002.ogg', tHits, 0.85], ['crunch', tHits + 0.02, 0.4], ['stamp', tTons, 0.45],
  ...stepsIn(Math.min(tHits + 1.12, tSheetIn - 0.28), Math.min(tHits + 1.12, tSheetIn - 0.28) + 0.7, 5.5), ['paper', tSheetIn, 0.45], ['pop', tSheet, 0.35], ['pop', tFifty, 0.35],
  ...stepsIn(q.e('s2'), q.e('s2') + 0.6, 5.5), ['pop', tCotton, 0.35], ['pop_lo', tLinen, 0.35], ['pop', tBasic, 0.3], ['rimshot', tShirt + 0.2, 0.3],
  ...GRABS.flatMap((g, i): SfxCue[] => [['lib/impact/impact_soft_medium_00' + (i % 5) + '.ogg', g.at, 0.55], ['paper', g.at + 0.05, 0.25]]), ['whoosh', G0 + 0.05, 0.3],
  ['fall', tLand, 0.55], ['pop', tSeven, 0.4], ['pop_hi', tYears, 0.3],
  ['pop', tChem, 0.35], ['pop_lo', tTraces, 0.3], ['huh', tCoke + 0.2, 0.3], ['tick', tAbout5, 0.3], ['pop_hi', tNine, 0.4],
  ['pop', tLab, 0.35], ['tick', t3000 - 0.4, 0.25], ['pop_hi', t3000, 0.4], ['huh', tKinds + 0.1, 0.25], ['spit', tBact + 0.05, 0.3],
  ['lib/impact/impact_soft_medium_001.ogg', tGrabF + 0.1, 0.5], ['lib/impact/impact_soft_medium_003.ogg', tGrabF + 0.18, 0.5],
  ...Array.from({length: Math.max(0, Math.floor((tTear - tFold0) / 0.2))}).map((_, i): SfxCue => ['paper', tFold0 + i * 0.2, 0.3]),
  ['scratch', tTear, 0.45], ['thud', tTear + 0.02, 0.4],
  ...stepsIn(cutD + 0.05, cutD + 0.05 + Math.max(0.6, Math.min(1.0, tMachine - cutD - 0.3)), 5.5), ['click', tMachine, 0.4], ['type', tMachine + 0.1, 0.25],
  ['stamp', tWorn, 0.7], ['huh', tWorn + 0.1, 0.25], ['whoosh', tYank, 0.5],
  ...Array.from({length: 8}).map((_, i): SfxCue => ['crunch', tOver + 0.05 + i * 0.13, 0.4]), ['paper', tOver + 0.3, 0.4],
  ['pop', tGarden, 0.3], ['pop_hi', tCompost + 0.2, 0.35],
  ['lib/impact/impact_metal_heavy_001.ogg', slamE, 0.65], ['boing', slamE + 0.45, 0.3], ['drumroll', tPrintE, 0.25], ['pop_hi', tBillion, 0.4], ['sigh', tLie, 0.35],
  ['slide_down', cutEnd + 0.3, 0.25], ['fall', tAsleep, 0.6], ['pop', cutEnd + 0.15], ['pop_hi', cutEnd + 0.33], ['bell', cutEnd + 0.6, 0.22],
];

// ---------- pieces ----------
const Chip: React.FC<{t: number; a: number; b: number; x?: number; y?: number; text: string; fill?: string; seed?: number; size?: number; rot?: number}> = ({t, a, b, x = 540, y = 540, text, fill = '#fff', seed = 0, size = 42, rot = -2}) => (
  <Pop t={t} at={a} out={b} x={x} y={y} rot={rot}><Float t={t} seed={seed}><Pill text={text} size={size} fill={fill} /></Float></Pop>
);
/** two-line label card */
const Note: React.FC<{t: number; a: number; b: number; x: number; y: number; l1: string; l2: string; seed?: number; fill?: string}> = ({t, a, b, x, y, l1, l2, seed = 0, fill = '#fff'}) => {
  const w = Math.max(l1.length, l2.length) * 40 * 0.62 + 60;
  return (
    <Pop t={t} at={a} out={b} x={x} y={y} rot={2}><Float t={t} seed={seed}>
      <rect x={-w / 2} y={-62} width={w} height={124} rx={22} fill={fill} stroke={INK} strokeWidth={7} />
      <Txt y={-10} size={40}>{l1}</Txt><Txt y={42} size={40}>{l2}</Txt>
    </Float></Pop>
  );
};
const DRIFT = 0.03, CUTS = [cutB, cutC, cutD, cutE, cutEnd];
/** the inverse of Short's camera (zoom, centre and drift; not the shake), so the hud stays put on screen like a real overlay */
const screenFixed = (t: number) => {
  const c = CAM.pose(t), bounds = [0, ...CUTS, tm.duration], si = Math.max(0, bounds.findIndex((b) => b > t) - 1), sa = bounds[si], sb = bounds[si + 1] ?? tm.duration;
  const du = clamp((t - sa) / Math.max(0.5, sb - sa)), dk = si % 2 ? 1 - du : du;
  const z = c.z * (1 + DRIFT * dk), cx = c.cx + (si % 2 ? -1 : 1) * DRIFT * 400 * (du - 0.5), Z = z * 1.04;
  const x = clamp(cx, 540 / z, 1080 - 540 / z), y = clamp(c.cy, 960 / z, 1920 - 960 / z);
  return `translate(${x} ${y}) scale(${1 / Z}) translate(-540 -960)`;
};
const Hud: React.FC<{t: number}> = ({t}) => <g transform={screenFixed(t)}><LifeHud age={ageAt(t)} max={MAXAGE} hands={handsAt(t)} bump={handsBump(t)} /></g>;
/** bill host with this episode's wear, traces, germs */
const Host: React.FC<{p: Pose; t: number; x?: number; ground?: number; scale?: number; fold?: number; handB?: React.ReactNode; handBUp?: React.ReactNode; id?: string; hat?: boolean}> = ({p, t, x, ground = GROUND, scale = S, fold = 0, handB, handBUp, id = 'h', hat = true}) => (
  <BillHost p={{...p, px: x ?? p.px}} t={t} ground={ground} scale={scale} mouth={q.mouth(t)} wear={wearAt(t)} powder={powderAt(t)} germs={germsAt(t)} fold={fold}
    squash={squashAt(t)} handB={handB} handBUp={handBUp} id={id} hat={hat} />
);
/** a hand holding the bill's edge: side -1 left edge, 1 right edge; (cx, cy) = bill centre; k = scale; enter/exit times */
const EdgeHand: React.FC<{t: number; at: number; rel: number; side: number; cx: number; cy: number; seed: number; k?: number; edge?: number; tilt?: number}> = ({t, at, rel, side, cx, cy, seed, k = S, edge = 160, tilt = 0}) => {
  if (t < at - 0.3 || t > rel + 0.35) return null;
  const inU = eout(seg(t, at - 0.3, at)), outU = ein(seg(t, rel, rel + 0.35));
  const ex = cx + side * edge * k, off = 700 * (1 - inU) + 700 * outU;
  const grip = seg(t, at - 0.06, at + 0.04) * (1 - seg(t, rel - 0.02, rel + 0.08));
  return (
    <g transform={`translate(${ex + side * (95 + off)} ${cy - 40 * outU - 60 * (1 - inU)}) scale(${-side} 1) rotate(${tilt})`}>
      <GrabHand grip={grip} seed={seed} s={1.05} />
    </g>
  );
};
/** ten small bills, `dusted` of them speckled (s5) */
const TenBills: React.FC<{t: number; a: number; b: number}> = ({t, a, b}) => {
  if (t < a || t > b + 0.2) return null;
  return (
    <g opacity={1 - seg(t, b, b + 0.2)}>
      {Array.from({length: 10}).map((_, i) => { const x = 160 + (i % 5) * 190, y = 470 + Math.floor(i / 5) * 105, u = eout(seg(t, a + i * 0.05, a + i * 0.05 + 0.25));
        const dusted = i < 9 ? seg(t, a + 0.35 + i * 0.07, a + 0.6 + i * 0.07) : 0;
        return <g key={i} transform={`translate(${x} ${y + (1 - u) * 60}) scale(${u}) rotate(${(i % 3) - 1})`}>
          <BillArt w={170} h={72} powder={dusted} oval={false} seed={'tb' + i} />
          {i === 9 && t > a + 1.0 && <rect x={-92} y={-43} width={184} height={86} rx={8} fill="none" stroke={C.green} strokeWidth={8} />}
        </g>; })}
    </g>
  );
};
/** pie: 75% cotton, 25% linen */
const Pie: React.FC<{t: number; a: number; x: number; y: number; r: number}> = ({t, a, x, y, r}) => {
  const u = eout(seg(t, a, a + 0.6)), ang = 2 * Math.PI * 0.75 * u, ex = x + r * Math.sin(ang), ey = y - r * Math.cos(ang);
  if (t < a) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * eout(seg(t, a, a + 0.25))}) translate(${-x} ${-y})`}>
      <circle cx={x} cy={y} r={r} fill="#e8dcc0" stroke={INK} strokeWidth={9} />
      <path d={`M${x} ${y} L${x} ${y - r} A${r} ${r} 0 ${ang > Math.PI ? 1 : 0} 1 ${ex} ${ey}Z`} fill="#fff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    </g>
  );
};
/** sprout growing out of the compost heap */
const Sprout: React.FC<{t: number; a: number; x: number; y: number}> = ({t, a, x, y}) => {
  const u = eout(seg(t, a, a + 0.6)); if (u <= 0) return null;
  const h = 150 * u, sw = 4 * Math.sin(t * 2.5);
  return (
    <g>
      <path d={`M${x} ${y} Q${x + 10} ${y - h * 0.5} ${x + sw} ${y - h}`} stroke={INK} strokeWidth={16} fill="none" strokeLinecap="round" />
      <path d={`M${x} ${y} Q${x + 10} ${y - h * 0.5} ${x + sw} ${y - h}`} stroke="#3fae6a" strokeWidth={8} fill="none" strokeLinecap="round" />
      {[[-1, 0.45], [1, 0.65]].map(([s, f], i) => <ellipse key={i} cx={x + s * 34 * u} cy={y - h * f} rx={34 * u} ry={15 * u} fill="#5cc47f" stroke={INK} strokeWidth={6} transform={`rotate(${s * -25} ${x + s * 34 * u} ${y - h * f})`} />)}
      {u > 0.7 && <g transform={`translate(${x + sw} ${y - h}) scale(${seg(u, 0.7, 1)})`}>{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx={0} cy={-20} rx={13} ry={20} fill={C.yel} stroke={INK} strokeWidth={5} transform={`rotate(${r + t * 20})`} />)}<circle r={13} fill={C.red} stroke={INK} strokeWidth={5} /></g>}
    </g>
  );
};

export const DollarPovEpisode: React.FC = () => (
  <Short tm={tm} voice="dollar-pov/vo.wav" music="dollar-pov/music.mp3" musicVol={0.22} cam={CAM} impacts={IMPACTS} cuts={CUTS} sfx={SFX} drift={DRIFT}>
    {(t) => {
      const p = alive(P, t);
      const scene = t < cutB ? 'A' : t < cutC ? 'B' : t < cutD ? 'C' : t < cutE ? 'D' : t < cutEnd ? 'E' : 'END';
      if (scene === 'END') return (
        <g>
          <Outro t={t} at={cutEnd} />
          <Dust t={t} at={tAsleep} x={330} y={GROUND} /><Dust t={t} at={tAsleep} x={700} y={GROUND} dir={-1} />
          <BillHost p={p} t={t} ground={GROUND} scale={1.5} mouth={0} id="out" />
          <Zzz t={t} at={tAsleep + 0.2} x={p.px - 330} y={GROUND - 230} />
        </g>
      );
      // ---------------------------------------------------------------- A: the press
      if (scene === 'A') {
        const py = plateY(t);
        return (
          <g>
            <PrintWorks t={t}>
              {/* hook: on screen from frame 1 */}
              <Pop t={t} at={-1} out={tFour - 0.15} x={540} y={385} rot={-3}><Float t={t} seed={1}><BigWord size={170} fill={C.green}>POV</BigWord></Float></Pop>
              <Pop t={t} at={-1} out={tFour - 0.15} x={540} y={520} rot={2}><Float t={t} seed={2}><BigWord size={66}>{"you're a $1 bill"}</BigWord></Float></Pop>
              {t > tFour - 0.1 && t < tHits && <g>
                <Pop t={t} at={tFour - 0.1} out={tHits - 0.35} x={540} y={470}><CountUp t={t} a={tFour - 0.1} b={tFour + 0.4} from={0} to={4.1} size={200} fill={C.green} fmt={(n) => `${n.toFixed(1)}¢`} /></Pop>
                <Pop t={t} at={tFour + 0.1} out={tHits - 0.35} x={540} y={560}><Txt size={50} fill={INK}>to print one</Txt></Pop>
              </g>}
              {t > tHits - 0.1 && t < tSheetIn + 0.1 && (() => { const s = slam(t, tHits + 0.05); return <g opacity={s.o * (1 - seg(t, tSheetIn - 0.1, tSheetIn + 0.1))} transform={`translate(540 470) scale(${s.s}) rotate(-4)`}><BigWord size={170} fill={C.red}>20 tons</BigWord></g>; })()}
              {t > tSheetIn && t < tCotton && <g transform={`translate(355 470) scale(${0.78 * eout(seg(t, tSheetIn, tSheetIn + 0.3))})`} opacity={1 - seg(t, tCotton - 0.15, tCotton)}>
                <BillSheet printed={seg(t, tSheetIn, tSheetIn + 0.9)} you={32} glow={seg(t, tSheet, tSheet + 0.2)} />
              </g>}
              <Note t={t} a={tSheet - 0.05} b={tCotton - 0.12} x={790} y={350} l1="green back" l2="dries 3 days" seed={3} />
              <Note t={t} a={tFifty} b={tCotton - 0.12} x={790} y={590} l1="Washington" l2="or Fort Worth" seed={4} fill={C.yel} />
              {t > tCotton - 0.1 && <g>
                <Pie t={t} a={tCotton - 0.1} x={330} y={455} r={165} />
                <Pop t={t} at={tCotton + 0.1} x={330} y={455}><CottonBoll r={46} /></Pop>
                <Pop t={t} at={tCotton + 0.05} x={720} y={380}><Txt size={58} anchor="middle">75% cotton</Txt></Pop>
                <Pop t={t} at={tLinen} x={720} y={480}><Txt size={58} anchor="middle" fill="#9a7b3c">25% linen</Txt></Pop>
                <Chip t={t} a={tLinen + 0.1} b={cutB + 0.2} x={720} y={630} text="weighs about 1 gram" size={36} fill={C.yel} seed={5} />
              </g>}
              <Chip t={t} a={Math.min(tBill, 0.9)} b={tSheetIn - 0.1} x={540} y={670} text="Bureau of Engraving and Printing" size={34} fill="#fff" seed={6} rot={1} />
            </PrintWorks>
            {py <= PLATE_REST + 1 && <PressPlate x={540} y={py} />}
            <Host p={p} t={t} handBUp={t > tBasic ? <Shirt /> : undefined} />
            {t > tHits + 0.45 && t < tHits + 1.4 && <Stars t={t} x={p.px} y={GROUND - 450} />}
            {py > PLATE_REST + 1 && <PressPlate x={540} y={py} />}
            <Burst t={t} at={tHits} x={540} y={PLATE_DOWN} r={330} color="#fff" />
            <Hud t={t} />
          </g>
        );
      }
      // ---------------------------------------------------------------- B: the street, hand to hand
      if (scene === 'B') {
        const c = carry(t), hx = p.px + c.dx, hg = GROUND - c.lift, cy = hg - S * 214;
        const scroll = 420 * Math.max(0, Math.min(t, tDrop) - G0) + 60 * (t - cutB);
        return (
          <g>
            <Street t={t} scroll={scroll} />
            <Pop t={t} at={tSeven - 0.05} out={tChem - 0.15} x={540} y={420} rot={-3}><Float t={t} seed={7}><BigWord size={150} fill={C.green}>7.2 yrs</BigWord></Float></Pop>
            <Chip t={t} a={tYears} b={tChem - 0.15} x={540} y={600} text="a $100 bill lasts about 24" size={38} seed={8} />
            <Chip t={t} a={tChem} b={cutC + 0.2} x={540} y={265} text="234 bills, 17 cities" size={42} fill="#fff" seed={9} />
            <Chip t={t} a={tTraces} b={cutC + 0.2} x={540} y={360} text="too little to get you high" size={36} fill={C.yel} seed={10} rot={2} />
            <TenBills t={t} a={tAbout5} b={cutC} />
            <g transform={`rotate(${(c.rot * 180) / Math.PI} ${hx} ${cy})`}>
              <Host p={p} t={t} x={hx} ground={hg} />
            </g>
            {GRABS.map((g) => <EdgeHand key={g.seed} t={t} at={g.at} rel={g.rel} side={g.side} cx={hx} cy={cy} seed={g.seed} tilt={g.side * 6} />)}
            <Dust t={t} at={tLand} x={hx - 120} y={GROUND} /><Dust t={t} at={tLand} x={hx + 120} y={GROUND} dir={-1} />
            <Hud t={t} />
          </g>
        );
      }
      // ---------------------------------------------------------------- C: the lab (germs, the fold test)
      if (scene === 'C') {
        const f = foldAt(t), cx = p.px, cy = GROUND - S * 214;
        return (
          <g>
            <Boardroom t={t}>
              {t < tGrabF + 0.1 && <g opacity={1 - seg(t, tGrabF - 0.1, tGrabF + 0.1)}>
                <Pop t={t} at={cutC + 0.1} x={540} y={300}><Txt size={44} fill={C.grey}>New York lab</Txt></Pop>
                <Pop t={t} at={t3000 - 0.35} x={540} y={450}><CountUp t={t} a={t3000 - 0.35} b={t3000 + 0.25} to={3000} size={150} fill={C.green} fmt={(n) => Math.round(n).toLocaleString('en-US')} /></Pop>
                <Pop t={t} at={tKinds} x={540} y={545}><Txt size={54}>kinds of bacteria</Txt></Pop>
                {[[220, 330, '#8ad35a'], [860, 340, '#c78bff'], [230, 580, '#ffb347'], [850, 600, '#5fd0d0'], [880, 470, '#8ad35a']].map(([x, y, col], i) => (
                  <Pop key={i} t={t} at={tKinds + i * 0.08} x={Number(x) + 12 * Math.sin(t * 2 + i)} y={Number(y) + 10 * Math.cos(t * 2.4 + i)}><Microbe r={42} color={String(col)} t={t} seed={i} /></Pop>
                ))}
                <Chip t={t} a={tBact - 0.2} b={tGrabF + 0.05} x={540} y={660} text="80 bills, 2014" size={40} fill={C.yel} seed={11} />
              </g>}
              {t > tGrabF && <g>
                <Pop t={t} at={tFold0 - 0.2} x={540} y={420}><CountUp t={t} a={tFold0} b={Math.min(q.w('s7', '4000') + 0.3, tTear - 0.1)} to={4000} size={170} fill={C.red} fmt={(n) => Math.round(n).toLocaleString('en-US')} /></Pop>
                <Pop t={t} at={tFolds - 0.1} x={540} y={520}><Txt size={60}>double folds</Txt></Pop>
                <Pop t={t} at={tFolds} x={540} y={640}><Float t={t} seed={12}><Pill text="forward, then back" size={40} fill="#fff" /></Float></Pop>
              </g>}
            </Boardroom>
            <Host p={p} t={t} fold={f} handB={t < tGrabF ? <Magnifier /> : undefined} id="hc" />
            <EdgeHand t={t} at={tGrabF + 0.1} rel={tRelF} side={-1} cx={cx} cy={cy} seed={4} />
            <EdgeHand t={t} at={tGrabF + 0.18} rel={tRelF} side={1} cx={cx} cy={cy} seed={5} edge={160 * Math.cos(Math.PI * Math.abs(f))} />
            <Burst t={t} at={tTear} x={cx + 60} y={cy + 40} r={220} color="#fff" />
            <Hud t={t} />
          </g>
        );
      }
      // ---------------------------------------------------------------- D: the Federal Reserve
      if (scene === 'D') {
        const y = yank(t, p.px), pile = seg(t, tOver + 0.05, Math.min(tOver + 1.6, q.e('s9'))), brown = seg(t, tGarden - 0.3, tCompost + 0.3);
        const scanU = seg(t, tMachine - 0.05, tWorn - 0.1);
        return (
          <g>
            <ServerRoom t={t}>
              <Pop t={t} at={cutD + 0.1} out={tMachine - 0.25} x={540} y={285}><Txt size={52} fill={INK}>Federal Reserve</Txt></Pop>
              <Pop t={t} at={cutD + 0.25} out={tMachine - 0.25} x={540} y={335}><Txt size={34} fill={C.grey}>cash office</Txt></Pop>
              {t < tGarden - 0.2 && <g opacity={1 - seg(t, tGarden - 0.4, tGarden - 0.2)}>
                <Pop t={t} at={tMachine - 0.2} x={540} y={490}><BillArt w={360} h={153} wear={0.9} powder={0.6} germs={0.6} t={t} seed="scan" /></Pop>
                {scanU > 0 && scanU < 1 && <rect x={352} y={410 + 160 * scanU} width={376} height={8} fill="#ff3b3b" opacity={0.85} />}
                {t > tWorn - 0.1 && (() => { const s = slam(t, tWorn); return <g opacity={s.o} transform={`translate(540 495) scale(${s.s}) rotate(-8)`}><Stamp text="UNFIT" color={C.red} size={90} /></g>; })()}
                <Chip t={t} a={tShreds} b={tGarden - 0.25} x={540} y={640} text="about 15% of $1s shredded" size={34} fill={C.yel} seed={13} />
              </g>}
              {t > tGarden - 0.3 && <g>
                <Pop t={t} at={tGarden - 0.3} x={540} y={430}><CountUp t={t} a={tGarden - 0.3} b={tGarden + 0.4} to={5287} size={130} fill={C.green} fmt={(n) => Math.round(n).toLocaleString('en-US')} /></Pop>
                <Pop t={t} at={tGarden - 0.1} x={540} y={515}><Txt size={50}>tons of shreds in 2018</Txt></Pop>
                <Chip t={t} a={tCompost - 0.2} b={cutE + 0.2} x={540} y={630} text="86% recycled" size={44} fill={C.yel} seed={14} />
              </g>}
            </ServerRoom>
            {/* scanner head over the spot where he stops */}
            <g transform={`translate(${DX} 860)`}>
              <rect x={-170} y={-24} width={340} height={48} rx={12} fill="#9aa4ae" stroke={INK} strokeWidth={8} />
              {scanU > 0 && scanU < 1 && <g><path d={`M-150 24 L150 24 L190 ${560 * scanU + 40} L-190 ${560 * scanU + 40}Z`} fill="#ff4d4d" opacity={0.18} /><line x1={-190} y1={560 * scanU + 40} x2={190} y2={560 * scanU + 40} stroke="#ff3b3b" strokeWidth={8} /></g>}
              <circle cx={130} cy={0} r={10} fill={t > tWorn ? '#ff4d4d' : '#7dff9b'} />
            </g>
            {t < tGone + 0.05 && <Host p={p} t={t} x={y.x} ground={y.g} scale={SD} id="hd" />}
            <g transform={`translate(${SLOT_X} ${SLOT_Y})`}><Shredder t={t} on={seg(t, tWorn, tWorn + 0.1)} w={400} /></g>
            <Strips t={t} a={tOver + 0.05} b={Math.min(tOver + 1.4, q.e('s9'))} x={SLOT_X + 280} y={SLOT_Y + 240} hx={HEAP_X} pile={pile} brown={brown} />
            <Sprout t={t} a={tCompost} x={HEAP_X} y={GROUND - 150 * pile + 6} />
            <Hud t={t} />
          </g>
        );
      }
      // ---------------------------------------------------------------- E: a new one
      const py = plateY(t);
      return (
        <g>
          <PrintWorks t={t}>
            {t < tPrintE - 0.1 && <g transform="translate(540 470) scale(0.8)" opacity={1 - seg(t, tPrintE - 0.3, tPrintE - 0.1)}><BillSheet printed={seg(t, cutE + 0.1, cutE + 1.0)} you={32} glow={seg(t, slamE, slamE + 0.2)} /></g>}
            <Pop t={t} at={tPrintE - 0.2} x={540} y={400}><CountUp t={t} a={tPrintE - 0.2} b={tBillion + 0.15} to={1300000000} size={84} fill={C.green} fmt={(n) => Math.round(n).toLocaleString('en-US') + '+'} /></Pop>
            <Pop t={t} at={tPrintE} x={540} y={500}><Txt size={50}>new $1 bills</Txt></Pop>
            <Chip t={t} a={tBillion - 0.3} b={cutEnd + 0.2} x={540} y={630} text="ordered for 2026" size={44} fill={C.yel} seed={15} />
          </PrintWorks>
          {py <= PLATE_REST + 1 && <PressPlate x={540} y={py} />}
          <Host p={p} t={t} id="he" />
          {py > PLATE_REST + 1 && <PressPlate x={540} y={py} />}
          <Hud t={t} />
        </g>
      );
    }}
  </Short>
);
export const duration = tm.duration;
