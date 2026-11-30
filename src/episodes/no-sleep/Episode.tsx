import React from 'react';
import {cues, REST, seg, STAND, Timing, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {Stickman} from '../../kit/Stickman';
import {GROUND} from '../../kit/backgrounds';
import {Chalk, CHALK, Chalkboard} from '../../kit/painted';
import {Dust, Pop, Txt, Zzz} from '../../kit/props';
import {Outro, SfxCue, Short} from '../../kit/Short';
import timingJson from './timing.json';

// Format: list (GUIDE section 2b): a countdown of three, with one chart that fills in row by row and stays on screen. Look: chalk on a classroom board.
// New set made for this episode: Chalkboard. Everything on the board is drawn in <Chalk>; only the host is in the normal ink style.
const tm = timingJson as Timing;
const q = cues(tm);
const SCALE = 1.55, CAD = 2.2;
const YEL = '#ffd66e', PINK = '#ff9db1', BLUE = '#9fd3ff';

const tStop = q.w('s1', 'sleep'), tLess = q.w('s1', 'less'), tCount = q.w('s1', 'counting');
const cutB = q.s('s2') - 0.12, tHorse = q.w('s2', 'horse'), tHours = q.w('s2', 'hours'), tStanding = q.w('s2', 'standing');
const tS3 = q.s('s3'), tLock = q.w('s3', 'lock'), tFall = q.w('s3', 'fall'), tDream = q.w('s3', 'dream');
const cutC = q.s('s4') - 0.12, tEle = q.w('s4', 'elephant'), tSav = q.w('s4', 'savanna'), tNight = q.w('s4', 'night'), tShort = q.w('s4', 'shortest');
const tS5 = q.s('s5'), tBots = q.w('s5', 'botswana'), tAwake = q.w('s5', 'awake'), t46 = q.w('s5', 'fortysix');
const cutD = q.s('s6') - 0.12, tBird = q.w('s6', 'frigatebird'), t42 = q.w('s6', 'fortytwo');
const tS7 = q.s('s7'), tFly = q.w('s7', 'flying'), tHalf = q.w('s7', 'half'), tMonths = q.w('s7', 'months');
const tS8 = q.s('s8'), tNap = q.w('s8', 'nap'), tTwelve8 = q.w('s8', 'twelve');
const tS9 = q.s('s9'), tLand = q.w('s9', 'land'), tTwelve9 = q.w('s9', 'twelve');
const tS10 = q.s('s10'), tEight = q.w('s10', 'eight'), tBed = q.w('s10', 'bed');
const tLie = q.s('s11'), cutEnd = q.e('s11') + 0.25, tAsleep = cutEnd + 0.25 + 0.38;

const P = new Tracks();
P.K(0, {px: -140, face: 1}, 'lin'); P.K(tStop, {px: 330}, 'lin');
act.skid(P, tStop);
P.K(Math.max(tLess + 0.2, tStop + 0.7), {...REST, ...POSE.pointRight, ...POSE.lookCam}); P.H(Math.max(tCount, tStop + 0.9));
P.K(Math.max(tCount, tStop + 0.9) + 0.2, {...REST, ...POSE.neutralFace, ...POSE.fingerUp}); P.H(cutB);
// number three
P.K(cutB + 0.01, {px: 330, ...STAND, ...REST, ...POSE.neutralFace, face: 0.5}, 'lin');
act.walkTo(P, cutB + 0.1, 640, 0.7);
P.K(tHorse + 0.3, {...REST, ...POSE.presentUp, face: -0.3}); P.H(tHours);
act.bounce(P, tHours + 0.1, 2);
P.H(tS3); P.K(tS3 + 0.1, {...REST, ...POSE.neutralFace, ...STAND});
act.stomp(P, tLock - 0.2); P.K(tLock + 0.3, {...REST, ...POSE.armsCrossed, eo: 0.3}); P.H(tDream - 0.1);
act.slump(P, tDream); P.H(cutC);
// number two
P.K(cutC + 0.01, {px: 640, ...STAND, ...REST, ...POSE.neutralFace, lean: 0, tilt: 0, face: -0.4}, 'lin');
act.walkTo(P, cutC + 0.1, 300, 0.8);
P.K(tEle + 0.4, {...REST, ...POSE.presentUp, face: 0.3}); P.H(tNight);
P.K(tNight + 0.2, {...REST, ...POSE.fingerUp}); P.H(tS5);
P.K(tS5 + 0.2, {...REST, ...POSE.neutralFace, ...POSE.think}); P.H(tAwake - 0.1);
act.recoil(P, tAwake, 70); P.K(t46 + 0.3, {...POSE.ohNo}); P.H(cutD);
// number one
P.K(cutD + 0.01, {px: 370, ...STAND, ...REST, ...POSE.neutralFace, face: 0.4}, 'lin');
act.walkTo(P, cutD + 0.1, 620, 0.7);
P.K(tBird + 0.5, {...REST, ...POSE.presentUp, face: -0.3}); P.H(t42);
act.hop(P, t42 + 0.1, 26);
P.H(tS7); P.K(tS7 + 0.2, {...REST, ...POSE.neutralFace, ...POSE.lookUp});
act.lookAround(P, tFly, 2);
P.K(tHalf + 0.2, {...REST, ...POSE.handOnCheek}); P.H(tS8);
P.K(tNap, {...REST, ...POSE.weary, eo: 0.05}); P.K(tTwelve8 + 0.4, {...REST, ...POSE.neutralFace, eo: 1.5});
act.walkTo(P, tS9 + 0.05, 400, 0.6);
P.K(tTwelve9 + 0.2, {...REST, ...POSE.shock}); P.H(tS10);
P.K(tS10 + 0.2, {...REST, ...POSE.neutralFace, ...POSE.shrug, ...POSE.lookCam}); P.H(tLie - 0.1);
P.K(tLie + 0.2, {...REST, ...POSE.weary, ...POSE.lookCam}); P.H(cutEnd);
P.K(cutEnd + 0.01, {...STAND, ...POSE.weary, px: 640, face: 0}, 'lin');
act.sleep(P, cutEnd + 0.25, 640);

const CAM = new Tracks({z: 1.1, cx: 540, cy: 1000});
CAM.H(tStop - 0.05).K(tStop + 0.35, {z: 1, cy: 960}, 'out').H(cutB).K(cutB + 0.9, {z: 1.06, cx: 580, cy: 860}, 'io');
CAM.H(tHours - 0.02).K(tHours + 0.15, {z: 1.12, cx: 540, cy: 720}, 'out').H(tS3).K(tS3 + 0.6, {z: 1.04, cx: 560, cy: 860}, 'io');
CAM.H(cutC - 0.02).K(cutC, {z: 1.06, cx: 580, cy: 880}, 'lin').H(cutC + 0.1).K(cutC + 1.0, {cx: 500}, 'io').H(tNight - 0.02).K(tNight + 0.15, {z: 1.12, cx: 540, cy: 720}, 'out');
CAM.H(tS5).K(tS5 + 0.6, {z: 1.04, cy: 860}, 'io').H(t46 - 0.02).K(t46 + 0.15, {z: 1.12, cy: 760}, 'out');
CAM.H(cutD - 0.02).K(cutD, {z: 1.06, cx: 500, cy: 880}, 'lin').H(cutD + 0.1).K(cutD + 1.0, {cx: 570}, 'io').H(t42 - 0.02).K(t42 + 0.15, {z: 1.12, cx: 540, cy: 720}, 'out');
CAM.H(tS7).K(tS7 + 0.7, {z: 1.02, cy: 900}, 'io').H(tTwelve9 - 0.02).K(tTwelve9 + 0.15, {z: 1.1, cy: 780}, 'out').H(tS10).K(tS10 + 0.6, {z: 1, cy: 960}, 'io');
CAM.H(tLie - 0.05).K(tLie + 0.6, {z: 1.2, cy: 1010}, 'io').H(cutEnd - 0.02).K(cutEnd, {z: 1, cx: 540, cy: 960}, 'lin');
const IMPACTS: [number, number][] = [[tStop, 10], [tHours, 10], [tLock + 0.07, 10], [tNight, 10], [t46, 14], [t42, 14], [tTwelve9, 12], [tAsleep, 12]];
const steps = (a: number, n: number, every = 0.2): SfxCue[] => Array.from({length: n}).map((_, i): SfxCue => [i % 2 ? 'step2' : 'step', a + (i + 0.6) * every, 0.4]);
const SFX: SfxCue[] = [
  ...steps(0, 5, 0.21), ['skid', tStop, 0.4], ['pop', tLess], ['tick', tCount, 0.5], ...steps(cutB + 0.1, 3), ['pop', tHorse], ['pop_hi', tHours], ['paper', tStanding, 0.3], ['thud', tLock + 0.07, 0.5], ['pop_lo', tFall], ['slide_down', tDream, 0.25],
  ...steps(cutC + 0.1, 4), ['pop', tEle], ['pop_hi', tNight], ['stamp', tShort, 0.4], ['pop', tBots], ['huh', tAwake, 0.2], ['bell', t46, 0.35],
  ...steps(cutD + 0.1, 3), ['pop', tBird], ['fanfare', t42, 0.22], ['whoosh', tFly, 0.3], ['pop_lo', tHalf], ['pop', tMonths], ['tick', tNap, 0.5], ['tick', tTwelve8, 0.5], ...steps(tS9 + 0.05, 3), ['pop_hi', tTwelve9], ['pop', tEight], ['pop_lo', tBed],
  ['slide_down', cutEnd + 0.3, 0.25], ['fall', tAsleep, 0.6], ['pop', cutEnd + 0.15], ['pop_hi', cutEnd + 0.33], ['bell', cutEnd + 0.6, 0.22],
];

const K = {fill: 'none', stroke: CHALK, strokeWidth: 9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
const W: React.FC<{x: number; y: number; size?: number; fill?: string; at?: number; t: number; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode}> = ({x, y, size = 34, fill = CHALK, at = 0, t, anchor = 'middle', children}) => <Txt x={x} y={y} size={size} weight={700} fill={fill} anchor={anchor} opacity={seg(t, at, at + 0.18)}>{children}</Txt>;
/** Chart row: label on the left, a chalk bar that draws itself, the value after it. 12 hours = 440 px. */
const Row: React.FC<{t: number; y: number; label: string; h: number; at: number; color: string; value: string}> = ({t, y, label, h, at, color, value}) => { const w = (400 / 12) * h * seg(t, at, at + 0.45); return (
  <g opacity={seg(t, at - 0.05, at + 0.1)}><Txt x={150} y={y + 10} size={26} weight={700} fill={CHALK} anchor="start">{label}</Txt><rect x={360} y={y - 14} width={Math.max(4, w)} height={28} rx={5} fill={color} opacity={0.9} /><Txt x={372 + w} y={y + 10} size={26} weight={700} fill={color} anchor="start">{value}</Txt></g>); };
const Horse: React.FC<{t: number}> = ({t}) => (
  <g>
    <ellipse cx={0} cy={0} rx={105} ry={52} {...K} /><path d="M78 -34 L128 -118 M128 -118 q40 -14 66 22 q-20 14 -54 4 M132 -122 l-4 -26 l16 18 M-104 -8 q-46 24 -36 96" {...K} />
    {[-78, -46, 56, 88].map((x) => <path key={x} d={`M${x} 44 V150`} {...K} />)}
    <circle cx={160} cy={-110} r={4} fill={CHALK} />
    {t >= tLock && [-78, -46, 56, 88].map((x) => <circle key={x} cx={x} cy={98} r={13} fill="none" stroke={YEL} strokeWidth={6} opacity={seg(t, tLock, tLock + 0.15)} />)}
    {t >= tDream && <path d="M-150 150 H190" stroke={PINK} strokeWidth={6} strokeDasharray="14 12" opacity={seg(t, tDream, tDream + 0.2)} />}
  </g>
);
const Elephant: React.FC<{t: number}> = ({t}) => (
  <g>
    <ellipse cx={-10} cy={0} rx={130} ry={84} {...K} /><circle cx={128} cy={-32} r={60} {...K} fill="#2f5d4a" /><ellipse cx={96} cy={-36} rx={38} ry={56} {...K} fill="#2f5d4a" />
    <path d={`M176 -4 q${44 + 6 * Math.sin(t * 2)} 60 12 128 q-12 18 -30 4 M150 14 q26 22 50 14 M-140 -10 q-30 30 -22 70`} {...K} />
    {[-92, -42, 36, 86].map((x) => <path key={x} d={`M${x} 74 V150`} {...K} strokeWidth={16} />)}
    <circle cx={150} cy={-48} r={t >= tAwake ? 13 : 6} fill={t >= tAwake ? 'none' : CHALK} stroke={CHALK} strokeWidth={5} />{t >= tAwake && <circle cx={152} cy={-48} r={4} fill={CHALK} />}
  </g>
);
const Bird: React.FC<{t: number}> = ({t}) => { const f = 14 * Math.sin(t * 2.4); return (
  <g transform={`translate(${30 * Math.sin(t * 0.9)} ${12 * Math.sin(t * 1.7)}) rotate(${4 * Math.sin(t * 0.9)})`}>
    <path d={`M-190 ${-10 + f} L-90 ${-52 + f * 0.4} L-24 0 L0 8 L24 0 L90 ${-52 + f * 0.4} L190 ${-10 + f}`} {...K} /><path d="M0 8 L-20 86 M0 8 L20 86 M0 -4 l34 -10 l8 12" {...K} /><circle cx={6} cy={12} r={12} fill={PINK} />
    {t >= tHalf && <g transform="translate(0 -70)" opacity={seg(t, tHalf, tHalf + 0.2)}><path d="M-34 0 a34 30 0 0 1 68 0 a34 30 0 0 1 -68 0 M0 -30 V30" {...K} strokeWidth={5} /><path d="M0 -30 a34 30 0 0 0 0 60Z" fill={BLUE} opacity={0.8} /><Txt x={-60} y={8} size={24} weight={700} fill={BLUE} anchor="end">asleep</Txt><Txt x={60} y={8} size={24} weight={700} fill={YEL} anchor="start">awake</Txt></g>}
  </g>); };

export const NoSleepEpisode: React.FC = () => (
  <Short tm={tm} voice="no-sleep/vo.wav" cam={CAM} impacts={IMPACTS} cuts={[cutB, cutC, cutD, cutEnd]} sfx={SFX} musicVol={0.14} drift={0.1}>
    {(t) => {
      const p = alive(P, t, {runUntil: tStop, cadence: CAD});
      const scene = t < cutB ? 'A' : t < cutC ? 'B' : t < cutD ? 'C' : t < cutEnd ? 'D' : 'END';
      const birdH = 0.7 + 11.3 * seg(t, tTwelve9, tTwelve9 + 0.5);
      return (
        <g>
          {scene !== 'END' && (
            <g>
              <Chalkboard t={t} />
              <Chalk>
                {scene === 'A' && (
                  <g>
                    <W t={t} x={540} y={300} size={64} fill={YEL} at={0.5}>WHO SLEEPS LESS</W>
                    <W t={t} x={540} y={372} size={64} fill={YEL} at={0.7}>THAN YOU?</W>
                    <W t={t} x={540} y={440} size={30} at={tCount}>a countdown of three</W>
                  </g>
                )}
                {scene === 'B' && (
                  <g>
                    <W t={t} anchor="start" x={140} y={318} size={104} fill={YEL} at={cutB + 0.1}>#3</W>
                    <W t={t} anchor="start" x={140} y={380} size={42} at={tHorse}>THE HORSE</W>
                    <g transform="translate(690 300) scale(0.85)" opacity={seg(t, tHorse, tHorse + 0.2)}><Horse t={t} /></g>
                    <W t={t} anchor="start" x={140} y={422} size={26} fill={PINK} at={tStanding}>mostly standing up</W>
                    <W t={t} anchor="start" x={140} y={458} size={24} fill={YEL} at={tLock}>legs lock: the stay apparatus</W>
                    <W t={t} x={700} y={492} size={24} fill={PINK} at={tDream}>dreams only lying down</W>
                  </g>
                )}
                {scene === 'C' && (
                  <g>
                    <W t={t} anchor="start" x={140} y={318} size={104} fill={YEL} at={cutC + 0.1}>#2</W>
                    <W t={t} anchor="start" x={140} y={380} size={36} at={tEle}>AFRICAN ELEPHANT</W>
                    <g transform="translate(720 300) scale(0.8)" opacity={seg(t, tEle, tEle + 0.2)}><Elephant t={t} /></g>
                    <W t={t} anchor="start" x={140} y={420} size={24} fill={PINK} at={tShort}>shortest of any mammal measured</W>
                    <W t={t} anchor="start" x={140} y={454} size={22} at={tBots}>2 tracked 35 days, Chobe, Botswana</W>
                    <W t={t} anchor="start" x={140} y={488} size={20} at={tBots + 0.4}>PLOS ONE, 2017 · zoo elephants: 3 to 7 h</W>
                    <W t={t} x={740} y={490} size={38} fill={YEL} at={t46}>46 h AWAKE</W>
                  </g>
                )}
                {scene === 'D' && (
                  <g>
                    <W t={t} anchor="start" x={140} y={318} size={104} fill={YEL} at={cutD + 0.1}>#1</W>
                    <W t={t} anchor="start" x={140} y={380} size={36} at={tBird}>THE FRIGATEBIRD</W>
                    <g transform="translate(720 330) scale(0.8)" opacity={seg(t, tBird, tBird + 0.2)}><Bird t={t} /></g>
                    <W t={t} anchor="start" x={140} y={420} size={24} fill={PINK} at={tFly}>sleeps while flying</W>
                    <W t={t} anchor="start" x={140} y={454} size={24} at={tMonths}>up to 2 months in the air</W>
                    <W t={t} anchor="start" x={140} y={488} size={20} at={tMonths + 0.4}>Nature Communications, 2016 · Galapagos</W>
                    <W t={t} x={740} y={490} size={32} fill={YEL} at={tNap}>12-second naps</W>
                  </g>
                )}
                <path d="M140 528 H940" stroke={CHALK} strokeWidth={4} strokeDasharray="6 10" opacity={seg(t, tLess, tLess + 0.2)} />
                <W t={t} x={940} y={520} size={20} at={tLess} anchor="end">hours of sleep a day</W>
                <Row t={t} y={562} label="YOU" h={8} at={tLess} color={BLUE} value="about 8" />
                <Row t={t} y={600} label="HORSE" h={2.9} at={tHours} color={CHALK} value="2 h 53 min" />
                <Row t={t} y={638} label="ELEPHANT" h={2} at={tNight} color={PINK} value="2 h" />
                <Row t={t} y={676} label="FRIGATEBIRD" h={birdH} at={t42} color={YEL} value={t >= tTwelve9 + 0.3 ? '12 h on land' : '42 min'} />
              </Chalk>
            </g>
          )}
          {scene !== 'END' && (
            <g>
              <path d={`M${-200 + 40 * Math.sin(t * 0.5)} 0 L${260 + 40 * Math.sin(t * 0.5)} 0 L${900 + 60 * Math.sin(t * 0.5)} 1920 L${240 + 60 * Math.sin(t * 0.5)} 1920Z`} fill="#fff6c8" opacity={0.1 + 0.03 * Math.sin(t * 1.3)} />
              {Array.from({length: 26}).map((_, i) => { const sp = 40 + (i * 37) % 60, x = ((i * 173 + t * sp) % 1180) - 50, y = ((i * 311 + t * sp * 0.6 + 50 * Math.sin(t * 0.9 + i)) % 1500); return <circle key={i} cx={x} cy={y} r={3 + (i % 4)} fill="#fff8dc" opacity={0.35 + 0.3 * Math.sin(t * 2 + i)} />; })}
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
