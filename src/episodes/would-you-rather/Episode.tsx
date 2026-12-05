import React from 'react';
import {clamp, cues, eout, lerp, pop, Pose, REST, seg, smooth, STAND, Timing, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {Stickman} from '../../kit/Stickman';
import {GROUND, QuizStage} from '../../kit/backgrounds';
import {BigWord, C, Dust, Float, Mic, Particles, Pill, Pop, SpeechBubble, Txt, Zzz} from '../../kit/props';
import {Outro, SfxCue, Short} from '../../kit/Short';
import {BigEye, CashStack, ChipStack, Coin, fmtInt, fmtMoney, MercuryDay, MercuryOrbit, OptionCard, OrBadge, PennyPile, Sneaker, TimerBar, VoteBar, VoteStudio, WYR} from '../../kit/wyr';
import timingJson from './timing.json';

// Format: would you rather (GUIDE 2b, `wyr`). Look: full-colour ink game show split down the middle, red option on the left, blue on the
// right (new set: VoteStudio, with a crowd that flips red and blue paddles), the same studio for all three rounds with a colour wipe between,
// the comments line on the QuizStage (myth-quiz's set), then the lie-down outro. Frame 1 is round one already split, the timer draining.
// Each round: the options with a timer bar, the host polls the crowd with a mic (paddles flip, the vote bar slides), the fact rolls in on
// a counter, the vote bar swings, WINNER on the other card. Physical gags: his hat pops at the penny, he marches for steps, blinks for cash.
const tm = timingJson as Timing;
const q = cues(tm);
const SCALE = 1.55;

/** Tracks that never throw on a key placed before the previous one (another voice can squeeze a scene): the key moves just after it. */
class SafeTracks extends Tracks {
  K(t: number, vals: Pose, ease = 'back') { for (const k in vals) { const l = this.tr[k]; if (!l) throw new Error(`unknown pose parameter "${k}"`); l.push([Math.max(t, l[l.length - 1][0] + 0.004), vals[k], ease]); } return this; }
}
/** piecewise value from [time, value] keys, eased in between */
const keyed = (t: number, keys: [number, number][], ease = smooth) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], ease(seg(t, keys[i - 1][0], keys[i][0])));
  return keys[keys.length - 1][1];
};

// ---------- cues ----------
const cutB = q.s('s4') - 0.15, cutC = q.s('s6') - 0.15, cutD = q.s('s9') - 0.15, cutEnd = q.e('s10') + 0.25, tAsleep = cutEnd + 0.25 + 0.38;
// round 1: the penny
const timerA1 = q.e('s1') + 0.25, tPoll1 = q.s('s2'), tMillion1 = q.w('s2', 'million'), tTwenty = q.w('s2', 'twenty'), tGrand = q.w('s2', 'grand');
const tD1 = Math.min(1.6, q.e('s1') - 1.2), tRoll2 = Math.max(q.s('s2') + 0.15, timerA1), tS3 = q.s('s3'), tFive = q.w('s3', 'five'), tWin1 = q.w('s3', 'million');
const DAYK: [number, number][] = [[tD1, 1], [q.e('s1'), 10], [tRoll2, 10], [tTwenty, 20], [tS3 + 0.05, 20], [tFive, 30]];
const dayAt = (t: number) => Math.floor(keyed(t, DAYK, (u) => u) + 1e-6);
const firstAt = (d: number) => { for (let i = 1; i < DAYK.length; i++) { const [a, va] = DAYK[i - 1], [b, vb] = DAYK[i]; if (vb > va && d > va && d <= vb) return a + (b - a) * (d - va) / (vb - va); } return 0; };
const t10 = q.e('s1'), t27 = firstAt(27), t28 = firstAt(28);
// round 2: Mercury
const timerB = q.e('s4') + 0.2, tMerc = q.w('s4', 'mercury'), tYear = q.w('s4', 'year'), tPick2 = q.w('s5', 'pick'), tLasts = q.w('s5', 'lasts'), tWin2 = q.w('s5', 'years');
const tTemps = q.s('s5') + 0.15;
// round 3: steps and blinks
const timerC = q.e('s6') + 0.2, tWinSteps = q.w('s7', 'win'), tPeople = q.w('s7', 'people'), tAverage = q.w('s7', 'average'), tThousand7 = q.w('s7', 'thousand');
const tS8 = q.s('s8'), tThousand8 = q.w('s8', 'thousand'), tWin3 = q.w('s8', 'triple');
// ending
const tComments = q.w('s9', 'comments'), tPenny = q.w('s10', 'penny'), tLie = q.w('s10', 'lie');

