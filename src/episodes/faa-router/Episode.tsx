import React from 'react';
import {cues, lerp, REST, RUN_STRIDE, seg, STAND, Timing, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {INK, Stickman} from '../../kit/Stickman';
import {Airport, Capitol, GROUND, Newsroom, ServerRoom, Street} from '../../kit/backgrounds';
import {BigWord, Burst, C, Calendar, CountUp, Dust, Float, Particles, Pill, Pop, slam, SpeechBubble, Stamp, Txt, Zzz} from '../../kit/props';
import {Outro, SfxCue, Short} from '../../kit/Short';
import timingJson from './timing.json';

// Format: news. Look: full colour, ink sets, the same look as the iran episode (the channel's best performer so far).
// New set made for this episode: Airport (departures board, window with a parked airliner). Library set from an earlier episode: ServerRoom.
// Motion: six walks, a router he shoves and stomps into place, signals that flood a diagram, 22 control centres that turn red one by one.
const tm = timingJson as Timing;
const q = cues(tm);
const SCALE = 1.55, CAD = 2.2, RUN_V = RUN_STRIDE * SCALE * CAD;

const tStop = q.w('s1', 'router'), tOne = q.w('s1', 'one'), tArk = q.w('s1', 'arkansas'), tGrounded = q.w('s1', 'grounded'), tFive = q.w('s1', 'five');
const cutB = q.s('s2') - 0.15, tS2 = q.s('s2'), tNov = q.w('s2', 'november'), tStopped = q.w('s2', 'stopped'), tEighteen = q.w('s2', 'eighteen'), tHit = q.w('s2', 'hit');
const cutC = q.s('s3') - 0.15, tS3 = q.s('s3'), tBoss = q.w('s3', 'boss'), tWhy = q.w('s3', 'why');
const cutD = q.s('s4') - 0.15, tS4 = q.s('s4'), tInstall = q.w('s4', 'install'), tOct = q.w('s4', 'october'), tFailed = q.w('s4', 'failed');
const tS5 = q.s('s5'), tNov5 = q.w('s5', 'november'), tForced = q.w('s5', 'forced');
const tS6 = q.s('s6'), tFiber = q.w('s6', 'fiber'), tFault = q.w('s6', 'fault'), tSpilled = q.w('s6', 'spilled'), tCopper = q.w('s6', 'copper');
const tS7 = q.s('s7'), tFlooded = q.w('s7', 'flooded');
const cutE = q.s('s8') - 0.15, tS8 = q.s('s8'), tBlames8 = q.w('s8', 'blames'), tTogether = q.w('s8', 'together');
const tS9 = q.s('s9'), tMaker = q.w('s9', 'maker'), tSetup = q.w('s9', 'setup');
const cutF = q.s('s10') - 0.15, tS10 = q.s('s10'), tWants = q.w('s10', 'wants'), tFifty = q.w('s10', 'fifty'), tMore = q.w('s10', 'more');
const tLie = q.s('s11'), cutEnd = q.e('s11') + 0.25, tAsleep = cutEnd + 0.25 + 0.38;
const tLand = tForced + 0.27;                         // the stomp lands: the router goes in
const scrollAt = (t: number) => (t < tStop ? RUN_V * t : RUN_V * tStop + RUN_V * 0.3 * (seg(t, tStop, tStop + 0.3) - seg(t, tStop, tStop + 0.3) ** 2 / 2));

const P = new Tracks();
P.K(0, {px: 420, face: 1}, 'lin');
act.skid(P, tStop);
P.K(tArk + 0.3, {...REST, ...POSE.neutralFace, ...POSE.presentUp}); P.H(tGrounded - 0.1);
act.shock(P, tGrounded - 0.05); P.H(cutB);
// airport: the day everything stopped
P.K(cutB + 0.01, {px: 300, ...STAND, ...REST, ...POSE.neutralFace, face: 0.6}, 'lin');
act.walkTo(P, tS2 + 0.05, 660, 0.7);
P.K(tNov + 0.9, {...REST, ...POSE.lookUp, face: -0.3}); P.H(tStopped - 0.05);
act.recoil(P, tStopped, 90);
P.H(tEighteen - 0.1); P.K(tEighteen, {...REST, ...POSE.neutralFace, ...STAND});
act.walkTo(P, tEighteen + 0.02, 230, 0.7);
P.K(tHit + 0.15, {...REST, ...POSE.ohNo}); P.H(cutC);
// capitol: the testimony
P.K(cutC + 0.01, {px: 330, ...STAND, ...REST, ...POSE.neutralFace, face: 0.5}, 'lin');
P.K(tS3 + 0.4, {...POSE.presentUp}); P.H(tBoss);
act.nod(P, tBoss + 0.1);
P.K(tWhy + 0.2, {...REST, ...POSE.neutralFace, ...POSE.fingerUp}); P.H(cutD);
// server room: the install
P.K(cutD + 0.01, {px: 280, ...STAND, ...REST, ...POSE.neutralFace, face: 0.6}, 'lin');
act.walkTo(P, tS4 + 0.05, 640, 0.75);
act.leanIn(P, tInstall + 0.1, 1);
P.H(tFailed - 0.1); act.recoil(P, tFailed, 110);
P.H(tS5); P.K(tS5 + 0.05, {...REST, ...POSE.neutralFace, ...STAND, face: -0.6});
act.walkTo(P, tS5 + 0.05, 400, 0.3);
P.K(tNov5 - 0.02, {...REST, ...POSE.neutralFace, ...STAND, face: 0.6});
act.walkTo(P, tNov5, 660, 0.4);
P.H(Math.max(tForced - 0.02, tNov5 + 0.56)); act.stomp(P, Math.max(tForced, tNov5 + 0.58));
P.K(tLand + 0.4, {...REST, ...POSE.smug}); P.H(tS6);
P.K(tS6 + 0.1, {...REST, ...POSE.neutralFace, ...STAND, face: -0.5});
act.walkTo(P, tS6 + 0.15, 340, 0.7);
P.K(tFault, {...REST, ...POSE.lookUp, face: 0.3}); P.H(tSpilled - 0.05);
act.lookAround(P, tSpilled, 2);
P.H(tS7 + 0.1); P.K(tS7 + 0.3, {...REST, ...POSE.neutralFace, ...POSE.presentUp, face: 0.3}); P.H(tFlooded - 0.1);
act.shock(P, tFlooded - 0.05); P.H(cutE);
// newsroom: who blames whom
P.K(cutE + 0.01, {px: 540, ...STAND, ...REST, ...POSE.neutralFace, face: -0.6}, 'lin');
P.K(tS8 + 0.3, {...POSE.pointLeft}); P.H(tTogether);
P.K(tTogether + 0.2, {...REST, ...POSE.neutralFace, ...POSE.think}); P.H(tS9);
P.K(tS9 + 0.2, {...REST, ...POSE.neutralFace, ...POSE.pointRight, face: 0.6}); P.H(tSetup - 0.05);
P.K(tSetup + 0.2, {...REST, ...POSE.shrug, ...POSE.lookCam}); P.H(cutF);
// capitol again: the bill
P.K(cutF + 0.01, {px: 720, ...STAND, ...REST, ...POSE.neutralFace, face: -0.5}, 'lin');
act.walkTo(P, tS10 + 0.05, 400, 0.8);
P.K(tWants + 0.2, {...REST, ...POSE.holdOut, face: 0.4}); P.H(tFifty - 0.05);
act.bounce(P, tFifty, 2);
P.H(tMore + 0.1); P.K(tMore + 0.4, {...REST, ...POSE.facepalm}); P.H(tLie - 0.1);
P.K(tLie + 0.2, {...STAND, ...REST, ...POSE.weary, ...POSE.lookCam}); P.H(cutEnd);
P.K(cutEnd + 0.01, {...STAND, ...POSE.weary, px: 640, face: 0}, 'lin');
act.sleep(P, cutEnd + 0.25, 640);

const CAM = new Tracks({z: 1.12, cx: 540, cy: 1000});
CAM.H(tStop - 0.05).K(tStop + 0.35, {z: 1, cy: 960}, 'out').H(tGrounded - 0.02).K(tGrounded + 0.14, {z: 1.13, cy: 760}, 'out').H(cutB - 0.02).K(cutB, {z: 1.05, cx: 500, cy: 900}, 'lin');
CAM.H(tS2 + 0.05).K(tS2 + 0.9, {cx: 590}, 'io').H(tStopped - 0.02).K(tStopped + 0.14, {z: 1.12, cx: 540, cy: 720}, 'out').H(tEighteen).K(tEighteen + 0.8, {z: 1.04, cx: 520, cy: 880}, 'io');
CAM.H(cutC - 0.02).K(cutC, {z: 1, cx: 540, cy: 960}, 'lin').H(tBoss).K(tBoss + 0.5, {z: 1.1, cx: 580, cy: 780}, 'io');
CAM.H(cutD - 0.02).K(cutD, {z: 1.05, cx: 480, cy: 980}, 'lin').H(tS4 + 0.05).K(tS4 + 0.9, {cx: 600}, 'io').H(tFailed - 0.02).K(tFailed + 0.14, {z: 1.12, cx: 620, cy: 1020}, 'out');
CAM.H(tS5).K(tS5 + 0.5, {z: 1.02, cx: 520, cy: 980}, 'io').H(tNov5).K(tNov5 + 0.5, {cx: 600}, 'io').H(tLand - 0.02).K(tLand + 0.12, {z: 1.16, cx: 680, cy: 1080}, 'out');
CAM.H(tS6).K(tS6 + 0.8, {z: 1.04, cx: 520, cy: 800}, 'io').H(tFlooded - 0.02).K(tFlooded + 0.14, {z: 1.12, cx: 540, cy: 720}, 'out');
CAM.H(cutE - 0.02).K(cutE, {z: 1.04, cx: 500, cy: 860}, 'lin').H(tS9).K(tS9 + 0.6, {cx: 580}, 'io');
CAM.H(cutF - 0.02).K(cutF, {z: 1.04, cx: 600, cy: 940}, 'lin').H(tS10 + 0.05).K(tS10 + 0.9, {cx: 500}, 'io').H(tFifty - 0.02).K(tFifty + 0.14, {z: 1.12, cx: 540, cy: 680}, 'out').H(tMore + 0.2).K(tMore + 0.7, {z: 1, cy: 960}, 'io');
CAM.H(tLie - 0.05).K(tLie + 0.6, {z: 1.2, cy: 1010}, 'io').H(cutEnd - 0.02).K(cutEnd, {z: 1, cx: 540, cy: 960}, 'lin');
const IMPACTS: [number, number][] = [[tStop, 10], [tGrounded, 16], [tStopped, 12], [tFailed, 12], [tLand, 20], [tFlooded, 14], [tFifty, 12], [tAsleep, 12]];
const steps = (a: number, n: number, every = 0.2): SfxCue[] => Array.from({length: n}).map((_, i): SfxCue => [i % 2 ? 'step2' : 'step', a + (i + 0.6) * every, 0.4]);
const flips = [0, 1, 2, 3, 4].map((i) => tStopped + i * 0.16);
const SFX: SfxCue[] = [
  ...steps(0.1, 6, 0.21), ['skid', tStop, 0.45], ['pop', tOne], ['pop_hi', tArk], ['stamp', tGrounded, 0.8], ['tick', tFive, 0.5],
  ...steps(tS2 + 0.05, 3), ['paper', tNov, 0.4], ...flips.map((f): SfxCue => ['click', f, 0.6]), ...steps(tEighteen + 0.02, 3), ['tick', tEighteen + 0.1, 0.4], ['tick', tEighteen + 0.4, 0.4], ['pop_lo', tHit],
  ['pop', tS3 + 0.1], ['stamp', tBoss + 0.5, 0.5],
  ...steps(tS4 + 0.05, 4), ['paper', tOct, 0.4], ['whoosh', tInstall + 0.1, 0.3], ['boing', tFailed, 0.5], ['snap', tFailed + 0.05, 0.6],
  ...steps(tS5 + 0.08, 2), ...steps(tNov5, 2), ['tick', tNov5, 0.5], ['thud', tLand, 0.9], ['snap', tLand + 0.08, 0.5],
  ...steps(tS6 + 0.15, 3), ['pop', tFiber], ['glass', tFault, 0.35], ['pop_lo', tCopper], ...Array.from({length: 9}).map((_, i): SfxCue => ['tick', tS7 + 0.15 + i * (tFlooded - tS7) / 9, 0.35]), ['huh', tFlooded + 0.2, 0.25],
  ['pop', tS8 + 0.1], ['pop_lo', tTogether], ['pop_hi', tS9 + 0.1], ['rimshot', tSetup + 0.35, 0.3],
  ...steps(tS10 + 0.05, 4), ['pop', tWants], ['coins', tFifty, 0.6], ['coins', tFifty + 0.5, 0.4], ['pop_lo', tMore + 0.3],
  ['slide_down', cutEnd + 0.3, 0.25], ['fall', tAsleep, 0.6], ['pop', cutEnd + 0.15], ['pop_hi', cutEnd + 0.33], ['bell', cutEnd + 0.6, 0.22], ['snore', tAsleep + 0.5, 0.3],
];

const Line: React.FC<{x?: number; y: number; size?: number; fill?: string; children: React.ReactNode}> = ({x = 540, y, size = 28, fill = C.grey, children}) => <Txt x={x} y={y} size={size} weight={500} fill={fill}>{children}</Txt>;
/** The router: a flat box with two aerials and lights. `on` lights it; `err` makes the lights red. Origin = bottom centre. */
const Router: React.FC<{t: number; on?: boolean; err?: boolean}> = ({t, on, err}) => (
  <g>
    <path d="M-70 -70 L-90 -150 M70 -70 L90 -150" stroke={INK} strokeWidth={9} strokeLinecap="round" />
    <rect x={-110} y={-72} width={220} height={72} rx={12} fill="#39445f" stroke={INK} strokeWidth={8} />
    {[0, 1, 2, 3].map((i) => <circle key={i} cx={-66 + i * 32} cy={-36} r={9} fill={err ? C.red : on ? '#7dff9b' : '#6b7386'} opacity={on || err ? (Math.sin(t * 9 + i * 1.7) > -0.2 ? 1 : 0.3) : 1} />)}
    <rect x={56} y={-48} width={36} height={22} rx={4} fill="#1a2032" />
  </g>
);
const CITIES = ['NEW YORK', 'CHICAGO', 'DALLAS', 'DENVER', 'ATLANTA'];

export const FaaRouterEpisode: React.FC = () => (
  <Short tm={tm} voice="faa-router/vo.wav" cam={CAM} impacts={IMPACTS} cuts={[cutB, cutC, cutD, cutE, cutF, cutEnd]} sfx={SFX}>
    {(t) => {
      const p = alive(P, t, {runUntil: tStop, cadence: CAD});
      const scene = t < cutB ? 'A' : t < cutC ? 'B' : t < cutD ? 'C' : t < cutE ? 'D' : t < cutF ? 'E' : t < cutEnd ? 'F' : 'END';
      const shove = seg(t, tInstall + 0.1, tInstall + 0.4) * (1 - seg(t, tFailed, tFailed + 0.15)), inRack = t >= tLand;
      const routerX = inRack ? 885 : 800 + 50 * shove + (t >= tFailed && t < tFailed + 0.4 ? -30 * Math.sin((t - tFailed) * 16) * (1 - (t - tFailed) / 0.4) : 0);
      const redN = Math.round(17 * seg(t, tS7 + 0.1, tFlooded));
      return (
        <g>
          {scene === 'A' && (
            <g>
              <Street t={t} scroll={scrollAt(t)} />
              <Pop t={t} at={0.45} x={540} y={170} d={0.25}><Pill text="THE F.A.A. SAYS · DEC 1" size={34} fill="#fff" /></Pop>
              <Pop t={t} at={tOne} x={540} y={300} rot={-3}><Float t={t} seed={1}><BigWord size={118} fill={C.blue}>ONE ROUTER</BigWord></Float></Pop>
              <Pop t={t} at={tArk} x={540} y={420} rot={2}><Float t={t} seed={2}><Pill text="El Dorado, Arkansas" size={38} /></Float></Pop>
              {t >= tGrounded - 0.13 && (() => { const k = slam(t, tGrounded); return <g transform={`translate(540 560) rotate(-6) scale(${k.s * 0.8})`} opacity={k.o}><rect x={-330} y={-100} width={660} height={190} fill="#fff" opacity={0.93} /><Stamp text="GROUNDED" color={C.red} size={104} /></g>; })()}
              <Pop t={t} at={tFive} x={730} y={690} rot={6}><Float t={t} seed={3}><CountUp t={t} a={tFive} b={tFive + 0.5} to={5} size={70} fill={C.red} fmt={(n) => `${Math.round(n)} HOURS`} /></Float></Pop>
            </g>
          )}
          {scene === 'B' && (
            <Airport t={t}>
              <rect x={120} y={220} width={840} height={62} fill="#1c2333" /><Txt x={150} y={263} size={34} fill="#ffc93c" anchor="start">DEPARTURES</Txt><Txt x={930} y={263} size={28} fill="#fff" anchor="end" weight={500}>all U.S. airports</Txt>
              {CITIES.map((c, i) => (
                <g key={c} transform={`translate(0 ${318 + i * 50})`}>
                  <Txt x={420} y={12} size={30} anchor="start" weight={600}>{c}</Txt>
                  {t < flips[i] ? <Txt x={930} y={12} size={30} anchor="end" fill={C.green} weight={600}>ON TIME</Txt> : <g transform={`translate(835 0) scale(1 ${Math.min(1, (t - flips[i]) / 0.1)})`}><rect x={-100} y={-20} width={200} height={42} rx={6} fill={C.red} /><Txt y={12} size={28} fill="#fff">STOPPED</Txt></g>}
                </g>
              ))}
              <Pop t={t} at={tNov} x={255} y={430} rot={-5}><Float t={t} seed={4}><g transform="scale(0.85)"><Calendar month="NOV" day="13" /></g></Float></Pop>
              <Pop t={t} at={tEighteen} x={500} y={600} rot={-2}><Float t={t} seed={5}><CountUp t={t} a={tEighteen} b={tEighteen + 0.8} to={18000} size={66} fill={C.red} fmt={(n) => `${Math.round(n / 100) * 100 >= 1000 ? (Math.round(n / 100) * 100).toLocaleString('en-US') : Math.round(n)} FLIGHTS`} /></Float></Pop>
              <Pop t={t} at={tHit} x={650} y={682} rot={1}><Float t={t} seed={6}><Pill text="longest ground stop since 2001" size={28} /></Float></Pop>
            </Airport>
          )}
          {(scene === 'C' || scene === 'F') && <Capitol t={t} />}
          {scene === 'C' && (
            <g>
              <Pop t={t} at={tS3} x={660} y={250} d={0.25}>
                <Float t={t} seed={7}><SpeechBubble w={560} h={270} side={-1}><Txt y={-34} size={46}>{'“We had a bad'}</Txt><Txt y={24} size={46} fill={C.red}>{'installation.”'}</Txt><Txt y={84} size={25} weight={500} fill={C.grey}>Bryan Bedford, FAA chief, Dec 1</Txt></SpeechBubble></Float>
              </Pop>
              <Pop t={t} at={tBoss + 0.5} x={400} y={520} rot={-3}><Float t={t} seed={8}><Pill text="House aviation panel" size={32} fill="#fff" /></Float></Pop>
            </g>
          )}
          {scene === 'D' && (
            <g>
              <ServerRoom t={t}>
                {t < tS6 ? (
                  <g>
                    <Line y={262}>THE INSTALL · EL DORADO, ARKANSAS</Line>
                    <Pop t={t} at={tS4 + 0.1} x={690} y={330} rot={2}><Float t={t} seed={9}><Pill text="contractor: L3Harris" size={32} /></Float></Pop>
                    <Pop t={t} at={tOct} x={280} y={470} rot={-5}><Float t={t} seed={10}><g transform="scale(0.95)"><Calendar month={t < tNov5 ? 'OCT' : 'NOV'} day={t < tNov5 ? '21' : '13'} flip={Math.abs(1 - 2 * seg(t, tNov5 - 0.05, tNov5 + 0.25))} /></g></Float></Pop>
                    {t >= tFailed - 0.13 && t < tNov5 && (() => { const k = slam(t, tFailed); return <g transform={`translate(680 500) rotate(-7) scale(${k.s * 0.62})`} opacity={k.o}><rect x={-250} y={-100} width={500} height={190} fill="#fff" opacity={0.93} /><Stamp text="FAILED" color={C.red} size={110} /></g>; })()}
                    <Pop t={t} at={tLand + 0.1} x={670} y={470} rot={-2}><Float t={t} seed={11}><SpeechBubble w={480} h={210} side={1}><Txt y={-34} size={34}>{'“ultimately forced'}</Txt><Txt y={10} size={34}>{'it through”'}</Txt><Txt y={62} size={23} weight={500} fill={C.grey}>FAA chief to Congress</Txt></SpeechBubble></Float></Pop>
                  </g>
                ) : (
                  <g>
                    {t < tFlooded ? <Line y={262}>{t < tS7 ? 'WHAT HAPPENED ON THE LINE' : '22 CONTROL CENTERS'}</Line> : <Txt x={540} y={264} size={30} fill={C.red}>{'“essentially a firestorm” · FAA chief, Dec 1'}</Txt>}
                    <Txt x={150} y={332} size={28} fill={C.blue} anchor="start">FIBER (new)</Txt><path d="M150 360 H930" stroke={C.blue} strokeWidth={12} strokeLinecap="round" />
                    <Txt x={150} y={462} size={28} fill="#c2702a" anchor="start">COPPER (backup)</Txt><path d="M150 490 H930" stroke="#c2702a" strokeWidth={12} strokeLinecap="round" />
                    <Pop t={t} at={tFault} x={560} y={360} d={0.2}><g><path d="M-26 -26 L26 26 M-26 26 L26 -26" stroke={C.red} strokeWidth={14} strokeLinecap="round" /><g transform="translate(120 -48)"><Pill text="fault" size={28} fill={C.red} color="#fff" /></g></g></Pop>
                    {Array.from({length: 16}).map((_, i) => { const u = ((t - tFiber) * 0.9 + i / 16) % 1, spill = t >= tSpilled; if (t < tFiber) return null;
                      const x = spill && u > 0.5 ? lerp(560, 930, (u - 0.5) * 2) : lerp(150, 548, Math.min(1, u * 2)), y = spill && u > 0.5 ? 490 : 360;
                      return <circle key={i} cx={x} cy={y + (spill && u > 0.5 ? 14 * Math.sin(t * 20 + i) : 0)} r={spill && u > 0.5 ? 13 : 9} fill={spill && u > 0.5 ? C.red : '#fff'} stroke={INK} strokeWidth={4} />; })}
                    {t >= tSpilled && <path d="M560 372 V478" stroke={C.red} strokeWidth={8} strokeDasharray="12 10" />}
                    {t >= tS7 && Array.from({length: 22}).map((_, i) => <rect key={i} x={150 + (i % 11) * 71} y={548 + Math.floor(i / 11) * 62} width={58} height={48} rx={8} fill={i < redN ? C.red : '#cfd8e3'} stroke={INK} strokeWidth={5} transform={i < redN && i === redN - 1 ? `translate(0 ${-6})` : undefined} />)}
                    {t >= tS7 + 0.1 && <Txt x={540} y={708} size={30} fill={C.red}>{`${redN} of 22 flooded`}</Txt>}
                  </g>
                )}
              </ServerRoom>
              {/* the rack slot and the router he is trying to fit */}
              <rect x={770} y={GROUND - 210} width={230} height={210} rx={8} fill="#232b3f" stroke={INK} strokeWidth={8} /><rect x={786} y={GROUND - 120} width={198} height={104} rx={6} fill="#0b0f1a" /><Txt x={885} y={GROUND - 150} size={26} fill="#fff">RADIO SITE</Txt>
              <g transform={`translate(${routerX} ${GROUND - (inRack ? 26 : 0)}) scale(${inRack ? 0.8 : 1.05})`}><Router t={t} on={inRack && t < tFault} err={t >= tFault || (t >= tFailed && t < tS5)} /></g>
              <Burst t={t} at={tFailed} x={850} y={GROUND - 90} r={120} color={C.yel} />
              <Burst t={t} at={tLand} x={870} y={GROUND - 70} r={170} color={C.yel} />
              <Particles t={t} at={tLand} x={870} y={GROUND - 80} n={14} seed="sp" colors={[C.yel, '#fff', C.red]} speed={[300, 700]} life={0.6} size={10} />
            </g>
          )}
          {scene === 'E' && (
            <Newsroom t={t} ticker="WHO BROKE THE NETWORK?   CONTRACTOR: THE ROUTERS   ROUTER MAKER: THE SETUP   FAA: THE INSTALLATION">
              <Pop t={t} at={tS8 + 0.1} x={345} y={390} rot={-2}>
                <Float t={t} seed={13}><SpeechBubble w={420} h={290} side={-1} fill="#eaf2ff"><Txt y={-84} size={27} fill={C.blue}>L3HARRIS, NOV 30</Txt><Txt y={-40} size={28}>{'“an incompatibility'}</Txt><Txt y={-4} size={28}>between two different</Txt><Txt y={32} size={28}>types of network</Txt><Txt y={68} size={28}>{'routers”'}</Txt></SpeechBubble></Float>
              </Pop>
              <Pop t={t} at={tTogether} x={395} y={640} rot={1}><Float t={t} seed={14}><Pill text="worse after copper-to-fiber upgrade" size={22} /></Float></Pop>
              <Pop t={t} at={tS9 + 0.1} x={750} y={440} rot={2}>
                <Float t={t} seed={15}><SpeechBubble w={390} h={270} side={1} fill="#fff3e0"><Txt y={-74} size={27} fill="#c2702a">ROUTER MAKER</Txt><Txt y={-30} size={28}>{'“functioned as it'}</Txt><Txt y={6} size={28}>was configured</Txt><Txt y={42} size={28}>{'by the installer”'}</Txt></SpeechBubble></Float>
              </Pop>
              <Pop t={t} at={tMaker + 0.3} x={750} y={660} rot={-1}><Float t={t} seed={16}><Pill text="Juniper, owned by HPE" size={26} /></Float></Pop>
            </Newsroom>
          )}
          {scene === 'F' && (
            <g>
              <Pop t={t} at={tS10 + 0.1} x={540} y={150} d={0.25}><Pill text="Transportation Secretary Sean Duffy asks Congress for" size={26} fill="#fff" /></Pop>
              <Pop t={t} at={tFifty} x={540} y={270} rot={-3}><Float t={t} seed={17}><CountUp t={t} a={tFifty} b={tFifty + 0.9} to={50} size={104} fill={C.green} fmt={(n) => `$${Math.round(n)} BILLION`} /></Float></Pop>
              <Pop t={t} at={tMore} x={770} y={380} rot={5}><Float t={t} seed={18}><BigWord size={64} fill={C.red}>MORE</BigWord></Float></Pop>
              <Pop t={t} at={tWants + 0.5} x={280} y={420} rot={-3}><Float t={t} seed={19}><Pill text="$12.5 billion given in 2025" size={28} /></Float></Pop>
              <Pop t={t} at={tMore + 0.5} x={800} y={500} rot={3}><Float t={t} seed={20}><Pill text="installs paused Nov 17" size={28} fill="#fff" /></Float></Pop>
            </g>
          )}
          {scene === 'END' && <Outro t={t} at={cutEnd} />}

          <Dust t={t} at={tStop} x={p.px + 120} y={GROUND} dir={-1} />
          <Dust t={t} at={tLand} x={p.px + 60} y={GROUND} />
          <Dust t={t} at={tAsleep} x={330} y={GROUND} /><Dust t={t} at={tAsleep} x={700} y={GROUND} dir={-1} />
          <Stickman p={p} t={t} ground={GROUND} scale={SCALE} mouth={q.mouth(t)} />
          <Zzz t={t} at={tAsleep + 0.2} x={p.px - 317} y={GROUND - 190} />
        </g>
      );
    }}
  </Short>
);
export const duration = tm.duration;
