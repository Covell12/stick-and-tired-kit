import React from 'react';
import {cues, REST, seg, STAND, Timing, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {INK, Stickman} from '../../kit/Stickman';
import {GROUND} from '../../kit/backgrounds';
import {Meadow, NightHill, Note, Painted, Petals} from '../../kit/painted';
import {BigWord, C, CountUp, Dust, Float, Pill, Pop, Spotlight, Txt, Zzz} from '../../kit/props';
import {Outro, SfxCue, Short} from '../../kit/Short';
import timingJson from './timing.json';

// Format: news. Look: painted countryside (GUIDE section 4, "Looks"): sunset meadow, then the night hill, then the meadow next morning.
// New set made for this episode: NightHill. The facts go on the wooden signboard, drawn after the set so they stay crisp.
const tm = timingJson as Timing;
const q = cues(tm);
const SCALE = 1.55, CAD = 2.2;

const tStop = q.w('s1', 'found'), tDwarf = q.w('s1', 'dwarf'), tPlanet = q.w('s1', 'planet'), tAI = q.w('s1', 'ai'), tCode = q.w('s1', 'code');
const tS2 = q.s('s2'), tSoft = q.w('s2', 'software'), tOne = q.w('s2', 'one');
const cutB = q.s('s3') - 0.15, tPhotos = q.w('s3', 'photos'), tRubin = q.w('s3', 'rubin'), tChile = q.w('s3', 'chile');
const tS4 = q.s('s4'), tFifty = q.w('s4', 'fifty'), tBillion = q.w('s4', 'billion'), tOrbits = q.w('s4', 'orbits');
const tS5 = q.s('s5'), tThree = q.w('s5', 'three'), tMiles = q.w('s5', 'miles'), tPast = q.w('s5', 'past'), tNeptune = q.w('s5', 'neptune');
const cutC = q.s('s6') - 0.12, tChief = q.w('s6', 'chief'), tProb = q.w('s6', 'probably'), tReal = q.w('s6', 'real');
const tS7 = q.s('s7'), tNobody = q.w('s7', 'nobody'), tSigned = q.w('s7', 'signed'), tSize = q.w('s7', 'size'), tGuess = q.w('s7', 'guess');
const cutD = q.s('s8') - 0.1, tHarv = q.w('s8', 'harvardled'), tDiff = q.w('s8', 'different'), tOct = q.w('s8', 'october'), tWithout = q.w('s8', 'without');
const tS9 = q.s('s9'), tS10 = q.s('s10'), tMore = q.w('s10', 'more');
const tLie = q.s('s11'), cutEnd = q.e('s11') + 0.25, tAsleep = cutEnd + 0.25 + 0.38;

const P = new Tracks();
P.K(0, {px: -140, face: 1}, 'lin'); P.K(tStop, {px: 400}, 'lin');
act.skid(P, tStop);
P.K(tPlanet + 0.25, {...REST, ...POSE.neutralFace, ...POSE.presentUp}); P.H(tAI);
P.K(tAI + 0.3, {...POSE.shrug, ly: 0}); P.H(tS2 - 0.05);
act.walkTo(P, tS2, 660, 0.7);
P.K(tSoft + 0.4, {...REST, ...POSE.neutralFace, ...POSE.presentUp, face: -0.3}); P.H(tOne + 0.1);
act.bounce(P, tOne + 0.15, 2); P.H(cutB);
// night hill
P.K(cutB + 0.01, {px: 330, ...STAND, ...REST, ...POSE.neutralFace, face: 0.6}, 'lin');
P.K(tPhotos + 0.1, {...POSE.presentUp});
act.walkTo(P, tRubin, 680, 0.8);
act.leanIn(P, tChile, 1);
P.K(tS4 + 0.05, {...REST, ...POSE.neutralFace, ...STAND, face: -0.5, lean: 0, tilt: 0});
act.walkTo(P, tS4 + 0.1, 340, 0.7);
P.K(tFifty + 0.25, {...REST, ...POSE.presentUp}); act.bounce(P, tBillion + 0.1, 2);
P.K(tOrbits + 0.45, {...REST, ...POSE.neutralFace, ...POSE.think}); P.H(tS5);
P.K(tThree, {...REST, ...POSE.lookUp, eo: 1.4, brow: 1}); act.hop(P, tMiles, 24);
P.K(tPast + 0.2, {...REST, ...POSE.neutralFace, ...POSE.pointRight}); P.H(cutC);
// closer on the hill: "probably"
P.K(cutC + 0.01, {px: 520, ...STAND, ...REST, ...POSE.neutralFace, face: 0.4}, 'lin');
P.K(tChief, {...POSE.presentUp}); act.bounce(P, tProb, 2);
P.K(tReal + 0.25, {...REST, ...POSE.fingerUp, smile: 1.5}); P.H(tS7 - 0.02);
act.recoil(P, tS7 + 0.05, 80);
P.K(tNobody + 0.2, {...REST, ...POSE.neutralFace, ...POSE.armsCrossed}); P.H(tSize);
P.K(tGuess, {...REST, ...POSE.shrug, ...POSE.lookCam}); P.H(cutD);
// next morning in the meadow
P.K(cutD + 0.01, {px: 300, ...STAND, ...REST, ...POSE.neutralFace, face: 0.6}, 'lin');
act.walkTo(P, tHarv, 660, 0.8);
P.K(tDiff + 0.35, {...REST, ...POSE.presentUp, face: -0.3}); P.H(tWithout - 0.05);
P.K(tWithout + 0.2, {...REST, ...POSE.shrug}); P.H(tS9);
act.lookAround(P, tS9 + 0.1, 2);
P.K(tS9 + 1.5, {...REST, ...POSE.neutralFace, ...POSE.handOnCheek}); P.H(tS10);
P.K(tS10 + 0.05, {...REST, ...POSE.neutralFace});
act.walkTo(P, tS10 + 0.1, 440, 0.6);
P.K(tMore + 0.5, {...REST, ...POSE.fingerUp}); P.H(tLie - 0.1);
P.K(tLie + 0.2, {...REST, ...POSE.weary, ...POSE.lookCam}); P.H(cutEnd);
P.K(cutEnd + 0.01, {...STAND, ...POSE.weary, px: 640, face: 0}, 'lin');
act.sleep(P, cutEnd + 0.25, 640);

const CAM = new Tracks({z: 1.1, cx: 540, cy: 1000});
CAM.H(tStop - 0.05).K(tStop + 0.35, {z: 1, cy: 960}, 'out');
CAM.H(tDwarf).K(tDwarf + 0.2, {z: 1.1, cy: 760}, 'out').H(tS2 - 0.1).K(tS2 + 0.3, {z: 1.06, cx: 580, cy: 900}, 'io').H(cutB - 0.02).K(cutB, {z: 1.08, cx: 500, cy: 930}, 'lin');
CAM.H(tRubin).K(tRubin + 0.9, {cx: 590}, 'io').H(tS4 + 0.1).K(tS4 + 0.9, {cx: 500}, 'io');
CAM.H(tBillion - 0.02).K(tBillion + 0.2, {z: 1.14, cx: 540, cy: 700}, 'out').H(tS5 - 0.1).K(tS5 + 0.3, {z: 1.04, cy: 900}, 'io');
CAM.H(tMiles - 0.02).K(tMiles + 0.2, {z: 1.12, cy: 720}, 'out').H(cutC - 0.02).K(cutC, {z: 1.16, cx: 540, cy: 820}, 'lin');
CAM.H(tS7).K(tS7 + 0.25, {z: 1.08, cy: 880}, 'out').H(cutD - 0.02).K(cutD, {z: 1.08, cx: 500, cy: 930}, 'lin');
CAM.H(tHarv).K(tHarv + 0.9, {cx: 590}, 'io').H(tS10).K(tS10 + 0.8, {z: 1, cx: 540, cy: 960}, 'io');
CAM.H(tLie - 0.05).K(tLie + 0.6, {z: 1.2, cy: 1010}, 'io').H(cutEnd - 0.02).K(cutEnd, {z: 1, cx: 540, cy: 960}, 'lin');
const IMPACTS: [number, number][] = [[tStop, 10], [tDwarf, 12], [tMiles, 10], [tS7 + 0.1, 12], [tAsleep, 12]];
const steps = (a: number, n: number, every = 0.2): SfxCue[] => Array.from({length: n}).map((_, i): SfxCue => [i % 2 ? 'step2' : 'step', a + (i + 0.6) * every, 0.4]);
const SFX: SfxCue[] = [
  ...steps(0, 8, 0.21), ['skid', tStop, 0.4], ['pop', tDwarf], ['pop_hi', tPlanet], ['pop_lo', tAI], ...steps(tS2, 3), ['pop', tS2 + 0.2], ['pop_hi', tSoft + 0.3], ['pop_lo', tOne],
  ['whoosh', cutB, 0.3], ['pop', tPhotos], ...steps(tRubin, 4), ['pop_hi', tRubin + 0.4], ['tick', tChile, 0.4], ...steps(tS4 + 0.1, 3), ['tick', tFifty, 0.4], ['tick', tFifty + 0.3, 0.4], ['bell', tBillion + 0.4, 0.25], ['pop', tOrbits],
  ['pop', tThree], ['pop_hi', tMiles], ['slide_down', tPast, 0.2], ['pop_lo', tNeptune + 0.2], ['pop', tChief], ['bell', tProb, 0.3], ['thud', tS7 + 0.1, 0.4], ['pop_lo', tNobody], ['pop', tSigned], ['pop_lo', tSize], ['huh', tGuess + 0.2, 0.2],
  ...steps(tHarv, 4), ['pop', tHarv + 0.2], ['pop_hi', tDiff], ['pop_lo', tOct], ['stamp', tWithout, 0.6], ['pop', tS9 + 0.3], ...steps(tS10 + 0.1, 3), ['pop_hi', tMore],
  ['slide_down', cutEnd + 0.3, 0.25], ['fall', tAsleep, 0.6], ['pop', cutEnd + 0.15], ['pop_hi', cutEnd + 0.33], ['bell', cutEnd + 0.6, 0.22],
];
const Line: React.FC<{x?: number; y: number; size?: number; fill?: string; children: React.ReactNode}> = ({x = 540, y, size = 30, fill = '#6b5a45', children}) => <Txt x={x} y={y} size={size} weight={500} fill={fill}>{children}</Txt>;

export const AiPlanetEpisode: React.FC = () => (
  <Short tm={tm} voice="ai-planet/vo.wav" cam={CAM} impacts={IMPACTS} cuts={[cutB, cutC, cutD, cutEnd]} sfx={SFX} musicVol={0.14}>
    {(t) => {
      const p = alive(P, t, {runUntil: tStop, cadence: CAD});
      const scene = t < cutB ? 'A' : t < cutC ? 'B' : t < cutD ? 'C' : t < cutEnd ? 'D' : 'END';
      const dotX = 250 + 90 * seg(t, tS4, tS5);
      return (
        <g>
          {scene === 'A' && (
            <g>
              <Painted><Meadow t={t} time="sunset" /></Painted>
              {t < tS2 ? (
                <g>
                  <Pop t={t} at={tDwarf} x={540} y={370} rot={-2}><Float t={t} seed={1}><BigWord size={104} fill={C.blue}>NEW DWARF</BigWord></Float></Pop>
                  <Pop t={t} at={tPlanet} x={540} y={480} rot={-2}><Float t={t} seed={2}><BigWord size={104} fill={C.blue}>PLANET?</BigWord></Float></Pop>
                  <Pop t={t} at={0.5} x={540} y={270} d={0.25}><Line x={0} y={0}>reported Nov 29 · Scientific American</Line></Pop>
                  <Pop t={t} at={tAI} x={540} y={590} rot={1}><Float t={t} seed={3}><Pill text="search code: written by an A.I." size={36} /></Float></Pop>
                  <Pop t={t} at={tCode} x={540} y={660} d={0.25}><Line x={0} y={0} size={27}>{'(Anthropic’s Claude)'}</Line></Pop>
                </g>
              ) : (
                <g>
                  <Line y={272} size={32}>THE THREE AMATEURS</Line>
                  <Pop t={t} at={tS2 + 0.2} x={540} y={350}><Float t={t} seed={4}><Note w={640} h={84} rot={-1.5}><Txt y={12} size={36}>Joshua Wolk · software engineer</Txt></Note></Float></Pop>
                  <Pop t={t} at={tSoft + 0.3} x={540} y={460}><Float t={t} seed={5}><Note w={640} h={84} rot={1.2}><Txt y={12} size={36}>Luke Farritor · software engineer</Txt></Note></Float></Pop>
                  <Pop t={t} at={tOne} x={540} y={570}><Float t={t} seed={6}><Note w={640} h={84} rot={-1} fill="#e9f3ff"><Txt y={12} size={36}>Will DePue · A.I. researcher</Txt></Note></Float></Pop>
                </g>
              )}
              <Petals t={t} n={10} color="#ffd0a8" />
            </g>
          )}
          {(scene === 'B' || scene === 'C') && (
            <g>
              <Painted light="#b9c8ff"><NightHill t={t} /></Painted>
              <Spotlight x={p.px} strength={0.22} />
              {scene === 'B' && t < tS4 && (
                <g>
                  <Line y={272} size={32}>WHERE THEY LOOKED</Line>
                  <Pop t={t} at={tRubin} x={300} y={520}><g><rect x={-90} y={-60} width={180} height={110} fill="#d8dde8" stroke={INK} strokeWidth={6} /><path d="M-80 -60 A80 80 0 0 1 80 -60Z" fill="#f4f6fb" stroke={INK} strokeWidth={6} /><rect x={-12} y={-132} width={24} height={72} fill="#3b4a8c" stroke={INK} strokeWidth={5} /></g></Pop>
                  <Pop t={t} at={tRubin + 0.2} x={300} y={620} d={0.25}><Txt size={30}>Rubin Observatory</Txt></Pop>
                  <Pop t={t} at={tPhotos} x={700} y={380} rot={2}><Float t={t} seed={7}><Pill text="public photos" size={40} /></Float></Pop>
                  <Pop t={t} at={tRubin + 0.5} x={700} y={480} rot={-2}><Float t={t} seed={8}><Pill text="April and May 2025" size={34} fill="#fff" /></Float></Pop>
                  <Pop t={t} at={tChile} x={700} y={570} rot={1}><Float t={t} seed={9}><Pill text="Chile · test phase" size={32} fill="#fff" /></Float></Pop>
                </g>
              )}
              {scene === 'B' && t >= tS4 && t < tS5 && (
                <g>
                  <Line y={268} size={30}>looking for slow-moving dots</Line>
                  <rect x={170} y={292} width={740} height={250} rx={10} fill="#101a44" stroke={INK} strokeWidth={5} />
                  {Array.from({length: 26}).map((_, i) => <circle key={i} cx={190 + ((i * 97) % 700)} cy={306 + ((i * 53) % 222)} r={3 + (i % 3)} fill="#fff" opacity={0.8} />)}
                  <circle cx={dotX} cy={430} r={7} fill="#ffe27a" /><circle cx={dotX} cy={430} r={26 + 4 * Math.sin(t * 8)} fill="none" stroke={C.red} strokeWidth={5} />
                  {t >= tOrbits && [0, 1, 2].map((i) => <ellipse key={i} cx={540} cy={420} rx={300 - i * 60} ry={90 - i * 16} fill="none" stroke="#8fd0ff" strokeWidth={4} strokeDasharray={1400} strokeDashoffset={1400 * (1 - seg(t, tOrbits + i * 0.12, tOrbits + 0.5 + i * 0.12))} transform={`rotate(${-10 + i * 9} 540 420)`} />)}
                  <Pop t={t} at={tFifty} x={540} y={640} d={0.25}><CountUp t={t} a={tFifty} b={tBillion + 0.4} to={50} size={72} fill={C.red} fmt={(n) => `${Math.round(n)} BILLION ORBITS`} /></Pop>
                </g>
              )}
              {scene === 'B' && t >= tS5 && (
                <g>
                  <Line y={272} size={32}>WHAT TURNED UP</Line>
                  <Pop t={t} at={tThree} x={540} y={365} d={0.25}><Float t={t} seed={10}><CountUp t={t} a={tThree} b={tMiles + 0.2} to={365} size={96} fill={C.blue} fmt={(n) => `${Math.round(n)} MILES WIDE`} /></Float></Pop>
                  <Pop t={t} at={tMiles + 0.3} x={540} y={440} d={0.25}><Line x={0} y={0}>about 590 km · judged from its brightness</Line></Pop>
                  <line x1={200} y1={540} x2={900} y2={540} stroke="#8a5a36" strokeWidth={4} strokeDasharray="10 10" opacity={seg(t, tPast, tPast + 0.2)} />
                  <Pop t={t} at={tPast} x={200} y={540}><g><circle r={34} fill="#ffc93c" stroke={INK} strokeWidth={5} /><Txt y={74} size={24}>Sun</Txt></g></Pop>
                  <Pop t={t} at={tPast + 0.15} x={480} y={540}><g><circle r={22} fill="#3d6fd8" stroke={INK} strokeWidth={5} /><Txt y={62} size={24}>Neptune</Txt></g></Pop>
                  <Pop t={t} at={tNeptune} x={640 + 220 * seg(t, tNeptune, tNeptune + 0.6)} y={540}><g><circle r={11} fill="#b9b2a6" stroke={INK} strokeWidth={5} /><Txt y={56} size={24} fill={C.red}>it</Txt></g></Pop>
                  <Pop t={t} at={tNeptune + 0.4} x={540} y={672} d={0.25}><Line x={0} y={0} size={27}>{'orbit: 32 to 79 times Earth’s distance from the sun'}</Line></Pop>
                </g>
              )}
              {scene === 'C' && (
                <g>
                  <Pop t={t} at={tSigned} x={540} y={282} rot={-1}><Pill text="STATUS: CANDIDATE" size={38} /></Pop>
                  <Pop t={t} at={tProb} x={540} y={420} rot={-3}><Float t={t} seed={11}><BigWord size={84} fill={C.green}>{'“probably real”'}</BigWord></Float></Pop>
                  <Pop t={t} at={tChief} x={540} y={505} d={0.25}><Line x={0} y={0} size={27}>Mario Juric · leads Rubin’s solar system team · Univ. of Washington</Line></Pop>
                  {t >= tS7 && <line x1={270} y1={440} x2={270 + 300 * seg(t, tS7, tS7 + 0.25)} y2={436} stroke={C.red} strokeWidth={10} strokeLinecap="round" />}
                  <Pop t={t} at={tNobody} x={540} y={575} rot={1}><Float t={t} seed={12}><Pill text="not recognised by the IAU yet" size={34} fill="#fff" /></Float></Pop>
                  <Pop t={t} at={tSize} x={770} y={650} rot={-2}><Float t={t} seed={13}><Pill text="size: a guess" size={32} fill="#fff" /></Float></Pop>
                </g>
              )}
            </g>
          )}
          {scene === 'D' && (
            <g>
              <Painted><Meadow t={t} time="day" /></Painted>
              <Line y={272} size={32}>MEANWHILE · FOUND OCTOBER 13</Line>
              <Pop t={t} at={tDiff} x={540} y={380} rot={-2}><Float t={t} seed={14}><BigWord size={96} fill={C.blue}>2026 ED138</BigWord></Float></Pop>
              <Pop t={t} at={tHarv + 0.2} x={330} y={480} rot={-2}><Float t={t} seed={15}><Pill text="Harvard-led team" size={36} fill="#fff" /></Float></Pop>
              <Pop t={t} at={tOct} x={740} y={480} rot={2}><Float t={t} seed={16}><Pill text="600 to 1,500 km wide" size={32} fill="#fff" /></Float></Pop>
              <Pop t={t} at={tWithout} x={270} y={585} rot={-5}><Float t={t} seed={17}><Pill text="NO A.I." size={50} fill={C.red} color="#fff" /></Float></Pop>
              <Pop t={t} at={tS9 + 0.3} x={700} y={588} rot={2}><Float t={t} seed={18}><Pill text="candidates this autumn: 2" size={28} /></Float></Pop>
              <Pop t={t} at={tMore} x={540} y={672} d={0.25}><Line x={0} y={0} size={28}>the amateurs: more signals being checked</Line></Pop>
              <Petals t={t} />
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