// ---------- crowd: blue share of the votes and how high the paddles are ----------
const VOTES: [number, number][] = [[0, 0.5], [tPoll1 + 0.1, 0.5], [tMillion1 + 0.5, 0.1], [t28, 0.1], [tWin1 + 0.15, 0.93], [cutB, 0.93], [cutB + 0.01, 0.5],
  [tPick2 - 0.05, 0.5], [tPick2 + 0.6, 0.14], [tLasts + 0.2, 0.14], [tWin2 + 0.1, 0.9], [cutC, 0.9], [cutC + 0.01, 0.5], [tWinSteps - 0.1, 0.5], [tWinSteps + 0.6, 0.12],
  [tS8 + 0.3, 0.12], [tWin3 + 0.1, 0.94]];
const RAISE: [number, number][] = [[0, 0.25], [tPoll1, 0.25], [tPoll1 + 0.4, 1], [cutB, 1], [cutB + 0.01, 0.25], [q.s('s5'), 0.25], [q.s('s5') + 0.35, 1], [cutC, 1], [cutC + 0.01, 0.25],
  [q.s('s7') - 0.2, 0.25], [q.s('s7') + 0.2, 1]];
const votesAt = (t: number) => keyed(t, VOTES), raiseAt = (t: number) => keyed(t, RAISE);

// ---------- performance ----------
const N0: Pose = {...STAND, ...REST, ...POSE.neutralFace, rot: 0};
const P = new SafeTracks();
// round 1: walks in at frame 1, presents the cards, polls the crowd with the mic, watches the penny, hat pops at the result
P.K(0, {...N0, px: 170, face: 0.8}, 'lin');
act.walkTo(P, 0, 330, 0.8);
P.K(1.15, {...POSE.presentUp, face: 0.4, b1: 2.3, b2: 2.6}); P.H(Math.min(2.4, q.e('s1') - 0.4));
P.K(Math.min(2.7, q.e('s1') - 0.1), {...POSE.pointRight, b1: 2.0, b2: 2.2, face: 0.9, lx: 1, ly: -1}); P.H(tPoll1 - 0.1);
act.walkTo(P, tPoll1 - 0.05, 230, 0.5);
P.K(tPoll1 + 0.6, {...POSE.holdOut, b1: 1.2, b2: 2.3, a1: -0.6, a2: -1.2, face: -0.5, lx: -1, ly: 0.3});
act.lookAround(P, tPoll1 + 0.75, 1);
P.H(tGrand - 0.1); act.nod(P, tGrand, 1);
P.H(tS3); act.leanIn(P, tS3 + 0.05, 1); P.H(tWin1 - 0.05);
act.shock(P, tWin1, {face: 0.7, lx: 1}); act.recoil(P, tWin1 + 0.4, 50);
P.K(tWin1 + 1.0, {...POSE.pointRight, b1: 2.1, b2: 2.3, eo: 1.4, mo: 0.4, brow: 1, face: 0.9}); P.H(cutB);
// round 2: on the right, polls, Mercury laps twice, double take
P.K(cutB + 0.01, {...N0, px: 880, face: -0.6, ...POSE.presentUp, a1: -2.3, a2: -2.6, b1: 0.5, b2: -0.6, tilt: 0.1}, 'lin'); P.H(tMerc);
P.K(tMerc + 0.2, {...POSE.pointLeft, a1: -2.0, a2: -2.2, face: -0.9, ly: -1}); P.H(q.s('s5') - 0.1);
act.walkTo(P, q.s('s5') - 0.05, 780, 0.5);
P.K(q.s('s5') + 0.6, {...REST, ...POSE.neutralFace, b1: 1.2, b2: 2.3, face: 0.5, lx: 1, ly: 0.3}); P.H(tPick2 + 0.3);
act.bounce(P, tPick2 + 0.3, 2); P.H(tLasts - 0.1);
act.leanIn(P, tLasts - 0.05, -1); P.H(tWin2 - 0.05);
act.doubleTake(P, tWin2, {face: -0.7, ly: -1, lx: -1}); act.hop(P, tWin2 + 0.45, 26);
P.K(tWin2 + 1.0, {...POSE.scratchHead, face: -0.4}); P.H(cutC);
// round 3: on the left, marches for the steps, blinks for the cash
P.K(cutC + 0.01, {...N0, px: 300, face: 0.6, ...POSE.presentUp, b1: 2.3, b2: 2.6}, 'lin'); P.H(Math.max(cutC + 0.6, q.w('s6', 'blink') - 0.3));
P.K(q.w('s6', 'blink'), {...POSE.pointRight, b1: 2.0, b2: 2.2, face: 0.9}); P.H(q.s('s7') - 0.1);
P.K(q.s('s7') + 0.2, {...REST, ...POSE.neutralFace, b1: 1.2, b2: 2.3, a1: -0.6, a2: -1.2, face: -0.5, lx: -1}); P.H(tAverage - 0.05);
act.walkTo(P, tAverage, 190, 0.6); act.walkTo(P, tAverage + 0.75, 360, 0.7);
P.H(tS8 - 0.05);
P.K(tS8 + 0.15, {...REST, ...POSE.lookCam, face: 0.3, b1: 0.4, b2: 0.2});
const BLINKS = [0.25, 0.42, 0.59, 0.76, 0.93, 1.1, 1.27];
BLINKS.forEach((d, i) => { P.K(tS8 + d, {eo: i % 2 ? 1.3 : 0.05}, 'lin'); });
P.K(Math.min(tThousand8 + 0.2, tWin3 - 0.4), {eo: 1.1}, 'io'); P.H(tWin3 - 0.05);
P.K(tWin3 + 0.12, {...POSE.cheer, face: 0.2}); act.bounce(P, tWin3 + 0.2, 3); P.H(cutD);
// comments, then the penny, then the outro
P.K(cutD + 0.01, {...N0, px: 400, face: 0.6}, 'lin');
P.K(tComments, {...POSE.pointRight, b1: 1.2, b2: 1.0, face: 0.8, lx: 1, ly: 0.6}); P.H(q.s('s10') - 0.05);
P.K(tPenny + 0.1, {...REST, ...POSE.holdOut, ...POSE.neutralFace, face: 0.3, eo: 0.8}); P.H(tLie - 0.25);
act.slump(P, tLie - 0.2); P.H(cutEnd);
P.K(cutEnd + 0.01, {...STAND, ...REST, ...POSE.weary, px: 640, face: 0, rot: 0, xe: 0}, 'lin');
act.sleep(P, cutEnd + 0.25, 640);

