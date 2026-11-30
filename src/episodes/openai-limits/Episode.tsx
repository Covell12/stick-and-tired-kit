import React from 'react';
import {cues, REST, RUN_STRIDE, seg, STAND, Timing, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {INK, Stickman} from '../../kit/Stickman';
import {Boardroom, GROUND, Mono, Newsroom, ServerRoom, Street} from '../../kit/backgrounds';
import {BigWord, C, Calendar, Dust, Pill, Pop, SpeedLines, Txt, Zzz} from '../../kit/props';
import {Outro, SfxCue, Short} from '../../kit/Short';
import timingJson from './timing.json';

// Look for this episode (owner, Nov 29): every set in black and white (<Mono>), with the facts, props and the host in colour.
// So the screen content is drawn AFTER each set, outside the Mono wrapper, at the set's content-area coordinates.
// New set made for this episode: ServerRoom. Every on-screen fact is a row in sources.md.
const tm = timingJson as Timing;
const q = cues(tm);
const SCALE = 1.55, CAD = 2.2;

// ---------- cues ----------
const tStop = q.w('s1', 'fixed'), tBug = q.w('s1', 'bug'), tFix2 = q.w('s1', 'fix'), tChat = q.w('s1', 'chatgpt'), tForty = q.w('s1', 'forty');
const cutB = q.s('s2') - 0.2, tNew = q.w('s2', 'new'), tAstra = q.w('s2', 'astra'), tSol = q.w('s2', 'sol'), tLaunched = q.w('s2', 'launched');
const tS3 = q.s('s3'), tNine = q.w('s3', 'nine'), tMistake = q.w('s3', 'mistake'), tUnder = q.w('s3', 'undercounted');
const cutC = q.s('s4') - 0.2, tThu = q.s('s4'), tEng = q.w('s4', 'engineer'), tPosted = q.w('s4', 'posted');
const tS5 = q.s('s5'), tForty5 = q.w('s5', 'forty'), tTF = q.w('s5', 'twentyfive'), tSol5 = q.w('s5', 'sol');
const tS6 = q.s('s6');
const cutD = q.s('s7') - 0.15, tBilled = q.w('s7', 'billed');
const tS8 = q.s('s8'), tReset = q.w('s8', 'reset'), tCant = q.w('s8', 'cant'), tPhone = q.w('s8', 'phone');
const tS9 = q.s('s9'), tStill = q.w('s9', 'still');
const tS10 = q.s('s10'), tDec = q.w('s10', 'december'), tCodex = q.w('s10', 'codex'), tOne = q.w('s10', 'one');
const tLie = q.s('s11'), cutEnd = q.e('s11') + 0.25, tAsleep = cutEnd + 0.25 + 0.38;

// ---------- performance ----------
const P = new Tracks();
P.K(0, {px: 430, face: 1}, 'lin');
act.skid(P, tStop);
P.K(tFix2 + 0.1, {...POSE.presentUp}); P.H(tForty - 0.05);
P.K(tForty + 0.2, {...POSE.handOnCheek, ly: -1, brow: 1, eo: 1.5}); P.H(cutB);
// server room: the launch, then nine days of a meter reading low
P.K(cutB + 0.01, {px: 540, ...STAND, ...REST, ...POSE.neutralFace, face: 0.5}, 'lin');
P.K(tAstra + 0.2, {...POSE.presentUp}); P.H(tLaunched - 0.05);
P.K(tLaunched + 0.25, {...REST, ...POSE.neutralFace, ...POSE.fingerUp}); P.H(tS3 - 0.05);
P.K(tS3 + 0.3, {...REST, ...POSE.neutralFace, ...POSE.think}); P.H(tUnder - 0.05);
P.K(tUnder + 0.25, {...REST, ...POSE.neutralFace, ...POSE.lookUp, eo: 1.4, brow: 1}); P.H(cutC);
// newsroom: the post, the numbers, the aside
P.K(cutC + 0.01, {px: 540, ...STAND, ...REST, ...POSE.neutralFace, face: 0.5}, 'lin');
P.K(tEng + 0.2, {...POSE.presentUp}); P.H(tS5 - 0.05);
P.K(tForty5 + 0.15, {...POSE.handOnCheek, ly: -1, brow: 1}); P.H(tTF - 0.05);
P.K(tTF + 0.2, {...POSE.shrug, ly: 0}); P.H(tS6 - 0.05);
P.K(tS6 + 0.3, {...REST, ...POSE.armsCrossed, ...POSE.lookCam}); P.H(cutD - 0.02);
// boardroom: the fine print, then December
P.K(cutD + 0.01, {px: 540, ...STAND, ...REST, ...POSE.neutralFace, face: 0.5}, 'lin');
P.K(tBilled + 0.2, {...POSE.presentUp}); P.H(tS8 - 0.02);
P.K(tReset + 0.15, {...REST, ...POSE.neutralFace, ...POSE.fingerUp, smile: 1.4}); P.H(tCant - 0.05);
P.K(tPhone + 0.1, {...POSE.facepalm, ly: 0}); P.H(tS9 - 0.05);
P.K(tS9 + 0.4, {...REST, ...POSE.neutralFace, ...POSE.shrug}); P.H(tS10 - 0.05);
P.K(tDec + 0.3, {...REST, ...POSE.neutralFace, ...POSE.lookUp}); P.H(tOne - 0.05);
P.K(tOne + 0.25, {...POSE.shrug, ...POSE.lookCam}); P.H(tLie - 0.1);
P.K(tLie + 0.2, {...POSE.weary, ...POSE.lookCam}); P.H(cutEnd);
P.K(cutEnd + 0.01, {...STAND, ...POSE.weary, px: 640, face: 0}, 'lin');
act.sleep(P, cutEnd + 0.25, 640);

const RUN_V = RUN_STRIDE * SCALE * CAD;
const scrollAt = (t: number) => (t < tStop ? RUN_V * t : RUN_V * tStop + RUN_V * 0.3 * (seg(t, tStop, tStop + 0.3) - seg(t, tStop, tStop + 0.3) ** 2 / 2));

// ---------- camera, shake, sound ----------
const CAM = new Tracks({z: 1.14, cx: 540, cy: 1030});
CAM.H(tStop - 0.05).K(tStop + 0.35, {z: 1, cy: 960}, 'out');
CAM.H(tForty - 0.02).K(tForty + 0.16, {z: 1.12, cy: 760}, 'out').H(cutB - 0.02).K(cutB, {z: 1, cy: 960}, 'lin');
CAM.H(tUnder - 0.02).K(tUnder + 0.16, {z: 1.14, cy: 660}, 'out').H(cutC - 0.02).K(cutC, {z: 1, cy: 960}, 'lin');
CAM.H(tForty5 - 0.02).K(tForty5 + 0.16, {z: 1.14, cy: 660}, 'out').H(tS6 - 0.2).K(tS6 + 0.1, {z: 1, cy: 960}, 'io');
CAM.H(tLie - 0.05).K(tLie + 0.6, {z: 1.2, cy: 1010}, 'io').H(cutEnd - 0.02).K(cutEnd, {z: 1, cx: 540, cy: 960}, 'lin');
const IMPACTS: [number, number][] = [[tStop, 10], [tForty, 22], [tForty5, 16], [tPhone, 14], [tAsleep, 12]];
const SFX: SfxCue[] = [
  ...Array.from({length: Math.floor(tStop * CAD * 2)}).map((_, i): SfxCue => [i % 2 ? 'step2' : 'step', (i + 0.3) / (CAD * 2), 0.5]),
  ['skid', tStop, 0.4], ['bell', tBug, 0.3], ['pop', tChat], ['thud', tForty, 0.6],
  ['pop', tNew], ['pop_hi', tAstra], ['pop_lo', tSol], ['tick', tLaunched, 0.5], ['pop', tNine], ['slide_down', tMistake, 0.25], ['pop_lo', tUnder],
  ['paper', tThu, 0.5], ['pop', tEng], ['pop_lo', tPosted], ['thud', tForty5, 0.5], ['pop', tTF], ['huh', tS6 + 0.3, 0.2],
  ['pop_hi', tBilled], ['bell', tReset, 0.3], ['thud', tPhone, 0.5], ['pop', tStill], ['paper', tS10, 0.4], ['pop', tDec], ['pop_lo', tOne],
  ['slide_down', cutEnd + 0.3, 0.25], ['fall', tAsleep, 0.6], ['pop', cutEnd + 0.15], ['pop_hi', cutEnd + 0.33], ['bell', cutEnd + 0.6, 0.22],
];

const Bar: React.FC<{y: number; p: number; color: string; label: string}> = ({y, p, color, label}) => (
  <g transform={`translate(200 ${y})`}>
    <Txt x={0} y={-14} size={28} anchor="start" fill={INK}>{label}</Txt>
    <rect width={680} height={50} rx={25} fill="#fff" stroke={INK} strokeWidth={6} />
    <rect x={5} y={5} width={Math.max(40, 670 * p)} height={40} rx={20} fill={color} />
  </g>
);
const Tick: React.FC<{ok: boolean}> = ({ok}) => (
  <g><circle r={22} fill={ok ? C.green : C.red} stroke={INK} strokeWidth={5} />
    <path d={ok ? 'M-10 1 L-3 9 L11 -8' : 'M-8 -8 L8 8 M8 -8 L-8 8'} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></g>
);
const Item: React.FC<{t: number; at: number; y: number; ok: boolean; text: string; sub?: string; color?: string}> = ({t, at, y, ok, text, sub, color = INK}) => (
  <g opacity={seg(t, at - 0.05, at + 0.12)} transform={`translate(${-40 * (1 - seg(t, at - 0.05, at + 0.18))} 0)`}>
    <g transform={`translate(205 ${y - 14})`}><Tick ok={ok} /></g>
    <Txt x={248} y={y} size={40} anchor="start" fill={color}>{text}</Txt>
    {sub && <Txt x={248} y={y + 36} size={26} weight={500} anchor="start" fill={INK} opacity={seg(t, at + 0.25, at + 0.5)}>{sub}</Txt>}
  </g>
);

export const OpenaiLimitsEpisode: React.FC = () => (
  <Short tm={tm} voice="openai-limits/vo.wav" cam={CAM} impacts={IMPACTS} cuts={[cutB, cutC, cutD, cutEnd]} sfx={SFX}>
    {(t) => {
      const p = alive(P, t, {runUntil: tStop, cadence: CAD});
      const scene = t < cutB ? 'A' : t < cutC ? 'B' : t < cutD ? 'C' : t < cutEnd ? 'D' : 'END';
      return (
        <g>
          {scene === 'A' && (
            <g>
              <Mono><Street t={t} scroll={scrollAt(t)} /></Mono>
              <SpeedLines t={t} a={0} b={tStop} y0={900} y1={1380} />
              <Pop t={t} at={tBug} x={540} y={250} rot={-3}><BigWord size={120} fill={C.green}>BUG FIXED</BigWord></Pop>
              <Pop t={t} at={tForty} x={540} y={440} rot={2}><BigWord size={128} fill={C.red}>40% SOONER</BigWord></Pop>
              <Pop t={t} at={tChat} x={540} y={555} rot={-1}><Pill text="ChatGPT · GPT-6.2 Astra · paid plans" size={34} /></Pop>
            </g>
          )}
          {scene === 'B' && (
            <g>
              <Mono><ServerRoom t={t} /></Mono>
              {t < tS3 ? (
                <g>
                  <Txt x={540} y={272} size={32} fill={C.grey}>OPENAI · NEW MODELS · NOV 17</Txt>
                  <Pop t={t} at={tNew} x={540} y={385} d={0.3}><BigWord size={118} fill={INK}>GPT-6.2</BigWord></Pop>
                  <Pop t={t} at={tAstra} x={370} y={490} rot={-3}><Pill text="ASTRA" size={62} fill={C.blue} color="#fff" /></Pop>
                  <Pop t={t} at={tSol} x={720} y={490} rot={3}><Pill text="SOL" size={62} /></Pop>
                  <Txt x={540} y={600} size={28} weight={500} fill={INK} opacity={seg(t, tLaunched, tLaunched + 0.3)}>Astra API price: 20% below GPT-6 Astra</Txt>
                </g>
              ) : (
                <g>
                  <Txt x={310} y={272} size={34} fill={C.grey}>PLAN USAGE</Txt>
                  <Bar y={330} p={0.72 * seg(t, tS3, tUnder + 0.6)} color={C.red} label="WHAT YOU USED" />
                  <Bar y={440} p={0.5 * seg(t, tS3, tUnder + 0.6)} color={C.green} label="WHAT THE METER COUNTED" />
                  <Pop t={t} at={tNine} x={720} y={262} rot={2}><Pill text="NOV 17 TO 26: 9 DAYS" size={32} /></Pop>
                  <Pop t={t} at={tUnder} x={540} y={568} d={0.3}><Txt size={44} fill={C.red}>{'“incorrectly discounted”'}</Txt></Pop>
                  <Txt x={540} y={606} size={26} weight={500} fill={INK} opacity={seg(t, tUnder + 0.2, tUnder + 0.5)}>{'— OpenAI, for most users'}</Txt>
                </g>
              )}
              <Pop t={t} at={tLaunched} x={160} y={950} rot={-5 + 1.5 * Math.sin(t * 2)}><g transform="scale(0.8)"><Calendar month="NOV" day={t < tMistake + 0.1 ? '17' : '26'} flip={Math.abs(1 - 2 * seg(t, tMistake - 0.05, tMistake + 0.25))} /></g></Pop>
            </g>
          )}
          {scene === 'C' && (
            <g>
              <Mono><Newsroom t={t} ticker={'GPT-6.2 BILLING FIX  •  LIMITS ARRIVE SOONER  •  ONE FREE RESET'} /></Mono>
              {t < tS5 ? (
                <g>
                  <Txt x={540} y={272} size={32} fill={C.grey}>POSTED ON X · THURSDAY NOV 26</Txt>
                  <Pop t={t} at={tEng} x={540} y={330} d={0.25}><Pill text="Thibault Sottiaux · Codex and ChatGPT, OpenAI" size={28} fill="#fff" /></Pop>
                  <Pop t={t} at={tPosted} x={540} y={440} d={0.3}><Txt size={44}>{'“the same work will use more'}</Txt></Pop>
                  <Pop t={t} at={tPosted + 0.12} x={540} y={500} d={0.3}><Txt size={44} fill={C.red}>{'of your plan’s usage allowance”'}</Txt></Pop>
                </g>
              ) : (
                <g>
                  <Txt x={540} y={272} size={30} fill={C.grey}>SAME WORK, COMPARED WITH LAST WEEK</Txt>
                  <Txt x={180} y={380} size={56} anchor="start" fill={C.blue}>ASTRA</Txt>
                  <Pop t={t} at={tForty5} x={680} y={362} d={0.25}><BigWord size={74} fill={C.red}>40% SOONER</BigWord></Pop>
                  <Txt x={180} y={490} size={56} anchor="start" fill="#c98f00" opacity={seg(t, tTF - 0.1, tTF)}>SOL</Txt>
                  <Pop t={t} at={tTF} x={680} y={472} d={0.25}><BigWord size={74} fill={C.red}>25% SOONER</BigWord></Pop>
                  <Txt x={540} y={572} size={28} weight={500} fill={INK} opacity={seg(t, tSol5, tSol5 + 0.3)}>the same plan now covers about 71% of</Txt>
                  <Txt x={540} y={608} size={28} weight={500} fill={INK} opacity={seg(t, tSol5, tSol5 + 0.3)}>{'last week’s work on Astra, 80% on Sol'}</Txt>
                </g>
              )}
            </g>
          )}
          {scene === 'D' && (
            <g>
              <Mono><Boardroom t={t} /></Mono>
              {t < tS10 ? (
                <g>
                  <Txt x={540} y={268} size={40} fill={C.grey}>THE FINE PRINT</Txt>
                  <Item t={t} at={tBilled} y={345} ok text="9 cheap days: not billed" sub="other models were not affected" />
                  <Item t={t} at={tReset} y={452} ok text="apology: 1 extra reset" sub="Go · Plus · Pro · Business, once under 80% left" />
                  <Item t={t} at={tPhone} y={556} ok={false} color={C.red} text="not in the phone app" />
                  <Item t={t} at={tStill} y={620} ok text="still beats the old models" sub="" />
                  <Txt x={248} y={654} size={24} weight={500} anchor="start" fill={INK} opacity={seg(t, tStill + 0.25, tStill + 0.5)}>says OpenAI · vs GPT-6 Astra and GPT-6.1 Sol</Txt>
                </g>
              ) : (
                <g>
                  <Pop t={t} at={tDec} x={540} y={290} rot={-2}><Pill text="DECEMBER" size={52} /></Pop>
                  <Pop t={t} at={tCodex - 0.9} x={540} y={410} d={0.3}><Txt size={66}>ChatGPT + Codex</Txt></Pop>
                  <Pop t={t} at={tOne} x={540} y={505} d={0.3}><BigWord size={80} fill={C.red}>ONE ALLOWANCE</BigWord></Pop>
                  <Txt x={540} y={590} size={27} weight={500} fill={INK} opacity={seg(t, tOne + 0.2, tOne + 0.5)}>Plus · Pro · Business · some Pro users since Nov 24</Txt>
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
