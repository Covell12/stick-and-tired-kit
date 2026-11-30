import React from 'react';
import {cues, pop, REST, RUN_STRIDE, seg, STAND, Timing, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {INK, Stickman} from '../../kit/Stickman';
import {GROUND, LaunchPad, Mono, ServerRoom, Street, TradingFloor} from '../../kit/backgrounds';
import {Arrow, BigWord, C, Calendar, Chip, CountUp, Dust, Float, Magnifier, Meter, Phone, Pill, Pop, slam, SpeedLines, Spotlight, Stamp, Txt, Zzz} from '../../kit/props';
import {Outro, SfxCue, Short} from '../../kit/Short';
import timingJson from './timing.json';

// Look: a cold, washed-out blue on the indoor sets and the street (money and machines), full colour on the launch pad, numbers in green and red.
// New set made for this episode: LaunchPad (the rocket lifts off on "went public"). Library set from an earlier episode: ServerRoom.
// Motion rules (GUIDE section 4): he walks five times, twelve act moves, phone and magnifier in hand, numbers count up, camera pans with him.
const tm = timingJson as Timing;
const q = cues(tm);
const SCALE = 1.55, CAD = 2.2;
const money = (n: number) => '$' + Math.round(n).toLocaleString('en-US');

// ---------- cues ----------
const tPays = q.w('s1', 'pays'), tStop = q.w('s1', 'spacex'), tNine = q.w('s1', 'nine'), tMillion = q.w('s1', 'million'), tMonth = q.w('s1', 'month'), tRent = q.w('s1', 'rent');
const cutB = q.s('s2') - 0.16, tS2 = q.s('s2'), tChips = q.w('s2', 'chips'), tHund2 = q.w('s2', 'hundred'), tThousand = q.w('s2', 'thousand'), tAI = q.w('s2', 'ai');
const cutC = q.s('s3') - 0.15, tJune = q.w('s3', 'june'), tWeek = q.w('s3', 'week'), tPublic = q.w('s3', 'public'), tLift = tPublic - 0.25;
const tS4 = q.s('s4'), tOct = q.w('s4', 'october'), tMid = q.w('s4', 'mid'), tTN = q.w('s4', 'twentynine');
const tS5 = q.s('s5'), tShort = q.w('s5', 'shortterm'), tS6 = q.s('s6'), tShorter = q.w('s6', 'shorter');
const cutD = q.s('s7') - 0.18, tOwn7 = q.w('s7', 'own'), tChips7 = q.w('s7', 'chips'), tHund7 = q.w('s7', 'hundred'), tBill7 = q.w('s7', 'billion');
const tS8 = q.s('s8'), tRents = q.w('s8', 'rents'), tAnyway = q.w('s8', 'anyway'), tCompany = q.w('s8', 'company'), tOwns = q.w('s8', 'owns');
const tStake = q.w('s9', 'stake'), tHund9 = q.w('s9', 'hundred'), tBill9 = q.w('s9', 'billion');
const cutE = q.s('s10') - 0.05, tSat = q.w('s10', 'saturday'), tMusk = q.w('s10', 'musk'), tEven = q.w('s10', 'even'), tMore = q.w('s10', 'more');
const tS11 = q.s('s11'), tHasnt = q.w('s11', 'hasnt'), tWord = q.w('s11', 'word');
const tLie = q.s('s12'), cutEnd = q.e('s12') + 0.25, tAsleep = cutEnd + 0.25 + 0.38;
const tLoop = tCompany - 0.1;

// ---------- performance ----------
const P = new Tracks();
P.K(0, {px: 430, face: 1}, 'lin');
act.skid(P, tStop);
act.recoil(P, tNine + 0.35, 90);                                   // the number keeps growing
P.H(tMonth - 0.05); P.K(tMonth + 0.2, {...REST, ...POSE.neutralFace, ...POSE.presentUp});
P.H(tRent - 0.12); act.shock(P, tRent - 0.08); P.H(cutB);
// server room
P.K(cutB + 0.01, {px: 300, ...STAND, ...REST, ...POSE.neutralFace, face: 0.6}, 'lin');
act.walkTo(P, tS2 + 0.04, 760, 0.9);
P.K(tChips + 0.2, {...POSE.presentUp, face: -0.3});
P.H(tThousand + 0.1); act.bounce(P, tThousand + 0.1, 2);
P.K(tAI, {...REST, ...POSE.neutralFace, ...POSE.fingerUp}); P.H(cutC);
// launch pad: the IPO, the dates, "short-term", the phone
P.K(cutC + 0.01, {px: 330, ...STAND, ...REST, ...POSE.neutralFace, face: 0.7}, 'lin');
P.K(tJune + 0.15, {...POSE.pointRight}); P.H(tWeek + 0.1);
act.leanIn(P, tWeek + 0.15, 1);
P.H(tLift); act.recoil(P, tLift + 0.05, 110);
P.K(tLift + 0.75, {...REST, ...POSE.lookUp, eo: 1.5, mo: 0.5, lean: 0, lx: 0, brow: 1});
act.walkTo(P, tS4 + 0.25, 560, 0.7);
P.K(tOct + 0.3, {...REST, ...POSE.neutralFace, ...POSE.presentUp}); P.H(tMid);
P.K(tMid + 0.3, {...POSE.think}); P.H(tS5 - 0.02);
P.K(tShort - 0.25, {...REST, ...POSE.neutralFace, ...POSE.fingerUp}); act.hop(P, tShort, 20);
P.H(tS6 - 0.02);
P.K(tS6 + 0.2, {...REST, ...POSE.holdOut, face: 0.5, ly: 1, tilt: 0.15, eo: 1});
P.H(tShorter - 0.05); P.K(tShorter + 0.15, {...POSE.lookCam, eo: 0.5, brow: -1, smile: 0.3}); P.H(cutD);
// trading floor: its own chips, its own spending, rents anyway, owns a stake
P.K(cutD + 0.01, {px: 300, ...STAND, ...REST, ...POSE.neutralFace, face: 0.6}, 'lin');
P.K(tOwn7 + 0.15, {...POSE.presentUp}); P.H(tChips7 + 0.2);
act.walkTo(P, tChips7 + 0.25, 780, 0.8);
P.K(tHund7 + 0.1, {...REST, ...POSE.presentUp, face: -0.3});
act.bounce(P, tBill7, 2);
P.H(tS8 - 0.05);
P.K(tRents + 0.1, {...REST, ...POSE.armsCrossed, face: 0, brow: -1});
act.stomp(P, tAnyway - 0.27);
act.walkTo(P, tLoop, 540, 0.6);
act.lookAround(P, tLoop + 0.76, 1);
P.K(tStake + 0.2, {...REST, ...POSE.magnifyUp}); P.H(tHund9);
act.hop(P, tBill9, 26); P.K(tBill9 + 0.1, {eo: 1.7, mo: 0.8}); P.H(cutE);
// launch pad again: Saturday's post
P.K(cutE + 0.01, {px: 330, ...STAND, ...REST, ...POSE.neutralFace, face: 0.5}, 'lin');
P.K(tMusk + 0.15, {...POSE.presentUp}); P.H(tEven - 0.05);
act.recoil(P, tEven, 70);
P.K(tS11 - 0.2, {...REST, ...POSE.neutralFace});
act.walkTo(P, tS11 - 0.1, 520, 0.6);
act.lookAround(P, tHasnt + 0.1, 1);
P.K(tWord + 0.25, {...REST, ...POSE.shrug, ...POSE.lookCam}); P.H(tLie - 0.1);
P.K(tLie + 0.2, {...REST, ...POSE.weary, ...POSE.lookCam}); P.H(cutEnd);
P.K(cutEnd + 0.01, {...STAND, ...POSE.weary, px: 640, face: 0}, 'lin');
act.sleep(P, cutEnd + 0.25, 640);

const RUN_V = RUN_STRIDE * SCALE * CAD;
const scrollAt = (t: number) => (t < tStop ? RUN_V * t : RUN_V * tStop + RUN_V * 0.3 * (seg(t, tStop, tStop + 0.3) - seg(t, tStop, tStop + 0.3) ** 2 / 2));

// ---------- camera (pans follow his walks), shake, sound ----------
const CAM = new Tracks({z: 1.14, cx: 540, cy: 1030});
CAM.H(tStop - 0.05).K(tStop + 0.35, {z: 1, cy: 960}, 'out');
CAM.H(tNine).K(tMillion + 0.4, {z: 1.07, cy: 760}, 'io');
CAM.H(tRent - 0.03).K(tRent + 0.14, {z: 1.13, cy: 690}, 'out').H(cutB - 0.02).K(cutB, {z: 1.1, cx: 480, cy: 930}, 'lin');
CAM.H(tS2 + 0.04).K(tS2 + 1.0, {cx: 600}, 'io');
CAM.H(tHund2 - 0.02).K(tHund2 + 0.2, {z: 1.16, cx: 560, cy: 680}, 'out').H(cutC - 0.02).K(cutC, {z: 1, cx: 540, cy: 960}, 'lin');
CAM.H(tLift).K(tLift + 0.7, {z: 1.1, cy: 760}, 'io').K(tS4 + 0.3, {z: 1, cy: 960}, 'io');
CAM.H(tShort - 0.03).K(tShort + 0.14, {z: 1.12, cy: 680}, 'out').H(tS6 - 0.1).K(tS6 + 0.25, {z: 1.12, cx: 560, cy: 1000}, 'io').H(cutD - 0.02).K(cutD, {z: 1.1, cx: 480, cy: 930}, 'lin');
CAM.H(tChips7 + 0.25).K(tChips7 + 1.1, {cx: 600}, 'io');
CAM.H(tAnyway - 0.03).K(tAnyway + 0.14, {z: 1.18, cx: 560, cy: 660}, 'out').H(tLoop).K(tLoop + 0.6, {z: 1.08, cx: 540, cy: 900}, 'io');
CAM.H(tHund9 - 0.02).K(tHund9 + 0.2, {z: 1.16, cy: 640}, 'out').H(cutE - 0.02).K(cutE, {z: 1, cx: 540, cy: 960}, 'lin');
CAM.H(tEven - 0.03).K(tEven + 0.14, {z: 1.14, cy: 700}, 'out').H(tS11 - 0.1).K(tS11 + 0.3, {z: 1, cy: 960}, 'io');
CAM.H(tLie - 0.05).K(tLie + 0.6, {z: 1.2, cy: 1010}, 'io').H(cutEnd - 0.02).K(cutEnd, {z: 1, cx: 540, cy: 960}, 'lin');
const IMPACTS: [number, number][] = [[tStop, 10], [tRent, 22], [tLift + 0.1, 20], [tLift + 0.4, 16], [tShort, 14], [tAnyway, 16], [tBill9, 10], [tEven, 12], [tAsleep, 12]];
const steps = (a: number, n: number, every = 0.2): SfxCue[] => Array.from({length: n}).map((_, i): SfxCue => [i % 2 ? 'step2' : 'step', a + (i + 0.6) * every, 0.4]);
const SFX: SfxCue[] = [
  ...Array.from({length: Math.floor(tStop * CAD * 2)}).map((_, i): SfxCue => [i % 2 ? 'step2' : 'step', (i + 0.3) / (CAD * 2), 0.5]),
  ['pop', tPays], ['skid', tStop, 0.4], ['coins', tNine, 0.4], ['tick', tNine + 0.5, 0.4], ['tick', tNine + 0.9, 0.4], ['pop_hi', tMonth], ['stamp', tRent, 0.9],
  ...steps(tS2 + 0.04, 4), ['pop', tChips], ['tick', tHund2, 0.4], ['tick', tHund2 + 0.3, 0.4], ['pop_hi', tThousand + 0.3], ['pop_lo', tAI - 0.3],
  ['pop', tJune], ['pop_hi', tWeek], ['whoosh', tLift, 0.7], ['thud', tLift + 0.1, 0.6], ['whoosh', tLift + 0.5, 0.5],
  ...steps(tS4 + 0.25, 3), ['pop', tOct], ['slide_down', tOct + 0.3, 0.2], ['pop_lo', tTN], ['stamp', tShort, 0.8], ['whoosh_down', tS6, 0.3], ['huh', tShorter + 0.2, 0.2],
  ['pop', tOwn7], ...steps(tChips7 + 0.25, 4), ['coins', tHund7, 0.4], ['pop_hi', tBill7 + 0.3], ['thud', tAnyway, 0.7], ['stamp', tAnyway, 0.7],
  ...steps(tLoop, 3), ['whoosh', tLoop + 0.1, 0.3], ['pop', tOwns - 0.3], ['coins', tHund9 - 0.3, 0.4], ['bell', tBill9 + 0.2, 0.3],
  ['paper', tSat, 0.4], ['pop', tMusk + 0.2], ['thud', tEven, 0.5], ['boing', tMore, 0.3], ...steps(tS11 - 0.1, 3), ['pop_lo', tHasnt], ['huh', tWord + 0.3, 0.2], ['pop', tWord],
  ['slide_down', cutEnd + 0.3, 0.25], ['fall', tAsleep, 0.6], ['pop', cutEnd + 0.15], ['pop_hi', cutEnd + 0.33], ['bell', cutEnd + 0.6, 0.22],
];

const Box: React.FC<{x: number; y: number; name: string; sub?: string; fill?: string}> = ({x, y, name, sub, fill = '#fff'}) => (
  <g transform={`translate(${x} ${y})`}><rect x={-135} y={-62} width={270} height={124} rx={18} fill={fill} stroke={INK} strokeWidth={7} /><Txt y={sub ? 6 : 18} size={48}>{name}</Txt>{sub && <Txt y={40} size={22} weight={500}>{sub}</Txt>}</g>
);
const COLD = {amount: 0.6, tint: '#3b5bdb', tintOpacity: 0.16};

export const GoogleRentEpisode: React.FC = () => (
  <Short tm={tm} voice="google-rent/vo.wav" cam={CAM} impacts={IMPACTS} cuts={[cutB, cutC, cutD, cutE, cutEnd]} sfx={SFX}>
    {(t) => {
      const p = alive(P, t, {runUntil: tStop, cadence: CAD});
      const scene = t < cutB ? 'A' : t < cutC ? 'B' : t < cutD ? 'C' : t < cutE ? 'D' : t < cutEnd ? 'E' : 'END';
      const hand = scene === 'C' && t >= tS6 ? {handBUp: <g transform={`scale(${0.42 * pop(t, tS6, 0.3)})`}><Phone t={t} /></g>}
        : scene === 'D' && t >= tStake ? {handB: <g transform={`scale(${pop(t, tStake, 0.3)})`}><Magnifier /></g>} : {};
      const wig = 8 * Math.sin(t * 7);
      return (
        <g>
          {scene === 'A' && (
            <g>
              <Mono {...COLD}><Street t={t} scroll={scrollAt(t)} /></Mono>
              <SpeedLines t={t} a={0} b={tStop} y0={900} y1={1380} />
              <Pop t={t} at={tPays} x={540} y={140} rot={-2}><Float t={t} seed={1}><Pill text="GOOGLE PAYS SPACEX" size={50} fill="#fff" /></Float></Pop>
              <Pop t={t} at={tNine} x={540} y={320} rot={-2} d={0.25}><Float t={t} seed={2}><CountUp t={t} a={tNine} b={tMillion + 0.6} to={920000000} size={90} fill={C.green} fmt={money} /></Float></Pop>
              <Pop t={t} at={tMonth} x={320} y={520} rot={-4}><Float t={t} seed={3}><Pill text="EVERY MONTH" size={50} /></Float></Pop>
              <Pop t={t} at={tMonth + 0.4} x={540} y={410} rot={2}><Float t={t} seed={4}><Pill text={'≈ $350 A SECOND'} size={32} fill="#fff" /></Float></Pop>
              {t >= tRent - 0.13 && (() => { const k = slam(t, tRent); return <g transform={`translate(770 545) rotate(-9) scale(${k.s * 0.8})`} opacity={k.o}><rect x={-250} y={-105} width={500} height={200} fill="#fff" opacity={0.92} /><Stamp text="IN RENT" color={C.red} size={110} /></g>; })()}
            </g>
          )}
          {scene === 'B' && (
            <g>
              <Mono {...COLD} contrast={0.86}><ServerRoom t={t} /></Mono>
              <Spotlight x={p.px} />
              <Txt x={540} y={272} size={32} fill={C.grey}>WHAT GOOGLE IS RENTING</Txt>
              <Pop t={t} at={tChips} x={285} y={455} rot={-6 + 4 * Math.sin(t * 2)}><Chip label="GPU" /></Pop>
              <Pop t={t} at={tHund2} x={660} y={455} d={0.25}><Float t={t} seed={5}><CountUp t={t} a={tHund2} b={tThousand + 0.35} to={110000} size={118} fmt={(n) => Math.round(n).toLocaleString('en-US')} /></Float></Pop>
              <Pop t={t} at={tThousand + 0.3} x={660} y={548} rot={2}><Float t={t} seed={6}><Pill text="NVIDIA GPUs" size={44} fill={C.green} color="#fff" /></Float></Pop>
              <Pop t={t} at={tAI - 0.3} x={420} y={648} rot={-2}><Float t={t} seed={7}><Pill text="for Gemini Enterprise" size={34} fill="#fff" /></Float></Pop>
            </g>
          )}
          {scene === 'C' && (
            <g>
              <LaunchPad t={t} liftoff={tLift} />
              {t < tS4 ? (
                <g>
                  <Txt x={540} y={272} size={32} fill={C.grey}>THE DEAL · JUNE 2026</Txt>
                  <Pop t={t} at={tJune} x={300} y={465} rot={-5}><Float t={t} seed={8}><g transform="scale(0.85)"><Calendar month="JUN" day="5" /></g></Float></Pop>
                  <Pop t={t} at={tWeek} x={520} y={455}><g transform={`translate(${wig} 0)`}><Arrow len={110} color={C.yel} /></g></Pop>
                  <Pop t={t} at={tWeek + 0.1} x={775} y={440} rot={3}><Float t={t} seed={9}><BigWord size={150} fill={C.blue}>IPO</BigWord></Float></Pop>
                  <Pop t={t} at={tWeek + 0.3} x={775} y={540} rot={-2}><Pill text="1 WEEK LATER" size={38} /></Pop>
                  <Pop t={t} at={tPublic - 0.5} x={610} y={640} d={0.25}><Pill text="target value: $1.75 trillion" size={30} fill="#fff" /></Pop>
                </g>
              ) : t < tS5 ? (
                <g>
                  <Pop t={t} at={tTN} x={540} y={290} rot={-2}><Float t={t} seed={10}><Pill text="ABOUT $30 BILLION IN ALL" size={40} /></Float></Pop>
                  <g transform="translate(220 410)" opacity={seg(t, tS4, tS4 + 0.2)}><Meter w={640} h={56} p={seg(t, tOct, tTN + 0.2)} color={C.red} /></g>
                  <Pop t={t} at={tOct} x={270} y={500} d={0.25}><Txt size={36}>OCT 2026</Txt></Pop>
                  <Pop t={t} at={tMid + 0.5} x={810} y={500} d={0.25}><Txt size={36}>JUN 2029</Txt></Pop>
                  <Pop t={t} at={tOct + 0.1} x={540} y={610} d={0.25}><CountUp t={t} a={tOct} b={tTN + 0.1} to={33} size={96} fill={C.red} fmt={(n) => `${Math.round(n)} MONTHS`} /></Pop>
                </g>
              ) : (
                <g>
                  <Txt x={540} y={320} size={44} fill={C.grey} opacity={seg(t, tS5, tS5 + 0.2)}>Google calls that</Txt>
                  {t >= tShort - 0.13 && (() => { const k = slam(t, tShort); return <g transform={`translate(540 470) rotate(-5) scale(${k.s})`} opacity={k.o}><BigWord size={102} fill={C.red}>SHORT-TERM</BigWord></g>; })()}
                  <Pop t={t} at={tShort + 0.4} x={540} y={590} d={0.25}><Float t={t} seed={11}><Pill text={'Google: “short-term … bridge capacity”'} size={30} fill="#fff" /></Float></Pop>
                </g>
              )}
            </g>
          )}
          {scene === 'D' && (
            <g>
              <Mono {...COLD} contrast={0.86}><TradingFloor t={t} tape={'GOOG  •  SPCX  •  NVDA  •  RENT DUE MONTHLY  •  '} /></Mono>
              <Spotlight x={p.px} />
              {t < tLoop ? (
                <g>
                  <Pop t={t} at={tOwn7} x={285} y={420} rot={5 + 4 * Math.sin(t * 2)}><Chip color={C.blue} label="TPU" /></Pop>
                  <Pop t={t} at={tChips7} x={285} y={585} d={0.25}><Pill text={'Google’s own chip'} size={32} fill="#fff" /></Pop>
                  <Pop t={t} at={tHund7 - 0.1} x={700} y={420} d={0.25}><Float t={t} seed={12}><CountUp t={t} a={tHund7} b={tBill7 + 0.45} to={180} size={130} fill={C.green} fmt={(n) => `$${Math.round(n)}B`} /></Float></Pop>
                  <Pop t={t} at={tBill7 + 0.35} x={700} y={520} rot={-2}><Float t={t} seed={13}><Pill text="THIS YEAR, ON ITS OWN" size={32} /></Float></Pop>
                  {t >= tAnyway - 0.13 && (() => { const k = slam(t, tAnyway); return <g transform={`translate(540 440) rotate(-8) scale(${k.s})`} opacity={k.o}><rect x={-430} y={-110} width={860} height={205} fill="#fff" opacity={0.94} /><Stamp text="RENTS ANYWAY" color={C.red} size={104} /></g>; })()}
                </g>
              ) : (
                <g>
                  <Pop t={t} at={tStake} x={330} y={278} rot={-2} d={0.25}><Pill text="STAKE WORTH" size={38} fill="#fff" /></Pop>
                  <Pop t={t} at={tStake + 0.15} x={700} y={300} d={0.25}><Float t={t} seed={14}><CountUp t={t} a={tHund9 - 0.4} b={tBill9 + 0.25} to={100} size={96} fill={C.green} fmt={(n) => `$${Math.round(n)}B+`} /></Float></Pop>
                  <Pop t={t} at={tLoop} x={270} y={470} d={0.3}><Box x={0} y={0} name="GOOGLE" /></Pop>
                  <Pop t={t} at={tLoop + 0.12} x={810} y={470} d={0.3}><Box x={0} y={0} name="SPACEX" sub="SPCX on Nasdaq" /></Pop>
                  <Pop t={t} at={tLoop + 0.25} x={420} y={410}><g transform={`translate(${wig} 0)`}><Arrow len={240} color={C.red} /></g></Pop>
                  <Txt x={540} y={372} size={28} fill={C.red} opacity={seg(t, tLoop + 0.3, tLoop + 0.5)}>RENT: $920M A MONTH</Txt>
                  <Pop t={t} at={tOwns - 0.3} x={660} y={545}><g transform={`translate(${-wig} 0) rotate(180)`}><Arrow len={240} color={C.blue} /></g></Pop>
                  <Txt x={540} y={612} size={28} fill={C.blue} opacity={seg(t, tOwns - 0.2, tOwns)}>OWNS A STAKE</Txt>
                </g>
              )}
            </g>
          )}
          {scene === 'E' && (
            <g>
              <LaunchPad t={t} />
              <Txt x={540} y={272} size={30} fill={C.grey}>ELON MUSK ON X · SAT NOV 28, 1:52 AM</Txt>
              <Pop t={t} at={tMusk + 0.2} x={540} y={370} d={0.3}><Txt size={44}>{'“has expressed interest in'}</Txt></Pop>
              <Pop t={t} at={tMusk + 0.32} x={540} y={428} d={0.3}><Txt size={44}>{'renting more compute from us”'}</Txt></Pop>
              {t < tS11 ? (
                <Pop t={t} at={tMore} x={540} y={590} rot={-4}><Float t={t} seed={15} amp={10}><BigWord size={150} fill={C.red}>MORE?!</BigWord></Float></Pop>
              ) : (
                <Pop t={t} at={tHasnt} x={540} y={560} rot={2}><Float t={t} seed={16}><Pill text="GOOGLE: NO COMMENT" size={48} fill="#fff" /></Float></Pop>
              )}
              <Pop t={t} at={tWord} x={540} y={150} rot={-1}><Float t={t} seed={17}><Pill text="OTHER BIG TENANT: ANTHROPIC, $1.25B A MONTH" size={29} /></Float></Pop>
            </g>
          )}
          {scene === 'END' && <Outro t={t} at={cutEnd} />}

          <Dust t={t} at={tStop} x={p.px + 120} y={GROUND} dir={-1} />
          <Dust t={t} at={tAnyway} x={p.px + 60} y={GROUND} /><Dust t={t} at={tAnyway} x={p.px + 20} y={GROUND} dir={-1} />
          <Dust t={t} at={tAsleep} x={330} y={GROUND} /><Dust t={t} at={tAsleep} x={700} y={GROUND} dir={-1} />
          <Stickman p={p} t={t} ground={GROUND} scale={SCALE} mouth={q.mouth(t)} {...hand} />
          <Zzz t={t} at={tAsleep + 0.2} x={p.px - 317} y={GROUND - 190} />
        </g>
      );
    }}
  </Short>
);
export const duration = tm.duration;