const headY = (p: Pose) => GROUND - (p.hy + 215) * SCALE;

// ---------- camera, shake, sound ----------
const CAM = new SafeTracks({z: 1.07, cx: 540, cy: 700});
CAM.K(0.9, {z: 1, cy: 960}, 'out').H(tS3).K(tFive, {z: 1.05, cx: 640, cy: 760}, 'io').K(tWin1 + 0.15, {z: 1.12, cx: 800, cy: 580}, 'out').H(tWin1 + 1.1).K(cutB - 0.05, {z: 1.02, cx: 540, cy: 900}, 'io').K(cutB, {z: 1, cx: 540, cy: 960}, 'lin');
CAM.H(q.s('s5')).K(q.s('s5') + 0.5, {z: 1.04, cx: 620, cy: 900}, 'io').H(tLasts).K(tWin2 - 0.05, {z: 1.06, cx: 520, cy: 760}, 'io').K(tWin2 + 0.15, {z: 1.09, cx: 540, cy: 560}, 'out').H(tWin2 + 0.9).K(cutC - 0.05, {z: 1.02, cx: 540, cy: 900}, 'io').K(cutC, {z: 1, cx: 540, cy: 960}, 'lin');
CAM.H(tAverage).K(tAverage + 0.6, {z: 1.04, cx: 420, cy: 900}, 'io').K(tThousand7 + 0.15, {z: 1.1, cx: 300, cy: 580}, 'out').H(tS8 + 0.2).K(tThousand8, {z: 1.05, cx: 640, cy: 800}, 'io').K(tWin3 + 0.15, {z: 1.12, cx: 800, cy: 580}, 'out').H(tWin3 + 0.8).K(cutD - 0.05, {z: 1.02, cx: 540, cy: 900}, 'io').K(cutD, {z: 1, cx: 540, cy: 960}, 'lin');
CAM.H(tComments - 0.2).K(tComments + 0.25, {z: 1.07, cx: 600, cy: 900}, 'io').H(tLie - 0.2).K(tLie + 0.2, {z: 1.07, cx: 440, cy: 1000}, 'out').H(cutEnd - 0.02).K(cutEnd, {z: 1, cx: 540, cy: 960}, 'lin');
const IMPACTS: [number, number][] = [[tWin1, 22], [tWin1 + 0.4, 8], [tWin2, 16], [tThousand7 + 0.1, 8], [tWin3, 16], [tLie, 6], [tAsleep, 12]];
const steps = (a: number, n: number, every = 0.2): SfxCue[] => Array.from({length: n}).map((_, i): SfxCue => [i % 2 ? 'step2' : 'step', a + (i + 0.6) * every, 0.35]);
const ticks = (a: number, b: number): SfxCue[] => { const out: SfxCue[] = []; for (let x = Math.ceil(a * 2) / 2; x < b - 0.1; x += 0.5) out.push(['tick', x, 0.22]); return out; };
const SFX: SfxCue[] = [
  ...ticks(0.1, timerA1), ...steps(0, 4, 0.2), ['pop_lo', tD1, 0.3], ['pop_hi', t10, 0.3],
  ['applause', tPoll1 + 0.1, 0.32], ['coins', tTwenty - 0.3, 0.3], ['pop_hi', t27, 0.3], ['drumroll', tS3, 0.25], ['pop', t28, 0.35],
  ['stamp', tWin1, 0.85], ['fanfare', tWin1 + 0.05, 0.35], ['coins', tWin1 + 0.1, 0.45], ['boing', tWin1 + 0.08, 0.3],
  ['pop', cutB + 0.1, 0.3], ['pop_lo', cutB + 0.2, 0.3], ...ticks(cutB + 0.1, timerB), ['pop_hi', tMerc, 0.3], ['pop', tYear, 0.3], ...steps(q.s('s5') - 0.05, 2, 0.25),
  ['pop_hi', tTemps, 0.3], ['applause', tPick2, 0.28], ['whoosh', tLasts, 0.3], ['stamp', tWin2, 0.85], ['huh', tWin2 + 0.15, 0.25],
  ['pop', cutC + 0.1, 0.3], ['pop_lo', cutC + 0.2, 0.3], ...ticks(cutC + 0.1, timerC), ['applause', tWinSteps, 0.28], ['pop_hi', tAverage, 0.3],
  ...steps(tAverage, 6, 0.22), ['pop', tThousand7 + 0.1, 0.35], ...BLINKS.map((d): SfxCue => ['click', tS8 + d, 0.25]), ['pop_hi', tThousand8, 0.3],
  ['stamp', tWin3, 0.85], ['coins', tWin3 + 0.05, 0.5], ['fanfare', tWin3 + 0.08, 0.3],
  ['pop', cutD + 0.2, 0.3], ['pop_hi', tComments, 0.3], ['type', tComments + 0.1, 0.25], ['coins', tPenny, 0.3],
  ['sigh', tLie - 0.25, 0.3], ['slide_down', cutEnd + 0.3, 0.25], ['fall', tAsleep, 0.6], ['pop', cutEnd + 0.15], ['pop_hi', cutEnd + 0.33], ['bell', cutEnd + 0.6, 0.22],
];

