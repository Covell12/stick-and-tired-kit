import React from 'react';
import {clamp, cues, eback, lerp, Pose, REST, seg, STAND, Timing, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {INK, rig, Stickman} from '../../kit/Stickman';
import {GROUND} from '../../kit/backgrounds';
import {DepthMark, DView} from '../../kit/depth';
import {Bolt, ChromeFilter, CrumpleHat, GalileoProbe, JKey, JR, JupiterCounter, JupiterDeep, JupiterIcon, jView, pressureAt} from '../../kit/jupiter';
import {C, Dust, Float, Particles, Pill, Pop, Txt, Zzz} from '../../kit/props';
import {Outro, SfxCue, Short} from '../../kit/Short';
import timingJson from './timing.json';

// Format: list (GUIDE 2b), one continuous fall with stops, the structure of deep-countdown. Look: full-colour ink cross-section of Jupiter,
// starry space and cream cloud bands at the top, dark storm clouds, rust heat haze, an indigo hydrogen ocean, silver metal and a fuzzy
// glowing core; the camera pulls back at the end until the planet is round. New set: JupiterDeep (src/kit/jupiter.tsx).
// Opening: no run-in (Dec 3 brief from the channel numbers): frame 1 is the host already falling, both counters running.
// The host "doesn't make it" the cartoon way: wind takes his hat, lightning, the hat crumples in the heat, he goes flat as a pancake,
// then silver, then pops back at the core. Ending: the lie-down outro; the last line ("after I stop falling into Jupiter") loops to the first.
const tm = timingJson as Timing;
const q = cues(tm);
const Y = 1300;

// ---------- cues ----------
const tS1e = q.e('s1');
const tWind = q.w('s2', 'wind'), tS2e = q.e('s2');
const tAmm = q.w('s3', 'ammonia'), tS3e = q.e('s3');
const tWater = q.w('s4', 'water'), tLight = q.w('s4', 'lightning'), tS4e = q.e('s4');
const tHot = q.w('s5', 'hot'), tGal = q.w('s5', 'galileo'), tQuit = q.w('s5', 'quit'), tS5e = q.e('s5');
const tSurf = q.w('s6', 'surface'), tLiq = q.w('s6', 'liquid'), tS6e = q.e('s6');
const tPress = q.w('s7', 'pressure'), tThou = q.w('s7', 'thousand'), tS7e = q.e('s7');
const tS8 = q.s('s8'), tHyd = q.w('s8', 'hydrogen'), tMetal = q.w('s8', 'metal'), tS8e = q.e('s8');
const tS9 = q.s('s9'), tFuzzy = q.w('s9', 'fuzzy'), tCore = q.w('s9', 'core'), tSolid = q.w('s9', 'solid'), tS9e = q.e('s9');
const tS10 = q.s('s10'), tFifth = q.w('s10', 'fifth'), tS10e = q.e('s10');
const tS11 = q.s('s11'), tLie = q.w('s11', 'lie'), tFalling = q.w('s11', 'falling');
const cutEnd = q.e('s11') + 0.25, tAsleep = cutEnd + 0.25 + 0.38;
const tPop = tS9 + 0.05;                           // pops back into shape
const tBack = tS11 + 0.8;                          // camera back on him after the pull-back

// ---------- camera through Jupiter: [time, km below the cloud tops at screen y Y, px per km, ease, Y] ----------
const VIEW: JKey[] = [
  [0, 0.3, 40], [tWind + 0.1, 5, 38, 'out'], [tS2e - 0.1, 8, 36, 'lin'],
  [tAmm + 0.05, 20, 24], [tS3e, 23, 24, 'lin'],
  [tWater + 0.05, 50, 9], [tS4e - 0.05, 54, 9, 'lin'],
  [tHot, 160, 3.4], [tS5e - 0.05, 166, 3.4, 'lin'],
  [tSurf + 0.1, 300, 2.0, 'io'], [tLiq + 0.1, 480, 1.4, 'out'], [Math.max(tS6e, tLiq + 0.3), 500, 1.4, 'lin'],
  [tThou, 700, 1.0], [tS7e - 0.05, 720, 1.0, 'lin'],
  [tHyd + 0.1, 20000, 0.075], [tS8e - 0.05, 20500, 0.075, 'lin'],
  [tCore, JR, 0.03], [tS9e + 0.1, JR, 0.027, 'lin'],
  [tS10 + 0.9, JR, 0.0072, 'io', 900], [tS10e + 0.1, JR, 0.0068, 'lin', 900],
  [tBack, JR, 0.03, 'io', 1300], [cutEnd, JR, 0.026, 'lin', 1300],
];
const view = (t: number) => jView(t, VIEW, Y);
const FPS = 30, NF = Math.ceil(tm.duration * FPS) + 2;
const SPEED: number[] = [], SCROLL: number[] = [];
for (let i = 0, s = 0; i < NF; i++) { const t = i / FPS, a = view(t - 0.02), b = view(t + 0.02), sp = b.k * (b.D - a.D) / 0.04; SPEED.push(sp); s += sp / FPS; SCROLL.push(s); }
const at = (arr: number[], t: number) => arr[clamp(Math.round(t * FPS), 0, NF - 1)];
const ARR = [tWind + 0.1, tAmm + 0.05, tWater + 0.05, tHot, tThou, tHyd + 0.1, tCore];
const bump = (t: number) => ARR.reduce((b, a) => Math.max(b, t >= a ? 1 - seg(t, a, a + 0.35) : 0), 0);
const FLASHES = [tWater - 0.3, tLight, tLight + 0.45, tS4e + 0.05];

// ---------- performance ----------
const FALL: Pose = {a1: -2.6, a2: -2.95, b1: 2.6, b2: 2.95, eo: 1.5, mo: 0.3, lfx: -24, lfy: 136, rfx: 26, rfy: 138, hy: 142, lean: 0, tilt: 0, brow: 1, face: 0.3, lx: 0, ly: 0.6, xe: 0};
const P = new Tracks();
P.K(0, {px: 300, ...FALL}, 'lin');
// wind: blown sideways, grabs his hat
P.H(tWind - 0.1); P.K(tWind + 0.2, {px: 360, rot: 0.25, lean: 0.15, a1: -1.2, a2: -2.6, b1: 2.0, b2: 2.9, eo: 1.7, mo: 0.7, face: -0.4}, 'out');
P.K(tWind + 0.7, {px: 260, rot: -0.15, lean: -0.1, a1: -0.9, a2: -3.1, eo: 1.3, mo: 0.4}, 'io');      // hand on the hat
P.K(tS2e, {px: 300, rot: 0, lean: 0, face: 0.3}, 'io');
// ammonia: holds his nose
P.H(tAmm - 0.1); P.K(tAmm + 0.15, {b1: 1.0, b2: 3.2, a1: -1.4, a2: -1.9, eo: 0.35, brow: -1, tilt: 0.12, mo: 0, ly: 0, face: 0.2});
P.H(tS3e + 0.05); P.K(tS3e + 0.3, {...FALL, a1: -2.2, b1: 2.2});
// lightning hits him: shock, X eyes for a beat
P.H(tLight - 0.05); act.shock(P, tLight, {xe: 1, hy: 142, lfy: 136, rfy: 138, face: 0}); P.K(tLight + 0.55, {xe: 0, eo: 1.6, mo: 0.5});
P.H(Math.max(tS4e, tLight + 0.6)); P.K(Math.max(tS4e, tLight + 0.6) + 0.2, {...FALL, eo: 1.2});
// oven: fans himself while the hat crumples, then leans in to look at the probe
P.H(tHot - 0.05); P.K(tHot + 0.2, {...POSE.ohNo, mo: 0.8, eo: 1.4, face: 0.3, ly: -0.4}); P.H(tGal - 0.1);
act.leanIn(P, tGal, 1); P.H(tQuit); act.headShake(P, tQuit + 0.05, 1); P.H(tS5e);
// no surface: braces for a landing that never comes, double take at his feet, then swims
P.K(tSurf - 0.05, {...STAND, hy: 118, lfy: 118, rfy: 118, lfx: -40, rfx: 40, a1: -1.6, a2: -1.4, b1: 1.6, b2: 1.4, eo: 0.15, mo: 0, brow: -1, lean: 0, tilt: 0, face: 0.3, ly: 0.8}, 'io');
P.H(tSurf + 0.35); act.doubleTake(P, tSurf + 0.4, {face: 0.2, ly: 1, lx: 0, eo: 1.7, mo: 0.6});
P.H(tLiq - 0.15);
for (let i = 0; i < 3; i++) { const s = tLiq - 0.1 + i * 0.36; P.K(s + 0.18, {a1: -2.9, a2: -3.0, b1: 0.6, b2: 0.4, hy: 142, lfy: 130, rfy: 142, eo: 1, mo: 0, brow: 0}, 'io'); P.K(s + 0.36, {a1: -0.6, a2: -0.4, b1: 2.9, b2: 3.0, lfy: 142, rfy: 130}, 'io'); }
// pressure: looks up, then goes flat (the squash is drawn below); stays flat and silver until the core
P.H(tPress - 0.1); P.K(tPress + 0.15, {...FALL, a1: -2.0, b1: 2.0, eo: 1.6, ly: -1, brow: 1, mo: 0.4});
P.K(tThou + 0.1, {a1: -1.57, a2: -1.57, b1: 1.57, b2: 1.57, eo: 1.9, mo: 0.2, ly: 0, lfx: -60, rfx: 60, lfy: 120, rfy: 120}, 'in');
P.H(tMetal - 0.1); P.K(tMetal + 0.2, {face: -0.6, lx: -1}, 'io'); P.K(Math.min(tMetal + 0.5, tPop - 0.02), {face: 0.6, lx: 1}, 'io'); P.H(tPop);
// the core: pops back, looks around, shrugs
P.K(tPop + 0.25, {...FALL, a1: -2.3, b1: 2.3, eo: 1.4, mo: 0.4, face: 0.3, ly: 0, lx: 0});
act.lookAround(P, tFuzzy, 1); P.H(tSolid - 0.2); P.K(tSolid + 0.1, {...POSE.shrug, hy: 142}); P.H(tS10);
// payoff: tiny at the centre, points up to where the probe stopped
P.K(tFifth - 0.1, {...POSE.presentUp, b1: 2.9, b2: 3.1, face: 0.1, eo: 1.3}); P.H(tS10e);
// sign-off
P.K(Math.min(tS11 + 0.3, tLie - 0.02), {...REST, ...POSE.weary, ...POSE.lookCam, hy: 142, lfx: -24, lfy: 136, rfx: 26, rfy: 138}); act.slump(P, tLie); P.H(tFalling);
act.shock(P, tFalling, {face: 0, hy: 142, lfy: 136, rfy: 138}); P.K(tFalling + 0.6, {...POSE.weary, ...POSE.lookCam, a1: -2.2, a2: -2.8, b1: 2.2, b2: 2.8}); P.H(cutEnd);
P.K(cutEnd + 0.01, {...STAND, ...REST, ...POSE.weary, px: 640, face: 0, rot: 0, xe: 0}, 'lin');
act.sleep(P, cutEnd + 0.25, 640);

// squash (pancake) and silver (metallic hydrogen)
const flat = (t: number) => (t < tThou ? 0 : t < tPop ? Math.min(1.15, eback(seg(t, tThou, tThou + 0.18))) : 1 - eback(seg(t, tPop, tPop + 0.3)));
const chrome = (t: number) => seg(t, tMetal - 0.1, tMetal + 0.25) * (1 - seg(t, tPop, tPop + 0.2));
const crumple = (t: number) => seg(t, tHot + 0.1, tHot + 0.7) * (t < cutEnd ? 1 : 0);

// ---------- camera, shake, sound ----------
class FloatCam extends Tracks { pose(t: number) { const c = super.pose(t), k = t < cutEnd ? 1 : 0; return {...c, cy: c.cy + 14 * k * Math.sin(t * 2.1), cx: c.cx + 9 * k * Math.sin(t * 1.5 + 1)}; } }
const CAM = new FloatCam({z: 1, cx: 540, cy: 960});
const IMPACTS: [number, number][] = [[tWind + 0.1, 10], [tAmm + 0.05, 6], [tLight, 24], [tHot, 10], [tGal + 0.2, 6], [tSurf + 0.4, 8], [tThou + 0.1, 26], [tMetal, 12], [tPop, 10], [tCore, 10], [tFifth, 8], [tFalling, 10], [tAsleep, 12]];
const SFX: SfxCue[] = [
  ['whoosh_down', 0, 0.5], ['whoosh', tWind, 0.45], ['whoosh', tWind + 0.55, 0.3], ['pop', tWind + 0.15, 0.3],
  ['pop', tAmm + 0.05, 0.3], ['lib/impact/impact_glass_heavy_000.ogg', tAmm + 0.2, 0.12], ['sigh', tAmm + 0.3, 0.15],
  ['pop', tWater + 0.05, 0.3], ['thunder', tWater - 0.3, 0.35], ['thunder', tLight, 0.6], ['thud', tLight + 0.02, 0.5],
  ['whoosh_down', tS4e - 0.05, 0.35], ['pop', tHot, 0.35], ['paper', tHot + 0.15, 0.5], ['pop_lo', tGal, 0.3], ['lib/impact/impact_metal_light_002.ogg', tGal + 0.2, 0.35],
  ['whoosh_down', tS5e, 0.35], ['huh', tSurf + 0.45, 0.25], ['pop', tLiq, 0.15], ['pop', tLiq + 0.3, 0.12], ['pop_hi', tLiq + 0.6, 0.12],
  ['pop', tThou - 0.4, 0.3], ['crunch', tThou + 0.08, 0.55], ['thud', tThou + 0.1, 0.6],
  ['whoosh_down', tS7e, 0.4], ['lib/impact/impact_metal_light_000.ogg', tMetal, 0.45], ['pop', tHyd + 0.1, 0.3],
  ['boing', tPop, 0.45], ['pop', tCore, 0.3], ['huh', tSolid + 0.1, 0.2],
  ['whoosh', tS10 + 0.1, 0.4], ['stamp', tFifth, 0.45], ['pop', tFifth + 0.3, 0.3],
  ['whoosh', tBack - 0.6, 0.3], ['sigh', tLie - 0.05, 0.3], ['pop_hi', tFalling, 0.25],
  ['slide_down', cutEnd + 0.3, 0.25], ['fall', tAsleep, 0.6], ['pop', cutEnd + 0.15], ['pop_hi', cutEnd + 0.33], ['bell', cutEnd + 0.6, 0.22],
];

// ---------- pieces ----------
const Chip: React.FC<{t: number; a: number; b: number; x?: number; y?: number; text: string; fill?: string; seed?: number; size?: number}> = ({t, a, b, x = 540, y = 520, text, fill = '#fff', seed = 0, size = 44}) => (
  <Pop t={t} at={a} out={b} x={x} y={y} rot={-2}><Float t={t} seed={seed}><Pill text={text} size={size} fill={fill} /></Float></Pop>
);
/** the host plus his own hat, squashed and tinted as the story needs */
const Host: React.FC<{t: number; p: Pose; ground: number; S: number; fallScene: boolean}> = ({t, p, ground, S, fallScene}) => {
  const f = fallScene ? flat(t) : 0, ch = fallScene ? chrome(t) : 0;
  const R = rig(p, t), hx = p.px + R.head[0] * S, hy = ground + R.head[1] * S, ang = (R.ang * 180) / Math.PI;
  const cyB = ground - 150 * S, sx = 1 + 0.8 * f, sy = 1 - 0.7 * f;
  const blow = t > tWind - 0.1 && t < tS2e ? 18 * Math.sin(t * 13) * (1 - seg(t, tWind + 0.7, tS2e)) : 0;
  const lift = t > tWind - 0.1 && t < tS2e ? 24 * (1 - seg(t, tWind + 0.7, tS2e)) : Math.max(0, p.eo - 1.45) * 70;
  const body = (
    <g>
      <Stickman p={p} t={t} ground={ground} scale={S} mouth={q.mouth(t)} shadow={!fallScene} hat={!fallScene} />
      {fallScene && <g transform={`translate(${hx} ${hy}) rotate(${ang}) scale(${S})`}><CrumpleHat t={t} lift={lift} blow={blow} crumple={crumple(t)} smoke={crumple(t) * (1 - seg(t, tS6e, tS6e + 1))} /></g>}
    </g>
  );
  return (
    <g transform={`translate(${p.px} ${cyB}) scale(${sx} ${sy}) translate(${-p.px} ${-cyB})`}>
      {ch > 0.01 ? <g><g opacity={1 - ch}>{body}</g><g opacity={ch} filter="url(#jfChrome)">{body}</g></g> : body}
    </g>
  );
};

export const JupiterFallEpisode: React.FC = () => (
  <Short tm={tm} voice="jupiter-fall/vo.wav" music="jupiter-fall/music.mp3" musicVol={0.12} cam={CAM} impacts={IMPACTS} cuts={[cutEnd]} sfx={SFX} drift={0.03}>
    {(t) => {
      const v: DView = view(t), sp = at(SPEED, t), sc = at(SCROLL, t);
      const p = alive(P, t, {idle: 0.4});
      const fallScene = t < cutEnd;
      const fast = clamp(Math.abs(sp) / 1500);
      if (fallScene && t < tSurf - 0.3) { p.a2 += 0.35 * fast * Math.sin(t * 15); p.b2 -= 0.35 * fast * Math.sin(t * 15 + 1); p.lfx += 10 * fast * Math.sin(t * 11); p.rfx -= 10 * fast * Math.sin(t * 11 + 2); }
      if (fallScene && t > tAmm && t < tS3e + 0.1) p.px += 4 * Math.sin(t * 40);   // shivers
      // size and place: 1.3 while falling, shrinks with the pull-back and sits at the centre of the planet
      const pb = seg(t, tS10, tS10 + 0.9) * (1 - seg(t, tS11, tBack));
      const S = fallScene ? 1.3 * Math.min(1, v.k / 0.027) : 1.55;
      if (fallScene) p.px = lerp(p.px, 540, seg(t, tS10, tS10 + 0.9));
      const ground = fallScene ? v.Y + 150 * S * pb + 10 * Math.sin(t * 2.6) * (1 - fast) : GROUND;
      const lo = (b: number) => 1 - seg(t, b, b + 0.3);
      const head: [number, number] = [p.px + 20, ground - 330 * S];
      const probeX = lerp(1300, 820, seg(t, tGal - 0.2, tQuit + 0.2) ** 0.6), probeY = v.y(163) - 400;
      const hookO = 1 - seg(t, tS1e, tS1e + 0.25);
      const cO = 1 - seg(t, tS10, tS10 + 0.4) * (1 - seg(t, tS11 + 0.2, tBack));
      return (
        <g>
          <defs><ChromeFilter id="jfChrome" /></defs>
          {fallScene && (
            <g>
              <JupiterDeep t={t} v={v} scroll={sc} speed={sp} flashes={FLASHES} />
              {/* opening: air rushing up past him so frame 1 already reads as a fall */}
              {t < tWind + 0.4 && Array.from({length: 16}).map((_, i) => {
                const x = 40 + ((i * 397) % 1000), len = 140 + (i % 4) * 50, y = 1500 - ((t * 1500 + i * 211) % 1700);
                return <line key={'rush' + i} x1={x} y1={y} x2={x} y2={y + len} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.45 * (1 - seg(t, tWind - 0.2, tWind + 0.4))} />;
              })}
              {/* stops: a line at each depth with its label cluster on the right */}
              <DepthMark t={t} v={v} d={0} at={tWind + 0.1} lx={700} label="cloud tops" sub="winds up to 539 km/h" lo={lo(tS2e)} lineO={1 - seg(t, tS3e, tS4e)} color="#ffd9a0" />
              <DepthMark t={t} v={v} d={20} at={tAmm + 0.05} lx={700} label="ammonia ice clouds" lo={lo(tS3e + 0.1)} lineO={1 - seg(t, tS4e, tS5e)} color="#e8f6ff" />
              <DepthMark t={t} v={v} d={50} at={tWater + 0.05} lx={700} label="water clouds" sub="45 to 65 km down" lo={lo(tS4e)} lineO={1 - seg(t, tS5e, tS6e)} color="#9fc3ff" />
              <DepthMark t={t} v={v} d={160} at={tGal - 0.05} lx={700} label="NASA's Galileo probe" sub="quit here, Dec 7, 1995" lo={lo(tS5e)} lineO={1 - seg(t, tS6e, tS7e)} color="#ffb07a" />
              <DepthMark t={t} v={v} d={700} at={tThou} lx={700} label="deepest ocean floor pressure" lo={lo(tS7e)} lineO={1 - seg(t, tS7e, tS8e)} color="#b9a8ff" small />
              <DepthMark t={t} v={v} d={20000} at={tHyd + 0.1} lx={700} label="metallic hydrogen" sub="starts 17,500 to 23,300 km" lo={lo(tS8e)} lineO={(1 - seg(t, tS8e, tS9e)) * 0.9} color="#dfe6f2" />
              {t >= tCore && t < tS10 + 0.3 && <Pop t={t} at={tCore} out={tS10 + 0.1} x={720} y={1120}><Float t={t} seed={9}><g><Pill text="the core" size={44} fill="#ffd36e" /><g transform="translate(0 74)"><Pill text="fuzzy, no clear edge" size={30} fill="#fff" /></g></g></Float></Pop>}
              {/* the probe drifting in under its torn chute */}
              {t > tGal - 0.25 && t < tS6e && <g transform={`translate(${probeX} ${probeY + 14 * Math.sin(t * 2)})`} opacity={1 - seg(t, tS5e + 0.2, tS6e)}><GalileoProbe sway={0.15 * Math.sin(t * 1.7)} chute={0.7} /></g>}
              {/* lightning strike on his head */}
              {t >= tLight && t < tLight + 0.3 && <Bolt a={[head[0] + 260, head[1] - 700]} b={head} seed={'s' + Math.floor(t * 20)} />}
              <Particles t={t} at={tLight + 0.05} x={head[0]} y={head[1] - 40} n={12} seed="soot" colors={['#55555c', '#8a8a92']} spread={[-160, -20]} speed={[120, 320]} grav={-200} life={0.9} size={18} />
              <Particles t={t} at={tAmm + 0.1} x={head[0]} y={head[1]} n={14} seed="ice" colors={['#ffffff', '#cfefff']} spread={[-180, 0]} speed={[100, 300]} grav={300} life={0.9} size={8} rect />
              <Particles t={t} at={tHot + 0.15} x={head[0]} y={head[1] - 10} n={10} seed="sweat" colors={['#9fd8ff', '#ffffff']} spread={[-170, -10]} speed={[200, 420]} grav={1200} life={0.7} size={10} />
              <Particles t={t} at={tHot + 0.75} x={head[0]} y={head[1] - 10} n={8} seed="sweat2" colors={['#9fd8ff', '#ffffff']} spread={[-170, -10]} speed={[200, 420]} grav={1200} life={0.7} size={10} />
              <Particles t={t} at={tMetal + 0.1} x={p.px} y={ground - 150 * S} n={16} seed="spark" colors={['#bff6ff', '#ffffff', '#ffe36e']} spread={[-180, 180]} speed={[260, 600]} grav={0} life={0.6} size={7} rect />
              {/* payoff: the whole fall as a dashed line, and the probe's 160 km as a red tick at the top */}
              {pb > 0.01 && (() => {
                const yT = v.y(0), yC = v.y(JR), o = pb;
                return (
                  <g opacity={o}>
                    <line x1={540} y1={yT} x2={540} y2={yC} stroke="#fff" strokeWidth={8} strokeDasharray="22 16" strokeDashoffset={-t * 40} />
                    <line x1={540} y1={yT - 2} x2={540} y2={v.y(160) + 3} stroke={C.red} strokeWidth={22} strokeLinecap="round" />
                    {t >= tFifth - 0.1 && <g><path d={`M${790} ${yT - 80} Q${640} ${yT - 90} ${556} ${yT - 8}`} fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={seg(t, tFifth - 0.1, tFifth + 0.1)} />
                      <Pop t={t} at={tFifth - 0.1} x={850} y={yT - 92}><Pill text="probe" size={38} fill={C.red} color="#fff" /></Pop></g>}
                    <Pop t={t} at={tFifth} x={540} y={640} rot={-3}><Float t={t} seed={11}><Txt size={150} fill="#fff" stroke={INK} sw={28}>0.22%</Txt></Float></Pop>
                    <Chip t={t} a={tFifth + 0.25} b={tS11 + 0.3} x={540} y={750} text="160 of 69,911 km" seed={12} />
                  </g>
                );
              })()}
              {/* hook, counter, chips (screen space) */}
              {hookO > 0.01 && <g opacity={hookO}>
                <Float t={t} seed={1} amp={5}><Txt x={540} y={455} size={78} fill="#fff" stroke={INK} sw={20} rot={-2}>falling into</Txt><Txt x={540} y={555} size={110} fill={C.yel} stroke={INK} sw={24} rot={-2}>Jupiter</Txt></Float>
              </g>}
              <Pop t={t} at={0.9} out={tS1e + 0.2} x={700} y={790} rot={2}><Float t={t} seed={2}><g><g transform="translate(-150 -70)"><JupiterIcon r={46} /></g><g transform="translate(0 0)"><Pill text="11 Earths wide" size={42} fill="#fff" /></g></g></Float></Pop>
              <g opacity={cO}><JupiterCounter km={Math.max(0.3, v.D)} atm={pressureAt(v.D)} bump={bump(t)} /></g>
              <Chip t={t} a={tWind + 0.4} b={tS2e + 0.1} text="335 mph" seed={3} />
              <Chip t={t} a={tAmm + 0.3} b={tS3e + 0.3} text="−150 °C, −240 °F" fill="#cfefff" seed={4} />
              <Chip t={t} a={tWater + 0.35} b={tS4e + 0.1} text="around 0 °C" fill="#cfe0ff" seed={5} />
              <Chip t={t} a={tHot + 0.1} b={tS5e + 0.1} text="152 °C, 305 °F" fill="#ffb07a" seed={6} />
              <Chip t={t} a={tLiq - 0.4} b={tS6e + 0.2} y={520} text="largest ocean in the solar system" fill="#c9d4ff" seed={7} size={38} />
              <Chip t={t} a={tThou + 0.3} b={tS7e + 0.2} text="over 1,000 °C" fill="#ffb07a" seed={8} />
              <Chip t={t} a={tMetal} b={tS8e + 0.2} text="8,000 to 10,000 °C" fill="#ffd0a8" seed={10} />
              <Chip t={t} a={tSolid - 0.3} b={tS10 + 0.1} text="about 20,000 °C" fill="#ffe08a" seed={13} />
            </g>
          )}
          {!fallScene && <Outro t={t} at={cutEnd} />}
          <Host t={t} p={p} ground={ground} S={S} fallScene={fallScene} />
          <Dust t={t} at={tAsleep} x={330} y={GROUND} /><Dust t={t} at={tAsleep} x={700} y={GROUND} dir={-1} />
          <Zzz t={t} at={tAsleep + 0.2} x={p.px - 317} y={GROUND - 190} />
        </g>
      );
    }}
  </Short>
);
export const duration = tm.duration;
