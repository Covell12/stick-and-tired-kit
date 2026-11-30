import React from 'react';
import {cues, REST, seg, STAND, Timing, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {INK, Stickman} from '../../kit/Stickman';
import {GROUND} from '../../kit/backgrounds';
import {Emu, OldFilm, Painted, WheatField} from '../../kit/painted';
import {BigWord, C, CountUp, Dust, Float, Pill, Pop, Stamp, Txt, Zzz} from '../../kit/props';
import {Outro, SfxCue, Short} from '../../kit/Short';
import timingJson from './timing.json';

// Format: story (GUIDE section 2b): a true history story told in order, with the punchline up front. Look: old newsreel (<OldFilm>) over a painted set.
// New set made for this episode: WheatField (day and dusk). The emus and the facts stay in colour on top of the sepia film.
const tm = timingJson as Timing;
const q = cues(tm);
const SCALE = 1.55, CAD = 2.2;

const tStop = q.w('s1', 'army') - 0.1, tEmus1 = q.w('s1', 'emus'), tThe = q.w('s1', 'the'), tWon = q.w('s1', 'won');
const tS2 = q.s('s2'), tTwenty = q.w('s2', 'twenty'), tWheat = q.w('s2', 'wheat'), tWestern = q.w('s2', 'western');
const tS3 = q.s('s3'), tVet = q.w('s3', 'veterans'), tMachine = q.w('s3', 'machine');
const cutB = q.s('s4') - 0.15, tMajor = q.w('s4', 'major'), tSoldiers = q.w('s4', 'two'), tGuns = q.w('s4', 'guns'), tTen = q.w('s4', 'ten'), tBullets = q.w('s4', 'bullets');
const tS5 = q.s('s5'), tSplit = q.w('s5', 'split'), tRan = q.w('s5', 'ran');
const tS6 = q.s('s6'), tTruck = q.w('s6', 'truck'), tCouldnt = q.w('s6', 'couldnt');
const cutC = q.s('s7') - 0.15, tSix = q.w('s7', 'six'), tPulled = q.w('s7', 'pulled'), tCame = q.w('s7', 'came'), tMonth = q.w('s7', 'month');
const tS8 = q.s('s8'), tNine = q.w('s8', 'nine'), tEmus8 = q.w('s8', 'emus'), tTen8 = q.w('s8', 'ten');
const cutD = q.s('s9') - 0.15, tNineteen = q.w('s9', 'nineteen');
const tS10 = q.s('s10'), tThree = q.w('s10', 'three'), tAnswer = q.w('s10', 'answer'), tNo = q.w('s10', 'no');
const tLie = q.s('s11'), cutEnd = q.e('s11') + 0.25, tAsleep = cutEnd + 0.25 + 0.38;

const P = new Tracks();
P.K(0, {px: -140, face: 1}, 'lin'); P.K(tStop, {px: 330}, 'lin');
act.skid(P, tStop);
P.K(tEmus1 + 0.25, {...REST, ...POSE.pointRight}); P.H(tThe - 0.05);
P.K(tWon, {...REST, ...POSE.shrug, ...POSE.lookCam}); P.H(tS2 - 0.05);
P.K(tS2 + 0.05, {...REST, ...POSE.neutralFace, ...STAND});
act.walkTo(P, tS2 + 0.1, 600, 0.7);
P.K(tTwenty + 0.9, {...REST, ...POSE.presentUp, face: -0.3}); P.H(tWheat);
act.lookAround(P, tWheat + 0.1, 2);
P.K(tS3 + 0.1, {...REST, ...POSE.neutralFace, ...POSE.armsCrossed}); P.H(tMachine - 0.1);
P.K(tMachine + 0.1, {...REST, ...POSE.cheer}); act.bounce(P, tMachine + 0.2, 2); P.H(cutB);
// dusk: the army arrives, the emus leave
P.K(cutB + 0.01, {px: 300, ...STAND, ...REST, ...POSE.neutralFace, face: 0.4}, 'lin');
P.K(tMajor, {...POSE.presentUp}); P.H(tTen - 0.1);
P.K(tTen + 0.1, {...REST, ...POSE.fingerUp, smile: 1.5}); P.H(tS5);
P.K(tS5 + 0.1, {...REST, ...POSE.neutralFace, ...POSE.lookRight});
act.recoil(P, tSplit, 90); act.lookAround(P, tSplit + 0.5, 2);
P.H(tS6); P.K(tS6 + 0.05, {...REST, ...POSE.neutralFace, ...STAND});
act.walkTo(P, tS6 + 0.1, 640, 0.8);
P.K(tTruck + 0.5, {...REST, ...POSE.pointRight}); P.H(tCouldnt);
P.K(tCouldnt + 0.2, {...REST, ...POSE.facepalm}); P.H(cutC);
// day: the scoreboard
P.K(cutC + 0.01, {px: 640, ...STAND, ...REST, ...POSE.neutralFace, face: -0.3}, 'lin');
act.walkTo(P, tSix - 0.1, 360, 0.7);
P.K(tCame, {...REST, ...POSE.think}); P.H(tS8);
P.K(tS8 + 0.2, {...REST, ...POSE.neutralFace, ...POSE.presentUp}); P.H(tTen8 - 0.1);
act.stomp(P, tTen8); P.K(tTen8 + 0.5, {...POSE.ohNo}); P.H(cutD);
// dusk: surrounded
P.K(cutD + 0.01, {px: 360, ...STAND, ...REST, ...POSE.neutralFace, face: 0}, 'lin');
act.walkTo(P, cutD + 0.1, 560, 0.5);
act.lookAround(P, tNineteen + 0.2, 3);
P.H(tS10); P.K(tS10 + 0.2, {...REST, ...POSE.neutralFace, ...POSE.fingerUp}); P.H(tAnswer);
P.K(tAnswer + 0.2, {...REST, ...POSE.neutralFace}); act.slump(P, tNo + 0.1);
P.H(tLie - 0.1); P.K(tLie + 0.2, {...STAND, ...REST, ...POSE.weary, ...POSE.lookCam}); P.H(cutEnd);
P.K(cutEnd + 0.01, {...STAND, ...POSE.weary, px: 640, face: 0}, 'lin');
act.sleep(P, cutEnd + 0.25, 640);

const CAM = new Tracks({z: 1.1, cx: 540, cy: 1000});
CAM.H(tStop - 0.05).K(tStop + 0.35, {z: 1, cy: 960}, 'out').H(tWon - 0.02).K(tWon + 0.15, {z: 1.14, cy: 760}, 'out');
CAM.H(tS2).K(tS2 + 0.9, {z: 1.06, cx: 580, cy: 880}, 'io').H(tMachine - 0.02).K(tMachine + 0.15, {z: 1.12, cx: 540, cy: 800}, 'out');
CAM.H(cutB - 0.02).K(cutB, {z: 1.06, cx: 520, cy: 860}, 'lin').H(tS5).K(tS5 + 0.5, {z: 1, cx: 540, cy: 1020}, 'io');
CAM.H(tS6 + 0.1).K(tS6 + 1.0, {z: 1.06, cx: 590, cy: 1000}, 'io');
CAM.H(cutC - 0.02).K(cutC, {z: 1.06, cx: 570, cy: 880}, 'lin').H(tSix).K(tSix + 0.8, {cx: 510}, 'io').H(tNine - 0.02).K(tNine + 0.15, {z: 1.12, cx: 540, cy: 760}, 'out');
CAM.H(cutD - 0.02).K(cutD, {z: 1, cx: 540, cy: 1000}, 'lin').H(tS10).K(tS10 + 0.6, {z: 1.06, cy: 900}, 'io').H(tNo - 0.02).K(tNo + 0.12, {z: 1.14, cy: 780}, 'out');
CAM.H(tLie - 0.05).K(tLie + 0.6, {z: 1.2, cy: 1010}, 'io').H(cutEnd - 0.02).K(cutEnd, {z: 1, cx: 540, cy: 960}, 'lin');
const IMPACTS: [number, number][] = [[tStop, 10], [tWon, 14], [tMachine, 10], [tSplit, 12], [tCouldnt, 10], [tTen8 + 0.27, 12], [tNo, 16], [tAsleep, 12]];
const steps = (a: number, n: number, every = 0.2): SfxCue[] => Array.from({length: n}).map((_, i): SfxCue => [i % 2 ? 'step2' : 'step', a + (i + 0.6) * every, 0.4]);
const SFX: SfxCue[] = [
  ...steps(0, 9, 0.21), ['skid', tStop, 0.4], ['pop', tEmus1], ['fanfare', tWon, 0.22], ...steps(tS2 + 0.1, 3), ['pop_hi', tTwenty], ['pop', tWestern], ['pop_lo', tVet], ['stamp', tMachine, 0.5],
  ['pop', tMajor], ['pop_hi', tSoldiers], ['pop', tGuns], ['coins', tTen, 0.4], ['whoosh', tSplit, 0.4], ...steps(tSplit, 8, 0.12), ['pop_lo', tRan + 0.3], ...steps(tS6 + 0.1, 4), ['whoosh', tTruck, 0.35], ['thud', tTruck + 0.5, 0.3], ['thud', tTruck + 0.9, 0.3], ['huh', tCouldnt + 0.3, 0.2],
  ...steps(tSix - 0.1, 3), ['pop', tSix], ['slide_down', tPulled, 0.2], ['pop_hi', tCame + 0.2], ['tick', tNine, 0.5], ['tick', tNine + 0.3, 0.5], ['tick', tNine + 0.6, 0.5], ['pop', tEmus8 + 0.3], ['thud', tTen8 + 0.27, 0.5],
  ...steps(cutD + 0.1, 2), ['pop', tNineteen], ['pop_lo', tNineteen + 0.5], ['pop', tThree], ['stamp', tNo, 0.7], ['slide_down', tNo + 0.2, 0.25],
  ['slide_down', cutEnd + 0.3, 0.25], ['fall', tAsleep, 0.6], ['pop', cutEnd + 0.15], ['pop_hi', cutEnd + 0.33], ['bell', cutEnd + 0.6, 0.22],
];
const Line: React.FC<{y: number; size?: number; children: React.ReactNode}> = ({y, size = 30, children}) => <Txt x={540} y={y} size={size} weight={500} fill="#6b5a45">{children}</Txt>;
const Truck: React.FC<{t: number}> = ({t}) => { const b = 10 * Math.abs(Math.sin(t * 22)); return (
  <g transform={`translate(0 ${-b}) rotate(${3 * Math.sin(t * 19)})`}>
    <rect x={-190} y={-150} width={230} height={90} rx={8} fill="#7d8a5a" stroke={INK} strokeWidth={8} /><path d="M40 -190 H130 L180 -120 V-60 H40Z" fill="#8f9c68" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><rect x={70} y={-172} width={56} height={46} rx={4} fill="#dff1ff" stroke={INK} strokeWidth={6} />
    <path d="M-150 -150 L-120 -200 L-30 -214" stroke={INK} strokeWidth={12} strokeLinecap="round" fill="none" /><circle cx={-120} cy={-200} r={12} fill={INK} />
    {[-120, 110].map((x) => <g key={x} transform={`translate(${x} -52) rotate(${t * 700})`}><circle r={46} fill="#2a2a2e" stroke={INK} strokeWidth={8} /><path d="M-30 0 H30 M0 -30 V30" stroke="#888" strokeWidth={6} /></g>)}
  </g>); };
const flock = [[150, 1470, 0.5], [890, 1500, 0.55], [960, 1700, 0.75], [110, 1720, 0.8], [800, 1390, 0.42], [250, 1385, 0.4]];

export const EmuWarEpisode: React.FC = () => (
  <Short tm={tm} voice="emu-war/vo.wav" cam={CAM} impacts={IMPACTS} cuts={[cutB, cutC, cutD, cutEnd]} sfx={SFX} musicVol={0.14}>
    {(t) => {
      const p = alive(P, t, {runUntil: tStop, cadence: CAD});
      const scene = t < cutB ? 'A' : t < cutC ? 'B' : t < cutD ? 'C' : t < cutEnd ? 'D' : 'END';
      const flee = Math.max(0, t - tSplit), truckX = -300 + 560 * Math.max(0, t - tTruck);
      return (
        <g>
          {scene !== 'END' && <OldFilm t={t}><Painted wobble={10} grain={0.6}><WheatField t={t} time={scene === 'A' || scene === 'C' ? 'day' : 'dusk'} /></Painted></OldFilm>}
          {scene === 'A' && (
            <g>
              <Line y={270}>A TRUE STORY · AUSTRALIA, 1932</Line>
              {t < tS2 ? (
                <g>
                  <Pop t={t} at={0.5} x={540} y={390} rot={-2}><Float t={t} seed={1}><BigWord size={100} fill={C.red}>THE EMU WAR</BigWord></Float></Pop>
                  <Pop t={t} at={tEmus1} x={330} y={540} rot={-3}><Pill text="ARMY" size={40} fill={C.blue} color="#fff" /></Pop>
                  <Pop t={t} at={tEmus1 + 0.2} x={540} y={540}><Txt size={44} weight={800}>vs</Txt></Pop>
                  <Pop t={t} at={tEmus1 + 0.3} x={750} y={540} rot={3}><Pill text="EMUS" size={40} /></Pop>
                  <Pop t={t} at={tWon} x={750} y={640} rot={-6}><Stamp text="WINNER" color={C.green} size={70} /></Pop>
                </g>
              ) : (
                <g>
                  <Pop t={t} at={tTwenty} x={540} y={390} rot={-2}><Float t={t} seed={2}><CountUp t={t} a={tTwenty} b={tTwenty + 1.0} to={20000} size={110} fill={C.red} fmt={(n) => `${Math.round(n / 1000) * 1000 >= 1000 ? Math.round(n / 1000) + ',000' : '0'} EMUS`} /></Float></Pop>
                  <Pop t={t} at={tWestern} x={540} y={500} rot={1}><Float t={t} seed={3}><Pill text="Campion district, Western Australia" size={32} fill="#fff" /></Float></Pop>
                  <Pop t={t} at={tVet} x={350} y={590} rot={-2}><Float t={t} seed={4}><Pill text="farmers: WW1 veterans" size={30} /></Float></Pop>
                  <Pop t={t} at={tMachine} x={560} y={660} rot={1}><Float t={t} seed={5}><Pill text="asked Defence Minister George Pearce" size={24} fill="#fff" /></Float></Pop>
                </g>
              )}
              {t >= tEmus1 && <g transform={`translate(${Math.max(820, 1200 - 900 * (t - tEmus1))} ${GROUND + 60})`}><Emu dir={-1} run={t - tEmus1 < 0.42 ? t : 0} scale={1.1} shock={t > tWon} /></g>}
              {t >= tTwenty && flock.map(([x, y, s], i) => <g key={i} opacity={seg(t, tTwenty + i * 0.15, tTwenty + i * 0.15 + 0.15)} transform={`translate(${x} ${y}) rotate(${6 * Math.max(0, Math.sin(t * 5 + i * 2))})`}><Emu dir={i % 2 ? -1 : 1} scale={s} /></g>)}
            </g>
          )}
          {scene === 'B' && (
            <g>
              <Line y={270}>WHAT THE ARMY SENT · NOVEMBER 2</Line>
              <Pop t={t} at={tMajor} x={540} y={345} rot={-1}><Float t={t} seed={6}><Pill text="Major G. P. W. Meredith" size={38} fill={C.blue} color="#fff" /></Float></Pop>
              <Pop t={t} at={tSoldiers} x={300} y={440} rot={-2}><Float t={t} seed={7}><Pill text="2 soldiers" size={36} fill="#fff" /></Float></Pop>
              <Pop t={t} at={tGuns} x={720} y={440} rot={2}><Float t={t} seed={8}><Pill text="2 Lewis guns" size={36} fill="#fff" /></Float></Pop>
              <Pop t={t} at={tTen} x={540} y={540} rot={-1}><Float t={t} seed={9}><CountUp t={t} a={tTen} b={tBullets + 0.3} to={10000} size={72} fill={C.red} fmt={(n) => `${Math.round(n).toLocaleString('en-US')} BULLETS`} /></Float></Pop>
              <Pop t={t} at={tRan} x={400} y={630} rot={-2}><Float t={t} seed={10}><Pill text="Nov 4: gun jammed after 12 birds" size={24} /></Float></Pop>
              <Pop t={t} at={tCouldnt} x={760} y={690} rot={2}><Float t={t} seed={11}><Pill text="too bumpy to aim" size={28} fill={C.red} color="#fff" /></Float></Pop>
              {flock.map(([x, y, s], i) => { const dir = i % 2 ? -1 : 1, ex = x + dir * flee * (520 + i * 60); return ex > -200 && ex < 1280 ? <g key={i} transform={`translate(${ex} ${y})`}><Emu dir={dir} scale={s} run={flee > 0 ? t + i : 0} shock={flee > 0} /></g> : null; })}
              {t >= tTruck && <g><g transform={`translate(${Math.min(1500, truckX * 1.9 + 560)} 1700)`}><Emu run={t} scale={0.8} /></g><g transform={`translate(${truckX} 1790) scale(1.7)`}><Truck t={t} /></g></g>}
            </g>
          )}
          {scene === 'C' && (
            <g>
              <Line y={270}>THE SCOREBOARD</Line>
              <Pop t={t} at={tSix} x={310} y={340} rot={-2}><Float t={t} seed={12}><Pill text="round 1: Nov 2 to Nov 8" size={23} fill="#fff" /></Float></Pop>
              <Pop t={t} at={tCame} x={750} y={345} rot={2}><Float t={t} seed={13}><Pill text="round 2: Nov 13 to Dec 10" size={23} fill="#fff" /></Float></Pop>
              <Pop t={t} at={tNine} x={540} y={450} rot={-1}><Float t={t} seed={14}><CountUp t={t} a={tNine} b={tEmus8 + 0.2} to={986} size={110} fill={C.blue} fmt={(n) => `${Math.round(n)} EMUS`} /></Float></Pop>
              <Pop t={t} at={tEmus8 + 0.4} x={330} y={570} rot={-2}><Float t={t} seed={15}><Pill text="9,860 rounds fired" size={32} /></Float></Pop>
              <Pop t={t} at={tTen8} x={740} y={570} rot={3}><Float t={t} seed={16}><Pill text="10 bullets each" size={34} fill={C.red} color="#fff" /></Float></Pop>
              <Pop t={t} at={tTen8 + 0.6} x={540} y={660}><Txt size={26} weight={500}>the major’s own count</Txt></Pop>
              <g transform={`translate(860 ${GROUND + 80})`}><Emu dir={-1} scale={1} /></g>
            </g>
          )}
          {scene === 'D' && (
            <g>
              <Line y={270}>AFTERWARDS</Line>
              <Pop t={t} at={tNineteen} x={540} y={370} rot={-2}><Float t={t} seed={17}><BigWord size={80} fill={C.red}>ABOUT 19,000 LEFT</BigWord></Float></Pop>
              <Pop t={t} at={tThree} x={540} y={500} rot={1}><Float t={t} seed={18}><Pill text="farmers asked again: 1934, 1943, 1948" size={32} fill="#fff" /></Float></Pop>
              <Pop t={t} at={tNo} x={790} y={625} rot={-7}><Stamp text="NO" color={C.red} size={110} /></Pop>
              {flock.concat([[330, 1760, 0.85], [760, 1790, 0.9]]).map(([x, y, s], i) => <g key={i} opacity={seg(t, cutD + i * 0.12, cutD + i * 0.12 + 0.12)} transform={`translate(${x} ${y})`}><Emu dir={x < 540 ? 1 : -1} scale={s} /></g>)}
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
