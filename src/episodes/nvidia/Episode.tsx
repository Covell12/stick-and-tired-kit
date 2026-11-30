import React from 'react';
import {cues, eback, ein, eout, lerp, pop, REST, RUN_STRIDE, seg, STAND, Timing, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {Stickman} from '../../kit/Stickman';
import {Boardroom, Capitol, GROUND, Newsroom, Street} from '../../kit/backgrounds';
import {BigWord, Burst, C, Calendar, Confetti, Dust, Magnifier, Mug, Particles, Phone, Pill, Pop, Popcorn, Questions, slam, SpeedLines, Stamp, Stars, Txt, Zzz} from '../../kit/props';
import {Outro, SfxCue, Short} from '../../kit/Short';
import {INK} from '../../kit/Stickman';
import timingJson from './timing.json';

const tm = timingJson as Timing;
const q = cues(tm);
const SCALE = 1.55, CAD = 2.2;

// ---------- cues: every time comes from the narration ----------
const tQuit = q.w('s1', 'quit'), tTold = q.w('s1', 'wasnt'), tCame = q.w('s1', 'came'), tEleven = q.w('s2', 'eleven');
const cutB = q.s('s3') - 0.2, cutC = q.s('s6') - 0.2, cutF = q.s('s13') - 0.2, cutEnd = q.e('s15') + 0.25;
const tResign = q.w('s4', 'resigns'), tAfter = q.w('s4', 'after'), tUS = q.s('s5'), tTies = q.w('s5', 'ties'), eS5 = q.e('s5');
const tPaper = q.s('s7'), tFinal = q.w('s7', 'back') + 0.12, tLoud = q.s('s8'), tInvestors = q.w('s8', 'investors');
const tSix = q.s('s9'), tVotes = q.w('s9', 'votes'), tUnan = q.s('s10'), tFaint = tUnan + 0.35;
const tPhone = q.s('s11') - 0.15, tUp = q.w('s11', 'talked'), tDir = q.w('s11', 'directly'), tIndir = q.w('s11', 'indirectly');
const tDunno = q.s('s12');
const tPop = q.s('s13') + 0.2, tHear = q.s('s14'), tDec = q.w('s14', 'december');
const tLie = q.s('s15');
const qTimes = [tUS + 0.9, tUS + 1.7, tTies + 0.3, tTies + 1.1];

// ---------- performance ----------
const P = new Tracks();
P.K(0, {px: 430, face: 1}, 'lin');
act.skid(P, tQuit);                                             // runs in, skids to a stop on "quit"
P.K(tTold + 0.25, {...POSE.presentUp});                          // gestures at the stickers above him
P.H(tCame - 0.05); act.hop(P, tCame); P.K(tCame + 0.12, {...POSE.shrug, ly: 0});
P.H(tEleven - 0.1); P.K(tEleven + 0.2, {...POSE.weary, ...POSE.lookCam}); P.H(cutB);
// newsroom
P.K(cutB + 0.01, {px: 540, ...STAND, ...REST, ...POSE.neutralFace, ...POSE.holdOut, face: 0.5}, 'lin');
P.K(q.s('s3') + 0.45, {...POSE.sip}, 'io'); P.H(tResign - 0.1);
act.spitTake(P, tResign); P.H(tAfter - 0.1);
P.K(tAfter + 0.3, {...POSE.handOnCheek, ...POSE.holdOut, tilt: -0.15, lean: -0.08, hy: 142, lfy: 142, rfy: 142, ly: -1, face: 0.4}); P.H(tUS - 0.15);
P.K(tUS + 0.25, {...POSE.magnifyUp, mo: 0, face: 0.5}); P.H(tTies + 0.1);
P.K(tTies + 0.7, {b1: 2.15, b2: 3.05, lean: 0.2}, 'io'); P.H(Math.min(eS5 - 0.25, cutC - 0.4));
P.K(Math.min(eS5 + 0.1, cutC - 0.05), {...POSE.lookCam, eo: 1.6, brow: 0, lean: 0}, 'io');
// boardroom
P.K(cutC + 0.01, {...STAND, ...REST, ...POSE.neutralFace, px: 540, face: 0.5}, 'lin');
P.K(tPaper + 0.3, {...POSE.presentUp}); P.H(tFinal - 0.1);
act.hop(P, tFinal, 30); P.K(tFinal + 0.12, {eo: 1.7, a1: -1.4, a2: -1.9, b1: 1.4, b2: 1.9, tilt: 0});
P.K(tLoud + 0.1, {...POSE.smug}); act.nod(P, tLoud + 0.2, 1);
P.K(tInvestors + 0.05, {...POSE.lookCam, ...POSE.fingerUp, brow: 1, eo: 1.3}); act.nod(P, tInvestors + 0.1, 1, 0.3);
P.H(tSix - 0.05); P.K(tSix + 0.2, {...REST, ...POSE.neutralFace, ...POSE.lookLeft}); P.H(tVotes - 0.1);
act.shock(P, tVotes, {face: 0.6, ly: -1}); act.doubleTake(P, tVotes + 0.15);
P.H(tFaint - 0.05); act.faint(P, tFaint, 640); act.twitch(P, tFaint + 0.6, 2);
// phone call
P.H(tUp - 0.4); act.getUp(P, tUp - 0.3, 540, {face: 0.5, ly: -1});
P.K(tDir + 0.2, {...POSE.presentUp, tilt: -0.1}); P.H(tIndir - 0.1);
act.scratch(P, tIndir, 0.8);
P.H(tDunno - 0.05); P.K(tDunno + 0.25, {...POSE.shrug, ...POSE.lookCam}); act.headShake(P, tDunno + 0.5, 1); P.H(cutF);
// capitol
P.K(cutF + 0.01, {...STAND, ...REST, ...POSE.neutralFace, px: 290, face: 0.7}, 'lin');
P.K(tPop + 0.25, {...POSE.holdTray});
const munchTimes = act.munch(P, tHear + 0.1, 3);
P.H(tLie - 0.1); P.K(tLie + 0.2, {...POSE.weary, ...POSE.lookCam}); P.H(cutEnd);
// outro: lies down and goes to sleep
P.K(cutEnd + 0.01, {...STAND, ...POSE.weary, px: 640, face: 0}, 'lin');
act.sleep(P, cutEnd + 0.25, 640);
const tAsleep = cutEnd + 0.25 + 0.38;

const RUN_V = RUN_STRIDE * SCALE * CAD;
const scrollAt = (t: number) => (t < tQuit ? RUN_V * t : RUN_V * tQuit + RUN_V * 0.3 * (seg(t, tQuit, tQuit + 0.3) - seg(t, tQuit, tQuit + 0.3) ** 2 / 2));

// ---------- camera ----------
const CAM = new Tracks({z: 1.14, cx: 540, cy: 1030});
CAM.H(tQuit - 0.05).K(tQuit + 0.35, {z: 1, cy: 960}, 'out').H(tEleven - 0.05).K(tEleven + 0.2, {z: 1.22, cy: 1000}, 'out').K(cutB, {z: 1, cy: 960}, 'lin');
CAM.H(tResign - 0.02).K(tResign + 0.16, {z: 1.22, cy: 640}, 'out').H(tUS - 0.3).K(tUS + 0.1, {z: 1, cy: 960}, 'io');
CAM.H(tTies + 0.4).K(Math.min(eS5, cutC - 0.05), {z: 1.1, cy: 900}, 'io').K(cutC, {z: 1, cy: 960}, 'lin');
CAM.H(tFinal - 0.02).K(tFinal + 0.16, {z: 1.24, cy: 600}, 'out').H(tLoud - 0.1).K(tLoud + 0.15, {z: 1.3, cy: 1010}, 'io').H(tSix - 0.1).K(tSix + 0.2, {z: 1, cy: 960}, 'io');
CAM.H(tVotes - 0.02).K(tVotes + 0.16, {z: 1.18, cy: 620}, 'out').H(tUnan + 0.05).K(tFaint + 0.1, {z: 1, cy: 960}, 'io');
CAM.H(tDir - 0.05).K(tDir + 0.15, {z: 1.15, cy: 560}, 'out').H(tIndir + 0.1).K(tIndir + 0.5, {z: 1.3, cy: 1010}, 'io').K(cutF, {z: 1, cy: 960, cx: 540}, 'lin');
CAM.H(tLie - 0.05).K(tLie + 0.25, {z: 1.3, cx: 380, cy: 1030}, 'out').K(cutEnd, {z: 1, cx: 540, cy: 960}, 'lin');
const IMPACTS: [number, number][] = [[tQuit, 10], [tResign, 24], [tFinal, 28], [tVotes, 28], [tFaint + 0.38, 22], [tAsleep, 12]];

// ---------- sound ----------
const SFX: SfxCue[] = [
  ...Array.from({length: Math.floor(tQuit * CAD * 2)}).map((_, i): SfxCue => [i % 2 ? 'step2' : 'step', (i + 0.3) / (CAD * 2), 0.5]),
  ['skid', tQuit, 0.4], ['pop', tQuit + 0.1], ['pop_hi', tTold], ['pop_lo', tCame], ['pop', tEleven],
  ['pop', q.s('s3')], ['thud', tResign, 0.7], ['spit', tResign + 0.03, 0.3], ['pop', tAfter], ['whoosh', tUS - 0.15, 0.35],
  ...qTimes.map((a): SfxCue => ['huh', a, 0.18]),
  ['tick', q.s('s6') + 0.15, 0.5], ['paper', tPaper, 0.5], ['stamp', tFinal, 0.9], ['pop_hi', tInvestors],
  ...[0, 1, 2, 3, 4, 5].map((i): SfxCue => ['tick', tSix + i * 0.133, 0.5]), ['pop', tSix + 0.15],
  ['stamp', tVotes, 0.9], ['fanfare', tVotes + 0.05, 0.3], ['pop', tUnan], ['slide_down', tFaint + 0.05, 0.28], ['fall', tFaint + 0.38, 0.9],
  ['whoosh_down', tPhone, 0.35], ['ring', tPhone + 0.45, 0.12], ['boing', tUp - 0.3, 0.3], ['pop', tDir], ['pop_lo', tIndir], ['huh', tDunno + 0.2, 0.2],
  ['pop', tPop], ...munchTimes.map((m): SfxCue => ['crunch', m, 0.35]), ['pop_hi', tDec],
  ['slide_down', cutEnd + 0.3, 0.25], ['fall', tAsleep, 0.6], ['pop', cutEnd + 0.15], ['pop_hi', cutEnd + 0.33], ['bell', cutEnd + 0.6, 0.22],
];

export const NvidiaEpisode: React.FC = () => (
  <Short tm={tm} voice="nvidia/vo.wav" cam={CAM} impacts={IMPACTS} cuts={[cutB, cutC, cutF, cutEnd]} sfx={SFX}>
    {(t) => {
      const p = alive(P, t, {runUntil: tQuit, cadence: CAD});
      const headY = GROUND - (p.hy + 215) * SCALE;
      const scene = t < cutB ? 'A' : t < cutC ? 'B' : t < cutF ? 'C' : t < cutEnd ? 'F' : 'END';
      const hand = () => {
        if (scene === 'B' && t < tUS - 0.1) return {handBUp: <g transform={`scale(${pop(t, cutB, 0.2)})`}><Mug t={t} steam={t < tResign} /></g>};
        if (scene === 'B') return {handB: <g transform={`scale(${pop(t, tUS - 0.05, 0.3)})`}><Magnifier /></g>};
        if (scene === 'F' && t >= tPop && t < tLie + 0.1) return {handA: <g transform={`scale(${pop(t, tPop, 0.3) * (1 - seg(t, tLie - 0.1, tLie + 0.1))})`}><Popcorn /></g>};
        return {};
      };
      return (
        <g>
          {scene === 'A' && (
            <g>
              <Street t={t} scroll={scrollAt(t)} />
              <SpeedLines t={t} a={0} b={tQuit} y0={900} y1={1380} />
              <Pop t={t} at={tQuit + 0.1} out={cutB} x={290} y={230} rot={-6}><g><rect x={-190} y={-100} width={380} height={190} rx={18} fill="#fff" opacity={0.9} /><Stamp text="QUIT" color={C.red} size={120} /></g></Pop>
              <Pop t={t} at={tTold} out={cutB} x={540} y={400} rot={3}><BigWord size={76} fill={INK}>NOT COMING BACK</BigWord></Pop>
              <Pop t={t} at={tCame} out={cutB} x={540} y={545} rot={-3}><BigWord size={124} fill={C.green}>CAME BACK</BigWord></Pop>
              <Pop t={t} at={tEleven} out={cutB} x={810} y={720} rot={8}><Pill text="11 DAYS" size={70} /></Pop>
            </g>
          )}
          {scene === 'B' && (
            <g>
              <Newsroom t={t} ticker={'BREAKING  •  NVIDIA CEO OUT  •  BOARDROOM DRAMA'}>
                {t < tResign - 0.13 ? (
                  <g>
                    <Txt x={540} y={330} size={64} fill={C.grey}>TOP STORY</Txt>
                    <g transform={`translate(540 520) rotate(${Math.sin(t * 3) * 4})`}>
                      {[-60, -20, 20, 60].map((v) => <g key={v}><line x1={v} y1={-130} x2={v} y2={130} stroke={INK} strokeWidth={10} strokeLinecap="round" /><line x1={-130} y1={v} x2={130} y2={v} stroke={INK} strokeWidth={10} strokeLinecap="round" /></g>)}
                      <rect x={-100} y={-100} width={200} height={200} rx={22} fill="#7ed957" stroke={INK} strokeWidth={10} /><rect x={-52} y={-52} width={104} height={104} rx={12} fill="#fff" stroke={INK} strokeWidth={7} />
                    </g>
                  </g>
                ) : (
                  <g transform={`translate(540 470) scale(${lerp(2.4, 1, eout(seg(t, tResign - 0.13, tResign + 0.02)))}) translate(-540 -470)`}>
                    <rect x={150} y={246} width={270} height={78} rx={12} fill={C.red} stroke={INK} strokeWidth={7} /><Txt x={285} y={302} size={46} fill="#fff">BREAKING</Txt>
                    <Txt x={540} y={430} size={112}>CEO RESIGNS</Txt>
                    <line x1={170} y1={462} x2={910} y2={462} stroke={INK} strokeWidth={6} />
                    <Pop t={t} at={tAfter} x={540} y={532} d={0.3}><Txt size={58} fill={C.red}>after reports of affairs</Txt></Pop>
                    <Txt x={540} y={606} size={37} weight={500} opacity={seg(t, tUS, tUS + 0.3)}>U.S. officials suspect one of the women</Txt>
                    <Txt x={540} y={656} size={37} weight={500} opacity={seg(t, tTies, tTies + 0.3)}>has ties to Chinese intelligence</Txt>
                    <Txt x={540} y={702} size={26} weight={500} fill={C.grey}>Nov 12, 2026</Txt>
                  </g>
                )}
              </Newsroom>
              <Pop t={t} at={q.s('s3')} x={160} y={950} rot={-5 + 1.5 * Math.sin(t * 2)}><g transform="scale(0.8)"><Calendar month="NOV" day="12" /></g></Pop>
            </g>
          )}
          {scene === 'C' && (
            <g>
              <Boardroom t={t}>
                <g transform={`translate(${lerp(1000, 0, eback(seg(t, tPaper, tPaper + 0.45))) - ein(seg(t, tPhone, tPhone + 0.35)) * 1100} 0)`}>
                  <Txt x={540} y={300} size={70}>NVIDIA BOARD</Txt>
                  <Txt x={540} y={350} size={34} weight={500} fill={C.grey}>to investors, Nov 17</Txt>
                  <line x1={200} y1={380} x2={880} y2={380} stroke={INK} strokeWidth={6} />
                  <Txt x={540} y={470} size={62}>{'“does not intend to'}</Txt>
                  <Txt x={540} y={545} size={62}>{'reinstate Jensen as CEO”'}</Txt>
                  {[[620, 600], [665, 640]].map(([y, w]) => <line key={y} x1={220} y1={y} x2={220 + w} y2={y} stroke="#cfcfcf" strokeWidth={10} strokeLinecap="round" />)}
                  {t >= tFinal - 0.13 && (() => { const k = slam(t, tFinal), f = seg(t, tVotes + 0.2, tVotes + 1.0);
                    return <g transform={`translate(${730 - f * 80} ${600 + ein(f) * 1300}) rotate(${-14 + f * 130}) scale(${k.s})`} opacity={k.o}><Stamp text="FINAL." color={C.red} size={104} /></g>; })()}
                  <Burst t={t} at={tVotes} x={540} y={600} r={400} />
                  {t >= tVotes - 0.13 && (() => { const k = slam(t, tVotes);
                    return <g transform={`translate(540 600) rotate(-7) scale(${k.s})`} opacity={k.o}><rect x={-400} y={-90} width={800} height={170} fill="#fff" opacity={0.85} /><Stamp text="REINSTATED" color={C.green} size={102} /></g>; })()}
                  <Pop t={t} at={tUnan} x={540} y={704} rot={-3} d={0.3}><Pill text={'Nov 23 · unanimous vote'} size={36} /></Pop>
                </g>
                {t >= tPhone && (
                  <g>
                    <g transform={`translate(270 ${470 + lerp(-800, 0, eback(seg(t, tPhone, tPhone + 0.45)))}) scale(0.72)`}><Phone t={t} ring={t > tPhone + 0.4 && t < tDir} /></g>
                    <Pop t={t} at={tDir} x={650} y={410} rot={-3}><Txt size={86}>{'“directly'}</Txt></Pop>
                    <Pop t={t} at={tIndir} x={650} y={520} rot={-3}><Txt size={62} fill={C.red}>{'and indirectly”'}</Txt></Pop>
                    <Txt x={650} y={610} size={32} weight={500} fill={C.grey} opacity={seg(t, tDir + 0.2, tDir + 0.6)}>{'— President Trump, on'}</Txt>
                    <Txt x={650} y={652} size={32} weight={500} fill={C.grey} opacity={seg(t, tDir + 0.2, tDir + 0.6)}>{'speaking with Nvidia’s board'}</Txt>
                  </g>
                )}
              </Boardroom>
              {(() => {
                const s6 = q.s('s6');
                const fl = t < tSix ? Math.abs(1 - 2 * seg(t, s6, s6 + 0.3)) : t < tSix + 0.8 ? 0.35 + 0.65 * Math.abs(Math.cos(((t - tSix) / 0.133) * Math.PI)) : 1;
                const day = t < s6 + 0.15 ? '12' : t < tSix ? '17' : String(17 + Math.min(6, Math.floor((t - tSix) / 0.133)));
                return <Pop t={t} at={cutC} out={cutF - 0.3} x={160} y={950} rot={-5 + 1.5 * Math.sin(t * 2)} d={0.01}><g transform="scale(0.8)"><Calendar month="NOV" day={day} flip={fl} /></g></Pop>;
              })()}
              <Pop t={t} at={tSix + 0.15} out={tPhone} x={215} y={1105} rot={-5}><Pill text="6 DAYS LATER" size={44} /></Pop>
              <Pop t={t} at={tInvestors} out={tSix} x={800} y={900} rot={6}><Pill text="OUT LOUD" size={52} fill="#fff" /></Pop>
            </g>
          )}
          {scene === 'F' && (
            <g>
              <Capitol t={t} />
              <Pop t={t} at={tHear} out={cutEnd} x={620} y={262} rot={-3}><BigWord size={118} fill={C.red}>HEARINGS</BigWord></Pop>
              <Pop t={t} at={tDec} out={cutEnd} x={895} y={590} rot={6 + 2 * Math.sin(t * 3 + 1)}><g transform="scale(0.85)"><Calendar month="DEC" day="1" /></g></Pop>
            </g>
          )}
          {scene === 'END' && <Outro t={t} at={cutEnd} />}

          <Dust t={t} at={tQuit} x={p.px + 120} y={GROUND} dir={-1} />
          <Dust t={t} at={tFaint + 0.38} x={330} y={GROUND} /><Dust t={t} at={tFaint + 0.38} x={700} y={GROUND} dir={-1} />
          <Dust t={t} at={tAsleep} x={330} y={GROUND} /><Dust t={t} at={tAsleep} x={700} y={GROUND} dir={-1} />
          <Stickman p={p} t={t} ground={GROUND} scale={SCALE} mouth={q.mouth(t)} {...hand()} />
          <Particles t={t} at={tResign + 0.02} x={p.px + 95} y={headY + 30} n={30} seed="spit" colors={['#7a5030', '#9a6a40']} spread={[-40, 5]} speed={[600, 1500]} grav={1000} life={0.8} size={12} />
          {scene === 'B' && <Questions t={t} times={qTimes} x={330} y={800} />}
          {t >= tFaint + 0.4 && t < tUp - 0.3 && <Stars t={t} x={p.px - 317} y={GROUND - 250} />}
          {munchTimes.map((m, i) => <Particles key={i} t={t} at={m} x={p.px + 50} y={headY + 40} n={5} seed={'pc' + i} colors={['#fae196']} spread={[-150, -20]} speed={[200, 500]} grav={1600} life={0.5} size={12} />)}
          <Confetti t={t} at={tVotes + 0.03} x={540} y={700} seed="c1" />
          <Zzz t={t} at={tAsleep + 0.2} x={p.px - 317} y={GROUND - 190} />
        </g>
      );
    }}
  </Short>
);
export const duration = tm.duration;
