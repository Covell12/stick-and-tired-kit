import React from 'react';
import {clamp, cues, eback, lerp, Pose, REST, seg, smooth, STAND, Timing, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {INK, rig, Stickman} from '../../kit/Stickman';
import {GROUND} from '../../kit/backgrounds';
import {BarMark, DeepTime, HORIZON, speedrunAge, SpeedrunBar, SplitTimer, YearCounter, ZoomStrip} from '../../kit/deeptime';
import {C, Dust, Float, Magnifier, Particles, Phone, Pill, Pop, Txt, Zzz} from '../../kit/props';
import {Outro, SfxCue, Short} from '../../kit/Short';
import timingJson from './timing.json';

// Format: speedrun (GUIDE 2b, new Dec 4, 2026), "all of Earth's history in thirty seconds". Look: full-colour ink, one spot on Earth
// that changes under the host as the clock runs: black and red molten crust, an orange hazy sky over a green-grey sea, the sky turning
// blue, white snowball ice, green land, dinosaurs, the asteroid's brown dust, a city. New set: DeepTime (src/kit/deeptime.tsx), plus
// YearCounter, SpeedrunBar, SplitTimer and ZoomStrip. Opening: no run-in; frame 1 is the counter already spinning on a molten planet with
// Theia on its way in. The clock is LINEAR and real: 4.54 billion years in exactly 30.00 s of video, so every event lands on screen at
// its true place (the Moon at 0.2 s, fossils at 7.0 s, oxygen at 14.1 s, the freeze at 25.3 s, the Cambrian at 26.4 s, dinosaurs from
// 28.5 s, the asteroid at 29.56 s, humans inside the last frame). Payoff: three nested zoom strips under the bar (last frame, humans,
// written history), then the lie-down outro.
// Screen facts (script.json): counter: 4,540,000,000 years ago · chip: 1 second = 151 million years · chip: about 4.5 billion years ago ·
// chip: oceans by 4.4 billion · chip: 3.48 billion years ago · chip: Western Australia · chip: Great Oxidation Event ·
// chip: orange haze clears · chip: 1.8 to 0.8 billion years ago · chip: ice at the equator · chip: Cambrian explosion ·
// chip: 66 million years ago · strip: last frame 0.033 s · strip: humans 0.002 s
const tm = timingJson as Timing;
const q = cues(tm);
const S = 1.55;

// ---------- the clock: 4.54 billion years in 30 s, linear ----------
const T_RUN = 30, A0 = 4.54e9;
const tAt = (yearsAgo: number) => T_RUN * (1 - yearsAgo / A0);
const tImpact = tAt(4.51e9), tLife = tAt(3.48e9), tGOE = tAt(2.4e9), tFreeze = tAt(0.7165e9), tThaw = tAt(0.635e9);
const tCamb = tAt(0.5388e9), tTrees = tAt(0.385e9), tDino = tAt(0.231e9), tAst = tAt(0.066e9);
const MARKS: BarMark[] = [
  {u: tImpact / T_RUN, color: '#c9b9a8'}, {u: tLife / T_RUN, color: '#7fbf5a'}, {u: tGOE / T_RUN, color: '#6fc3ff'},
  {u: tFreeze / T_RUN, color: '#e9f6ff'}, {u: tCamb / T_RUN, color: '#d9a46a'}, {u: tDino / T_RUN, color: '#6fae5c'}, {u: tAst / T_RUN, color: '#ff8a2a'},
];

// ---------- narration cues ----------
const tS2 = q.s('s2'), tMoon = q.w('s2', 'moon');
const tS3 = q.s('s3'), tFossils = q.w('s3', 'fossils'), tSlime = q.w('s3', 'slime');
const tS4 = q.s('s4'), tHalf = q.w('s4', 'halfway');
const tS5 = q.s('s5'), tBoring = q.w('s5', 'boring');
const tS5b = q.s('s5b');
const tS9 = q.s('s9'), tThirty = q.w('s9', 'thirtyfour');
const tS10 = q.s('s10');
const cutEnd = q.e('s10') + 0.25, tAsleep = cutEnd + 0.25 + 0.38;
const tZ1 = Math.max(tS9, T_RUN + 0.2), tZ2 = tZ1 + 1.0, tZ3 = Math.max(tThirty - 0.3, tZ2 + 0.9);

/** Tracks that never throw on a key placed before the previous one (a voice can squeeze a scene): the key moves just after it. */
class SafeTracks extends Tracks {
  K(t: number, vals: Pose, ease = 'back') { for (const k in vals) { const l = this.tr[k]; if (!l) throw new Error(`unknown pose parameter "${k}"`); l.push([Math.max(t, l[l.length - 1][0] + 0.004), vals[k], ease]); } return this; }
}

// ---------- performance ----------
const P = new SafeTracks();
const UP: Pose = {...STAND, ...REST, eo: 1, mo: 0, brow: 0, ly: 0, lx: 0, xe: 0, rot: 0};
// frame 1: hot feet on the lava, looking up at Theia coming in
P.K(0, {...POSE.ohNo, px: 700, face: -0.5, ly: -1, lx: -1}, 'lin');
act.bounce(P, 0, 1, 30);
act.shock(P, tImpact - 0.02, {face: -0.3});
act.recoil(P, tImpact + 0.3, -90);                                  // blown back by the hit, to px 790
P.K(1.2, {a1: -2.2, a2: -3.9, b1: 2.2, b2: 3.9, eo: 1.3, mo: 0.3, brow: 1, ly: -1, lx: 0, face: 0.2}, 'out');   // rain: hands over his head
P.H(2.6);
P.K(3.0, {...UP, ...POSE.shrug, face: -0.4});
act.walkTo(P, Math.max(3.4, tS2 - 0.9), 680, 0.7);
P.K(Math.max(tS2 + 0.1, 4.3), {...POSE.presentUp, face: 0.6});          // "That flash..." points up at the new Moon
P.H(Math.max(tMoon - 0.2, tS2 + 0.6)); act.nod(P, Math.max(tMoon - 0.1, tS2 + 0.7), 1, 0.3);
// fossils: walks to the shore, leans in at the slime, recoils
act.walkTo(P, Math.max(tS3 - 0.1, tLife - 0.6), 600, 0.6);
act.leanIn(P, Math.max(tFossils - 0.1, tS3 + 0.6), -1);
P.H(Math.max(tSlime - 0.15, tS3 + 1.2));
act.recoil(P, Math.max(tSlime, tS3 + 1.3), -110);                    // back to about 710
P.K(Math.max(tSlime + 0.6, tS3 + 1.9), {...UP, ...POSE.facepalm, ly: 0});
// oxygen: finger up, then a deep breath as the sky turns blue
P.K(Math.max(tS4 + 0.15, tSlime + 1.0), {...UP, ...POSE.fingerUp, face: 0.3});
P.H(tGOE - 0.4);
P.K(tGOE + 0.1, {a1: -1.6, a2: -2.3, b1: 1.6, b2: 2.3, eo: 0.3, mo: 0.1, tilt: -0.15, hy: 150, lfy: 142, rfy: 142, ly: -1, face: 0, smile: 1.4}, 'out');
P.H(Math.max(tHalf + 0.5, tGOE + 0.9)); P.K(Math.max(tHalf + 0.9, tGOE + 1.3), {...POSE.cheer, hy: 142, eo: 1.3, smile: 1.6, tilt: 0});
act.bounce(P, Math.max(tHalf + 1.0, tGOE + 1.4), 2);
// the boring billion: walks to the middle, gets his phone out, then dozes off
act.walkTo(P, Math.max(tS5 - 0.2, tGOE + 2.1), 720, 0.6);
P.K(Math.max(tBoring - 0.3, tS5 + 0.7), {...UP, ...POSE.holdOut, face: 0.6, lx: 0.6, ly: 0.7, tilt: 0.12, eo: 0.8});
P.H(tS5b - 0.1); P.K(tS5b + 0.2, {...POSE.lookCam, ...POSE.weary, b1: 0.6, b2: 1.9});
act.slump(P, tS5b + 1.1); P.K(tS5b + 1.6, {eo: 0.05, tilt: 0.38}, 'io');
P.H(tFreeze - 0.25);
act.shock(P, tFreeze - 0.22);                                         // wakes up as the ice comes, and freezes in that pose
P.H(tFreeze + 0.05); P.H(tThaw);
P.K(tThaw + 0.25, {...UP, ...POSE.armsCrossed, eo: 1.3, brow: 1, face: -0.4});   // shivers (added in the render)
P.K(tCamb + 0.15, {...POSE.pointLeft, eo: 1.4, a1: -1.75, a2: -1.75}, 'back');   // animals in the sea
act.hop(P, tTrees - 0.05, 36);
act.doubleTake(P, tDino + 0.05, {face: 0.6, ly: 0, lx: 1});
act.recoil(P, tDino + 0.45, 60);
P.H(tAst - 0.45); P.K(tAst - 0.3, {...POSE.ohNo, face: -0.6, lx: -1, ly: -1}); P.H(tAst);
act.faint(P, tAst + 0.02, 780);                                       // blown flat by the asteroid
act.getUp(P, T_RUN + 0.2, 760, {face: 0.2});
// payoff: walks right, magnifier up at the zoom strips on his left
act.walkTo(P, Math.max(T_RUN + 0.65, tS9 - 0.1), 870, 0.5);
P.K(Math.max(tZ1 + 0.4, T_RUN + 1.3), {b1: -2.25, b2: -2.75, a1: -0.4, a2: 0.4, face: -0.8, lx: -1, ly: -1, lean: -0.1, tilt: 0.15, eo: 1.2, brow: -1});
P.H(tZ3 - 0.1); act.hop(P, tZ3, 24);
P.H(tS10 - 0.2); P.K(tS10 + 0.15, {...UP, ...POSE.weary, ...POSE.lookCam}); act.walkTo(P, tS10 + 0.3, 720, 0.6); P.K(tS10 + 1.05, {...POSE.weary, ...POSE.lookCam}); P.H(cutEnd);
P.K(cutEnd + 0.01, {...STAND, ...REST, ...POSE.weary, px: 640, face: 0, rot: 0, xe: 0, lean: 0, tilt: 0}, 'lin');
act.sleep(P, cutEnd + 0.25, 640);

const iceAt = (t: number) => (t < tFreeze - 0.05 || t > tThaw + 0.3 ? 0 : Math.min(seg(t, tFreeze - 0.05, tFreeze + 0.1), 1 - seg(t, tThaw, tThaw + 0.3)));
const dozing = (t: number) => t > tS5b + 1.6 && t < tFreeze - 0.25;
const phoneOn = (t: number) => t > Math.max(tBoring - 0.3, tS5 + 0.7) - 0.05 && t < tS5b + 1.0;
const magOn = (t: number) => t > Math.max(tZ1 + 0.3, T_RUN + 1.2) && t < tS10;

// ---------- camera, shake, sound ----------
const CAM = new SafeTracks({z: 1, cx: 540, cy: 960});
CAM.H(tImpact - 0.02).K(tImpact + 0.1, {z: 1.03, cy: 975}, 'out').K(tImpact + 0.9, {z: 1, cy: 960}, 'io');
CAM.H(tS3 - 0.1).K(tFossils + 0.1, {z: 1.04, cx: 510, cy: 985}, 'io').H(tSlime + 0.4).K(tSlime + 1.0, {z: 1, cx: 560, cy: 960}, 'io');
CAM.H(tFreeze - 0.05).K(tFreeze + 0.08, {z: 1.03, cx: 560, cy: 975}, 'out').H(tThaw).K(tThaw + 0.4, {z: 1, cx: 560, cy: 960}, 'io');
CAM.H(tAst - 0.02).K(tAst + 0.12, {z: 1.03, cx: 520}, 'out').K(T_RUN + 0.4, {z: 1, cx: 540}, 'io');
CAM.H(tZ1).K(tS10 - 0.1, {z: 1.04, cx: 540, cy: 920}, 'io').K(cutEnd - 0.05, {z: 1, cx: 540, cy: 960}, 'io');   // payoff: slow push towards the strips
const IMPACTS: [number, number][] = [[tImpact, 30], [tImpact + 0.32, 10], [tFreeze, 12], [tThaw, 8], [tDino + 0.3, 8], [tAst, 28], [tAst + 0.4, 14], [T_RUN, 8], [tAsleep, 12]];
const SFX: SfxCue[] = [
  ['whoosh_down', 0, 0.5], ['boom', tImpact, 0.55], ['thud', tImpact + 0.02, 0.45], ['thunder', 0.9, 0.45], ['thunder', 2.5, 0.3],
  ['pop', 1.2, 0.3], ['pop', tS2 + 0.2, 0.3], ['pop', tS2 + 1.0, 0.3], ['step', Math.max(3.4, tS2 - 0.9) + 0.2, 0.3], ['step2', Math.max(3.4, tS2 - 0.9) + 0.5, 0.3],
  ['pop_lo', tLife, 0.35], ['pop_lo', tLife + 0.15, 0.3], ['step', tS3 + 0.1, 0.3], ['step2', tS3 + 0.4, 0.3], ['huh', Math.max(tSlime, tS3 + 1.3) + 0.05, 0.25],
  ['pop', tS4 + 0.2, 0.3], ['fanfare', tGOE - 0.1, 0.35], ['sigh', tGOE + 0.15, 0.25],
  ['step', Math.max(tS5 - 0.2, tGOE + 2.1) + 0.15, 0.3], ['step2', Math.max(tS5 - 0.2, tGOE + 2.1) + 0.45, 0.3], ['click', Math.max(tBoring - 0.3, tS5 + 0.7), 0.3],
  ['type', tS5 + 1.4, 0.18], ['snore', tS5b + 1.7, 0.4], ['snore', tS5b + 3.3, 0.35],
  ['glass', tFreeze, 0.42], ['crunch', tThaw, 0.38], ['pop_hi', tCamb, 0.35], ['pop', tTrees, 0.35], ['boing', tTrees + 0.02, 0.2],
  ['thud', tDino + 0.1, 0.45], ['thud', tDino + 0.45, 0.45], ['thud', tDino + 0.8, 0.45],
  ['whoosh', tAst - 0.32, 0.5], ['boom', tAst, 0.6], ['fall', tAst + 0.4, 0.5],
  ['fanfare', T_RUN, 0.4], ['whoosh', tZ1 - 0.05, 0.3], ['pop', tZ1 + 0.1, 0.35], ['whoosh', tZ2 - 0.05, 0.3], ['pop', tZ2 + 0.1, 0.35], ['whoosh', tZ3 - 0.05, 0.3], ['pop_hi', tZ3 + 0.1, 0.4],
  ['sigh', tS10 - 0.05, 0.3], ['slide_down', cutEnd + 0.3, 0.25], ['fall', tAsleep, 0.6], ['pop', cutEnd + 0.15], ['pop_hi', cutEnd + 0.33], ['bell', cutEnd + 0.6, 0.22],
];

// ---------- pieces ----------
const Chip: React.FC<{t: number; a: number; b: number; y: number; text: string; fill?: string; seed?: number; size?: number}> = ({t, a, b, y, text, fill = '#fff', seed = 0, size = 40}) => {
  const w = text.length * size * 0.62 + 56;
  return <Pop t={t} at={a} out={b} x={70 + w / 2} y={y} rot={-2}><Float t={t} seed={seed}><Pill text={text} size={size} fill={fill} /></Float></Pop>;
};
const Host: React.FC<{t: number; p: Pose}> = ({t, p}) => {
  const ic = iceAt(t);
  const hand = phoneOn(t) ? {handBUp: <g transform={`scale(${0.42 * eback(seg(t, Math.max(tBoring - 0.3, tS5 + 0.7) - 0.05, Math.max(tBoring - 0.3, tS5 + 0.7) + 0.25))})`}><Phone t={t} /></g>}
    : magOn(t) ? {handB: <g transform={`scale(${0.9 * eback(seg(t, Math.max(tZ1 + 0.3, T_RUN + 1.2), Math.max(tZ1 + 0.3, T_RUN + 1.2) + 0.3))})`}><Magnifier /></g>} : {};
  return (
    <g>
      <Stickman p={p} t={t} ground={GROUND} scale={S} mouth={ic > 0.5 ? 0 : q.mouth(t)} {...hand} />
      {ic > 0.01 && (
        <g opacity={ic} transform={`translate(${p.px} ${GROUND - 175 * S}) scale(${0.6 + 0.4 * ic})`}>
          <rect x={-150} y={-230} width={300} height={430} rx={30} fill="#bdf2ff" fillOpacity={0.55} stroke={INK} strokeWidth={9} />
          <path d="M-110 -190 L-60 -190 M-110 -160 L-90 -160 M90 140 L110 100" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

export const EarthSpeedrunEpisode: React.FC = () => (
  <Short tm={tm} voice="earth-speedrun/vo.wav" music="earth-speedrun/music.mp3" musicVol={0.13} cam={CAM} impacts={IMPACTS} cuts={[cutEnd]} sfx={SFX} drift={0.035}>
    {(t) => {
      const p = alive(P, t, {idle: 0.4});
      const out = t >= cutEnd;
      const age = speedrunAge(t, T_RUN, A0), run = t < T_RUN;
      // hot feet on the lava, shivering after the thaw, flailing while the asteroid comes in
      if (!out && t < 0.18) { p.lfy -= 30 * Math.max(0, Math.sin(t * 30)); p.rfy -= 30 * Math.max(0, Math.sin(t * 30 + Math.PI)); }
      if (!out && t > tThaw + 0.2 && t < tCamb) p.px += 4 * Math.sin(t * 50);
      if (!out && dozing(t)) { p.tilt += 0.06 * Math.sin(t * 1.6); p.hy -= 3 * Math.sin(t * 1.6); }
      const bump = (at: number) => Math.max(0, 1 - Math.abs(t - at - 0.08) / 0.2);
      const cb = Math.max(bump(tImpact), bump(tLife), bump(tGOE), bump(tFreeze), bump(tCamb), bump(tDino), bump(tAst), bump(T_RUN));
      const zx0 = 80, zx1 = 720, zy = [620, 785, 950];
      const humansPart = 0.001982 / 0.03333, writingPart = 0.0000344 / 0.001982;
      return (
        <g>
          {!out && <DeepTime t={t} age={age} impact={t - tImpact} asteroid={t - tAst} dinoPhase={t * 2.4} city={t < T_RUN ? 0 : eback(seg(t, T_RUN, T_RUN + 0.35))} />}
          {out && <Outro t={t} at={cutEnd} />}
          {/* debris from the hits */}
          {!out && <Particles t={t} at={tImpact} x={470} y={HORIZON(470)} n={22} seed="moonhit" colors={['#ffcf5a', '#8a6a5a', '#fff3c0']} spread={[-160, -20]} speed={[400, 1100]} grav={900} life={1.2} size={14} rect />}
          {!out && <Particles t={t} at={tAst} x={260} y={HORIZON(260)} n={20} seed="kpg" colors={['#ff8a2a', '#5e4a3e', '#ffe08a']} spread={[-170, -10]} speed={[400, 1000]} grav={900} life={1.1} size={14} rect />}
          {!out && <Particles t={t} at={tThaw} x={p.px} y={GROUND - 250} n={16} seed="thaw" colors={['#ffffff', '#cfefff']} spread={[0, 360]} speed={[200, 500]} grav={600} life={0.8} size={9} rect />}
          {/* the host */}
          {!out && <Host t={t} p={p} />}
          {!out && dozing(t) && <Zzz t={t} at={tS5b + 1.7} x={p.px - 40} y={GROUND - 330} />}
          {!out && <Dust t={t} at={tAst + 0.4} x={p.px - 200} y={GROUND} />}
          {!out && <Dust t={t} at={tAst + 0.4} x={p.px + 40} y={GROUND} dir={-1} />}
          {/* HUD: title, timer, counter, bar */}
          {!out && (
            <g>
              <g transform="translate(272 172) rotate(-2)"><Pill text="EARTH SPEEDRUN" size={40} fill={C.yel} /></g>
              <SplitTimer secs={Math.min(t, T_RUN)} stopped={!run} x={820} y={182} />
              <YearCounter age={age} y={338} bump={cb} />
              <SpeedrunBar t={t} u={Math.min(1, t / T_RUN)} marks={MARKS} fill={run ? C.green : C.yel} y={462} />
            </g>
          )}
          {/* chips: the exact facts the voice has no time for */}
          {!out && <g>
            <Chip t={t} a={1.1} b={tS2 - 0.15} y={578} text="1 second = 151 million years" fill="#fff2a8" seed={1} />
            <Chip t={t} a={tS2 + 0.15} b={tS3 - 0.15} y={578} text="about 4.5 billion years ago" fill="#e9e1d4" seed={2} />
            <Chip t={t} a={tS2 + 0.9} b={tS3 - 0.15} y={668} text="oceans by 4.4 billion" fill="#bfe9e3" seed={3} />
            <Chip t={t} a={Math.max(tLife, tS3) + 0.1} b={tS4 - 0.15} y={578} text="3.48 billion years ago" fill="#cdeab8" seed={4} />
            <Chip t={t} a={Math.max(tLife, tS3) + 0.7} b={tS4 - 0.15} y={668} text="Western Australia" fill="#ffe0b0" seed={5} />
            <Chip t={t} a={tS4 + 0.2} b={tS5 - 0.15} y={578} text="Great Oxidation Event" fill="#c9ecff" seed={6} />
            <Chip t={t} a={tGOE - 0.2} b={tS5 - 0.15} y={668} text="orange haze clears" fill="#ffd2a0" seed={7} />
            <Chip t={t} a={tS5 + 0.3} b={tFreeze - 0.5} y={578} text="1.8 to 0.8 billion years ago" fill="#e2e2e2" seed={8} />
            <Chip t={t} a={tFreeze - 0.22} b={tCamb - 0.05} y={578} text="ice at the equator" fill="#e9f6ff" seed={9} />
            <Chip t={t} a={tCamb} b={tDino - 0.15} y={578} text="Cambrian explosion" fill="#ffd9a8" seed={10} />
            <Chip t={t} a={tAst - 0.05} b={tZ1 - 0.2} y={578} text="66 million years ago" fill="#ffb08a" seed={11} />
          </g>}
          {/* payoff: nested zoom into the end of the bar */}
          {!out && t >= tZ1 - 0.05 && (() => {
            const g1 = smooth(seg(t, tZ1, tZ1 + 0.35)), g2 = smooth(seg(t, tZ2, tZ2 + 0.35)), g3 = smooth(seg(t, tZ3, tZ3 + 0.35));
            const fade = 1 - seg(t, tS10 + 0.4, tS10 + 0.7);
            const callout = (ax0: number, ax1: number, ay: number, by: number, g: number) => g <= 0.01 ? null : (
              <path d={`M${ax0} ${ay} L${lerp(ax0, zx0, g)} ${lerp(ay, by, g)} M${ax1} ${ay} L${lerp(ax1, zx1, g)} ${lerp(ay, by, g)}`} stroke="#fff" strokeWidth={5} strokeDasharray="14 10" opacity={0.9} />
            );
            return (
              <g opacity={fade}>
                <rect x={50} y={528} width={700} height={g3 > 0 ? 478 : g2 > 0 ? 313 : 148} rx={26} fill={INK} opacity={0.75 * g1} />
                {callout(986, 990, 480, zy[0] - 24, g1)}
                {g1 > 0.01 && <ZoomStrip x0={zx0} x1={zx1} y={zy[0]} part={humansPart} label="last frame" value="0.033 s" color="#ff8a2a" grow={g1} />}
                {callout(zx1 - (zx1 - zx0) * humansPart, zx1, zy[0] + 24, zy[1] - 24, g2)}
                {g2 > 0.01 && <ZoomStrip x0={zx0} x1={zx1} y={zy[1]} part={writingPart} label="humans" value="0.002 s" color="#ff8a2a" grow={g2} />}
                {callout(zx1 - Math.max(6, (zx1 - zx0) * writingPart), zx1, zy[1] + 24, zy[2] - 24, g3)}
                {g3 > 0.01 && <ZoomStrip x0={zx0} x1={zx1} y={zy[2]} part={1} label="written history" value="0.000034 s" color={C.red} grow={g3} />}
              </g>
            );
          })()}
          {out && <Stickman p={p} t={t} ground={GROUND} scale={1.55} mouth={0} />}
          <Dust t={t} at={tAsleep} x={330} y={GROUND} /><Dust t={t} at={tAsleep} x={700} y={GROUND} dir={-1} />
          <Zzz t={t} at={tAsleep + 0.2} x={p.px - 317} y={GROUND - 190} />
        </g>
      );
    }}
  </Short>
);
export const duration = tm.duration;
