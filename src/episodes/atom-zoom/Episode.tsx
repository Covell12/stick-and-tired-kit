import React from 'react';
import {clamp, cues, Pose, REST, seg, STAND, Timing, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {Stickman} from '../../kit/Stickman';
import {GROUND} from '../../kit/backgrounds';
import {AtomStadium, MicroCounter, MicroWorld, MKey, zoomAt} from '../../kit/micro';
import {C, Dust, Float, Magnifier, Particles, Pill, Pop, Popcorn, Zzz} from '../../kit/props';
import {Outro, SfxCue, Short} from '../../kit/Short';
import timingJson from './timing.json';

// Format: list (GUIDE 2b), a dive by size like deep-countdown. Look: full-colour ink, one continuous log zoom at true scale from his open hand
// to a carbon nucleus, each scale with its own colour (sky, skin, golden staph, violet phage, navy DNA, black inside the atom), cross-scale
// dissolves only, then the payoff as a stadium seen from the stands. New set: MicroWorld + AtomStadium (src/kit/micro.tsx).
// Opening: no run-in; frame 1 is already zooming, counter on screen, the host standing on his own giant palm (he is shrinking into it).
// Ending: the usual lie-down outro; the last line ("before I shrink again") loops back to frame 1.
const tm = timingJson as Timing;
const q = cues(tm);
const W0 = 0.16;   // view width at frame 1 (16 cm)

// ---------- cues ----------
const tRid = q.w('s2', 'ridges'), dep1 = q.e('s2') - 0.22;
const tCel = q.w('s3', 'cells'), dep2 = q.e('s3') - 0.22;
const tSta = q.w('s4', 'bacteria'), dep3 = q.e('s4') - 0.22;
const tPha = q.w('s5', 'virus'), tHunts = q.w('s5', 'hunts'), dep4 = q.e('s5') - 0.22;
const tDna = q.w('s6', 'dna'), dep5 = q.e('s6') - 0.22;
const tCar = q.w('s7', 'carbon'), tThird = q.w('s7', 'third'), dep6 = q.e('s7') - 0.05;
const tNuc = q.w('s8', 'seventy'), tSmall = q.w('s8', 'smaller');
const tS9 = q.s('s9'), tStad = q.w('s9', 'stadium'), tRice = q.w('s9', 'rice');
const tS10 = q.s('s10'), tMass = q.w('s10', 'mass');
const tS11 = q.s('s11'), tLie = q.w('s11', 'lie');
const cutEnd = q.e('s11') + 0.25, tAsleep = cutEnd + 0.25 + 0.38;
const stOut = tS9 - 0.15, stIn = tS9 + 0.4;   // the dissolve from the nucleus to the stadium

// ---------- camera through the world: [time, view width m, ease, anchor x, anchor y] ----------
const VIEW: MKey[] = [
  [0, W0, 'lin', 470, 640],
  [tRid, 4e-3, 'dive', 560, 820], [dep1, 3.4e-3, 'lin'],
  [tCel, 150e-6, 'stop', 600, 800], [dep2, 128e-6, 'lin'],
  [tSta, 4e-6, 'stop', 560, 560], [dep3, 3.5e-6, 'lin'],
  [tPha, 450e-9, 'stop', 600, 760], [dep4, 400e-9, 'lin'],
  [tDna, 10e-9, 'stop', 610, 830], [dep5, 8.6e-9, 'lin'],
  [tCar, 0.7e-9, 'stop', 620, 800], [dep6, 0.6e-9, 'lin'],
  [tNuc, 15e-15, 'io', 600, 800], [stOut, 12e-15, 'lin'],
  [stIn, 1.6e-9, 'in'],
];
const view = (t: number) => zoomAt(t, VIEW);
// DNA turns until the camera settles on the carbon atom, then holds still with strand 1 through it
const dnaPhase = (t: number) => Math.PI / 2 - 2.2 * Math.max(0, tCar - 0.25 - t);
const zoomSpeed = (t: number) => Math.abs(Math.log(view(t + 0.03).W / view(t - 0.03).W)) / 0.06;
const ARR = [tRid, tCel, tSta, tPha, tDna, tCar, tNuc];
const bump = (t: number) => ARR.reduce((b, a) => Math.max(b, t >= a ? 1 - seg(t, a, a + 0.35) : 0), 0);

// ---------- performance ----------
const FALL: Pose = {a1: -2.6, a2: -2.95, b1: 2.6, b2: 2.95, eo: 1.4, mo: 0.3, lfx: -24, lfy: 136, rfx: 26, rfy: 138, hy: 142, lean: 0, tilt: 0, brow: 1, face: 0.3, lx: 0.3, ly: -0.5};
const TREAD: Pose = {a1: -1.5, a2: -1.2, b1: 1.5, b2: 1.2, eo: 1, mo: 0, brow: 0, ly: 0, lfy: 142, rfy: 142, lean: 0, tilt: 0};
const P = new Tracks();
// frame 1: standing on his own palm, already shrinking, arms out for balance
P.K(0, {px: 250, ...STAND, a1: -1.4, a2: -1.0, b1: 1.4, b2: 1.0, eo: 1.7, mo: 0.6, brow: 1, face: 0.5, lx: 0.6, ly: 0.6}, 'lin');
act.hop(P, 0.1, 36);
P.K(1.0, {...FALL});
P.H(tRid - 0.15); P.K(tRid + 0.05, {...TREAD}); P.K(tRid + 0.35, {...POSE.magnifyUp, face: 0.8, lx: 1, b1: 2.1, b2: 2.5}); P.H(dep1);
P.K(dep1 + 0.2, {...FALL, a1: -2.3, b1: 2.3, lean: 0, tilt: 0, brow: 1});
P.H(tCel - 0.1); P.K(tCel + 0.1, {...TREAD}); act.leanIn(P, tCel + 0.25, 1); P.H(dep2);
P.K(dep2 + 0.2, {...FALL});
P.H(tSta - 0.1); P.K(tSta + 0.1, {...TREAD}); P.K(tSta + 0.35, {...POSE.pointRight, a1: -1.2, a2: -1.0, b1: 2.0, b2: 2.2, eo: 1.2, ly: -0.4, lx: 1}); act.nod(P, tSta + 0.8, 1); P.H(dep3);
P.K(dep3 + 0.2, {...FALL, tilt: 0});
// the virus: he jumps out of his hat (the physical gag), backs off, looks again
P.H(tPha - 0.08); act.shock(P, tPha, {face: 0.7, lx: 1}); act.recoil(P, tPha + 0.36, 40); act.doubleTake(P, tPha + 0.9, {face: 0.7, lx: 1, ly: -0.6});
P.K(tHunts + 0.9 > tPha + 1.4 ? tHunts + 0.9 : tPha + 1.4, {...TREAD, ...POSE.ohNo, eo: 1.5}); P.H(dep4);
P.K(dep4 + 0.2, {...FALL, px: 250});
P.H(tDna - 0.1); P.K(tDna + 0.1, {...TREAD}); P.K(tDna + 0.4, {...POSE.presentUp, face: 0.7, lx: 1}); P.H(dep5);
P.K(dep5 + 0.2, {...FALL});
P.H(tCar - 0.1); P.K(tCar + 0.1, {...TREAD, face: 0.7, lx: 1}); act.lookAround(P, Math.max(tCar + 0.3, tThird - 0.2), 1); P.H(dep6);
P.K(dep6 + 0.15, {...FALL, eo: 1.8, mo: 0.9});
P.H(tNuc - 0.1); P.K(tNuc + 0.1, {...TREAD, eo: 1.3}); act.leanIn(P, tNuc + 0.2, 1); P.H(tSmall);
P.K(Math.min(tSmall + 0.3, stOut - 0.02), {...POSE.shrug, lean: 0, tilt: 0.1, eo: 1.2}); P.H(stOut);
// the stadium: he is in the front row with popcorn
P.K(stOut + 0.01, {...STAND, ...REST, ...POSE.neutralFace, px: 210, face: 0.8, lx: 1, lean: 0, tilt: 0, brow: 0, hy: 142, lfy: 142, rfy: 142, lfx: -32, rfx: 32}, 'lin');
P.K(stIn, {...POSE.holdTray, face: 0.8, lx: 1, ly: 0}); act.walkTo(P, stIn + 0.1, 300, 0.6);
const crunch1 = act.munch(P, tStad + 0.2, 2, 0.5);
P.H(tRice - 0.1); act.leanIn(P, tRice, 1); P.H(tS10);
P.K(tS10 + 0.2, {lean: 0, tilt: 0, eo: 1, brow: 0, face: 0.6});
const crunch2 = act.munch(P, tS10 + 0.3, 2, 0.45);
P.H(tMass - 0.15); P.K(tMass + 0.05, {eo: 1.8, mo: 0.9, brow: 1, b2: 1.5}); P.H(tS11);
P.K(tS11 + 0.2, {...POSE.weary, ...POSE.lookCam, a1: -0.45, a2: 1.35}); act.walkTo(P, tS11 + 0.3, 240, 0.5); act.slump(P, Math.max(tS11 + 0.95, tLie)); P.H(cutEnd);
P.K(cutEnd + 0.01, {...STAND, ...POSE.weary, px: 640, face: 0}, 'lin');
act.sleep(P, cutEnd + 0.25, 640);

// ---------- camera, shake, sound ----------
// no camera punch-ins while the counter is up (it sits at the top); stops get a shake and a counter swell instead
const CAM = new Tracks({z: 1, cx: 540, cy: 960});
CAM.H(stIn).K(stIn + 0.6, {z: 1.06, cx: 560, cy: 940}, 'io').K(tS11, {z: 1.09, cx: 600, cy: 950}, 'lin').K(tS11 + 0.8, {z: 1.08, cx: 540, cy: 1000}, 'io').H(cutEnd - 0.02).K(cutEnd, {z: 1, cx: 540, cy: 960}, 'lin');
const IMPACTS: [number, number][] = [[tRid, 6], [tCel, 6], [tSta, 7], [tPha, 14], [tDna, 7], [tCar, 7], [tNuc, 12], [stIn, 8], [tAsleep, 12]];
const SFX: SfxCue[] = [
  ['whoosh_down', 0, 0.45], ['pop_hi', 0.15, 0.3], ['pop', 0.4, 0.3], ['jump', 0.12, 0.25],
  ['whoosh', 2.4, 0.3], ['pop', tRid, 0.35], ['tick', tRid + 0.05, 0.25], ['pop_lo', tRid + 0.35, 0.3],
  ['whoosh', dep1, 0.35], ['pop', tCel, 0.35], ['tick', tCel + 0.05, 0.25], ['pop_hi', tCel + 0.5, 0.3],
  ['whoosh', dep2, 0.35], ['pop', tSta, 0.35], ['tick', tSta + 0.05, 0.25], ['pop_hi', tSta + 0.5, 0.3],
  ['whoosh', dep3, 0.35], ['pop', tPha, 0.35], ['boing', tPha + 0.05, 0.4], ['huh', tPha + 0.95, 0.2], ['pop_hi', tHunts + 0.4, 0.3],
  ['whoosh', dep4, 0.35], ['pop', tDna, 0.35], ['tick', tDna + 0.05, 0.25], ['pop_hi', tDna + 0.45, 0.3],
  ['whoosh', dep5, 0.35], ['glass', tCar, 0.3], ['pop', tCar + 0.05, 0.3], ['pop_hi', tCar + 0.45, 0.3],
  ['whoosh_down', dep6, 0.5], ['heartbeat', dep6 + 0.2, 0.35], ['boom', tNuc, 0.45], ['pop', tNuc + 0.05, 0.35], ['pop_hi', tNuc + 0.4, 0.3],
  ['whoosh', stOut, 0.45], ['applause', stIn - 0.1, 0.3], ['pop', stIn + 0.2, 0.3], ['step', stIn + 0.2, 0.3], ['step2', stIn + 0.4, 0.3], ['step', stIn + 0.6, 0.3],
  ...crunch1.map((m): SfxCue => ['crunch', m, 0.35]), ...crunch2.map((m): SfxCue => ['crunch', m, 0.35]),
  ['pop', tRice, 0.35], ['pop', tS10 + 0.2, 0.35], ['pop_hi', tMass, 0.35],
  ['step', tS11 + 0.4, 0.3], ['step2', tS11 + 0.6, 0.3], ['sigh', tS11 + 0.1, 0.3],
  ['slide_down', cutEnd + 0.3, 0.25], ['fall', tAsleep, 0.6], ['pop', cutEnd + 0.15], ['pop_hi', cutEnd + 0.33], ['bell', cutEnd + 0.6, 0.22],
];

// ---------- pieces ----------
/** a stop's label and its fact, under the counter */
const Label: React.FC<{t: number; a: number; b: number; text: string; sub?: string; fill?: string; seed: number}> = ({t, a, b, text, sub, fill = C.yel, seed}) => (
  <g>
    <Pop t={t} at={a} out={b} x={540} y={392} rot={-2}><Float t={t} seed={seed}><Pill text={text} size={48} fill={fill} /></Float></Pop>
    {sub && <Pop t={t} at={a + 0.3} out={b} x={540} y={482} rot={1.5}><Float t={t} seed={seed + 3}><Pill text={sub} size={38} fill="#fff" /></Float></Pop>}
  </g>
);
const Chip: React.FC<{t: number; a: number; b: number; x?: number; y?: number; text: string; fill?: string; seed?: number; size?: number}> = ({t, a, b, x = 720, y = 1290, text, fill = '#fff', seed = 0, size = 40}) => (
  <Pop t={t} at={a} out={b} x={x} y={y} rot={-2}><Float t={t} seed={seed}><Pill text={text} size={size} fill={fill} /></Float></Pop>
);

export const AtomZoomEpisode: React.FC = () => (
  <Short tm={tm} voice="atom-zoom/vo.wav" music="atom-zoom/music.mp3" musicVol={0.13} cam={CAM} impacts={IMPACTS} cuts={[cutEnd]} sfx={SFX} drift={0.02}>
    {(t) => {
      const v = view(t), p = alive(P, t);
      const stad = seg(t, stOut, stIn), scene = t < cutEnd ? 'ZOOM' : 'END';
      const fast = t < stOut ? clamp(zoomSpeed(t) / 3.5) : 0;
      const floating = t < stOut;
      if (floating && t > 1.0) {   // flailing while the camera dives fast; a slow bob at a stop
        p.a2 += 0.35 * fast * Math.sin(t * 15); p.b2 -= 0.35 * fast * Math.sin(t * 15 + 1); p.lfx += 10 * fast * Math.sin(t * 11); p.rfx -= 10 * fast * Math.sin(t * 11 + 2);
      }
      const ground = t < 0.9 ? 1395 : floating ? 1385 + 12 * Math.sin(t * 2.4) * (1 - fast) - 30 * fast : t < cutEnd ? 1400 : GROUND;
      const S = floating ? 1.0 + 0.12 * (1 - seg(t, 0, 1.2)) : t < cutEnd ? 1.2 : 1.55;
      const dark = floating ? seg(Math.log10(1 / v.W), 5.6, 6.4) : 0;   // behind him the world goes dark from the bacteria on: a soft halo keeps him readable
      return (
        <g>
          {scene === 'ZOOM' && (
            <g>
              {stad < 1 && <MicroWorld t={t} v={v} dnaPhase={dnaPhase(t)} />}
              {stad > 0 && <g opacity={stad}><AtomStadium t={t} cx={560} cy={880} lens={seg(t, tRice - 0.1, tRice + 0.3)} nuc={seg(t, tS10, tS10 + 0.4)} /></g>}
              {/* shrinking sparkle at the start */}
              <Particles t={t} at={0} x={250} y={1080} n={16} seed="shr" colors={['#fff', C.yel, '#bfe8ff']} spread={[-180, 0]} speed={[260, 620]} grav={300} life={0.9} size={9} />
              <MicroCounter W={v.W} W0={W0} bump={bump(t)} dim={1 - stad} />
              {/* hook */}
              <Pop t={t} at={0} out={q.e('s1')} x={540} y={392} rot={-2}><Float t={t} seed={1}><Pill text="from my hand to one atom" size={46} fill={C.yel} /></Float></Pop>
              <Chip t={t} a={0.3} b={2.1} x={760} y={1250} text="adult palm 8.9 cm wide" seed={2} />
              {/* the stops */}
              <Label t={t} a={tRid} b={dep1 + 0.1} text="fingerprint ridges" sub="0.46 mm on average" seed={3} />
              <Label t={t} a={tCel} b={dep2 + 0.1} text="dead skin cells" sub="1 µm thick" seed={4} />
              <Chip t={t} a={tCel + 0.6} b={dep2 + 0.1} x={720} y={1290} text="stacked 10 to 30 deep" seed={5} />
              <Label t={t} a={tSta} b={dep3 + 0.1} text="Staphylococcus aureus" sub="on about 30% of people" seed={6} />
              <Label t={t} a={tPha} b={dep4 + 0.1} text="phage K" fill="#c9b6ff" seed={7} />
              <Chip t={t} a={tHunts + 0.4} b={dep4 + 0.1} x={540} y={482} text="60 new phages per cell" seed={8} size={38} />
              <Label t={t} a={tDna} b={dep5 + 0.1} text="DNA" sub="10 rungs every 3.4 nm" fill="#7aa7ff" seed={9} />
              <Label t={t} a={tCar} b={dep6} text="carbon atom" sub="6 electrons" fill="#bfe0ff" seed={10} />
              <Label t={t} a={tNuc} b={stOut} text="nucleus" sub="5 fm wide" fill="#ff9a7a" seed={11} />
              {/* payoff */}
              <Pop t={t} at={tStad} out={tS11 + 0.3} x={540} y={250} rot={-2}><Float t={t} seed={12}><Pill text="the rest is empty space" size={46} fill={C.yel} /></Float></Pop>
              <Chip t={t} a={tS10 + 0.2} b={tS11 + 0.3} x={720} y={1010} text="over 99.9% of the mass" fill="#ff9a7a" seed={13} size={36} />
              <Chip t={t} a={tS10 + 0.8} b={tS11 + 0.3} x={720} y={1095} text="6 protons, 6 neutrons" seed={14} size={36} />
              {stad > 0 && <g opacity={seg(t, stIn - 0.1, stIn + 0.3)}><rect x={-200} y={1300} width={1480} height={700} fill="#2b3350" /><rect x={-200} y={1296} width={1480} height={16} fill="#9aa3b8" stroke="#1b1b1f" strokeWidth={5} /></g>}
            </g>
          )}
          {scene === 'END' && <Outro t={t} at={cutEnd} />}
          {dark > 0.01 && <g opacity={dark}><defs><radialGradient id="azHalo"><stop offset={0} stopColor="#e6f0ff" stopOpacity={0.55} /><stop offset={1} stopColor="#e6f0ff" stopOpacity={0} /></radialGradient></defs><ellipse cx={p.px} cy={ground - 260 * S} rx={300 * S} ry={420 * S} fill="url(#azHalo)" /></g>}
          <Dust t={t} at={tAsleep} x={330} y={GROUND} /><Dust t={t} at={tAsleep} x={700} y={GROUND} dir={-1} />
          <Stickman p={p} t={t} ground={ground} scale={S} mouth={q.mouth(t)} shadow={!floating || t < 0.9}
            handB={t >= tRid && t < dep1 + 0.15 ? <Magnifier /> : undefined}
            handA={t >= stIn - 0.05 && t < tS11 + 0.2 ? <Popcorn /> : undefined} />
          <Zzz t={t} at={tAsleep + 0.2} x={p.px - 317} y={GROUND - 190} />
        </g>
      );
    }}
  </Short>
);
export const duration = tm.duration;
