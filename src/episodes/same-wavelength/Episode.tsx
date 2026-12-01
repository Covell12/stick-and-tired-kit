import React from 'react';
import {cues, pop, REST, RUN_STRIDE, seg, STAND, Timing, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {Stickman} from '../../kit/Stickman';
import {GROUND, Newsroom, Parliament, PressRoom, Street} from '../../kit/backgrounds';
import {BigWord, C, Calendar, CountUp, Dust, Float, Meter, Phone, Pill, Pop, slam, SpeechBubble, Stamp, Txt, Zzz} from '../../kit/props';
import {Outro, SfxCue, Short} from '../../kit/Short';
import timingJson from './timing.json';

// Format: news. Look: full colour, ink sets, the same look as the iran episode. People are being killed in this war, so every joke is on a statement, never on the war.
// New set made for this episode: Parliament (a half-circle of 120 seats that light up by bloc). Library sets: Street, Newsroom, PressRoom.
// Motion: six walks, seats that fill one by one, a phone that rings in his hand, two stamps, a counting meter.
const tm = timingJson as Timing;
const q = cues(tm);
const SCALE = 1.55, CAD = 2.2, RUN_V = RUN_STRIDE * SCALE * CAD;
const BLUE = '#3b82f6', ORANGE = '#f59e0b', GREY = '#7c8794';

const tStop = q.w('s1', 'netanyahu'), tBacked = q.w('s1', 'backed'), tElection = q.w('s1', 'election'), tNow = q.w('s1', 'now'), tWave = q.w('s1', 'wavelength'), tRival = q.w('s1', 'rival');
const cutB = q.s('s2') - 0.15, tS2 = q.s('s2'), tOct = q.w('s2', 'october'), tSide = q.w('s2', 'side'), tEight = q.w('s2', 'eight'), tShort = q.w('s2', 'short');
const tS3 = q.s('s3'), tEis3 = q.w('s3', 'eisenkot'), tArmy = q.w('s3', 'army'), tFirst3 = q.w('s3', 'first'), tGov = q.w('s3', 'government');
const cutC = q.s('s4') - 0.15, tS4 = q.s('s4'), tAP = q.w('s4', 'ap'), tAsked = q.w('s4', 'asked'), tStrike = q.w('s4', 'strike');
const tS5 = q.s('s5'), tTalked = q.w('s5', 'talked'), tS6 = q.s('s6'), tOffice = q.w('s6', 'office'), tFake = q.w('s6', 'fake');
const cutD = q.s('s7') - 0.15, tS7 = q.s('s7'), tNight = q.w('s7', 'night'), tCalled = q.w('s7', 'called'), tFirst7 = q.w('s7', 'first');
const tS8 = q.s('s8'), tVery = q.w('s8', 'very'), tTalk = q.w('s8', 'talk');
const cutE = q.s('s9') - 0.15, tS9 = q.s('s9'), tSigned = q.w('s9', 'signed'), tBennett = q.w('s9', 'bennett');
const tS10 = q.s('s10'), tVideo = q.w('s10', 'video'), tNumber = q.w('s10', 'number'), tTwo = q.w('s10', 'two');
const tLie = q.s('s11'), cutEnd = q.e('s11') + 0.25, tAsleep = cutEnd + 0.25 + 0.38;
const scrollAt = (t: number) => (t < tStop ? RUN_V * t : RUN_V * tStop + RUN_V * 0.3 * (seg(t, tStop, tStop + 0.3) - seg(t, tStop, tStop + 0.3) ** 2 / 2));

const P = new Tracks();
P.K(0, {px: 420, face: 1}, 'lin');
act.skid(P, tStop);
P.K(tElection + 0.2, {...REST, ...POSE.neutralFace, ...POSE.presentUp}); P.H(tNow);
P.K(tNow + 0.25, {...REST, ...POSE.neutralFace, ...POSE.think}); P.H(tWave - 0.05);
act.doubleTake(P, tWave); P.H(cutB);
// parliament: the count
P.K(cutB + 0.01, {px: 300, ...STAND, ...REST, ...POSE.neutralFace, face: 0.6}, 'lin');
act.walkTo(P, tS2 + 0.05, 700, 0.75);
P.K(tOct + 0.6, {...REST, ...POSE.lookUp, face: -0.4}); P.H(tSide);
P.K(tSide + 0.2, {...REST, ...POSE.presentUp, face: -0.4}); P.H(tEight - 0.05);
act.hop(P, tEight, 22);
P.H(tS3); P.K(tS3 + 0.05, {...REST, ...POSE.neutralFace, ...STAND, face: -0.6});
act.walkTo(P, tS3 + 0.1, 320, 0.75);
P.K(tArmy, {...REST, ...POSE.presentUp, face: 0.4}); P.H(tFirst3);
P.K(tFirst3 + 0.2, {...REST, ...POSE.fingerUp, face: 0.3}); P.H(cutC);
// newsroom: the report and the denial
P.K(cutC + 0.01, {px: 300, ...STAND, ...REST, ...POSE.neutralFace, face: 0.6}, 'lin');
act.walkTo(P, tS4 + 0.05, 600, 0.7);
P.K(tAP + 0.5, {...REST, ...POSE.lookUp, face: -0.3, eo: 1.3}); P.H(tStrike - 0.05);
act.recoil(P, tStrike, 80);
P.H(tS5 + 0.1); P.K(tS5 + 0.3, {...REST, ...POSE.neutralFace, ...POSE.think}); P.H(tTalked);
act.nod(P, tTalked + 0.05);
P.H(tS6 + 0.05); P.K(tS6 + 0.1, {...REST, ...POSE.neutralFace, ...STAND, face: -0.5});
act.walkTo(P, tS6 + 0.15, 215, 0.6);
P.H(tFake - 0.1); act.shock(P, tFake - 0.05); P.H(cutD);
// press room: the call
P.K(cutD + 0.01, {px: 700, ...STAND, ...REST, ...POSE.neutralFace, face: -0.5}, 'lin');
act.walkTo(P, tS7 + 0.05, 400, 0.7);
P.K(tCalled + 0.15, {...REST, ...POSE.sip, face: 0.4}); P.H(tS8 - 0.05);
P.K(tS8 + 0.25, {...REST, ...POSE.neutralFace, ...POSE.lookUp, face: 0.3}); P.H(tVery);
act.lookAround(P, tVery + 0.05, 1);
P.K(tTalk + 0.35, {...REST, ...POSE.shrug, ...POSE.lookCam}); P.H(cutE);
// parliament again: the deal and the offer
P.K(cutE + 0.01, {px: 320, ...STAND, ...REST, ...POSE.neutralFace, face: 0.5}, 'lin');
P.K(tS9 + 0.4, {...POSE.presentUp}); P.H(tSigned - 0.05);
act.hop(P, tSigned + 0.2, 20);
P.H(tBennett); P.K(tBennett + 0.1, {...REST, ...POSE.neutralFace, ...STAND});
act.walkTo(P, tBennett + 0.15, 680, 0.6);
P.K(tVideo, {...REST, ...POSE.lookUp, face: -0.4}); P.H(tNumber - 0.05);
act.recoil(P, tNumber + 0.1, -70);
P.H(tTwo + 0.5); P.K(tTwo + 0.8, {...REST, ...POSE.facepalm}); P.H(tLie - 0.1);
P.K(tLie + 0.2, {...STAND, ...REST, ...POSE.weary, ...POSE.lookCam}); P.H(cutEnd);
P.K(cutEnd + 0.01, {...STAND, ...POSE.weary, px: 640, face: 0}, 'lin');
act.sleep(P, cutEnd + 0.25, 640);

const CAM = new Tracks({z: 1.12, cx: 540, cy: 1000});
CAM.H(tStop - 0.05).K(tStop + 0.35, {z: 1, cy: 960}, 'out').H(tWave - 0.02).K(tWave + 0.14, {z: 1.12, cy: 760}, 'out').H(cutB - 0.02).K(cutB, {z: 1.04, cx: 500, cy: 940}, 'lin');
CAM.H(tS2 + 0.05).K(tS2 + 0.9, {cx: 590}, 'io').H(tEight - 0.02).K(tEight + 0.14, {z: 1.12, cx: 540, cy: 760}, 'out').H(tS3).K(tS3 + 0.9, {z: 1.04, cx: 500, cy: 940}, 'io');
CAM.H(tFirst3).K(tFirst3 + 0.5, {z: 1.08, cx: 540, cy: 800}, 'io');
CAM.H(cutC - 0.02).K(cutC, {z: 1.04, cx: 500, cy: 900}, 'lin').H(tS4 + 0.05).K(tS4 + 0.9, {cx: 580}, 'io').H(tStrike - 0.02).K(tStrike + 0.14, {z: 1.12, cx: 540, cy: 720}, 'out');
CAM.H(tS5).K(tS5 + 0.6, {z: 1.04, cy: 860}, 'io').H(tFake - 0.02).K(tFake + 0.14, {z: 1.13, cx: 540, cy: 720}, 'out');
CAM.H(cutD - 0.02).K(cutD, {z: 1.04, cx: 590, cy: 940}, 'lin').H(tS7 + 0.05).K(tS7 + 0.9, {cx: 500}, 'io').H(tS8).K(tS8 + 0.6, {z: 1.08, cx: 540, cy: 760}, 'io');
CAM.H(cutE - 0.02).K(cutE, {z: 1.04, cx: 500, cy: 900}, 'lin').H(tSigned + 0.18).K(tSigned + 0.32, {z: 1.12, cx: 540, cy: 720}, 'out').H(tBennett + 0.15).K(tBennett + 0.9, {z: 1.04, cx: 580, cy: 900}, 'io');
CAM.H(tTwo - 0.02).K(tTwo + 0.14, {z: 1.12, cx: 540, cy: 720}, 'out').H(tTwo + 0.6).K(tTwo + 1.0, {z: 1, cy: 960}, 'io');
CAM.H(tLie - 0.05).K(tLie + 0.6, {z: 1.2, cy: 1010}, 'io').H(cutEnd - 0.02).K(cutEnd, {z: 1, cx: 540, cy: 960}, 'lin');
const IMPACTS: [number, number][] = [[tStop, 10], [tWave, 12], [tEight, 12], [tStrike, 12], [tFake, 18], [tSigned + 0.25, 14], [tTwo, 12], [tAsleep, 12]];
const steps = (a: number, n: number, every = 0.2): SfxCue[] => Array.from({length: n}).map((_, i): SfxCue => [i % 2 ? 'step2' : 'step', a + (i + 0.6) * every, 0.4]);
const SFX: SfxCue[] = [
  ...steps(0.1, 4, 0.21), ['skid', tStop, 0.45], ['pop', tBacked], ['pop_hi', tElection], ['pop_lo', tNow], ['pop', tWave], ['huh', tRival + 0.2, 0.25],
  ...steps(tS2 + 0.05, 3), ['paper', tOct, 0.4], ...Array.from({length: 7}).map((_, i): SfxCue => ['tick', tOct + 0.65 + i * 0.13, 0.35]), ['thud', tEight, 0.6],
  ...steps(tS3 + 0.1, 3), ...Array.from({length: 6}).map((_, i): SfxCue => ['tick', tEis3 + i * 0.13, 0.35]), ['pop_hi', tArmy], ['bell', tFirst3 + 0.2, 0.3],
  ...steps(tS4 + 0.05, 3), ['paper', tAP, 0.5], ['pop', tAsked], ['pop_lo', tStrike], ['pop_hi', tS5 + 0.3], ['pop', tTalked + 0.2], ...steps(tS6 + 0.15, 3), ['stamp', tFake, 0.9],
  ...steps(tS7 + 0.05, 3), ['tick', tNight, 0.5], ['ring', tCalled - 0.15, 0.5], ['click', tFirst7 + 0.35, 0.6], ['pop', tS8 + 0.1], ['huh', tTalk + 0.4, 0.25],
  ['pop', tS9 + 0.2], ['stamp', tSigned + 0.25, 0.8], ...steps(tBennett + 0.15, 3), ['pop_lo', tBennett + 0.2], ['pop', tVideo], ['pop_hi', tNumber], ['rimshot', tTwo + 0.35, 0.3], ['tick', tTwo + 1.3, 0.4],
  ['slide_down', cutEnd + 0.3, 0.25], ['fall', tAsleep, 0.6], ['pop', cutEnd + 0.15], ['pop_hi', cutEnd + 0.33], ['bell', cutEnd + 0.6, 0.22], ['snore', tAsleep + 0.5, 0.3],
];
const Line: React.FC<{x?: number; y: number; size?: number; fill?: string; children: React.ReactNode}> = ({x = 540, y, size = 28, fill = C.grey, children}) => <Txt x={x} y={y} size={size} weight={500} fill={fill}>{children}</Txt>;

export const SameWavelengthEpisode: React.FC = () => (
  <Short tm={tm} voice="same-wavelength/vo.wav" cam={CAM} impacts={IMPACTS} cuts={[cutB, cutC, cutD, cutE, cutEnd]} sfx={SFX}>
    {(t) => {
      const p = alive(P, t, {runUntil: tStop, cadence: CAD});
      const scene = t < cutB ? 'A' : t < cutC ? 'B' : t < cutD ? 'C' : t < cutE ? 'D' : t < cutEnd ? 'E' : 'END';
      const a = seg(t, tOct + 0.6, tSide + 0.3), b = seg(t, tEis3, tEis3 + 0.8), c = seg(t, tFirst3 - 0.6, tFirst3);
      const hand = scene === 'D' && t >= tCalled - 0.2 ? {handBUp: <g transform={`scale(${0.42 * pop(t, tCalled - 0.2, 0.3)})`}><Phone t={t} ring={t < tFirst7 + 0.3} /></g>} : {};
      return (
        <g>
          {scene === 'A' && (
            <g>
              <Street t={t} scroll={scrollAt(t)} />
              <Pop t={t} at={0.45} x={540} y={160} d={0.25}><Pill text="WASHINGTON AND JERUSALEM · DEC 1, 2026" size={28} fill="#fff" /></Pop>
              <Pop t={t} at={tBacked} x={540} y={280} rot={-3}><Float t={t} seed={1}><BigWord size={74} fill={C.blue}>TRUMP BACKED</BigWord></Float></Pop>
              <Pop t={t} at={tStop} x={540} y={375} rot={-3}><Float t={t} seed={2}><BigWord size={74} fill={C.blue}>NETANYAHU</BigWord></Float></Pop>
              <Pop t={t} at={tElection} x={540} y={455} rot={1}><Float t={t} seed={3}><Pill text="before Israel's election, Oct 27" size={30} /></Float></Pop>
              <Pop t={t} at={tWave} x={540} y={575} rot={3}><Float t={t} seed={4}><BigWord size={60} fill={C.red}>{'“SAME WAVELENGTH”'}</BigWord></Float></Pop>
              <Pop t={t} at={tRival} x={760} y={668} rot={-2}><Float t={t} seed={5}><Pill text="as Netanyahu's rival" size={34} fill="#fff" /></Float></Pop>
            </g>
          )}
          {(scene === 'B' || scene === 'E') && (
            <Parliament t={t} seats={[[53, BLUE], [48, ORANGE], [19, GREY]]} lit={scene === 'E' ? 1 : (53 * a + 48 * b + 19 * c) / 120}>
              {scene === 'B' && t < tS3 && (
                <g>
                  <Line y={262}>ISRAEL VOTES · KNESSET: 120 SEATS</Line>
                  <Pop t={t} at={tOct} x={270} y={440} rot={-5}><Float t={t} seed={6}><g transform="scale(0.9)"><Calendar month="OCT" day="27" /></g></Float></Pop>
                  <Pop t={t} at={tOct + 0.5} x={670} y={318} rot={-1}><Pill text="Netanyahu's side" size={32} fill={BLUE} color="#fff" /></Pop>
                  <Pop t={t} at={tOct + 0.6} x={670} y={400} rot={1}><Float t={t} seed={7}><CountUp t={t} a={tOct + 0.6} b={tSide + 0.3} to={53} size={76} fill={BLUE} fmt={(n) => `${Math.round(n)} SEATS`} /></Float></Pop>
                  <Pop t={t} at={tSide + 0.3} x={670} y={480} rot={-1}><Float t={t} seed={8}><Pill text="53 of 120 seats, 61 needed" size={27} /></Float></Pop>
                  {t >= tEight - 0.13 && (() => { const k = slam(t, tEight); return <g transform={`translate(560 610) rotate(-6) scale(${k.s * 0.66})`} opacity={k.o}><rect x={-290} y={-100} width={580} height={190} fill="#fff" opacity={0.93} /><Stamp text="8 SHORT" color={C.red} size={108} /></g>; })()}
                </g>
              )}
              {scene === 'B' && t >= tS3 && (
                <g>
                  <Line y={262}>THE OTHER SIDE</Line>
                  <Pop t={t} at={tS3 + 0.05} x={540} y={345} rot={-2}><Float t={t} seed={9}><BigWord size={74} fill={ORANGE}>GADI EISENKOT</BigWord></Float></Pop>
                  <Pop t={t} at={tArmy} x={540} y={430} rot={1}><Float t={t} seed={10}><Pill text="former army chief of staff" size={32} fill="#fff" /></Float></Pop>
                  <Pop t={t} at={tEis3 + 0.6} x={540} y={520} rot={-1}><Float t={t} seed={11}><Pill text="his side: 48, Arab parties: 19" size={32} /></Float></Pop>
                  <Pop t={t} at={tFirst3} x={540} y={625} rot={2}><Float t={t} seed={12}><Pill text="mandate from President Herzog" size={32} fill={C.green} color="#fff" /></Float></Pop>
                </g>
              )}
              {scene === 'E' && t < tS10 && (
                <g>
                  <Line y={262}>COALITION TALKS</Line>
                  <Pop t={t} at={tS9 + 0.2} x={540} y={350} rot={-2}><Float t={t} seed={13}><BigWord size={64} fill={ORANGE}>EISENKOT + BENNETT</BigWord></Float></Pop>
                  {t >= tSigned + 0.12 && (() => { const k = slam(t, tSigned + 0.25); return <g transform={`translate(440 480) rotate(-7) scale(${k.s * 0.6})`} opacity={k.o}><rect x={-240} y={-95} width={480} height={180} fill="#fff" opacity={0.93} /><Stamp text="SIGNED" color={C.green} size={110} /></g>; })()}
                  <g transform="translate(330 610)" opacity={seg(t, tBennett - 0.1, tBennett + 0.1)}><Meter w={520} h={44} p={(48 / 61) * seg(t, tBennett, tBennett + 0.5)} color={ORANGE} label="48 OF THE 61 NEEDED" /></g>
                  <Pop t={t} at={tBennett + 0.4} x={800} y={500} rot={4}><Float t={t} seed={23}><Pill text="still short of 61" size={28} fill={C.red} color="#fff" /></Float></Pop>
                </g>
              )}
              {scene === 'E' && t >= tS10 && (
                <g>
                  <Line y={262}>NETANYAHU, IN A VIDEO</Line>
                  <Pop t={t} at={tS10 + 0.05} x={420} y={410} rot={-2}><Float t={t} seed={14}><SpeechBubble w={500} h={220} side={-1}><Txt y={-30} size={36}>{'“willing to give up'}</Txt><Txt y={18} size={36} fill={C.red}>{'the top spot”'}</Txt><Txt y={70} size={24} weight={500} fill={C.grey}>Benjamin Netanyahu, Dec 1</Txt></SpeechBubble></Float></Pop>
                  <Pop t={t} at={tNumber} x={790} y={430} rot={8}><Float t={t} seed={15}><BigWord size={120} fill={BLUE}>#2</BigWord></Float></Pop>
                  <Pop t={t} at={tTwo + 0.5} x={400} y={640} rot={-1}><Float t={t} seed={16}><Pill text="deadline can stretch to Dec 20" size={32} /></Float></Pop>
                </g>
              )}
            </Parliament>
          )}
          {scene === 'C' && (
            <Newsroom t={t} ticker="AP: NETANYAHU SOUGHT U.S. PERMISSION TO STRIKE IRAN   NETANYAHU'S OFFICE: FAKE NEWS   COALITION TALKS CONTINUE">
              <g transform={`translate(${-900 * (1 - seg(t, tAP - 0.15, tAP + 0.1))} 0)`}>
                <rect x={150} y={250} width={780} height={250} rx={10} fill="#fff" stroke="#1b1b1f" strokeWidth={6} transform="rotate(-1.5 540 375)" />
                <Txt x={185} y={305} size={28} fill={C.red} anchor="start">THE ASSOCIATED PRESS · MON, NOV 30</Txt>
                <Txt x={185} y={365} size={40} anchor="start">Netanyahu sought U.S.</Txt><Txt x={185} y={415} size={40} anchor="start">permission to strike Iran</Txt>
                <Txt x={185} y={468} size={25} weight={500} fill={C.grey} anchor="start">source: officials from 2 Middle Eastern countries</Txt>
              </g>
              <Pop t={t} at={tS5 + 0.3} out={tS6 + 0.1} x={390} y={600} rot={-3}><Float t={t} seed={17}><Pill text="White House: discouraged it" size={27} fill={C.blue} color="#fff" /></Float></Pop>
              <Pop t={t} at={tTalked + 0.2} out={tS6 + 0.1} x={770} y={620} rot={3}><Float t={t} seed={18}><SpeechBubble w={300} h={130} side={1}><Txt y={-8} size={32}>{'“a step away”'}</Txt><Txt y={32} size={21} weight={500} fill={C.grey}>a regional official, to AP</Txt></SpeechBubble></Float></Pop>
              <Pop t={t} at={tOffice} x={540} y={540} d={0.2}><Pill text="Netanyahu's office calls the report:" size={30} fill="#fff" /></Pop>
              {t >= tFake - 0.13 && (() => { const k = slam(t, tFake); return <g transform={`translate(560 632) rotate(-5) scale(${k.s * 0.58})`} opacity={k.o}><rect x={-400} y={-100} width={800} height={190} fill="#fff" opacity={0.95} /><Stamp text="“FAKE NEWS”" color={C.red} size={104} /></g>; })()}
            </Newsroom>
          )}
          {scene === 'D' && (
            <PressRoom t={t} podiumX={870}>
              <Pop t={t} at={tNight} x={215} y={335} rot={-5}><Float t={t} seed={19}><g transform="scale(0.68)"><Calendar month="NOV" day="30" /></g></Float></Pop>
              <Pop t={t} at={tCalled} out={tS8} x={640} y={330} rot={2}><Float t={t} seed={20}><Pill text="Trump calls Eisenkot" size={36} /></Float></Pop>
              <Pop t={t} at={tFirst7} out={tS8} x={640} y={420} rot={-2}><Float t={t} seed={21}><Pill text="their first call" size={32} fill="#fff" /></Float></Pop>
              <Pop t={t} at={tS8} x={640} y={480} rot={1}>
                <Float t={t} seed={22}><SpeechBubble w={570} h={330} side={-1}><Txt y={-92} size={31}>{'“a long talk, a very good talk,'}</Txt><Txt y={-50} size={31}>a very constructive talk,</Txt><Txt y={-8} size={31}>{"and we're all on the"}</Txt><Txt y={40} size={40} fill={C.red}>{'same wavelength.”'}</Txt><Txt y={98} size={24} weight={500} fill={C.grey}>President Trump, White House, Dec 1</Txt></SpeechBubble></Float>
              </Pop>
            </PressRoom>
          )}
          {scene === 'END' && <Outro t={t} at={cutEnd} />}

          <Dust t={t} at={tStop} x={p.px + 120} y={GROUND} dir={-1} />
          <Dust t={t} at={tAsleep} x={330} y={GROUND} /><Dust t={t} at={tAsleep} x={700} y={GROUND} dir={-1} />
          <Stickman p={p} t={t} ground={GROUND} scale={SCALE} mouth={q.mouth(t)} {...hand} />
          <Zzz t={t} at={tAsleep + 0.2} x={p.px - 317} y={GROUND - 190} />
        </g>
      );
    }}
  </Short>
);
export const duration = tm.duration;
