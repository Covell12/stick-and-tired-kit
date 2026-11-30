import React from 'react';
import {cues, eback, ein, lerp, REST, RUN_STRIDE, seg, STAND, Timing, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {INK, Stickman} from '../../kit/Stickman';
import {Capitol, GROUND, Newsroom, PressRoom, Street} from '../../kit/backgrounds';
import {BigWord, C, Calendar, Dust, Pill, Pop, slam, SpeechBubble, SpeedLines, Stamp, Txt, Zzz} from '../../kit/props';
import {Outro, SfxCue, Short} from '../../kit/Short';
import timingJson from './timing.json';

// Political story: it reports what was said and done, with dates, and gives no verdict. No real people drawn.
// Every on-screen fact is a row in sources.md (see the `screen` lists in script.json).
const tm = timingJson as Timing;
const q = cues(tm);
const SCALE = 1.55, CAD = 2.2;

// ---------- cues ----------
const tStop = q.w('s1', 'renamed'), tSuper = q.w('s1', 'super'), tS2 = q.s('s2'), tArt2 = q.w('s2', 'artificial'), tFake = q.w('s2', 'fake');
const cutB = q.s('s3') - 0.2, tSept = q.w('s3', 'september'), tSup = q.w('s3', 'superior'), tExt = q.w('s3', 'extreme'), tSupr = q.w('s3', 'supreme');
const tWon = q.w('s4', 'won'), tThree = q.w('s4', 'three'), tSuper2 = q.w('s4', 'super');
const cutC = q.s('s5') - 0.15, tS5 = q.s('s5'), tSigned = q.w('s5', 'signed'), tSI = q.w('s5', 'si'), tAI = q.w('s5', 'ai');
const tS6 = q.s('s6'), tWord = q.w('s6', 'superintelligence'), tMachine = q.w('s6', 'machine'), tSmarter = q.w('s6', 'smarter');
const tS7 = q.s('s7'), tPromo = q.w('s7', 'promotion');
const cutD = q.s('s8') - 0.12, tExec = q.w('s8', 'executive'), tLaw = q.w('s8', 'law'), tArt = q.w('s8', 'artificial');
const tS9 = q.s('s9'), tSec = q.w('s9', 'sec'), tMand = q.w('s9', 'mandatory');
const tS10 = q.s('s10'), tNo = q.w('s10', 'no');
const tLie = q.s('s11'), cutEnd = q.e('s11') + 0.25, tAsleep = cutEnd + 0.25 + 0.38;

// ---------- performance ----------
const P = new Tracks();
P.K(0, {px: 430, face: 1}, 'lin');
act.skid(P, tStop);
P.K(tSuper + 0.2, {...POSE.presentUp}); P.H(tS2 - 0.1);
P.K(tS2 + 0.25, {...REST, ...POSE.neutralFace, ...POSE.think}); P.H(tFake - 0.1);
P.K(Math.min(tFake + 0.2, cutB - 0.1), {...POSE.shrug, ly: 0}); P.H(cutB);
// newsroom: the poll, then the U.N.
P.K(cutB + 0.01, {px: 540, ...STAND, ...REST, ...POSE.neutralFace, face: 0.5}, 'lin');
P.K(tSept + 0.3, {...POSE.presentUp}); P.H(tWon - 0.05);
P.K(tWon + 0.2, {...REST, ...POSE.neutralFace, ...POSE.fingerUp}); P.H(tThree - 0.05);
P.K(tThree + 0.25, {...REST, ...POSE.neutralFace, ...POSE.lookUp, eo: 1.3}); P.H(tSuper2 - 0.05);
P.K(Math.min(tSuper2 + 0.2, cutC - 0.1), {...POSE.shrug, ...POSE.lookCam}); P.H(cutC);
// press room: the order, then the dictionary
P.K(cutC + 0.01, {px: 420, ...STAND, ...REST, ...POSE.neutralFace, face: 0.6}, 'lin');
P.K(tS5 + 0.45, {...POSE.presentUp}); P.H(tSigned - 0.05);
act.hop(P, tSigned + 0.25, 22); P.K(tSigned + 0.5, {...REST, ...POSE.neutralFace, ...POSE.fingerUp, face: 0.3});
P.H(tS6 - 0.05); P.K(tS6 + 0.3, {...REST, ...POSE.neutralFace, ...POSE.think}); P.H(tMachine - 0.05);
P.K(tMachine + 0.25, {...REST, ...POSE.neutralFace, ...POSE.lookUp, eo: 1.4, brow: 1}); P.H(tS7 - 0.05);
P.K(tS7 + 0.25, {...REST, ...POSE.smug}); P.H(cutD - 0.02);
// capitol: what the order covers, then Saturday's two posts
P.K(cutD + 0.01, {px: 330, ...STAND, ...REST, ...POSE.neutralFace, face: 0.5}, 'lin');
P.K(tExec + 0.2, {...POSE.presentUp}); P.H(tLaw - 0.05);
P.K(tLaw + 0.2, {...POSE.shrug, ly: 0}); P.H(tS9 - 0.05);
P.K(tS9 + 0.3, {...REST, ...POSE.neutralFace, ly: -1, face: 0.1}); P.H(tMand - 0.05);
P.K(tMand + 0.15, {...POSE.handOnCheek, ly: -1, brow: 1}); P.H(tS10 - 0.02);
P.K(tS10 + 0.3, {...REST, ...POSE.neutralFace, ly: -1, face: 0.6}); P.H(tNo - 0.05);
P.K(tNo + 0.35, {...POSE.shrug, ...POSE.lookCam}); P.H(tLie - 0.1);
P.K(tLie + 0.2, {...POSE.weary, ...POSE.lookCam}); P.H(cutEnd);
P.K(cutEnd + 0.01, {...STAND, ...POSE.weary, px: 640, face: 0}, 'lin');
act.sleep(P, cutEnd + 0.25, 640);

const RUN_V = RUN_STRIDE * SCALE * CAD;
const scrollAt = (t: number) => (t < tStop ? RUN_V * t : RUN_V * tStop + RUN_V * 0.3 * (seg(t, tStop, tStop + 0.3) - seg(t, tStop, tStop + 0.3) ** 2 / 2));

// ---------- camera, shake, sound ----------
const CAM = new Tracks({z: 1.14, cx: 540, cy: 1030});
CAM.H(tStop - 0.05).K(tStop + 0.35, {z: 1, cy: 960}, 'out');
CAM.H(tSup - 0.02).K(tSup + 0.16, {z: 1.14, cy: 660}, 'out').H(tThree - 0.1).K(tThree + 0.2, {z: 1, cy: 960}, 'io');
CAM.H(tSI - 0.02).K(tSI + 0.16, {z: 1.16, cy: 640}, 'out').H(tS6 - 0.2).K(tS6 + 0.1, {z: 1, cy: 960}, 'io');
CAM.H(tMachine - 0.02).K(tMachine + 0.16, {z: 1.14, cy: 640}, 'out').H(cutD - 0.02).K(cutD, {z: 1, cy: 960}, 'lin');
CAM.H(tLie - 0.05).K(tLie + 0.6, {z: 1.2, cy: 1010}, 'io').H(cutEnd - 0.02).K(cutEnd, {z: 1, cx: 540, cy: 960}, 'lin');
const IMPACTS: [number, number][] = [[tStop, 10], [tSigned + 0.25, 18], [tPromo, 14], [tAsleep, 12]];
const SFX: SfxCue[] = [
  ...Array.from({length: Math.floor(tStop * CAD * 2)}).map((_, i): SfxCue => [i % 2 ? 'step2' : 'step', (i + 0.3) / (CAD * 2), 0.5]),
  ['skid', tStop, 0.4], ['pop', tStop + 0.1], ['pop_hi', tSuper], ['pop_lo', tS2 + 0.3], ['pop', tArt2],
  ['pop', tSept], ['pop_lo', tSup], ['pop', tExt], ['pop_hi', tSupr], ['bell', tWon, 0.3], ['tick', tThree, 0.5], ['pop', tSuper2],
  ['paper', tS5, 0.5], ['stamp', tSigned + 0.25, 0.8], ['pop_lo', tSI], ['pop_hi', tAI],
  ['paper', tS6, 0.4], ['pop', tWord], ['pop_lo', tMachine], ['pop', tSmarter + 0.3], ['stamp', tPromo, 0.7],
  ['pop', tExec], ['pop_lo', tLaw], ['pop_hi', tArt + 0.3], ['pop', tS9 + 0.35], ['pop_lo', tS10 + 0.4], ['huh', tNo + 0.4, 0.2],
  ['slide_down', cutEnd + 0.3, 0.25], ['fall', tAsleep, 0.6], ['pop', cutEnd + 0.15], ['pop_hi', cutEnd + 0.33], ['bell', cutEnd + 0.6, 0.22],
];

const Strike: React.FC<{w: number; p: number; y?: number}> = ({w, p, y = 0}) => (
  <line x1={-w / 2} y1={y + 6} x2={-w / 2 + w * p} y2={y - 6} stroke={C.red} strokeWidth={12} strokeLinecap="round" />
);
const Row: React.FC<{y: number; label: string; win?: number}> = ({y, label, win = 0}) => (
  <g transform={`translate(0 ${y})`}>
    <rect x={-330} y={-40} width={660} height={80} rx={40} fill={win > 0 ? C.green : '#fff'} stroke={INK} strokeWidth={6} />
    <circle cx={-285} cy={0} r={17} fill={win > 0 ? INK : '#fff'} stroke={INK} strokeWidth={5} />
    <Txt x={-245} y={15} size={42} anchor="start" fill={win > 0 ? '#fff' : INK}>{label}</Txt>
  </g>
);
const TICKER = 'A.I. IS NOW S.I.  •  IN FEDERAL DOCUMENTS  •  SINCE SEPT 29';

export const RenameAiEpisode: React.FC = () => (
  <Short tm={tm} voice="rename-ai/vo.wav" cam={CAM} impacts={IMPACTS} cuts={[cutB, cutC, cutD, cutEnd]} sfx={SFX}>
    {(t) => {
      const p = alive(P, t, {runUntil: tStop, cadence: CAD});
      const scene = t < cutB ? 'A' : t < cutC ? 'B' : t < cutD ? 'C' : t < cutEnd ? 'D' : 'END';
      return (
        <g>
          {scene === 'A' && (
            <g>
              <Street t={t} scroll={scrollAt(t)} />
              <SpeedLines t={t} a={0} b={tStop} y0={900} y1={1380} />
              {t < tS2 + 0.1 ? (
                <g>
                  <Pop t={t} at={tSuper + 0.5} x={540} y={100} rot={-2}><Pill text="OFFICIAL SINCE SEPT 29, 2026" size={38} fill="#fff" /></Pop>
                  <Pop t={t} at={tStop + 0.1} x={540} y={320} rot={-3}><g><BigWord size={190} fill={INK}>A.I.</BigWord><Strike w={420} p={seg(t, tSuper - 0.15, tSuper + 0.05)} y={-60} /></g></Pop>
                  <Pop t={t} at={tSuper} x={540} y={520} rot={2}><BigWord size={190} fill={C.blue}>S.I.</BigWord></Pop>
                </g>
              ) : (
                <g>
                  <Pop t={t} at={tS2 + 0.3} out={cutB} x={540} y={170} rot={2}><Pill text={'“ARTIFICIAL INTELLIGENCE”: COINED 1955'} size={36} fill="#fff" /></Pop>
                  <Pop t={t} at={tArt2} out={cutB} x={540} y={370} rot={-3}><BigWord size={130} fill={C.red}>{'“sound fake”'}</BigWord></Pop>
                  <Pop t={t} at={tArt2 + 0.3} out={cutB} x={540} y={470} rot={-3}><Pill text="President Trump, U.N., Sept 22" size={34} /></Pop>
                </g>
              )}
            </g>
          )}
          {scene === 'B' && (
            <g>
              <Newsroom t={t} ticker={TICKER}>
                {t < tThree ? (
                  <g>
                    <Txt x={540} y={264} size={34} fill={C.grey}>TRUTH SOCIAL POLL · SEPT 19</Txt>
                    <Pop t={t} at={tSup} x={540} y={385} d={0.25}><Row y={0} label="Superior Intelligence" win={t >= tWon ? 1 : 0} /></Pop>
                    <Pop t={t} at={tExt} x={540} y={475} d={0.25}><Row y={0} label="Extreme Intelligence" /></Pop>
                    <Pop t={t} at={tSupr} x={540} y={565} d={0.25}><Row y={0} label="Supreme Intelligence" /></Pop>
                    {t >= tWon && (() => { const k = slam(t, tWon + 0.05); return <g transform={`translate(810 372) rotate(10) scale(${k.s * 0.42})`} opacity={k.o}><rect x={-190} y={-85} width={380} height={160} fill="#fff" opacity={0.92} /><Stamp text="WON" color={C.green} size={110} /></g>; })()}
                    <Txt x={540} y={306} size={28} weight={500} fill={INK} opacity={seg(t, tSept + 0.5, tSept + 0.9)}>{'old name: “inaccurate, and very ineloquent”'}</Txt>
                  </g>
                ) : (
                  <g>
                    <Txt x={540} y={272} size={34} fill={C.grey}>U.N. GENERAL ASSEMBLY · SEPT 22</Txt>
                    <Pop t={t} at={tSuper2} x={540} y={470} d={0.3}><BigWord size={170} fill={C.blue}>SUPER</BigWord></Pop>
                    <Pop t={t} at={tSuper2 + 0.12} x={540} y={580} d={0.3}><BigWord size={84} fill={INK}>INTELLIGENCE</BigWord></Pop>
                    <Txt x={540} y={316} size={30} weight={500} fill={INK}>the poll winner was Superior Intelligence</Txt>
                  </g>
                )}
              </Newsroom>
              <Pop t={t} at={tSept} x={160} y={950} rot={-5 + 1.5 * Math.sin(t * 2)}><g transform="scale(0.8)"><Calendar month="SEP" day={t < tThree + 0.1 ? '19' : '22'} flip={Math.abs(1 - 2 * seg(t, tThree - 0.05, tThree + 0.25))} /></g></Pop>
            </g>
          )}
          {scene === 'C' && (
            <g>
              <PressRoom t={t} podiumX={870}>
                {t < tS6 + 0.25 ? (
                  <g transform={`translate(${lerp(1000, 0, eback(seg(t, tS5, tS5 + 0.45))) - ein(seg(t, tS6 - 0.1, tS6 + 0.25)) * 1100} 0)`}>
                    <rect x={150} y={240} width={780} height={490} rx={10} fill="#fff" stroke={INK} strokeWidth={6} />
                    <Txt x={420} y={312} size={54}>EXECUTIVE ORDER</Txt>
                    <Txt x={470} y={356} size={27} weight={500} fill={INK}>{'“Inaugurating The Era Of Super Intelligence”'}</Txt>
                    <line x1={200} y1={382} x2={880} y2={382} stroke={INK} strokeWidth={5} />
                    <g transform="translate(400 440)" opacity={seg(t, tSigned + 0.5, tSigned + 0.8)}><Txt size={40} fill={C.grey}>Artificial Intelligence</Txt><Strike w={450} p={seg(t, tSI - 0.2, tSI)} y={-14} /></g>
                    <Pop t={t} at={tSI} x={400} y={500} d={0.25}><Txt size={46} fill={C.blue}>Super Intelligence</Txt></Pop>
                    <g transform="translate(790 455)" opacity={seg(t, tSigned + 0.5, tSigned + 0.8)}><Txt size={64} fill={C.grey}>AI</Txt><Strike w={110} p={seg(t, tAI - 0.2, tAI)} y={-22} /></g>
                    <Pop t={t} at={tAI} x={790} y={530} d={0.25}><Txt size={72} fill={C.blue}>SI</Txt></Pop>
                    <Txt x={700} y={598} size={30} weight={600} fill={INK} opacity={seg(t, tAI + 0.3, tAI + 0.6)}>same day: 6 tech executives</Txt>
                    <Txt x={700} y={634} size={30} weight={600} fill={INK} opacity={seg(t, tAI + 0.3, tAI + 0.6)}>signed an accord at lunch</Txt>
                    {t >= tSigned + 0.12 && (() => { const k = slam(t, tSigned + 0.25); return <g transform={`translate(822 296) rotate(8) scale(${k.s * 0.36})`} opacity={k.o}><rect x={-240} y={-90} width={480} height={170} fill="#fff" opacity={0.9} /><Stamp text="SIGNED" color={C.green} size={104} /></g>; })()}
                  </g>
                ) : (
                  <g>
                    <rect x={150} y={240} width={780} height={420} rx={10} fill="#fff" stroke={INK} strokeWidth={6} opacity={seg(t, tS6 + 0.25, tS6 + 0.4)} />
                    <Pop t={t} at={tWord} x={540} y={318} d={0.3}><Txt size={62}>superintelligence</Txt></Pop>
                    <Txt x={540} y={362} size={27} weight={500} fill={C.grey} opacity={seg(t, tWord + 0.2, tWord + 0.5)}>noun · already a research term</Txt>
                    <Pop t={t} at={tMachine} x={540} y={440} d={0.3}><Txt size={38}>{'“much smarter than the best'}</Txt></Pop>
                    <Pop t={t} at={tMachine + 0.1} x={540} y={488} d={0.3}><Txt size={38}>{'human brains”'}</Txt></Pop>
                    <Txt x={540} y={528} size={27} weight={500} fill={C.grey} opacity={seg(t, tMachine + 0.3, tMachine + 0.6)}>{'— Nick Bostrom, 1998'}</Txt>
                    <Pop t={t} at={tSmarter + 0.3} out={tS7 + 0.1} x={540} y={598} rot={-1}><Pill text={'Google DeepMind, 2023: “not yet achieved”'} size={29} /></Pop>
                    {t >= tS7 + 0.1 && (
                      <g>
                        <Pop t={t} at={tS7 + 0.15} x={600} y={598} rot={-1}><Pill text="autocomplete" size={44} fill="#fff" /></Pop>
                        {t >= tPromo - 0.13 && (() => { const k = slam(t, tPromo); return <g transform={`translate(700 500) rotate(-8) scale(${k.s * 0.6})`} opacity={k.o}><rect x={-330} y={-90} width={660} height={170} fill="#fff" opacity={0.92} /><Stamp text="PROMOTED" color={C.green} size={104} /></g>; })()}
                      </g>
                    )}
                  </g>
                )}
              </PressRoom>
              <Pop t={t} at={cutC} out={tS6} x={165} y={940} rot={-5 + 1.5 * Math.sin(t * 2)} d={0.01}><g transform="scale(0.8)"><Calendar month="SEP" day="29" /></g></Pop>
            </g>
          )}
          {scene === 'D' && (
            <g>
              <Capitol t={t} />
              {t < tS9 ? (
                <g>
                  <rect x={110} y={205} width={860} height={300} rx={14} fill="#fff" stroke={INK} strokeWidth={6} opacity={seg(t, tExec - 0.1, tExec + 0.1)} />
                  <Txt x={540} y={262} size={32} fill={C.grey} opacity={seg(t, tExec - 0.1, tExec + 0.1)}>THE ORDER COVERS</Txt>
                  <Pop t={t} at={tExec} x={540} y={322} d={0.25}><Txt size={60}>EXECUTIVE BRANCH ONLY</Txt></Pop>
                  <Txt x={540} y={400} size={32} fill={C.grey} opacity={seg(t, tLaw - 0.1, tLaw + 0.1)}>THE LAW STILL SAYS</Txt>
                  <Pop t={t} at={tArt} x={540} y={462} d={0.25}><Txt size={62} fill={C.red}>{'“ARTIFICIAL”'}</Txt></Pop>
                  <Pop t={t} at={tLaw + 0.2} x={540} y={130} rot={-1}><Pill text="POLL: 68% BACK AN AI SLOWDOWN BILL" size={32} fill="#fff" /></Pop>
                  <Pop t={t} at={tArt + 0.3} x={590} y={570} rot={1}><Pill text="60 DAYS TO PROPOSE A LEGAL DEFINITION" size={30} /></Pop>
                </g>
              ) : (
                <g>
                  <Pop t={t} at={tSec} x={335} y={185} rot={-2}><Pill text="SEC CHAIR: PAUL ATKINS" size={32} fill="#fff" /></Pop>
                  <Pop t={t} at={tS9 + 0.35} x={335} y={375} rot={-3}>
                    <SpeechBubble w={440} h={250} side={-1}><Txt y={-36} size={34}>{'“will soon be making'}</Txt><Txt y={12} size={34}>{'that term mandatory”'}</Txt><Txt y={76} size={25} weight={500} fill={C.grey}>President Trump, Nov 28</Txt></SpeechBubble>
                  </Pop>
                  <Pop t={t} at={tS10 + 0.4} x={745} y={620} rot={3}>
                    <SpeechBubble w={440} h={280} side={1}><Txt y={-62} size={33}>{'“no government agency'}</Txt><Txt y={-18} size={33}>can make any name</Txt><Txt y={26} size={33} fill={C.red}>{'for it mandatory”'}</Txt><Txt y={90} size={25} weight={500} fill={C.grey}>Brit Hume, Fox News, Nov 28</Txt></SpeechBubble>
                  </Pop>
                </g>
              )}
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