// ---------- pieces ----------
const LX = 40, RX = 560, CY = 206;   // card x (left, right), card top
const Header: React.FC<{t: number; round: number; at?: number}> = ({t, round, at = -1}) => (
  <g>
    <Pop t={t} at={at} x={500} y={104}><Float t={t} seed={3} amp={3} rot={0.6}><Pill text="WOULD YOU RATHER" size={46} fill="#fff" /></Float></Pop>
    <Pop t={t} at={at < 0 ? -1 : at + 0.12} x={930} y={104} rot={6}><Float t={t} seed={5} amp={3}><Pill text={`${round}/3`} size={40} fill={WYR.gold} /></Float></Pop>
  </g>
);
const Chip: React.FC<{t: number; at: number; x: number; y: number; lines: string[]; fill?: string; seed?: number; size?: number}> = ({t, at, x, y, lines, fill = '#fff', seed = 0, size = 34}) => (
  <Pop t={t} at={at} x={x} y={y} rot={seed % 2 ? 2 : -2}><Float t={t} seed={seed} amp={4}><ChipStack lines={lines} fill={fill} size={size} /></Float></Pop>
);
/** counter lines at the bottom of a card (card-local, top centre = 0, 0) */
const CardCounter: React.FC<{t: number; top: string; big: string; bigSize?: number; at?: number; color?: string; punch?: number}> = ({t, top, big, bigSize = 52, at = -1, color = '#fff', punch = -1}) => {
  const s = at < 0 ? 1 : pop(t, at, 0.3), k = punch >= 0 && t >= punch ? 1 + 0.14 * (1 - seg(t, punch, punch + 0.35)) : 1;
  if (s <= 0.01) return null;
  return (
    <g transform={`scale(${s})`}>
      <Txt y={256} size={30} fill={INKC}>{top}</Txt>
      <g transform={`translate(0 320) scale(${k})`}><BigWord size={bigSize} fill={color}>{big}</BigWord></g>
    </g>
  );
};
const INKC = '#1b1b1f';

