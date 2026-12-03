import React from 'react';
import {cues, pop, REST, seg, STAND, Timing, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {Stickman} from '../../kit/Stickman';
import {GROUND, QuizStage} from '../../kit/backgrounds';
import {BigWord, C, Dust, Float, Magnifier, Mug, Particles, Pill, Pop, Questions, slam, SpeechBubble, Txt} from '../../kit/props';
import {ClaimCard, CountdownRing, Jellyfish, Lizard, Shark, Snake, Starfish, Turtle} from '../../kit/quiz';
import {SfxCue, Short} from '../../kit/Short';
import timingJson from './timing.json';

// Format: quiz ("one of these is fake", GUIDE section 2b). Look: full-colour ink on a game-show stage (new set: QuizStage),
// a different accent colour per round. Frame 1 already shows round one; the last 0.45 s cuts back to that same frame so the Short loops.
// Each round: two claim cards, a 3 s countdown ring on the podium (three ticks), FAKE stamp on the fake card, REAL badge and a proof line
// on the true one. Rounds get faster: round one's reveal runs about 3.8 s, round two 3 s, round three 2.4 s.
const tm0 = timingJson as Timing;
const q = cues(tm0);
const SCALE = 1.55;

// ---------- cues ----------
const tFake1 = q.w('s1', 'fake');
const hl1a = q.w('s2', 'sharks'), hl1b = q.w('s2', 'snakes');
const fake1 = q.s('s3') - 0.07, cd1 = fake1 - 3.03, note1 = q.s('s4'), real1 = q.s('s5');
const cutB = q.s('s6') - 0.15;
const hl2a = q.w('s6', 'jellyfish'), hl2b = q.w('s6', 'starfish');
const fake2 = q.s('s7') - 0.07, cd2 = fake2 - 3.03, note2 = q.w('s7', 'heart'), real2 = q.s('s8');
const cutC = q.s('s9') - 0.15;
const hl3a = q.w('s9', 'turtles'), tButts = q.w('s9', 'butts'), hl3b = q.w('s9', 'lizards');
const fake3 = q.s('s10') - 0.07, cd3 = fake3 - 3.03, real3 = q.s('s11'), tReal = q.w('s11', 'real');
const cutD = q.s('s12') - 0.15, tComments = q.w('s12', 'comments'), tGot = q.w('s12', 'got');
const END = tm0.duration, tLoop = END - 0.45;   // script.json "tail": 0.9 ends the voice track 0.9 s after the last word
const tm = tm0;

// ---------- performance ----------
// F0 is frame 1 (and the last frame): host on the left, presenting the two cards above him.
const F0 = {px: 300, ...STAND, ...REST, ...POSE.neutralFace, ...POSE.presentUp, b1: 2.25, b2: 2.4, face: 0.5, xe: 0, mo: 0};   // front arm points up at the cards
const upL = {a1: -2.25, a2: -2.4, b1: 0.5, b2: -0.6, ly: -1, tilt: 0.12, face: -0.5};
const P = new Tracks();
P.K(0, F0, 'lin'); P.H(tFake1 - 0.05);
act.hop(P, tFake1, 22);
P.H(hl1a); P.K(hl1a + 0.2, {b1: 2.4, b2: 2.55, face: 0.7, ly: -1}); P.H(hl1b);
P.K(hl1b + 0.2, {b1: 2.05, b2: 2.15, lean: 0.06, ly: -0.4}); P.H(cd1);
// countdown 1: thinks, then leans towards the ring
act.walkTo(P, cd1 + 0.05, 440, 0.6);
P.K(cd1 + 0.95, {...POSE.think, lean: 0}); P.H(cd1 + 1.8);
act.leanIn(P, cd1 + 1.9, 1); P.H(fake1 - 0.05);
act.recoil(P, fake1, 60); P.H(note1);
P.K(note1 + 0.25, {...REST, ...POSE.neutralFace, ...POSE.shrug, lean: 0}); P.H(real1);
act.walkTo(P, real1 + 0.05, 780, 0.9);
P.K(real1 + 1.05, {...POSE.cheer, face: -0.3}); P.H(cutB);
// round 2: host on the right, podium on the left
P.K(cutB + 0.01, {px: 780, ...STAND, ...REST, ...POSE.neutralFace, ...upL}, 'lin'); P.H(hl2a);
P.K(hl2a + 0.2, {a1: -2.4, a2: -2.55}); P.H(hl2b); P.K(hl2b + 0.2, {a1: -2.05, a2: -2.15, ly: -0.4}); P.H(cd2);
P.K(cd2 + 0.2, {...REST, ...POSE.neutralFace, face: -0.3});
act.walkTo(P, cd2 + 0.25, 640, 0.5);
act.lookAround(P, cd2 + 0.95, 2);
act.bounce(P, cd2 + 2.15, 3);
P.H(fake2 - 0.05, 'face', 'lx', 'eo', 'brow');
act.headShake(P, fake2 + 0.05, 2);
P.H(real2 - 0.1);
P.K(real2 + 0.25, {...POSE.magnifyUp, face: -0.8, lean: -0.12, tilt: 0.2, b1: 1.95, b2: 2.25}); P.H(cutC);
// round 3: host on the left again, with a mug for the countdown
P.K(cutC + 0.01, {...F0, lean: 0, tilt: 0}, 'lin'); P.H(hl3a);
P.K(hl3a + 0.2, {b1: 2.4, b2: 2.55, face: 0.7}); P.H(tButts - 0.05);
act.doubleTake(P, tButts, {face: 0.6, ly: -1, lx: 0}); P.H(hl3b);
P.K(hl3b + 0.2, {b1: 2.05, b2: 2.15, ly: -0.4}); P.H(cd3);
P.K(cd3 + 0.3, {...REST, ...POSE.neutralFace, ...POSE.holdOut, face: 0.6});
P.K(cd3 + 0.9, {...POSE.sip}, 'io'); P.K(cd3 + 1.5, {...POSE.holdOut, tilt: 0, eo: 1}, 'io');
P.K(cd3 + 2.1, {...POSE.sip}, 'io'); P.K(cd3 + 2.7, {...POSE.holdOut, tilt: 0, eo: 1}, 'io'); P.H(q.s('s10'));
act.nod(P, q.s('s10'), 1); P.H(real3);
P.K(real3 + 0.15, {...POSE.sip}, 'io'); P.H(tReal - 0.1);
act.spitTake(P, tReal); P.H(cutD);
// closing: centre, points to the comments, slumps at "I got one", then snaps back to frame 1
P.K(cutD + 0.01, {px: 520, ...STAND, ...REST, ...POSE.neutralFace, face: 0.6}, 'lin');
act.walkTo(P, cutD + 0.15, 400, 0.5);
P.K(tComments, {...POSE.pointRight, b1: 1.2, b2: 1.0, face: 0.8, lx: 1, ly: 0.6}); P.H(tGot - 0.05);
act.slump(P, tGot); P.H(tLoop - 0.01);
P.K(tLoop, F0, 'lin');

const headY = (p: Record<string, number>) => GROUND - (p.hy + 215) * SCALE;

// ---------- camera, shake, sound ----------
const CAM = new Tracks({z: 1, cx: 540, cy: 960});
CAM.H(0.5);   // frame 1 is exactly z 1, like the last frame
CAM.K(cd1, {z: 1.03, cy: 930}, 'io').K(fake1 - 0.05, {z: 1.07, cy: 900}, 'io').K(fake1 + 0.12, {z: 1.11, cy: 860}, 'out').H(note1).K(real1, {z: 1.03, cy: 930}, 'io')
  .K(real1 + 0.15, {z: 1.08, cy: 880}, 'out').K(real1 + 1.0, {cx: 600}, 'io').H(cutB - 0.02).K(cutB, {z: 1, cx: 540, cy: 960}, 'lin');
CAM.K(cd2, {z: 1.03, cx: 520, cy: 930}, 'io').K(fake2 - 0.05, {z: 1.07, cy: 900}, 'io').K(fake2 + 0.12, {z: 1.11, cy: 860}, 'out').H(real2 - 0.05)
  .K(real2 + 0.15, {z: 1.1, cx: 560, cy: 860}, 'out').H(cutC - 0.02).K(cutC, {z: 1, cx: 540, cy: 960}, 'lin');
CAM.K(cd3, {z: 1.03, cy: 930}, 'io').K(fake3 - 0.05, {z: 1.07, cy: 900}, 'io').K(fake3 + 0.12, {z: 1.11, cy: 860}, 'out').H(real3)
  .K(tReal + 0.1, {z: 1.08, cx: 520, cy: 900}, 'out').H(cutD - 0.02).K(cutD, {z: 1, cx: 540, cy: 960}, 'lin');
CAM.K(tGot - 0.05, {z: 1.04, cy: 940}, 'io').K(tGot + 0.12, {z: 1.1, cx: 560, cy: 960}, 'out').H(tLoop - 0.01).K(tLoop, {z: 1, cx: 540, cy: 960}, 'lin');
const IMPACTS: [number, number][] = [[fake1, 16], [fake2, 16], [fake3, 16], [tReal + 0.05, 12], [tGot + 0.1, 8]];
const ticks = (a: number): SfxCue[] => [0, 1, 2].map((i): SfxCue => ['tick', a + i, 0.7]);
const steps = (a: number, n: number, every = 0.2): SfxCue[] => Array.from({length: n}).map((_, i): SfxCue => [i % 2 ? 'step2' : 'step', a + (i + 0.6) * every, 0.35]);
const SFX: SfxCue[] = [
  ['pop_hi', tFake1, 0.3], ['pop', hl1a, 0.3], ['pop_lo', hl1b, 0.3], ...ticks(cd1), ['stamp', fake1, 0.85], ['crunch', fake1 + 0.02, 0.45], ['pop_hi', note1, 0.3], ['bell', real1, 0.3], ...steps(real1 + 0.05, 4, 0.22),
  ['pop', cutB + 0.2, 0.3], ['pop', hl2a, 0.3], ['pop_lo', hl2b, 0.3], ...ticks(cd2), ['stamp', fake2, 0.85], ['crunch', fake2 + 0.02, 0.45], ['pop_hi', note2, 0.3], ['bell', real2, 0.3], ['pop_lo', real2 + 0.2, 0.3],
  ['pop', cutC + 0.2, 0.3], ['pop', hl3a, 0.3], ['huh', tButts + 0.1, 0.22], ['pop_lo', hl3b, 0.3], ...ticks(cd3), ['stamp', fake3, 0.85], ['crunch', fake3 + 0.02, 0.45], ['bell', real3, 0.3], ['spit', tReal, 0.6],
  ['pop', cutD + 0.2, 0.3], ...steps(cutD + 0.15, 2, 0.25), ['pop_hi', tComments, 0.3], ['stamp', tGot + 0.1, 0.5],
];

// ---------- the cards ----------
const CX = 90, CW = 900, YA = 186, YB = 414;
const Round1: React.FC<{t: number; live: boolean}> = ({t, live}) => (
  <g>
    <ClaimCard t={t} x={CX} y={YA} w={CW} h={215} color="#bfe0ff" icon={<Shark t={t} />} lines={['SHARKS ARE OLDER', 'THAN TREES']}
      hl={live ? hl1a : undefined} realAt={live ? real1 : undefined} note="SHARKS 400M+ YEARS. TREES 385M." noteAt={live ? real1 : undefined} />
    <ClaimCard t={t} x={CX} y={YB} w={CW} h={215} color="#c9f0b8" icon={<Snake t={t} />} lines={['SNAKES ARE OLDER', 'THAN DINOSAURS']}
      hl={live ? hl1b : undefined} fakeAt={live ? fake1 : undefined} note="FIRST SNAKES 167M YEARS AGO" noteAt={live ? note1 : undefined} />
  </g>
);
const Header: React.FC<{t: number; text: string; at?: number; fill?: string}> = ({t, text, at = -1, fill = C.yel}) => (
  <Pop t={t} at={at} x={540} y={102}><Float t={t} seed={3} amp={4} rot={0.8}><Pill text={text} size={46} fill={fill} /></Float></Pop>
);

export const MythQuizEpisode: React.FC = () => (
  <Short tm={tm} voice="myth-quiz/vo.wav" music="myth-quiz/music.mp3" musicVol={0.12} cam={CAM} impacts={IMPACTS} cuts={[cutB, cutC, cutD]} sfx={SFX} drift={0} loop>
    {(t) => {
      const p = alive(P, t);
      const scene = t < cutB ? 'A' : t < cutC ? 'B' : t < cutD ? 'C' : t < tLoop ? 'D' : 'A0';
      const hY = headY(p);
      const hand = scene === 'B' && t >= real2 ? {handB: <g transform={`scale(${pop(t, real2, 0.25)})`}><Magnifier /></g>}
        : scene === 'C' && t >= cd3 ? {handBUp: <g transform={`scale(${pop(t, cd3, 0.25)})`}><Mug t={t} steam={t < tReal} /></g>} : {};
      return (
        <g>
          {(scene === 'A' || scene === 'A0') && (
            <QuizStage t={t} podiumX={800} round={1} accent="#ff4fa3">
              <Round1 t={t} live={scene === 'A'} />
            </QuizStage>
          )}
          {scene === 'B' && (
            <QuizStage t={t} podiumX={280} round={2} accent="#4fd1ff">
              <ClaimCard t={t} x={CX} y={YA} w={CW} h={215} color="#ffd6ef" icon={<Jellyfish t={t} />} lines={['JELLYFISH HAVE HEARTS', 'IN THEIR TENTACLES']}
                enter={cutB + 0.05} from={-1} hl={hl2a} fakeAt={fake2} note="NO HEART, NO BRAIN" noteAt={note2} />
              <ClaimCard t={t} x={CX} y={YB} w={CW} h={215} color="#ffe2b8" icon={<Starfish t={t} eyes={seg(t, real2, real2 + 0.3)} />} lines={['STARFISH HAVE EYES', 'ON THEIR ARMS']}
                enter={cutB + 0.15} from={1} hl={hl2b} realAt={real2} note="ONE EYE AT EVERY ARM TIP" noteAt={real2} />
            </QuizStage>
          )}
          {scene === 'C' && (
            <QuizStage t={t} podiumX={800} round={3} accent="#ffc93c">
              <ClaimCard t={t} x={CX} y={YA} w={CW} h={215} color="#bfe9ff" icon={<Turtle t={t} bubbles={seg(t, real3, real3 + 0.3)} />} lines={['SOME TURTLES BREATHE', 'THROUGH THEIR BUTTS']}
                enter={cutC + 0.05} from={1} hl={hl3a} realAt={real3} note="FITZROY RIVER TURTLE, AUSTRALIA" noteAt={real3} />
              <ClaimCard t={t} x={CX} y={YB} w={CW} h={215} color="#e2f7c6" icon={<Lizard t={t} />} lines={['LIZARDS BREATHE', 'THROUGH THEIR TAILS']}
                enter={cutC + 0.15} from={-1} hl={hl3b} fakeAt={fake3} />
            </QuizStage>
          )}
          {scene === 'D' && (
            <QuizStage t={t} podiumX={880} round={3} accent="#7dff9f">
              <Pop t={t} at={cutD + 0.15} x={540} y={300}><Float t={t} seed={1}><BigWord size={110} fill={C.yel}>YOUR SCORE</BigWord></Float></Pop>
              <Pop t={t} at={cutD + 0.35} x={460} y={500}><Float t={t} seed={2}><BigWord size={160} fill="#fff">? / 3</BigWord></Float></Pop>
              <Pop t={t} at={tComments - 0.1} x={850} y={500} rot={6}><Float t={t} seed={4}><SpeechBubble w={240} h={130} side={-1}>{[-50, 0, 50].map((x, i) => <circle key={x} cx={x} cy={0} r={14} fill="#1b1b1f" opacity={0.4 + 0.6 * ((Math.floor(t * 4) - i) % 3 === 0 ? 1 : 0)} />)}</SpeechBubble></Float></Pop>
            </QuizStage>
          )}

          {/* countdown rings sit on the podium */}
          {scene === 'A' && <CountdownRing t={t} at={cd1} x={800} y={915} r={105} />}
          {scene === 'B' && <CountdownRing t={t} at={cd2} x={280} y={915} r={105} />}
          {scene === 'C' && <CountdownRing t={t} at={cd3} x={800} y={915} r={105} />}
          {(scene === 'A' || scene === 'A0') && <Header t={t} text="ONE OF THESE IS FAKE" />}
          {scene === 'B' && <Header t={t} text="ROUND 2" at={cutB + 0.1} fill="#4fd1ff" />}
          {scene === 'C' && <Header t={t} text="LAST ONE" at={cutC + 0.1} />}

          {scene === 'A' && <Questions t={t} times={[cd1 + 0.4, cd1 + 1.3]} x={p.px + 170} y={hY - 10} />}
          {scene === 'C' && <Questions t={t} times={[tButts + 0.1]} x={p.px} y={hY - 120} />}
          <Stickman p={p} t={t} ground={GROUND} scale={SCALE} mouth={q.mouth(t)} {...hand} />
          {scene === 'C' && <Particles t={t} at={tReal + 0.02} x={p.px + 95} y={hY + 30} n={30} seed="spit" colors={['#7a5030', '#9a6a40']} spread={[-40, 5]} speed={[600, 1500]} grav={1000} life={0.8} size={12} />}
          {scene === 'B' && <Dust t={t} at={cutB + 0.05} x={p.px} y={GROUND} />}
          {scene === 'D' && t >= tGot + 0.1 - 0.13 && (() => { const st = slam(t, tGot + 0.1); return <g transform={`translate(830 820) rotate(-8) scale(${st.s})`} opacity={st.o}><Pill text="I GOT 1/3" size={56} fill="#fff" /></g>; })()}
        </g>
      );
    }}
  </Short>
);
export const duration = END;
