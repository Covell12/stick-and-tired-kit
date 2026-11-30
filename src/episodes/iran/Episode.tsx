import React from 'react';
import {cues, eback, ein, lerp, REST, RUN_STRIDE, seg, STAND, Timing, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {INK, Stickman} from '../../kit/Stickman';
import {GROUND, Newsroom, PressRoom, Street} from '../../kit/backgrounds';
import {BigWord, C, Calendar, Dust, LineChart, Pill, Pop, slam, SpeechBubble, SpeedLines, Stamp, Txt, Zzz} from '../../kit/props';
import {Outro, SfxCue, Short} from '../../kit/Short';
import timingJson from './timing.json';

// Subject is an active war. The episode is about official statements only: no jokes about casualties,
// no celebration effects, no drawings of real people. See sources.md.
const tm = timingJson as Timing;
const q = cues(tm);
const SCALE = 1.55, CAD = 2.2;

// ---------- cues ----------
const tStop = q.w('s1', 'nine'), tBoth = q.w('s1', 'both'), tWon = q.w('s1', 'won'), tFeb = q.w('s2', 'february');
const cutB = q.s('s3') - 0.2, tCease = q.w('s3', 'ceasefire'), tTwo = q.w('s3', 'two');
const tS4 = q.s('s4'), tExt = q.w('s4', 'extended'), tIndef = q.w('s4', 'indefinitely');
const tS5 = q.s('s5'), tLife = q.w('s5', 'massive');
const cutC = q.s('s6') - 0.2, tSigned = q.w('s6', 'signed');
const tS7 = q.s('s7'), tOver = q.w('s7', 'ended');
const tS8 = q.s('s8'), tVictory = q.w('s8', 'victory'), tS9 = q.s('s9'), tDefeated = q.w('s9', 'defeated');
const cutE = q.s('s10') - 0.2, tWinners = q.w('s10', 'two'), tOne = q.w('s10', 'one'), tS11 = q.s('s11');
const tLie = q.s('s12'), cutEnd = q.e('s12') + 0.25, tAsleep = cutEnd + 0.25 + 0.38;

// ---------- performance (restrained: this is not a celebration) ----------
const P = new Tracks();
P.K(0, {px: 430, face: 1}, 'lin');
act.skid(P, tStop);
P.K(tBoth + 0.2, {...POSE.presentUp}); P.H(tWon - 0.1);
P.K(tWon + 0.2, {...POSE.shrug, ly: 0}); P.H(tFeb - 0.15);
P.K(tFeb + 0.2, {...REST, ...POSE.neutralFace, ...POSE.pointRight}); P.H(cutB);
// newsroom: the two-week ceasefire
P.K(cutB + 0.01, {px: 540, ...STAND, ...REST, ...POSE.neutralFace, face: 0.5}, 'lin');
P.K(tCease + 0.2, {...POSE.presentUp}); P.H(tTwo - 0.1); act.nod(P, tTwo, 1);
P.K(tS4 + 0.25, {...POSE.think}); P.H(tExt - 0.05);
P.K(tExt + 0.2, {...REST, ...POSE.lookUp, eo: 1.5, brow: 1}); P.H(tIndef - 0.02);
act.scratch(P, tIndef, 0.8);
P.H(tS5 - 0.05); P.K(tS5 + 0.25, {...REST, ...POSE.neutralFace, ...POSE.presentUp}); P.H(tLife - 0.1);
P.K(tLife + 0.15, {...POSE.handOnCheek, b1: 0.3, b2: 0.15, ly: -1, brow: 1}); P.H(Math.min(q.e('s5') + 0.05, cutC - 0.05));
// press room: the memo, then the end of the ceasefire
P.K(cutC + 0.01, {px: 420, ...STAND, ...REST, ...POSE.neutralFace, face: 0.6}, 'lin');
P.K(q.s('s6') + 0.5, {...POSE.presentUp}); P.H(tSigned - 0.05);
act.hop(P, tSigned + 0.25, 22); P.K(tSigned + 0.45, {...POSE.fingerUp, smile: 1.6, eo: 1.2, face: 0.3});
P.H(tS7 - 0.05); P.K(tS7 + 0.25, {...REST, ...POSE.neutralFace, ...POSE.lookUp, eo: 1.3}); P.H(tOver - 0.05);
P.K(tOver + 0.18, {...POSE.facepalm, ly: 0}); P.H(tS8 - 0.1);
// two claims
P.K(tS8 + 0.2, {...REST, ...POSE.neutralFace, ly: -1, face: -0.3, tilt: -0.1}); P.H(tVictory - 0.05);
P.K(tVictory + 0.2, {a1: -2.5, a2: -3.0, b1: 0.3, b2: 0.15, face: -0.4}); P.H(tS9 - 0.05);
P.K(tS9 + 0.3, {a1: -0.3, a2: -0.15, b1: 2.5, b2: 3.0, face: 0.6}); P.H(tDefeated - 0.1);
P.K(Math.min(tDefeated + 0.25, cutE - 0.1), {...POSE.shrug, ...POSE.lookCam}); P.H(cutE);
// scoreboard, then the plain line
P.K(cutE + 0.01, {px: 540, ...STAND, ...REST, ...POSE.neutralFace, face: 0.5}, 'lin');
P.K(tWinners + 0.15, {...POSE.presentUp}); P.H(tOne - 0.1);
P.K(tOne + 0.2, {...POSE.shrug, ly: 0}); P.H(tS11 - 0.05);
P.K(tS11 + 0.3, {...REST, ...POSE.neutralFace, ...POSE.lookCam, smile: 0.1, tilt: 0, lean: 0}); P.H(tLie - 0.1);
P.K(tLie + 0.2, {...POSE.weary, ...POSE.lookCam}); P.H(cutEnd);
P.K(cutEnd + 0.01, {...STAND, ...POSE.weary, px: 640, face: 0}, 'lin');
act.sleep(P, cutEnd + 0.25, 640);

const RUN_V = RUN_STRIDE * SCALE * CAD;
const scrollAt = (t: number) => (t < tStop ? RUN_V * t : RUN_V * tStop + RUN_V * 0.3 * (seg(t, tStop, tStop + 0.3) - seg(t, tStop, tStop + 0.3) ** 2 / 2));

// ---------- camera, shake, sound ----------
const CAM = new Tracks({z: 1.14, cx: 540, cy: 1030});
CAM.H(tStop - 0.05).K(tStop + 0.35, {z: 1, cy: 960}, 'out');
CAM.H(tCease - 0.02).K(tCease + 0.16, {z: 1.16, cy: 640}, 'out').H(tS4 - 0.1).K(tS4 + 0.2, {z: 1, cy: 960}, 'io');
CAM.H(tLife - 0.02).K(tLife + 0.16, {z: 1.2, cy: 620}, 'out').H(cutC - 0.02).K(cutC, {z: 1, cy: 960}, 'lin');
CAM.H(tOver - 0.02).K(tOver + 0.16, {z: 1.2, cy: 620}, 'out').H(tS8 - 0.2).K(tS8 + 0.1, {z: 1, cy: 960}, 'io');
CAM.H(tS11 - 0.05).K(tS11 + 1.0, {z: 1.28, cy: 1010}, 'io').H(cutEnd - 0.02).K(cutEnd, {z: 1, cx: 540, cy: 960}, 'lin');
const IMPACTS: [number, number][] = [[tStop, 10], [tSigned + 0.25, 16], [tOver, 26], [tAsleep, 12]];
const SFX: SfxCue[] = [
  ...Array.from({length: Math.floor(tStop * CAD * 2)}).map((_, i): SfxCue => [i % 2 ? 'step2' : 'step', (i + 0.3) / (CAD * 2), 0.5]),
  ['skid', tStop, 0.4], ['pop', tStop + 0.1], ['pop_hi', tBoth], ['pop_lo', tWon], ['pop', tFeb],
  ['pop', tCease], ['pop_hi', tTwo], ['tick', tS4 + 0.1, 0.5], ['pop_lo', tExt], ['pop', tIndef],
  ['tick', tS5 + 0.1, 0.5], ['pop', tLife],
  ['paper', q.s('s6'), 0.5], ['stamp', tSigned + 0.25, 0.7], ['tick', tS7 + 0.1, 0.5], ['stamp', tOver, 0.9],
  ['paper', tS8 - 0.1, 0.4], ['pop', tS8 + 0.35], ['pop_lo', tS9 + 0.4], ['huh', tDefeated + 0.3, 0.2],
  ['pop', tWinners], ['pop_lo', tOne],
  ['slide_down', cutEnd + 0.3, 0.25], ['fall', tAsleep, 0.6], ['pop', cutEnd + 0.15], ['pop_hi', cutEnd + 0.33], ['bell', cutEnd + 0.6, 0.22],
];

const Sign: React.FC<{x: number; y: number; p: number; label: string}> = ({x, y, p, label}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-110 0 q14 -44 28 0 t28 0 t28 0 t28 -6 t30 6 t34 -14" fill="none" stroke={C.blue} strokeWidth={7} strokeLinecap="round" strokeDasharray={320} strokeDashoffset={320 * (1 - p)} />
    <line x1={-130} y1={16} x2={130} y2={16} stroke={INK} strokeWidth={4} />
    <Txt y={50} size={28} weight={500} fill={C.grey}>{label}</Txt>
  </g>
);

export const IranEpisode: React.FC = () => (
  <Short tm={tm} voice="iran/vo.wav" cam={CAM} impacts={IMPACTS} cuts={[cutB, cutC, cutE, cutEnd]} sfx={SFX}>
    {(t) => {
      const p = alive(P, t, {runUntil: tStop, cadence: CAD});
      const scene = t < cutB ? 'A' : t < cutC ? 'B' : t < cutE ? 'C' : t < cutEnd ? 'E' : 'END';
      const calB = t < tS4 + 0.1 ? ['APR', '8'] : t < tS5 + 0.1 ? ['APR', '21'] : ['MAY', '11'];
      const flipB = t < tS5 ? Math.abs(1 - 2 * seg(t, tS4 - 0.05, tS4 + 0.25)) : Math.abs(1 - 2 * seg(t, tS5 - 0.05, tS5 + 0.25));
      const calC = t < tS7 + 0.1 ? ['JUN', '17'] : ['JUL', '8'];
      return (
        <g>
          {scene === 'A' && (
            <g>
              <Street t={t} scroll={scrollAt(t)} />
              <SpeedLines t={t} a={0} b={tStop} y0={900} y1={1380} />
              <Pop t={t} at={tStop + 0.1} out={cutB} x={540} y={230} rot={-3}><BigWord size={130} fill={INK}>9 MONTHS</BigWord></Pop>
              <Pop t={t} at={tBoth} out={cutB} x={540} y={372} rot={2}><Pill text="BOTH SIDES SAY:" size={52} fill="#fff" /></Pop>
              <Pop t={t} at={tWon} out={cutB} x={540} y={560} rot={-2}><BigWord size={150} fill={C.red}>WE WON</BigWord></Pop>
              <Pop t={t} at={tFeb} out={cutB} x={850} y={800} rot={6}><g transform="scale(0.8)"><Calendar month="FEB" day="28" /></g></Pop>
            </g>
          )}
          {scene === 'B' && (
            <g>
              <Newsroom t={t} ticker={'IRAN WAR  •  MONTH NINE  •  TALKS STALLED'}>
                {t < tS5 ? (
                  <g>
                    <Txt x={540} y={282} size={38} fill={C.grey}>IRAN WAR · APRIL</Txt>
                    <Pop t={t} at={tCease} x={540} y={410} d={0.3}><BigWord size={118} fill={C.green}>CEASEFIRE</BigWord></Pop>
                    <Pop t={t} at={tTwo} x={540} y={540} rot={-2}><g><Pill text="FOR 2 WEEKS" size={58} />{t >= tExt && <line x1={-220 * seg(t, tExt, tExt + 0.2)} y1={-4} x2={220 * seg(t, tExt, tExt + 0.2)} y2={-10} stroke={C.red} strokeWidth={12} strokeLinecap="round" />}</g></Pop>
                    <Pop t={t} at={tIndef} x={540} y={650} rot={2}><Pill text="INDEFINITELY" size={58} fill="#fff" /></Pop>
                  </g>
                ) : (
                  <g>
                    <Txt x={540} y={258} size={34} fill={C.grey}>CEASEFIRE STATUS</Txt>
                    <g transform="translate(540 340)"><LineChart w={640} h={130} color={C.red} progress={seg(t, tS5 + 0.1, tLife + 0.9)} values={[0.5, 0.5, 0.95, 0.05, 0.5, 0.5, 0.8, 0.2, 0.5, 0.5, 0.62, 0.4, 0.5, 0.5, 0.5, 0.5, 0.5]} /></g>
                    <Pop t={t} at={tLife} x={540} y={520} rot={-2}><Txt size={82}>{'“on massive'}</Txt></Pop>
                    <Pop t={t} at={tLife + 0.3} x={540} y={610} rot={-2}><Txt size={82} fill={C.red}>{'life support”'}</Txt></Pop>
                    <Txt x={540} y={680} size={32} weight={500} fill={C.grey} opacity={seg(t, tLife + 0.4, tLife + 0.8)}>{'— President Trump on the ceasefire, May 11'}</Txt>
                  </g>
                )}
              </Newsroom>
              <Pop t={t} at={q.s('s3')} x={160} y={950} rot={-5 + 1.5 * Math.sin(t * 2)}><g transform="scale(0.8)"><Calendar month={calB[0]} day={calB[1]} flip={flipB} /></g></Pop>
            </g>
          )}
          {scene === 'C' && (
            <g>
              <PressRoom t={t} podiumX={870}>
                <g transform={`translate(${lerp(1000, 0, eback(seg(t, q.s('s6'), q.s('s6') + 0.45))) - ein(seg(t, tS8 - 0.15, tS8 + 0.2)) * 1100} 0)`}>
                  <rect x={150} y={240} width={780} height={490} rx={10} fill="#fff" stroke={INK} strokeWidth={6} />
                  <Txt x={480} y={315} size={64}>MEMORANDUM</Txt>
                  <Txt x={480} y={362} size={32} weight={500} fill={C.grey}>to end the war · signed June 17</Txt>
                  <line x1={220} y1={388} x2={860} y2={388} stroke={INK} strokeWidth={5} />
                  <Sign x={340} y={480} p={seg(t, tSigned, tSigned + 0.3)} label="President, United States" />
                  <Sign x={740} y={480} p={seg(t, tSigned + 0.12, tSigned + 0.42)} label="President, Iran" />
                  {t >= tSigned + 0.12 && (() => { const k = slam(t, tSigned + 0.25); return <g transform={`translate(812 290) rotate(8) scale(${k.s * 0.46})`} opacity={k.o}><rect x={-240} y={-90} width={480} height={170} fill="#fff" opacity={0.9} /><Stamp text="SIGNED" color={C.green} size={104} /></g>; })()}
                  {t >= tOver - 0.13 && (() => { const k = slam(t, tOver); return <g transform={`translate(540 440) rotate(-10) scale(${k.s})`} opacity={k.o}><rect x={-250} y={-125} width={500} height={235} fill="#fff" opacity={0.9} /><Stamp text="OVER" color={C.red} size={150} /></g>; })()}
                  <rect x={170} y={560} width={740} height={84} fill="#fff" opacity={0.92 * seg(t, tOver + 0.3, tOver + 0.6)} />
                  <Txt x={540} y={596} size={36} fill={INK} opacity={seg(t, tOver + 0.3, tOver + 0.6)}>{'\u201CAs far as I\u2019m concerned, it\u2019s over\u201D'}</Txt>
                  <Txt x={540} y={630} size={27} weight={500} fill={C.grey} opacity={seg(t, tOver + 0.3, tOver + 0.6)}>{'\u2014 President Trump, July 8'}</Txt>
                </g>
                {t >= tS8 && (
                  <g>
                    <Pop t={t} at={tS8 + 0.35} x={335} y={375} rot={-3}>
                      <SpeechBubble w={430} h={250} side={-1}><Txt y={-36} size={52}>{'“whenever I'}</Txt><Txt y={26} size={52}>{'want it to be”'}</Txt><Txt y={84} size={26} weight={500} fill={C.grey}>Trump on victory, Nov 26</Txt></SpeechBubble>
                    </Pop>
                    <Pop t={t} at={tS9 + 0.4} x={745} y={610} rot={3}>
                      <SpeechBubble w={430} h={250} side={1}><Txt y={-36} size={52}>the U.S. has</Txt><Txt y={26} size={52} fill={C.red}>been defeated</Txt><Txt y={84} size={26} weight={500} fill={C.grey}>{'Revolutionary Guard, Nov 29'}</Txt></SpeechBubble>
                    </Pop>
                  </g>
                )}
              </PressRoom>
              <Pop t={t} at={cutC} out={tS8 - 0.1} x={165} y={940} rot={-5 + 1.5 * Math.sin(t * 2)} d={0.01}><g transform="scale(0.8)"><Calendar month={calC[0]} day={calC[1]} flip={Math.abs(1 - 2 * seg(t, tS7 - 0.05, tS7 + 0.25))} /></g></Pop>
            </g>
          )}
          {scene === 'E' && (
            <g>
              <Newsroom t={t} ticker={'IRAN WAR  •  MONTH NINE  •  TALKS STALLED'}>
                <Txt x={540} y={310} size={50} fill={C.grey}>SCOREBOARD</Txt>
                <line x1={200} y1={340} x2={880} y2={340} stroke={INK} strokeWidth={5} />
                <Txt x={210} y={450} size={74} anchor="start">WINNERS</Txt>
                <Pop t={t} at={tWinners} x={820} y={450} d={0.3}><Txt size={120} fill={C.green}>2</Txt></Pop>
                <Txt x={210} y={600} size={62} anchor="start">WARS STILL GOING</Txt>
                <Pop t={t} at={tOne} x={850} y={604} d={0.3}><Txt size={120} fill={C.red}>1</Txt></Pop>
              </Newsroom>
            </g>
          )}
          {scene === 'END' && <Outro t={t} at={cutEnd} />}

          <Dust t={t} at={tStop} x={p.px + 120} y={GROUND} dir={-1} />
          <Dust t={t} at={tAsleep} x={330} y={GROUND} /><Dust t={t} at={tAsleep} x={700} y={GROUND} dir={-1} />
          <Stickman p={p} t={t} ground={GROUND} scale={SCALE} mouth={q.mouth(t)} />
          <Zzz t={t} at={tAsleep + 0.2} x={p.px - 317} y={GROUND - 190} />
        </g>
      );
    }}
  </Short>
);
export const duration = tm.duration;