export const WouldYouRatherEpisode: React.FC = () => (
  <Short tm={tm} voice="would-you-rather/vo.wav" music="would-you-rather/music.mp3" musicVol={0.13} cam={CAM} impacts={IMPACTS} cuts={[cutB, cutC, cutD, cutEnd]} sfx={SFX}>
    {(t) => {
      const p = alive(P, t);
      const scene = t < cutB ? 'A' : t < cutC ? 'B' : t < cutD ? 'C' : t < cutEnd ? 'D' : 'END';
      const hY = headY(p), votes = votesAt(t), raise = raiseAt(t);
      const micOn = (scene === 'A' && t >= tPoll1 - 0.05 && t < tS3) || (scene === 'B' && t >= q.s('s5') && t < tLasts) || (scene === 'C' && t >= q.s('s7') && t < tAverage);
      const hand = micOn ? {handBUp: <g transform={`scale(${pop(t, scene === 'A' ? tPoll1 - 0.05 : scene === 'B' ? q.s('s5') : q.s('s7'), 0.25)})`}><Mic /></g>}
        : scene === 'D' && t >= tPenny ? {handBUp: <g transform={`translate(0 -20) scale(${pop(t, tPenny, 0.3)})`}><Coin r={30} /></g>} : {};
      const day = dayAt(t), val = 0.01 * 2 ** (day - 1);
      return (
        <g>
          {scene === 'A' && (
            <VoteStudio t={t} votes={votes} raise={raise}>
              <OptionCard t={t} side={-1} x={LX} y={CY} title="$1,000,000" sub="RIGHT NOW" lose={tWin1}>
                <g transform="translate(0 172) scale(0.82)"><CashStack t={t} glow={1 - seg(t, tWin1, tWin1 + 0.3)} /></g>
                <CardCounter t={t} top="ONE TIME" big="$1M" />
              </OptionCard>
              <OptionCard t={t} side={1} x={RX} y={CY} title="A PENNY" sub="DOUBLED DAILY" win={tWin1}>
                <g transform={`translate(0 ${day === 1 ? 172 : 180}) scale(0.85)`}><PennyPile t={t} day={day} rich={seg(t, t28, t28 + 0.4)} /></g>
                <CardCounter t={t} top={`DAY ${day}`} big={fmtMoney(val)} bigSize={day >= 28 ? 46 : 52} color={day >= 28 ? WYR.gold : '#fff'} punch={day >= 30 ? tFive : day >= 20 && t < tS3 ? tTwenty : -1} />
              </OptionCard>
              <OrBadge t={t} />
            </VoteStudio>
          )}
          {scene === 'B' && (
            <VoteStudio t={t} votes={votes} raise={raise}>
              <OptionCard t={t} side={-1} x={LX} y={CY} title="1 DAY" sub="ON MERCURY" enter={cutB + 0.05} lose={tWin2}>
                {(() => { const d = clamp((t - tLasts) / Math.max(0.6, tWin2 - tLasts)) * 2, night = smooth(seg(d, 1, 1.15)) * (1 - smooth(seg(d, 1.85, 2)));
                  return <g transform="translate(0 178) scale(0.92)"><MercuryDay t={t} sun={d <= 1 ? 0.06 + 0.88 * d + 0.03 * seg(t, cutB, tLasts) : d >= 1.95 ? 0.02 : 1.3} temps={eout(seg(t, tTemps, tTemps + 0.3))} />
                    {night > 0 && <rect x={-180} y={-110} width={360} height={170} rx={22} fill="#0c0a24" opacity={0.75 * night} />}</g>; })()}
                <CardCounter t={t} top={t < tLasts + 0.1 ? 'SUNRISE TO SUNRISE' : '1 DAY ='} big={t < tLasts + 0.1 ? '? DAYS' : `${Math.round(lerp(0, 176, eout(seg(t, tLasts, tWin2))))} EARTH DAYS`} bigSize={t < tLasts + 0.1 ? 52 : 42} punch={tWin2} />
              </OptionCard>
              <OptionCard t={t} side={1} x={RX} y={CY} title="1 YEAR" sub="ON MERCURY" enter={cutB + 0.15} win={tWin2}>
                {(() => { const fast = clamp((t - tLasts) / Math.max(0.6, tWin2 - tLasts)) * 2, laps = 0.12 * (t - cutB) + fast;
                  return <g transform="translate(0 176) scale(0.92)"><MercuryOrbit t={t} laps={laps} />
                    {t >= tLasts && <g transform="translate(-150 42)"><Pill text={`LAP ${Math.min(2, Math.floor(fast) + 1)}`} size={30} fill={WYR.gold} /></g>}</g>; })()}
                <CardCounter t={t} top="1 YEAR =" big="88 EARTH DAYS" bigSize={44} at={tYear} />
              </OptionCard>
              <OrBadge t={t} at={cutB + 0.2} />
            </VoteStudio>
          )}
          {scene === 'C' && (
            <VoteStudio t={t} votes={votes} raise={raise}>
              <OptionCard t={t} side={-1} x={LX} y={CY} title="$1 PER STEP" enter={cutC + 0.05} lose={tWin3}>
                {(() => { const fast = t >= tAverage && t < tThousand7 + 0.3, ph = (t * (fast ? 4 : 1.6)) % 1;
                  return <g transform="translate(0 176) scale(0.95)"><Sneaker step={Math.sin(ph * Math.PI) ** 2} /></g>; })()}
                {t >= tPeople - 0.05 && <CardCounter t={t} top="STEPS A DAY" big={fmtInt(lerp(0, 4961, eout(seg(t, tPeople, tThousand7 + 0.1))))} at={tPeople - 0.05} punch={tThousand7 + 0.1} />}
              </OptionCard>
              <OptionCard t={t} side={1} x={RX} y={CY} title="$1 PER BLINK" enter={cutC + 0.15} win={tWin3}>
                {(() => { const fast = t >= tS8 && t < tThousand8 + 0.2, per = fast ? 0.17 : 1.3, ph = ((t - cutC) % per) / per, lid = ph < (fast ? 0.5 : 0.12) ? Math.sin(Math.PI * ph / (fast ? 0.5 : 0.12)) : 0;
                  return <g transform="translate(0 174) scale(0.85)"><BigEye t={t} lid={lid} /></g>; })()}
                {t >= tS8 && <CardCounter t={t} top="BLINKS A DAY" big={`${fmtInt(lerp(0, 14400, eout(seg(t, tS8 + 0.1, tThousand8))))} TO ${fmtInt(lerp(0, 19200, eout(seg(t, tS8 + 0.1, tThousand8))))}`} bigSize={36} at={tS8} punch={tThousand8} />}
              </OptionCard>
              <OrBadge t={t} at={cutC + 0.2} />
            </VoteStudio>
          )}
          {scene === 'D' && (
            <QuizStage t={t} podiumX={900} round={3} accent={WYR.gold}>
              <Pop t={t} at={cutD + 0.12} x={540} y={270}><Float t={t} seed={1}><BigWord size={96} fill={C.yel}>YOUR PICKS</BigWord></Float></Pop>
              {([['$1M', 'PENNY'], ['1 DAY', '1 YEAR'], ['STEP', 'BLINK']] as const).map(([a, b], i) => (
                <Pop key={i} t={t} at={cutD + 0.25 + i * 0.12} x={540} y={400 + i * 92}><Float t={t} seed={4 + i} amp={3}>
                  <g><g transform="translate(-170 0)"><Pill text={a} size={44} fill={WYR.redCard} /></g><Txt y={14} size={38} fill="#fff">OR</Txt><g transform="translate(170 0)"><Pill text={b} size={44} fill={WYR.blueCard} /></g></g>
                </Float></Pop>
              ))}
            </QuizStage>
          )}
          {scene === 'END' && <Outro t={t} at={cutEnd} />}

          {/* header, timer and vote bar over the studio */}
          {(scene === 'A' || scene === 'B' || scene === 'C') && <>
            <Header t={t} round={scene === 'A' ? 1 : scene === 'B' ? 2 : 3} at={scene === 'A' ? -1 : (scene === 'B' ? cutB : cutC) + 0.08} />
            <TimerBar t={t} a={scene === 'A' ? -0.8 : (scene === 'B' ? cutB : cutC) + 0.1} b={scene === 'A' ? timerA1 : scene === 'B' ? timerB : timerC} />
            <VoteBar t={t} share={votes} y={600} at={scene === 'A' ? -1 : (scene === 'B' ? cutB : cutC) + 0.25} />
          </>}
          {/* round 1 ledger, beside the host on the blue side */}
          {scene === 'A' && <>
            <Chip t={t} at={t10} x={800} y={712} lines={['DAY 10  $5.12']} seed={1} />
            <Chip t={t} at={t27} x={790} y={812} lines={['DAY 27  $671,088.64']} seed={2} />
            <Chip t={t} at={t28} x={790} y={912} lines={['PASSES $1M', 'ON DAY 28']} fill={WYR.gold} seed={3} />
          </>}
          {scene === 'B' && <>
            <Chip t={t} at={tMerc} x={290} y={712} lines={['FASTEST PLANET']} seed={4} />
            <Chip t={t} at={tLasts + 0.1} x={300} y={830} lines={['JUST OVER', '2 MERCURY YEARS']} fill={WYR.gold} seed={5} />
          </>}
          {scene === 'C' && <Chip t={t} at={tAverage} x={790} y={742} lines={['717,527 PEOPLE', '111 COUNTRIES']} seed={6} />}
          {scene === 'C' && <Chip t={t} at={tWin3 + 0.1} x={790} y={890} lines={['ABOUT 3X MORE']} fill={WYR.gold} seed={7} />}
          {scene === 'D' && <Pop t={t} at={tComments - 0.1} out={q.s('s10') + 0.2} x={720} y={800} rot={3}><Float t={t} seed={9}><SpeechBubble w={240} h={130} side={-1}>{[-50, 0, 50].map((x, i) => <circle key={x} cx={x} cy={0} r={14} fill="#1b1b1f" opacity={0.4 + 0.6 * ((Math.floor(t * 4) - i) % 3 === 0 ? 1 : 0)} />)}</SpeechBubble></Float></Pop>}

          <Stickman p={p} t={t} ground={GROUND} scale={SCALE} mouth={q.mouth(t)} {...hand} />
          {scene === 'A' && <Particles t={t} at={tWin1 + 0.02} x={800} y={420} n={34} seed="coins" colors={['#d9824b', '#7fd08a', '#ffc93c']} spread={[-160, -20]} speed={[500, 1300]} grav={1500} life={1.2} size={16} rect />}
          {scene === 'C' && <Particles t={t} at={tWin3 + 0.02} x={800} y={300} n={40} seed="bills" colors={['#7fd08a', '#bfeac4']} spread={[-150, -30]} speed={[400, 1100]} grav={1300} life={1.4} size={22} rect />}
          {scene === 'C' && <Dust t={t} at={tAverage + 0.6} x={190} y={GROUND} />}
          {scene === 'END' && <><Dust t={t} at={tAsleep} x={330} y={GROUND} /><Dust t={t} at={tAsleep} x={700} y={GROUND} dir={-1} /><Zzz t={t} at={tAsleep + 0.2} x={p.px - 317} y={GROUND - 190} /></>}
        </g>
      );
    }}
  </Short>
);
export const duration = tm.duration;
