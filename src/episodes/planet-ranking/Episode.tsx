import React from 'react';
import {clamp, cues, eback, lerp, Pose, REST, seg, smooth, STAND, Timing, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {INK, rig, Stickman} from '../../kit/Stickman';
import {GROUND} from '../../kit/backgrounds';
import {CrumpleHat} from '../../kit/jupiter';
import {boardSlot, BoardRow, isGas, PLANET_NAME, PlanetIcon, PlanetKind, PlanetWorld, Stopwatch, TierBoard, TIERS} from '../../kit/planets';
import {Burst, C, Confetti, Dust, Float, Particles, Pill, Pop, SpeechBubble, Txt, Zzz} from '../../kit/props';
import {Outro, SfxCue, Short} from '../../kit/Short';
import timingJson from './timing.json';

// Format: ranking (GUIDE 2b, new Dec 4, 2026), "every planet ranked by how long you'd last". Look: full-colour ink, a different sky
// for every planet (butterscotch Mars, black-sky Mercury split into day and night, blue Earth, banded Jupiter and Saturn, icy Uranus,
// deep-blue Neptune, orange Venus over glowing cracks, black space for the twist). New set: PlanetWorld (src/kit/planets.tsx), plus the
// TierBoard, Stopwatch and PlanetIcon props. Opening: no run-in; frame 1 is the tier board with the host already falling onto Mars and
// the stopwatch running. Each planet: dropped in, the stopwatch fast-forwards and stops on the published estimate, one line says what
// gets him, and the planet's icon flies up and slams into its row. Payoff: the space icon lands next to Mars on the A row ("second place
// only matches empty space"), then the comments line, the lie-down outro, and the last frame cuts back to frame 1 (the drop onto Mars).
// Screen facts (script.json): board: 8 planets, S to F · chip: 95% carbon dioxide · chip: about −60 °C · chip: 430 °C by day ·
// chip: −180 °C at night · chip: 21% oxygen · chip: 11 Earths wide · chip: 1,100 mph · stopwatch: under 1 s · chip: −224 °C ·
// chip: 1,200 mph · chip: 465 °C, melts lead · chip: 92× Earth's pressure · chip: out cold in about 15 s
const tm = timingJson as Timing;
const q = cues(tm);
const S = 1.4, HX = 770;

// ---------- cues ----------
const tS2 = q.s('s2'), tMarsStop = q.w('s2', 'two');
const c1 = q.s('s3') - 0.12, tMercStop = q.w('s3', 'two');
const c2 = q.s('s4') - 0.12, tEarthStop = q.w('s4', 'eighty'), tFeels = q.w('s4', 'feels');
const c3 = q.s('s5') - 0.12, tCrushed = q.w('s5', 'crushed');
const c4 = q.s('s6') - 0.12, tEighteen = q.w('s6', 'eighteen');
const c5 = q.s('s7') - 0.12, tColdest = q.w('s7', 'coldest');
const c6 = q.s('s8') - 0.12, tFastest = q.w('s8', 'fastest'), tOver = q.w('s8', 'over');
const c7 = q.s('s9') - 0.12, tCooks = q.w('s9', 'cooks');
const c8 = q.s('s10') - 0.12, tMatches = q.w('s10', 'matches');
const c9 = q.s('s11') - 0.12, tComments = q.w('s11', 'comments');
const tS12 = q.s('s12'), tLie = q.w('s12', 'lie'), tMarsAgain = q.w('s12', 'mars');
const cutEnd = q.e('s12') + 0.25, tAsleep = cutEnd + 0.25 + 0.38;

// ---------- the planets in the order he visits them ----------
type Mode = 'min' | 'yrs' | 'under' | 'none';
type Sc = {kind: PlanetKind; a: number; land: number; stop: number; row: number; slot: number; mode: Mode; result: string; r0: number};
const raw: [PlanetKind, number, number, number, number, Mode, string][] = [
  ['mars', 0, tMarsStop, 1, 0, 'min', 'about 2 min'],
  ['mercury', c1, tMercStop, 2, 0, 'min', 'about 2 min'],
  ['earth', c2, tEarthStop, 0, 0, 'yrs', 'about 80 years'],
  ['jupiter', c3, Math.min(tCrushed, c3 + 1.9), 4, 0, 'under', 'under 1 second'],
  ['saturn', c4, c4 + 0.75, 4, 1, 'under', 'under 1 second'],
  ['uranus', c5, Math.min(tColdest, c5 + 1.2), 4, 2, 'under', 'under 1 second'],
  ['neptune', c6, Math.min(tFastest, c6 + 1.4), 4, 3, 'under', 'under 1 second'],
  ['venus', c7, Math.min(tCooks, c7 + 2.2), 5, 0, 'under', 'under 1 second'],
  ['space', c8, tMatches, 1, 2, 'min', 'about 2 min'],
  ['earth', c9, 99, -1, 0, 'none', ''],
];
const SC: Sc[] = raw.map(([kind, a, stop, row, slot, mode, result]) => ({kind, a, stop, row, slot, mode, result, land: a === 0 ? 0.38 : a + 0.4, r0: a === 0 ? -0.9 : a + 0.3}));
const nextA = (i: number) => (i + 1 < SC.length ? SC[i + 1].a : cutEnd);
// icon flight: leaves the tag after the stopwatch stops, lands on the board before the next drop
const LAND = SC.map((s, i) => Math.min(s.stop + 0.8, nextA(i) - 0.06));
const FLY = LAND.map((l) => l - 0.42);
const sceneAt = (t: number) => { let i = 0; while (i + 1 < SC.length && t >= SC[i + 1].a) i++; return i; };
const SLIDE = (i: number, t: number) => (i === 0 ? 1 : smooth(seg(t, SC[i].a - 0.16, SC[i].a + 0.14)));   // 0 -> 1 as scene i slides in

// ---------- performance ----------
const FALL: Pose = {a1: -2.6, a2: -2.95, b1: 2.6, b2: 2.95, eo: 1.6, mo: 0.6, brow: 1, lfx: -24, lfy: 136, rfx: 26, rfy: 138, hy: 142, lean: 0, tilt: 0, face: 0, lx: 0, ly: 0.6, rot: 0, xe: 0, kn: 0};
const CROUCH: Pose = {hy: 112, lfy: 112, rfy: 112, lfx: -46, rfx: 46, a1: -1.5, a2: -1.1, b1: 1.5, b2: 1.1, eo: 1.3, mo: 0.3, ly: 0, brow: 0};
const UP: Pose = {...STAND, ...REST, eo: 1, mo: 0, brow: 0, ly: 0, face: 0.3};
/** Tracks that never throw on a key placed before the previous one (the ElevenLabs timing can squeeze a scene): the key moves just after it. */
class SafeTracks extends Tracks {
  K(t: number, vals: Pose, ease = 'back') { for (const k in vals) { const l = this.tr[k]; if (!l) throw new Error(`unknown pose parameter "${k}"`); l.push([Math.max(t, l[l.length - 1][0] + 0.004), vals[k], ease]); } return this; }
}
const P = new SafeTracks();
const dropKeys = (s: Sc, rocky: boolean, extra: Pose = {}) => {
  if (s.a > 0) P.H(s.a);
  P.K(s.a + 0.01, {...FALL, px: HX, ...extra}, 'lin');
  if (rocky) { P.K(s.land, CROUCH, 'in'); P.K(s.land + 0.28, UP); }
};
const [mars, merc, earth, jup, sat, ura, nep, ven, space, home] = SC;
// Mars: falling at frame 1, lands, looks round, walks, holds his breath, gasps at the time
P.K(0, {...FALL, px: HX}, 'lin'); P.K(mars.land, CROUCH, 'in'); P.K(mars.land + 0.28, UP);
act.lookAround(P, mars.land + 0.35, 1);
act.walkTo(P, Math.max(mars.land + 1.1, tS2 - 0.9), 690, 0.6);
P.K(Math.max(tS2 + 0.3, mars.land + 1.95), {b1: 1.0, b2: 3.3, a1: -0.3, a2: -0.15, eo: 1.4, mo: 0, brow: 1, face: 0.2, tilt: -0.05});
P.H(tMarsStop - 0.05); P.K(tMarsStop + 0.12, {mo: 1, eo: 1.8, a1: -1.2, a2: -2.4, b1: 1.2, b2: 2.4, face: 0});
// Mercury: lands on the line between day and night, flinches from the sun, walks back to the line, shivers
dropKeys(merc, true);
act.recoil(P, merc.land + 0.35, -90);
act.walkTo(P, Math.max(merc.land + 0.9, tMercStop - 0.55), HX, 0.45);
P.K(Math.max(tMercStop + 0.05, merc.land + 1.5), {...POSE.armsCrossed, eo: 1.4, mo: 0.2, brow: 1, face: 0.1});
// Earth: lands, cheers, bounces, then the years feel long
dropKeys(earth, true);
P.K(earth.land + 0.45, {...POSE.cheer, smile: 1.6}); act.bounce(P, earth.land + 0.6, 2);
P.H(Math.max(tFeels - 0.15, earth.land + 1.2)); P.K(Math.max(tFeels + 0.15, earth.land + 1.5), {...POSE.weary, ...POSE.lookCam, hy: 130, lfy: 130, rfy: 130, tilt: 0.25});
// Jupiter: no surface, falls, flattened at "crushed"
dropKeys(jup, false);
P.K(jup.stop + 0.05, {a1: -1.57, a2: -1.57, b1: 1.57, b2: 1.57, eo: 1.9, mo: 0.2, ly: 0, lfx: -60, rfx: 60, lfy: 120, rfy: 120}, 'in');
// Saturn: falls and spins in the wind
dropKeys(sat, false, {px: 830});
P.K(sat.stop, {...POSE.ohNo, hy: 142}); P.H(c5 - 0.05);
// Uranus: freezes solid in mid-fall
dropKeys(ura, false);
P.K(ura.stop - 0.05, {...POSE.shock, hy: 142, lfy: 142, rfy: 142, mo: 0.5}, 'out');
// Neptune: the wind takes his hat, then him
dropKeys(nep, false, {});
P.K(nep.a + 0.6, {a1: -1.6, a2: -1.9, b1: 0.6, b2: -0.4, eo: 1.7, face: 0.8, lean: -0.3}, 'out');
P.K(Math.max(nep.stop + 0.9, c7 - 0.3), {px: 1500, rot: 1.2, lean: -0.5}, 'in');
// Venus: lands on hot rock, hops on hot feet, cooked at "cooks", keels over
dropKeys(ven, true, {rot: 0, lean: 0});
act.bounce(P, ven.land + 0.3, 2, 40);
P.H(ven.stop - 0.05); P.K(ven.stop + 0.05, {xe: 1, eo: 1, mo: 0.4, brow: 0, a1: -0.5, a2: -0.3, b1: 0.5, b2: 0.3}, 'lin');
act.faint(P, ven.stop + 0.35, 1080);
// space: floating, arms out; shrugs at "matches"
P.H(space.a); P.K(space.a + 0.01, {...STAND, ...REST, px: HX, rot: 0, xe: 0, a1: -1.3, a2: -1.6, b1: 1.3, b2: 1.6, lfx: -40, lfy: 130, rfx: 40, rfy: 138, eo: 1.2, mo: 0, brow: 0, face: 0.2, lean: 0, tilt: 0}, 'lin');
P.K(Math.max(tMatches, space.a + 0.5), {...POSE.shrug});
// home: dropped back on Earth, points up at the board, then gives up
dropKeys(home, true);
P.K(Math.max(tComments - 0.2, home.land + 0.35), {...POSE.presentUp, face: -0.2}); P.H(Math.max(tS12 - 0.1, home.land + 0.8));
act.walkTo(P, Math.max(tS12 - 0.05, home.land + 0.9), 600, 0.8);
P.K(Math.max(tS12 + 0.9, home.land + 1.8), {...REST, ...POSE.weary, ...POSE.lookCam}); act.slump(P, Math.max(tMarsAgain - 0.6, home.land + 2.1)); P.H(cutEnd);
P.K(cutEnd + 0.01, {...STAND, ...REST, ...POSE.weary, px: 640, face: 0, rot: 0, xe: 0}, 'lin');
act.sleep(P, cutEnd + 0.25, 640);

// vertical offset of the host in each scene: dropped from above, gas giants keep sinking
const dyAt = (i: number, t: number) => {
  const s = SC[i];
  if (i === 0) { const u = seg(t, 0, mars.land); return -520 * (1 - u * u); }
  const u = seg(t, s.a, s.land), drop = -1250 * (1 - u * u);
  if (s.kind === 'space') return -1250 * (1 - u * u) * 1 + -160 * u + 18 * Math.sin(t * 2.2);
  if (!isGas(s.kind)) return drop;
  const k = Math.max(0, t - s.land), after = Math.max(0, t - s.stop - 0.2);
  const acc = {jupiter: 1100, saturn: 0, uranus: 400, neptune: 0}[s.kind as 'jupiter'] ?? 0;
  if (s.kind === 'saturn') return drop - 40 * smooth(seg(t, s.land, s.land + 1.2)) + 20 * Math.sin(t * 2);   // tumbles in place, held up by the wind
  return drop + 80 * k + acc * after * after;
};
const flat = (t: number) => (t < jup.stop || t > nextA(3) ? 0 : Math.min(1.1, eback(seg(t, jup.stop, jup.stop + 0.18))));
const spin = (t: number) => (t < sat.land || t > nextA(4) ? 0 : 110 * (t - sat.land) + 160 * Math.max(0, t - sat.stop) ** 1.4);   // degrees, about his middle
const ice = (t: number) => (t < ura.stop - 0.1 || t > nextA(5) ? 0 : seg(t, ura.stop - 0.1, ura.stop + 0.12));
const soot = (t: number) => (t < ven.stop || t > nextA(7) ? 0 : seg(t, ven.stop, ven.stop + 0.15));
const hatGone = (t: number) => (t >= nep.a + 0.45 && t < nextA(6) ? t - (nep.a + 0.45) : -1);

// ---------- camera, shake, sound ----------
const CAM = new SafeTracks({z: 1, cx: 540, cy: 960});
CAM.H(mars.land + 0.2).K(tMarsStop, {z: 1.07, cy: 1000}, 'io');                       // Mars: a slow push while he holds his breath
LAND.forEach((l, i) => { if (SC[i].row < 0) return; CAM.H(l - 0.02).K(l + 0.12, {z: 1.05, cy: 900}, 'out').K(Math.min(l + 0.5, nextA(i) - 0.02), {z: 1, cy: 960}, 'io'); });
CAM.H(space.a + 0.3).K(space.stop, {z: 1.07, cy: 1000}, 'io').K(LAND[8] - 0.05, {z: 1, cy: 960}, 'io');   // space: slow push
CAM.H(Math.max(tComments - 0.3, home.land)).K(Math.max(tComments + 0.2, home.land + 0.5), {z: 1.07, cy: 880}, 'io').H(Math.max(tS12, home.land + 0.8)).K(cutEnd - 0.05, {z: 1, cy: 960}, 'io');
const IMPACTS: [number, number][] = [
  ...SC.filter((s) => !isGas(s.kind) && s.kind !== 'space').map((s): [number, number] => [s.land, s === mars ? 14 : 10]),
  ...LAND.filter((_, i) => SC[i].row >= 0).map((l): [number, number] => [l, 7]),
  [jup.stop, 20], [ura.stop, 10], [ven.stop, 16], [ven.stop + 0.73, 10], [tAsleep, 12],
];
const SFX: SfxCue[] = [
  ['whoosh_down', 0, 0.45], ['thud', mars.land, 0.7], ['huh', mars.land + 0.5, 0.18], ['step', mars.land + 1.4, 0.3], ['sigh', tMarsStop + 0.15, 0.2],
  ...SC.slice(1).map((s): SfxCue => ['whoosh_down', s.a - 0.18, 0.4]),
  ...SC.slice(1).map((s): SfxCue => ['click', s.a + 0.02, 0.3]),
  ...SC.filter((s) => s.mode !== 'none').map((s): SfxCue => ['click', s.stop, 0.55]),
  ...LAND.filter((_, i) => SC[i].row >= 0).map((l, i): SfxCue => ['whoosh', FLY[i] + 0.05, 0.22]),
  ...LAND.filter((_, i) => SC[i].row >= 0).map((l): SfxCue => ['stamp', l, 0.5]),
  ['thud', merc.land, 0.6], ['pop_lo', merc.land + 0.4, 0.25],
  ['thud', earth.land, 0.6], ['fanfare', LAND[2] - 0.05, 0.35],
  ['crunch', jup.stop + 0.02, 0.5], ['thud', jup.stop + 0.04, 0.5],
  ['whoosh', sat.land + 0.1, 0.35], ['whoosh', sat.stop + 0.1, 0.3],
  ['lib/impact/impact_glass_heavy_000.ogg', ura.stop, 0.4],
  ['whoosh', nep.a + 0.45, 0.4], ['pop_hi', nep.a + 0.5, 0.25], ['whoosh', nep.stop + 0.3, 0.4],
  ['thud', ven.land, 0.6], ['boing', ven.land + 0.35, 0.18], ['boom', ven.stop, 0.35], ['fall', ven.stop + 0.73, 0.5],
  ['huh', Math.max(tMatches, space.a + 0.5) + 0.1, 0.2],
  ['thud', home.land, 0.6], ['pop', Math.max(tComments - 0.2, home.land + 0.35), 0.3], ['type', Math.max(tComments, home.land + 0.5), 0.25],
  ['sigh', tLie - 0.05, 0.3], ['slide_down', cutEnd + 0.3, 0.25], ['fall', tAsleep, 0.6], ['pop', cutEnd + 0.15], ['pop_hi', cutEnd + 0.33], ['bell', cutEnd + 0.6, 0.22],
];

// ---------- pieces ----------
const fmtMin = (v: number) => `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, '0')}`;
const watch = (i: number, t: number) => {
  const s = SC[i];
  if (s.mode === 'none') return {text: '', sweep: 0, ff: false};
  const u = clamp((t - s.r0) / (s.stop - s.r0));
  if (s.mode === 'min') { const v = 120 * u ** 1.3; return {text: fmtMin(v), sweep: v / 60, ff: t < s.stop}; }
  if (s.mode === 'yrs') { const v = 80 * u ** 1.3; return {text: `${Math.round(v)} yrs`, sweep: v * 0.6, ff: t < s.stop}; }
  return {text: t < s.stop ? '0:00' : '< 1 s', sweep: clamp(t - s.r0, 0, 1) * 0.0166, ff: false};
};
const Chip: React.FC<{t: number; a: number; b: number; y: number; text: string; fill?: string; seed?: number; size?: number}> = ({t, a, b, y, text, fill = '#fff', seed = 0, size = 42}) => (
  <Pop t={t} at={a} out={b} x={Math.max(290, (text.length * size * 0.62 + 56) / 2 + 64)} y={y} rot={-2}><Float t={t} seed={seed}><Pill text={text} size={size} fill={fill} /></Float></Pop>
);
/** the host with his own hat (so the wind and the heat can have it), squashed, frozen or sooty as the planet needs */
const Host: React.FC<{t: number; p: Pose; ground: number; shadow: boolean; i: number}> = ({t, p, ground, shadow, i}) => {
  const kind = SC[i].kind, inScene = i < SC.length;
  const f = kind === 'jupiter' ? flat(t) : 0, ic = kind === 'uranus' ? ice(t) : 0, so = kind === 'venus' ? soot(t) : 0, hg = kind === 'neptune' ? hatGone(t) : -1;
  const R = rig(p, t), hx = p.px + R.head[0] * S, hy = ground + R.head[1] * S, ang = (R.ang * 180) / Math.PI;
  const cyB = ground - (kind === 'saturn' ? 250 : 150) * S, sx = 1 + 0.8 * f, sy = 1 - 0.7 * f;
  const lift = Math.max(0, p.eo - 1.45) * 70;
  const hat = inScene && hg < 0 ? (
    <g transform={`translate(${hx} ${hy}) rotate(${ang}) scale(${S})`}><CrumpleHat t={t} lift={lift} crumple={so} smoke={so} /></g>
  ) : hg >= 0 ? (
    <g transform={`translate(${hx + 900 * hg ** 1.3 + 30 * hg} ${hy - 260 * hg + 300 * hg * hg}) rotate(${ang + 400 * hg}) scale(${S})`}><CrumpleHat t={t} lift={20} /></g>
  ) : null;
  const body = (
    <g>
      <Stickman p={p} t={t} ground={ground} scale={S} mouth={q.mouth(t)} shadow={shadow} hat={false} />
      {hat}
    </g>
  );
  return (
    <g>
      <g transform={`translate(${p.px} ${cyB}) rotate(${kind === 'saturn' ? spin(t) : 0}) scale(${sx} ${sy}) translate(${-p.px} ${-cyB})`}>
        {so > 0.01 ? <g><g opacity={1 - so}>{body}</g><g opacity={so} filter="url(#prSoot)">{body}</g></g> : body}
      </g>
      {ic > 0.01 && (
        <g opacity={ic} transform={`translate(${p.px} ${ground - 175 * S}) scale(${0.6 + 0.4 * ic})`}>
          <rect x={-150} y={-230} width={300} height={430} rx={30} fill="#bdf2ff" fillOpacity={0.55} stroke={INK} strokeWidth={9} />
          <path d="M-110 -190 L-60 -190 M-110 -160 L-90 -160 M90 140 L110 100" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

export const PlanetRankingEpisode: React.FC = () => (
  <Short tm={tm} voice="planet-ranking/vo.wav" music="planet-ranking/music.mp3" musicVol={0.11} cam={CAM} impacts={IMPACTS} cuts={[cutEnd]} sfx={SFX} drift={0.02} loop>
    {(t) => {
      const p = alive(P, t, {idle: 0.4});
      const i = sceneAt(t), s = SC[i], out = t >= cutEnd;
      // flailing while falling through gas
      if (!out && isGas(s.kind) && t > s.a && t < s.stop + 0.6 && s.kind !== 'uranus') { p.a2 += 0.4 * Math.sin(t * 16); p.b2 -= 0.4 * Math.sin(t * 16 + 1); p.lfx += 12 * Math.sin(t * 11); p.rfx -= 12 * Math.sin(t * 11 + 2); }
      if (!out && s.kind === 'mercury' && t > s.stop) p.px += 3 * Math.sin(t * 50);   // shivering
      if (!out && s.kind === 'mars' && t > tS2 + 0.3 && t < tMarsStop) { p.px += 4 * Math.sin(t * 45); p.hy += 3 * Math.sin(t * 9); }   // straining to hold his breath
      if (!out && s.kind === 'space') { p.rot += 0.35 * Math.sin(t * 1.1); p.a2 += 0.15 * Math.sin(t * 2); p.b2 -= 0.15 * Math.sin(t * 2.3); }
      // scenes: the current one, and the one sliding out above it during a change
      const nxt = i + 1 < SC.length ? SC[i + 1] : null;
      const uOut = nxt ? SLIDE(i + 1, t) : 0, uIn = SLIDE(i, t);
      const world = (k: number, y: number) => <g key={'w' + k} transform={`translate(0 ${y})`}><PlanetWorld t={t} kind={SC[k].kind} split={HX} sink={isGas(SC[k].kind) ? Math.max(0, t - SC[k].a) * 900 + Math.max(0, t - SC[k].stop) * 1400 : 0} wind={SC[k].kind === 'neptune' ? 2 : SC[k].kind === 'saturn' ? 1.5 : 1} /></g>;
      const slidingOut = i > 0 && uIn < 1;   // the previous scene still on its way up
      const hostY = (k: number) => GROUND + dyAt(k, t);
      const w = watch(i, t);
      const tagAt = (k: number) => (k === 0 ? -1 : SC[k].a + 0.25), L = LAND, tagOn = (k: number) => t >= tagAt(k) && t < nextA(k) - 0.05;
      const rows: BoardRow[] = TIERS.map((_, r) => {
        const items = SC.map((sc, k) => ({sc, k})).filter(({sc}) => sc.row === r).map(({sc, k}) => ({kind: sc.kind, at: L[k], slot: sc.slot}));
        const first = SC.findIndex((sc) => sc.row === r && sc.kind !== 'space');
        const lab = first < 0 ? undefined : SC[first].mode === 'yrs' ? 'about 80 years' : SC[first].mode === 'min' ? 'about 2 min' : 'under 1 s';
        const eq = r === 1 && t >= L[8] - 0.15 ? (() => { const [ex, ey] = boardSlot(1, 1); return <Txt x={ex} y={ey + 18} size={58} fill="#fff" scale={eback(seg(t, L[8] - 0.15, L[8] + 0.15))}>=</Txt>; })() : undefined;
        return {items, label: lab, labelAt: first < 0 ? undefined : L[first] + 0.15, extra: eq};
      });
      return (
        <g>
          <defs>
            <filter id="prSoot" x="-30%" y="-30%" width="160%" height="160%"><feColorMatrix type="matrix" values="0.32 0 0 0 0.05  0 0.28 0 0 0.03  0 0 0.26 0 0.02  0 0 0 1 0" /></filter>
          </defs>
          {!out && (
            <g>
              {slidingOut && world(i - 1, -1920 * uIn)}
              {nxt && uOut > 0 ? world(i, -1920 * uOut) : world(i, slidingOut ? 1920 * (1 - uIn) : 0)}
              {nxt && uOut > 0 && world(i + 1, 1920 * (1 - uOut))}
            </g>
          )}
          {out && <Outro t={t} at={cutEnd} />}
          {/* the tier board stays up the whole time (frame 1 included) */}
          {!out && <TierBoard t={t} title="HOW LONG I'D LAST WITHOUT A SUIT" rows={rows} glow={s.row >= 0 && t > s.stop ? s.row : -1} id="prb" />}
          {!out && SC.map((sc, k) => { if (sc.row < 0 || t < L[k] || t > L[k] + 0.5) return null; const [bx, by] = boardSlot(sc.row, sc.slot);   // burst behind a copy of the icon that just landed
            return <g key={'b' + k}><Burst t={t} at={L[k]} x={bx} y={by} r={80} color={TIERS[sc.row].color} /><g transform={`translate(${bx} ${by}) scale(${lerp(1.45, 1, eback(seg(t, L[k], L[k] + 0.25)))})`}><PlanetIcon kind={sc.kind} r={29} id={'bc' + k} /></g></g>; })}
          {!out && t >= L[2] && t < L[2] + 1.7 && <Confetti t={t} at={L[2]} x={boardSlot(0, 0)[0]} y={boardSlot(0, 0)[1]} n={40} seed="earthS" />}
          {/* left column: planet tag, stopwatch, result, chips */}
          {!out && SC.map((sc, k) => (tagOn(k) || (t >= FLY[k] && t < L[k] && sc.row >= 0) ? (
            <g key={'tag' + k}>
              {tagOn(k) && <Pop t={t} at={tagAt(k)} out={nextA(k) - 0.25} x={162} y={782}>
                <Txt size={sc.kind === 'space' ? 50 : 58} anchor="start" fill="#fff" stroke={INK} sw={16}>{PLANET_NAME[sc.kind].toUpperCase()}</Txt>
              </Pop>}
              {(() => {   // the icon: sits in the tag, then flies up to its slot on the board
                if (t < tagAt(k)) return null;
                const u = sc.row >= 0 ? seg(t, FLY[k], L[k]) : 0; if (u >= 1) return null;
                const [tx, ty] = sc.row >= 0 ? boardSlot(sc.row, sc.slot) : [110, 760];
                const e = u * u * (3 - 2 * u), x = lerp(110, tx, e), y = lerp(760, ty, e) - 160 * Math.sin(Math.PI * u), sc0 = eback(seg(t, tagAt(k), tagAt(k) + 0.3));
                return <g transform={`translate(${x} ${y + 4 * Math.sin(t * 3)}) rotate(${360 * e}) scale(${sc0 * lerp(1.25, 1, e)})`}><PlanetIcon kind={sc.kind} r={29} id={'fly' + k} /></g>;
              })()}
            </g>
          ) : null))}
          {!out && s.mode !== 'none' && (
            <g transform={`translate(250 ${930 + 5 * Math.sin(t * 2.4)}) rotate(${-4 + 2 * Math.sin(t * 1.7)}) scale(${nxt && nxt.mode === 'none' ? 1 - seg(t, nxt.a - 0.3, nxt.a) : 1})`}>
              <Stopwatch t={t} r={92} sweep={w.sweep} text={w.text} ff={w.ff} stopAt={s.stop} accent={s.kind === 'earth' ? C.green : C.red} />
            </g>
          )}
          {!out && SC.map((sc, k) => (sc.mode === 'none' ? null : <Pop key={'res' + k} t={t} at={sc.stop + 0.05} out={Math.min(nextA(k) + 0.3, k + 1 < SC.length && SC[k + 1].mode !== 'none' ? SC[k + 1].a + 0.3 : nextA(k) - 0.2)} x={250} y={1088} rot={-3}>
            <Float t={t} seed={k}><Pill text={sc.result} size={40} fill={TIERS[Math.max(0, sc.row)].color} /></Float></Pop>))}
          {!out && <g>
            <Chip t={t} a={tS2 - 0.3} b={c1 - 0.15} y={1196} text="95% carbon dioxide" fill="#ffd2b0" seed={1} />
            <Chip t={t} a={tS2 + 0.5} b={c1 - 0.15} y={1292} text="about −60 °C" fill="#cfe9ff" seed={2} />
            <Chip t={t} a={merc.a + 0.45} b={c2 - 0.15} y={1196} text="430 °C by day" fill="#fff2a8" seed={3} />
            <Chip t={t} a={merc.a + 0.75} b={c2 - 0.15} y={1292} text="−180 °C at night" fill="#b9c6ff" seed={4} />
            <Chip t={t} a={earth.a + 0.5} b={c3 - 0.15} y={1196} text="21% oxygen" fill="#c4f5c4" seed={5} />
            <Chip t={t} a={jup.a + 0.5} b={c4 - 0.15} y={1196} text="11 Earths wide" fill="#f3dcb0" seed={6} />
            <Chip t={t} a={Math.min(tEighteen - 0.2, sat.a + 0.9)} b={c5 - 0.15} y={1196} text="1,100 mph" fill="#f4e3b0" seed={7} />
            <Chip t={t} a={ura.a + 0.35} b={Math.max(c6 + 0.5, ura.a + 1.9)} y={1196} text="−224 °C" fill="#c9f2f2" seed={8} />
            <Chip t={t} a={Math.max(tOver - 0.2, Math.max(c6 + 0.5, ura.a + 1.9) + 0.25)} b={c7 - 0.15} y={1196} text="1,200 mph" fill="#b9c8ff" seed={9} />
            <Chip t={t} a={ven.a + 0.45} b={c8 - 0.15} y={1196} text="465 °C, melts lead" fill="#ffc27a" seed={10} />
            <Chip t={t} a={ven.a + 0.9} b={c8 - 0.15} y={1292} text="92× Earth's pressure" fill="#ffe08a" seed={11} />
            <Chip t={t} a={space.a + 0.5} b={Math.max(c9 + 0.3, space.a + 2.1)} y={1196} text="out cold in about 15 s" fill="#d9dcff" seed={12} size={38} />
          </g>}
          {/* the host: the one sliding out with the old scene, then the new drop */}
          {!out && slidingOut && i > 0 && SC[i - 1].kind !== 'neptune' && (() => { const pp = alive(P, SC[i].a - 0.02, {idle: 0.4}); return <g transform={`translate(0 ${-1920 * uIn})`}><Host t={t} p={pp} ground={hostY(i - 1) } shadow i={i - 1} /></g>; })()}
          {!out && (
            <g>
              {t < s.land + 0.05 && (s.a > 0 || t < mars.land) && Array.from({length: 6}).map((_, k) => { const x = p.px + (k < 3 ? -1 : 1) * (130 + (k % 3) * 45), y0 = hostY(i) - 60 - ((t * 2400 + k * 170) % 520); return <line key={'fl' + k} x1={x} y1={y0} x2={x} y2={y0 + 160} stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.6} />; })}
              <g transform={`translate(0 ${nxt && uOut > 0 ? -1920 * uOut : 0})`}>
                <Host t={t} p={p} ground={hostY(i)} shadow={!isGas(s.kind) && s.kind !== 'space'} i={i} />
              </g>
              {s.kind === 'venus' && <Particles t={t} at={ven.stop + 0.05} x={p.px} y={hostY(i) - 470} n={12} seed="smoke" colors={['#55555c', '#8a8a92']} spread={[-150, -30]} speed={[120, 300]} grav={-200} life={1.1} size={20} />}
              {s.kind === 'uranus' && <Particles t={t} at={ura.stop} x={p.px} y={hostY(i) - 250} n={16} seed="ice" colors={['#ffffff', '#cfefff']} spread={[0, 360]} speed={[200, 500]} grav={600} life={0.8} size={9} rect />}
              {s.kind === 'jupiter' && <Particles t={t} at={jup.stop} x={p.px} y={hostY(i) - 150} n={14} seed="crush" colors={['#fff3dc', '#e0b78a']} spread={[0, 360]} speed={[300, 700]} grav={0} life={0.5} size={10} rect />}
              {!isGas(s.kind) && s.kind !== 'space' && <Dust t={t} at={s.land} x={p.px - 70} y={GROUND} />}
              {!isGas(s.kind) && s.kind !== 'space' && <Dust t={t} at={s.land} x={p.px + 70} y={GROUND} dir={-1} />}
              {/* comments: a typing bubble next to him */}
              {s === home && t < cutEnd && <Pop t={t} at={Math.max(tComments - 0.2, home.land + 0.35)} out={Math.max(tS12 + 0.2, home.land + 1.6)} x={450} y={830} rot={-3}><Float t={t} seed={14}><SpeechBubble w={230} h={130} side={1}>
                {[0, 1, 2].map((d) => <circle key={d} cx={-60 + d * 60} cy={0} r={18} fill={INK} opacity={0.35 + 0.65 * Math.max(0, Math.sin(t * 7 - d * 0.9))} />)}
              </SpeechBubble></Float></Pop>}
            </g>
          )}
          {out && <Stickman p={p} t={t} ground={GROUND} scale={1.55} mouth={0} />}
          <Dust t={t} at={tAsleep} x={330} y={GROUND} /><Dust t={t} at={tAsleep} x={700} y={GROUND} dir={-1} />
          <Zzz t={t} at={tAsleep + 0.2} x={p.px - 317} y={GROUND - 190} />
        </g>
      );
    }}
  </Short>
);
export const duration = tm.duration;
