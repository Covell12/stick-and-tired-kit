import React from 'react';
import {clamp, cues, lerp, Pose, REST, seg, STAND, Timing, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {Stickman, INK} from '../../kit/Stickman';
import {GROUND} from '../../kit/backgrounds';
import {DepthCounter, DepthMark, DepthRuler, DepthWorld, DKey, DrillBit, DView, HoleClose, MineCart, PoolIcon, ScubaIcon, SpermWhale, Torch, viewAt, WreckIcon} from '../../kit/depth';
import {C, Dust, Float, Particles, Pill, Pop, Txt, Zzz} from '../../kit/props';
import {Outro, SfxCue, Short} from '../../kit/Short';
import timingJson from './timing.json';

// Format: list (GUIDE 2b), a countdown by depth. Look: one continuous cross-section in full-colour ink, sea on the left and a cliff of rock
// on the right; the camera falls with the host from 6 m to 12 km and only stops at the markers. New set: DepthWorld (src/kit/depth.tsx).
// Opening: no run-in (owner's Dec 3 brief from the channel numbers: frame 1 is already the hook, the host mid-fall with the counter running).
// Ending: the usual lie-down outro; the last line ("before I fall in again") loops back into the first frame.
const tm = timingJson as Timing;
const q = cues(tm);
const Y = 1300;                     // the depth the counter shows sits here on screen (his feet while he falls)
const FLOOR = 10935, KOLA = 12262;  // Challenger Deep, Kola Superdeep Borehole (sources.md)
const HOLE_X = 920, SHAFT_X = 1000;

// ---------- cues ----------
const tPoolA = q.w('s2', 'deepest') + 0.06, dep1 = q.e('s2') - 0.25;
const tScubaA = q.w('s3', 'scuba'), tHours = q.w('s3', 'thirty'), dep2 = q.e('s3') - 0.25;
const tWhaleA = q.w('s5', 'whale'), tTwoKm = q.w('s5', 'two'), tBreath = q.w('s5', 'breath'), dep3 = q.e('s5') - 0.2;
const tTitA = q.w('s6', 'titanic') + 0.05, dep4 = q.e('s6') - 0.25;
const tMineA = q.w('s7', 'deepest') + 0.1, tGoes = q.w('s7', 'goes'), dep5 = q.e('s7') - 0.2;
const tDeepA = q.w('s8', 'ocean') + 0.05, tChal = q.w('s8', 'challenger'), tEleven = q.w('s8', 'eleven');
const pbA = q.s('s9') - 0.1, tSov = q.w('s9', 'soviets'), tDeeper = q.w('s9', 'deeper'), tKolaA = q.w('s9', 'kilometres') + 0.15, pbB = tKolaA;
const tS10 = q.s('s10'), tHot = q.w('s10', 'hundred');
const cutH = q.s('s11') - 0.12, tWide = q.w('s11', 'twenty'), tCm = q.w('s11', 'centimetres');
const tS12 = q.s('s12'), tFall = q.w('s12', 'fall');
const cutEnd = q.e('s12') + 0.25, tAsleep = cutEnd + 0.25 + 0.38;

// ---------- camera through the world: [time, depth at Y, px per metre] ----------
const VIEW: DKey[] = [
  // each stop: the camera brakes onto the marker (the counter lands on the exact figure), then keeps sinking slowly until the next leg
  [0, 6, 123], [tPoolA, 60.02, 23, 'out'], [dep1, 64, 23, 'lin'],
  [tScubaA, 332.35, 5.1], [dep2, 350, 5.1, 'lin'],
  [tWhaleA, 2250, 0.73], [dep3, 2370, 0.73, 'lin'],
  [tTitA, 3800, 0.9], [dep4, 3920, 0.9, 'lin'],
  [tMineA, 4000, 7], [dep5, 4025, 7, 'lin'],
  [tDeepA, FLOOR, 0.2], [pbA, FLOOR, 0.2, 'lin'],
  [pbA + 1.0, KOLA, 0.0816, 'io'], [tS10 + 0.15, KOLA, 0.0816, 'lin'], [tS10 + 0.95, KOLA, 0.3, 'io'],
];
const view = (t: number) => viewAt(t, VIEW, Y);
// how fast the world scrolls past (px/s) and how far it has scrolled, for the streaks
const FPS = 30, NF = Math.ceil(tm.duration * FPS) + 2;
const SPEED: number[] = [], SCROLL: number[] = [];
for (let i = 0, s = 0; i < NF; i++) { const t = i / FPS, a = view(t - 0.02), b = view(t + 0.02), sp = b.k * (b.D - a.D) / 0.04; SPEED.push(sp); s += sp / FPS; SCROLL.push(s); }
const at = (arr: number[], t: number) => arr[clamp(Math.round(t * FPS), 0, NF - 1)];
// drill tip depth during the reveal
const tip = (t: number) => KOLA * (1 - (1 - seg(t, tSov - 0.1, tKolaA)) ** 2);
const counter = (t: number, v: DView) => (t < pbA ? v.D : Math.max(FLOOR, tip(t)));
const ARR = [tPoolA, tScubaA, tWhaleA, tTitA, tMineA, tDeepA, tKolaA];
const bump = (t: number) => ARR.reduce((b, a) => Math.max(b, t >= a ? 1 - seg(t, a, a + 0.35) : 0), 0);

// ---------- performance ----------
const FALL: Pose = {a1: -2.6, a2: -2.95, b1: 2.6, b2: 2.95, eo: 1.5, mo: 0.3, lfx: -24, lfy: 136, rfx: 26, rfy: 138, hy: 142, lean: 0, tilt: 0, brow: 1, face: 0.3, lx: 0, ly: -0.6};
const TREAD: Pose = {a1: -1.5, a2: -1.2, b1: 1.5, b2: 1.2, eo: 1, mo: 0, brow: 0, ly: 0, lfy: 142, rfy: 142};
const TORCH: Pose = {a1: -0.9, a2: -0.6, b1: 1.45, b2: 1.5, face: 0.8, lx: 1, eo: 1.1, brow: 0, ly: 0};
const P = new Tracks();
P.K(0, {px: 280, ...FALL}, 'lin');
// pool
P.H(tPoolA - 0.1); P.K(tPoolA + 0.1, {...TREAD, lean: 0}); P.K(tPoolA + 0.5, {...POSE.pointRight, a1: -1.2, a2: -1.0, eo: 1.2}); P.H(dep1);
P.K(dep1 + 0.2, {...FALL});
// scuba
P.H(tScubaA - 0.05); P.K(tScubaA + 0.15, {...TREAD}); P.K(tScubaA + 0.5, {...POSE.lookRight, ...POSE.think}); P.H(tHours);
act.headShake(P, tHours + 0.05, 1); P.H(dep2);
P.K(dep2 + 0.2, {...FALL, face: 0.3});
// sperm whale: torch comes out, then he flinches from the whale
P.H(tWhaleA - 0.05); P.K(tWhaleA + 0.15, {...TORCH}); act.recoil(P, tWhaleA + 0.3, 60); P.K(tWhaleA + 1.0, {...TORCH, eo: 1.6, mo: 0.5}); P.H(tTwoKm);
P.K(tTwoKm + 0.3, {...TORCH, eo: 1.1, mo: 0, smile: 0.4, sq: 0.1}); P.H(dep3);
P.K(dep3 + 0.2, {...FALL, face: 0.3, px: 280});
// Titanic
P.H(tTitA - 0.05); P.K(tTitA + 0.15, {...TORCH}); act.leanIn(P, tTitA + 0.4, 1); P.H(dep4);
P.K(dep4 + 0.2, {...FALL, lean: 0, tilt: 0, face: 0.3});
// mine
P.H(tMineA - 0.05); P.K(tMineA + 0.15, {...TORCH}); P.H(tGoes - 0.1); P.K(tGoes + 0.2, {...POSE.shrug, eo: 1.3}); P.H(dep5);
P.K(dep5 + 0.25, {...FALL, eo: 1.9, mo: 1, brow: 1});
// the floor of the ocean: lands, then stamps on it
P.H(tDeepA - 0.03, 'hy', 'lfy', 'rfy', 'lfx', 'rfx');
P.K(tDeepA + 0.06, {...STAND, hy: 112, lfy: 112, rfy: 112, a1: -1.3, a2: -1.6, b1: 1.3, b2: 1.6, eo: 1.4, mo: 0.6, face: 0.3}, 'in');
P.K(tDeepA + 0.4, {...STAND, ...REST, ...POSE.neutralFace, face: 0.4});
P.K(tChal + 0.2, {...POSE.presentUp, face: 0.2}); P.H(tEleven - 0.4);
act.stomp(P, tEleven - 0.3); act.walkTo(P, tEleven + 0.2, 350, 0.6); P.H(pbA);
// the borehole
P.K(pbA + 0.3, {...REST, ...POSE.lookRight, ly: 0.6}); act.leanIn(P, tSov + 0.1, 1);
act.shock(P, tDeeper, {face: 0.6}); act.doubleTake(P, tDeeper + 0.35, {face: 0.8, ly: 0.8, lx: 1}); P.H(tS10);
P.K(tS10 + 0.3, {...REST, ...STAND, ...POSE.think, face: 0.6}); P.H(tHot - 0.1); act.recoil(P, tHot, 30); P.K(tHot + 0.6, {...POSE.ohNo}); P.H(cutH);
// true-scale hole: walks up, leans over it, holds a ruler over it
P.K(cutH + 0.01, {px: 300, ...STAND, ...REST, ...POSE.neutralFace, face: 0.8, lean: 0, tilt: 0}, 'lin');
act.walkTo(P, cutH + 0.08, 470, 0.6);
P.K(tWide, {...POSE.holdOut, b1: 0.9, b2: 1.6, face: 0.9, lx: 1, ly: 1, tilt: 0.12, lean: 0.12, eo: 1.2});
P.H(tCm + 0.2); act.leanIn(P, tCm + 0.25, 1); act.headShake(P, tCm + 0.5, 1); P.H(tS12 - 0.05);
P.K(tS12 + 0.25, {...REST, ...POSE.weary, ...POSE.lookCam, lean: 0}); act.slump(P, q.w('s12', 'lie')); P.H(tFall - 0.15);
act.recoil(P, tFall - 0.1, 70); P.K(tFall + 0.55, {...POSE.weary, ...POSE.lookCam}); P.H(cutEnd);
P.K(cutEnd + 0.01, {...STAND, ...POSE.weary, px: 640, face: 0}, 'lin');
act.sleep(P, cutEnd + 0.25, 640);

// host size: 1.3 while he falls, smaller on the pull-back, true size (1.8 m) at the hole
const HOLE_K = 380, HOLE_GL = 1250, TRUE_SCALE = (1.8 * HOLE_K) / 416;
const hostScale = (t: number) => (t < pbA ? 1.3 : t < cutH ? lerp(lerp(1.3, 0.72, seg(t, pbA, pbA + 1.0)), 0.9, seg(t, tS10 + 0.15, tS10 + 0.95)) : t < cutEnd ? TRUE_SCALE : 1.55);

// ---------- camera, shake, sound ----------
/** the keyed camera, plus a slow float (as if treading water) while he is under the sea */
class FloatCam extends Tracks { pose(t: number) { const c = super.pose(t), k = t < cutH ? 1 : 0; return {...c, cy: c.cy + 16 * k * Math.sin(t * 2.3), cx: c.cx + 9 * k * Math.sin(t * 1.6 + 1)}; } }
const CAM = new FloatCam({z: 1, cx: 540, cy: 960});
// no punch-ins during the dive: the counter at the top must stay whole (the stops get a shake, a counter swell and a pop instead)
CAM.H(cutH + 0.01).K(cutH + 0.02, {z: 1.12, cx: 420, cy: 1000}, 'lin').K(tCm, {z: 1.07, cx: 620, cy: 1000}, 'io').H(tS12).K(tS12 + 0.9, {z: 1.12, cx: 470, cy: 900}, 'io').K(tFall + 0.1, {z: 1.04, cx: 560, cy: 1000}, 'out').H(cutEnd - 0.02).K(cutEnd, {z: 1, cx: 540, cy: 960}, 'lin');
const tStomp = tEleven - 0.3 + 0.27;
const IMPACTS: [number, number][] = [[tPoolA, 8], [tScubaA, 8], [tWhaleA, 10], [tTitA, 12], [tMineA, 10], [tDeepA, 26], [tStomp, 12], [tDeeper + 0.08, 14], [tKolaA, 12], [tAsleep, 12]];
const SFX: SfxCue[] = [
  ['whoosh_down', 0, 0.45], ['pop', 1.2, 0.12], ['pop', 2.7, 0.1],
  ['thud', tPoolA, 0.45], ['pop', tPoolA + 0.05, 0.35],
  ['whoosh', dep1, 0.4], ['thud', tScubaA, 0.45], ['pop', tScubaA + 0.05, 0.35], ['pop_hi', tHours, 0.3],
  ['whoosh', dep2, 0.4], ['thud', tWhaleA, 0.5], ['pop', tWhaleA + 0.05, 0.35], ['pop', tBreath, 0.15],
  ['whoosh', dep3, 0.4], ['lib/impact/impact_metal_heavy_001.ogg', tTitA, 0.45], ['pop', tTitA + 0.05, 0.35],
  ['whoosh', dep4, 0.35], ['thud', tMineA, 0.45], ['lib/impact/impact_metal_light_002.ogg', tMineA + 0.05, 0.3], ['pop_hi', tGoes, 0.3],
  ['whoosh_down', dep5, 0.55], ['boom', tDeepA, 0.55], ['fall', tDeepA + 0.02, 0.5], ['pop', tChal, 0.35], ['thud', tStomp, 0.55], ['step', tEleven + 0.35, 0.3], ['step2', tEleven + 0.55, 0.3], ['step', tEleven + 0.75, 0.3],
  ['whoosh_down', tSov - 0.05, 0.4], ['huh', tDeeper + 0.1, 0.2], ['stamp', tKolaA, 0.5], ['pop', tKolaA + 0.05, 0.35],
  ['pop_hi', tS10 + 0.2, 0.3], ['pop_lo', tS10 + 0.3, 0.4],
  ['step', cutH + 0.2, 0.4], ['step2', cutH + 0.4, 0.4], ['step', cutH + 0.6, 0.4], ['pop', tWide, 0.4], ['pop_hi', tCm + 0.3, 0.3], ['skid', tFall - 0.1, 0.25],
  ['slide_down', cutEnd + 0.3, 0.25], ['fall', tAsleep, 0.6], ['pop', cutEnd + 0.15], ['pop_hi', cutEnd + 0.33], ['bell', cutEnd + 0.6, 0.22],
];

// ---------- pieces ----------
/** bubbles rising from his head (screen space), faster when he falls fast */
const Bubbles: React.FC<{t: number; x: number; y: number; scroll: number}> = ({t, x, y, scroll}) => (
  <g>{Array.from({length: 9}).map((_, i) => {
    const u = ((t * 0.55 + i / 9 + scroll * 0.00035) % 1), r = 6 + (i % 3) * 5;
    return <circle key={i} cx={x + 26 * Math.sin(u * 9 + i) + (i % 2 ? 14 : -10)} cy={y - u * 640} r={r} fill="#dff4ff" fillOpacity={0.35} stroke="#fff" strokeWidth={3} opacity={clamp(4 * (1 - u))} />;
  })}</g>
);
const Chip: React.FC<{t: number; a: number; b: number; x?: number; y?: number; text: string; fill?: string; seed?: number}> = ({t, a, b, x = 540, y = 520, text, fill = '#fff', seed = 0}) => (
  <Pop t={t} at={a} out={b} x={x} y={y} rot={-2}><Float t={t} seed={seed}><Pill text={text} size={44} fill={fill} /></Float></Pop>
);
const Ruler30: React.FC = () => (
  <g>
    <rect x={0} y={-14} width={0.3 * HOLE_K} height={28} fill={C.yel} stroke={INK} strokeWidth={4} />
    {Array.from({length: 7}).map((_, i) => <line key={i} x1={(i * 0.3 * HOLE_K) / 6} y1={-14} x2={(i * 0.3 * HOLE_K) / 6} y2={i % 2 ? -4 : 2} stroke={INK} strokeWidth={3} />)}
  </g>
);

export const DeepCountdownEpisode: React.FC = () => (
  <Short tm={tm} voice="deep-countdown/vo.wav" music="deep-countdown/music.mp3" musicVol={0.13} cam={CAM} impacts={IMPACTS} cuts={[cutH, cutEnd]} sfx={SFX} drift={0.03}>
    {(t) => {
      const v = view(t), sp = at(SPEED, t), sc = at(SCROLL, t);
      const p = alive(P, t);
      const scene = t < cutH ? 'DIVE' : t < cutEnd ? 'HOLE' : 'END';
      const S = hostScale(t);
      const fast = clamp(Math.abs(sp) / 1800);
      if (scene === 'DIVE' && t < tDeepA) {   // flailing while he falls fast; a slow bob while he hangs at a stop
        p.a2 += 0.35 * fast * Math.sin(t * 15); p.b2 -= 0.35 * fast * Math.sin(t * 15 + 1); p.lfx += 10 * fast * Math.sin(t * 11); p.rfx -= 10 * fast * Math.sin(t * 11 + 2);
      }
      const ground = t < tDeepA ? Y + 10 * Math.sin(t * 2.6) * (1 - fast) : t < cutH ? v.y(FLOOR) + 2 : t < cutEnd ? HOLE_GL : GROUND;
      // labels: each stop's label lives until the next leg starts; on the pull-back only small tags stay
      const lo = (b: number) => 1 - seg(t, b, b + 0.3);
      const pb = seg(t, pbA, pbA + 0.6) * (1 - seg(t, tS10 + 0.15, tS10 + 0.5));
      const torch = t >= tWhaleA && t < pbA;
      if (torch && t < tDeepA) p.b1 += 0.45 * (1 - fast) * Math.sin(t * 2.2);   // sweeps the torch while he hangs at a stop
      return (
        <g>
          {scene === 'DIVE' && (
            <g>
              <DepthWorld t={t} v={v} scroll={sc} speed={sp} floor={FLOOR} hole={{x: HOLE_X, bottom: KOLA, drawn: t < tSov - 0.1 ? 0 : tip(t) / KOLA, heat: seg(t, tS10 + 0.25, tS10 + 0.8)}} />
              {/* the mine: a shaft from the surface and a gallery at 4 km, in the rock */}
              {(() => { const y0 = v.y(0), y1 = v.y(4000); if (y1 < -200 || y0 > 2200) return null; return (
                <g><rect x={SHAFT_X - 7} y={Math.max(-300, y0)} width={14} height={y1 - Math.max(-300, y0)} fill="#2b1d14" /><rect x={862} y={y1 - 14} width={SHAFT_X - 862 + 7} height={18} fill="#2b1d14" />
                  {y0 > -200 && <path d={`M${SHAFT_X - 34} ${y0 - 24} L${SHAFT_X} ${y0 - 120} L${SHAFT_X + 34} ${y0 - 24} M${SHAFT_X - 22} ${y0 - 60} H${SHAFT_X + 22}`} fill="none" stroke={INK} strokeWidth={7} />}</g>); })()}
              <DepthRuler v={v} opacity={1 - 0.6 * pb} />
              <DepthMark t={t} v={v} d={60.02} at={tPoolA} label="deepest pool" sub="Deep Dive Dubai, 2021" icon={<PoolIcon />} lo={lo(dep1)} lineO={1 - pb} />
              <DepthMark t={t} v={v} d={332.35} at={tScubaA} label="deepest scuba dive" sub="Red Sea, 2014" icon={<ScubaIcon />} lo={lo(dep2)} lineO={1 - pb} />
              <DepthMark t={t} v={v} d={2250} at={tWhaleA} label="sperm whale" sub="deepest dive recorded" icon={<g transform={`translate(${lerp(160, -260, seg(t, tWhaleA - 0.3, dep3 + 0.3))} ${12 * Math.sin(t * 2)})`}><SpermWhale flap={t * 5} /></g>} lo={lo(dep3)} tag="sperm whale" tx={470} tagO={pb} />
              <DepthMark t={t} v={v} d={3800} at={tTitA} label="Titanic" sub="found 1985" icon={<WreckIcon />} lo={lo(dep4)} tag="Titanic" tx={470} tagO={pb} />
              <DepthMark t={t} v={v} d={4000} at={tMineA} label="deepest mine" sub="Mponeng gold mine" icon={<MineCart />} lo={lo(dep5)} tag="mine" tx={868} tagO={pb} tagBelow />
              <DepthMark t={t} v={v} d={FLOOR} at={tDeepA} label="Challenger Deep" sub="Mariana Trench" lo={lo(pbA)} color="#9fe1ff" tag="ocean floor" tx={470} tagO={pb} />
              {t >= tSov - 0.1 && <DepthMark t={t} v={v} d={KOLA} at={tKolaA} lx={620} label="Kola Superdeep Borehole" sub="Soviet Union, 1989" lo={1} lineO={seg(t, tKolaA - 0.3, tKolaA)} color="#ffb07a" small />}
              {t >= tSov - 0.1 && t < cutH && (() => { const y = v.y(tip(t)); return <g transform={`translate(${HOLE_X} ${y})`}><DrillBit spin={t * 30} s={0.6 + 0.3 * seg(t, tS10, tS10 + 0.9)} /></g>; })()}
              {/* sparks off the drill bit while it bores and while the rock is hot */}
              {t >= tSov && Array.from({length: Math.floor((cutH - tSov) / 0.3)}).map((_, i) => { const a0 = tSov + i * 0.3; return t >= a0 && t < a0 + 0.7 ? <Particles key={i} t={t} at={a0} x={HOLE_X} y={view(a0).y(tip(a0))} n={10} seed={'sp' + i} colors={['#ffd36e', '#ff8a3c', '#fff']} spread={[-170, -10]} speed={[200, 520]} grav={900} life={0.6} size={6} rect /> : null; })}
              {/* hook, counter, chips (screen space) */}
              {t < q.e('s1') + 0.3 && <g opacity={1 - seg(t, q.e('s1'), q.e('s1') + 0.25)}>
                <Float t={t} seed={1} amp={5}><Txt x={540} y={455} size={74} fill="#fff" stroke={INK} sw={20} rot={-2}>how deep humans</Txt><Txt x={540} y={540} size={74} fill={C.yel} stroke={INK} sw={20} rot={-2}>have actually gone</Txt></Float>
              </g>}
              <DepthCounter m={counter(t, v)} y={235} bump={bump(t)} />
              <Chip t={t} a={tScubaA + 0.35} b={dep2 + 0.15} text="15 hours back up" seed={2} />
              <Chip t={t} a={tGoes} b={dep5 + 0.4} text="rock at 66 °C" fill="#ffd0a8" seed={3} />
              <Chip t={t} a={tS10 + 0.2} b={cutH} text="1970 to 1989" seed={4} />
              {t >= tS10 + 0.3 && <Pop t={t} at={tS10 + 0.3} x={HOLE_X - 150} y={v.y(KOLA) - 250} rot={3}><Float t={t} seed={5}><Pill text="180 °C" size={52} fill="#ff8a5c" /></Float></Pop>}
            </g>
          )}
          {scene === 'HOLE' && (
            <g>
              <HoleClose t={t} k={HOLE_K} x={720} gl={HOLE_GL} />
              <Pop t={t} at={tWide} x={720} y={HOLE_GL - 70}><g>
                <path d={`M${-0.115 * HOLE_K} 0 H${0.115 * HOLE_K} M${-0.115 * HOLE_K} -18 V18 M${0.115 * HOLE_K} -18 V18`} stroke="#fff" strokeWidth={14} strokeLinecap="round" />
                <path d={`M${-0.115 * HOLE_K} 0 H${0.115 * HOLE_K} M${-0.115 * HOLE_K} -18 V18 M${0.115 * HOLE_K} -18 V18`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
              </g></Pop>
              <Pop t={t} at={tWide + 0.1} x={800} y={HOLE_GL - 250} rot={-3}><Float t={t} seed={6}><Txt size={96} fill="#fff" stroke={INK} sw={22}>23 cm</Txt></Float></Pop>
              <Chip t={t} a={tCm} b={cutEnd} x={800} y={1095} text="9 inches" seed={7} />
              <Pop t={t} at={cutH + 0.2} x={540} y={300} rot={1}><Float t={t} seed={8}><Pill text="top of the borehole" size={40} fill="#ffb07a" /></Float></Pop>
            </g>
          )}
          {scene === 'END' && <Outro t={t} at={cutEnd} />}
          {scene === 'DIVE' && t < pbA && <Bubbles t={t} x={p.px + 20} y={ground - 560} scroll={sc} />}
          <Dust t={t} at={tDeepA} x={p.px + 90} y={v.y(FLOOR)} /><Dust t={t} at={tDeepA} x={p.px - 90} y={v.y(FLOOR)} dir={-1} />
          <Dust t={t} at={tAsleep} x={330} y={GROUND} /><Dust t={t} at={tAsleep} x={700} y={GROUND} dir={-1} />
          {scene === 'DIVE' && t >= tWhaleA && <g opacity={seg(t, tWhaleA, tWhaleA + 0.4)}><defs><radialGradient id="halo"><stop offset={0} stopColor="#d8f0ff" stopOpacity={0.3} /><stop offset={1} stopColor="#d8f0ff" stopOpacity={0} /></radialGradient></defs><ellipse cx={p.px} cy={ground - 300 * S} rx={330 * S} ry={460 * S} fill="url(#halo)" /></g>}
          <Stickman p={p} t={t} ground={ground} scale={S} mouth={q.mouth(t)} shadow={scene !== 'DIVE' || t >= tDeepA} handB={torch ? <Torch beam={seg(t, tWhaleA, tWhaleA + 0.3)} /> : scene === 'HOLE' && t >= tWide - 0.1 && t < tCm + 0.3 ? <Ruler30 /> : undefined} />
          <Zzz t={t} at={tAsleep + 0.2} x={p.px - 317} y={GROUND - 190} />
        </g>
      );
    }}
  </Short>
);
export const duration = tm.duration;
