import React from 'react';
import {AbsoluteFill} from 'remotion';
import {DEF, Pose, Tracks} from './kit/anim';
import {act, POSE} from './kit/acts';
import {Chalkboard, Meadow, NightHill, OldFilm, Painted, WheatField} from './kit/painted';
import {Airport, Cleanroom, Parliament, QuizStage, Boardroom, Capitol, LaunchPad, Mono, Newsroom, PressRoom, Rays, ServerRoom, Street, TradingFloor} from './kit/backgrounds';
import {Arrow, BigWord, C, Calendar, Chip, Ingot, LightBeam, LineChart, Magnifier, Mic, Mug, Phone, Pill, Popcorn, SandPile, SpeechBubble, Stamp, Txt, Wafer} from './kit/props';
import {INK, Stickman} from './kit/Stickman';
import {OUTFITS} from './kit/outfits';
import {AltitudeSky, AltRuler, CashStack, Ground, Landmark, makeView, SpaceLine} from './kit/scale';
import {DepthMark, DepthRuler, DepthWorld, depthView} from './kit/depth';
const SV = makeView(110000);
import {Rooftop} from './kit/rooftop';
import {Ridge} from './kit/battlefield';
import {BackroomsPreview} from './kit/backrooms';
import {MicroWorld, mView} from './kit/micro';
import {GalileoProbe, JupiterDeep} from './kit/jupiter';
import {EarthColumn, EarthSlice} from './kit/earth';
import {GhostDefs, Ghost, JumpBar, RecordBoard, Stadium, sView} from './kit/stadium';
import {PlanetWorld} from './kit/planets';
import {SpotBackdrop, SpotRoom} from './kit/spot';
import {OptionCard, OrBadge, VoteBar, VoteStudio} from './kit/wyr';
import {DeepTime} from './kit/deeptime';
import {Invert, StareDot, SunnyHill} from './kit/afterimage';
import {BigStopwatch, ClockShop} from './kit/pause';
import {CrowdIsland, Countdown} from './kit/crowd';
import {BillHost, PressPlate, PrintWorks} from './kit/money';
import {DayClock, Furca, HandMill, Mule, RomanWorld, Scutum} from './kit/roman';
import {FoldCounter, FoldWorld, fView, PaperStack} from './kit/fold';
import {EraRoom, PhoneArt, YearCounter} from './kit/eras';

/** Reference sheets: what every pose, set and prop looks like. Render with `python3 tools/gallery.py` -> docs/*.jpg */
export const galleryIds = ['poses', 'sets', 'props', 'moves', 'outfits'];
// the movement moves, drawn as six frames each (docs/moves.jpg)
const MOVES: [string, (P: Tracks) => void, number][] = [
  ['walkTo', (P) => act.walkTo(P, 0.2, 760, 0.8), 1.0], ['bounce', (P) => act.bounce(P, 0.2, 2), 0.6], ['recoil', (P) => act.recoil(P, 0.2, 90), 0.55],
  ['lookAround', (P) => act.lookAround(P, 0.2, 1), 0.75], ['stomp', (P) => act.stomp(P, 0.2), 0.5], ['slump', (P) => act.slump(P, 0.2), 0.4], ['leanIn', (P) => act.leanIn(P, 0.2, 1), 0.3],
];
const Label: React.FC<{x: number; y: number; children: React.ReactNode}> = ({x, y, children}) => <Txt x={x} y={y} size={34} fill={INK} stroke="#fff" sw={10}>{children}</Txt>;

export const Gallery: React.FC<{page: string}> = ({page}) => {
  const names = Object.keys(POSE).filter((n) => !['rest', 'stand', 'neutralFace'].includes(n));
  const sets: [string, React.ReactNode][] = [['Street', <Street t={1} scroll={300} />], ['Newsroom', <Newsroom t={1} />], ['Boardroom', <Boardroom t={1} />], ['Capitol', <Capitol t={1} />], ['PressRoom', <PressRoom t={1} />], ['TradingFloor', <TradingFloor t={1} />], ['ServerRoom', <ServerRoom t={1} />], ['LaunchPad', <LaunchPad t={1} />], ['Mono + Newsroom', <Mono><Newsroom t={1} /></Mono>], ['Painted Meadow', <Painted><Meadow t={1} /></Painted>], ['Painted NightHill', <Painted><NightHill t={1} /></Painted>], ['Chalkboard', <Chalkboard t={1} />], ['Airport', <Airport t={1} />], ['Cleanroom', <Cleanroom t={1} />], ['AltitudeSky', <g><AltitudeSky t={1} v={SV} /><Landmark v={SV} x={700} h={8849} kind="peak" t={1} /><Ground v={SV} /><AltRuler v={SV} /><SpaceLine v={SV} t={1} /><CashStack v={SV} x={300} h={17483} label="Facebook" sub="2012" /><CashStack v={SV} x={700} h={88840} label="Anthropic" sub="2026" /></g>], ['Parliament', <Parliament t={1} seats={[[53, '#3b82f6'], [19, '#9aa3ad'], [48, '#f59e0b']]} />], ['OldFilm + WheatField', <OldFilm t={1}><Painted><WheatField t={1} /></Painted></OldFilm>], ['Rays', <Rays t={1} color="#ffd75e" color2="#ffe487" />]];
  sets.splice(sets.length - 1, 0, ['Rooftop', <Rooftop t={1} />]);   // added by fight-edit (src/kit/rooftop.tsx)
  sets.splice(sets.length - 1, 0, ['Ridge', <Ridge t={1} />]);   // added by gettysburg-edit (src/kit/battlefield.tsx)
  sets.splice(sets.length - 1, 0, ['QuizStage', <QuizStage t={1} />]);   // added by myth-quiz
  sets.splice(sets.length - 1, 0, ['DepthWorld', <g><DepthWorld t={1} v={depthView(3000, 0.32)} /><DepthRuler v={depthView(3000, 0.32)} /><DepthMark t={1} v={depthView(3000, 0.32)} d={3800} at={0} label="Titanic" /></g>]);   // added by deep-countdown (src/kit/depth.tsx)
  sets.splice(sets.length - 1, 0, ['Backrooms', <BackroomsPreview t={1} />]);   // added by backrooms-loop (src/kit/backrooms.tsx)
  sets.splice(sets.length - 1, 0, ['MicroWorld', <MicroWorld t={1} v={mView(450e-9, 600, 760)} />]);   // added by atom-zoom (src/kit/micro.tsx)
  sets.splice(sets.length - 1, 0, ['JupiterDeep', <g><JupiterDeep t={1} v={depthView(150, 3.4)} flashes={[0.9]} /><DepthMark t={1} v={depthView(150, 3.4)} d={160} at={0} label="Galileo probe" lx={700} /><g transform="translate(800 820)"><GalileoProbe chute={0.7} /></g></g>]);   // added by jupiter-fall (src/kit/jupiter.tsx)
  sets.splice(sets.length - 1, 0, ['EarthColumn', <EarthColumn t={1} v={depthView(2950, 0.5)} dug={2950} />], ['EarthSlice', <EarthSlice t={1} hole={1} />]);   // added by earth-dig (src/kit/earth.tsx)
  sets.splice(sets.length - 1, 0, ['Stadium', <g><GhostDefs /><Stadium t={1} v={sView(0.3, 300)} /><JumpBar v={sView(0.3, 300)} x={0} h={2.45} half={1.4} /><Ghost p={{...DEF, rot: -1.45, hy: 26, a1: -2.6, a2: -2.9, b1: 0.6, b2: 0.4, kn: 1, lfx: 70, lfy: 118, rfx: 92, rfy: 110}} t={1} v={sView(0.3, 300)} x={0.9} h={2.5} labelO={0} /><RecordBoard t={1} title="HIGH JUMP" value="2.45 m" tag="world record" gold={1} /></g>]);   // added by record-scale (src/kit/stadium.tsx)
  sets.splice(sets.length - 1, 0, ['PlanetWorld mars', <PlanetWorld t={1} kind="mars" />], ['PlanetWorld mercury', <PlanetWorld t={1} kind="mercury" split={770} />], ['PlanetWorld saturn', <PlanetWorld t={1} kind="saturn" sink={400} />], ['PlanetWorld venus', <PlanetWorld t={1} kind="venus" />]);   // added by planet-ranking (src/kit/planets.tsx)
  sets.splice(sets.length - 1, 0, ['SpotRoom', <g><SpotBackdrop t={1} spin={0} /><g transform="translate(60 110)"><SpotRoom kind="bedroom" t={1} id="galSA" /></g><g transform="translate(60 690)"><SpotRoom kind="classroom" t={1} id="galSB" /></g><g transform="translate(60 1270)"><SpotRoom kind="kitchen" t={1} alt id="galSC" /></g></g>]);   // added by spot-difference (src/kit/spot.tsx)
  sets.splice(sets.length - 1, 0, ['VoteStudio', <g><VoteStudio t={1} votes={0.35} raise={1}><OptionCard t={1} side={-1} x={40} title="RED" /><OptionCard t={1} side={1} x={560} title="BLUE" /><OrBadge t={1} /></VoteStudio><VoteBar t={1} share={0.35} /></g>]);   // added by would-you-rather (src/kit/wyr.tsx)
  sets.splice(sets.length - 1, 0, ['DeepTime molten', <DeepTime t={0.05} age={4.53e9} impact={-0.15} id="g1" />], ['DeepTime 3 Ga', <DeepTime t={9} age={3.0e9} impact={8} id="g2" />], ['DeepTime snowball', <DeepTime t={25.5} age={0.68e9} impact={25} id="g3" />], ['DeepTime dinosaurs', <DeepTime t={29} age={0.12e9} impact={29} asteroid={-0.15} dinoPhase={0.3} id="g4" />]);   // added by earth-speedrun (src/kit/deeptime.tsx)
  sets.splice(sets.length - 1, 0, ['SunnyHill', <SunnyHill t={1} hand={[260, 1010]} id="galSun" />], ['SunnyHill in Invert', <g><Invert id="galInv"><SunnyHill t={1} hand={[260, 1010]} id="galSunN" /></Invert><g transform="translate(540 1030)"><StareDot frac={0.3} left={14} /></g></g>]);   // added by afterimage (src/kit/afterimage.tsx)
  sets.splice(sets.length - 1, 0, ['ClockShop', <g><ClockShop t={1.3} cuckoo={[1]} /><g transform="translate(540 770)"><BigStopwatch r={270} hund={999} /></g></g>]);   // added by pause-challenge (src/kit/pause.tsx)
  sets.splice(sets.length - 1, 0, ['CrowdIsland', <CrowdIsland t={1}><Countdown n="3" u={0.3} /></CrowdIsland>], ['CrowdIsland wide, jumping', <CrowdIsland t={1} view="wide" air={0.8} />]);   // added by everyone-jumps (src/kit/crowd.tsx)
  sets.splice(sets.length - 1, 0, ['PrintWorks', <g><PrintWorks t={1} /><PressPlate x={540} y={870} /><BillHost p={{...DEF, px: 540, face: 0, eo: 1.3}} t={1} ground={1400} scale={1.5} id="gal" /></g>]);   // added by dollar-pov (src/kit/money.tsx)
  sets.splice(sets.length - 1, 0, ['RomanWorld road', <g><RomanWorld t={1} h={8} kind="road" scroll={300} /><Mule t={1} x={760} y={1400} walk={0.3} s={0.9} /><DayClock t={1} h={8} x={880} y={300} /></g>], ['RomanWorld camp', <g><RomanWorld t={1} h={18} kind="camp" ditch={0.7} rampart={0.8} stakes={0.6} fireX={300} fire={1} /><g transform="translate(420 1400)"><HandMill turn={0.2} /></g></g>], ['RomanWorld tent', <g><RomanWorld t={1} h={4.6} kind="tent" /><Stickman p={{...DEF, ...POSE.lookCam, px: 420} as Pose} t={1} ground={1400} outfit={OUTFITS.legionary} handA={<Scutum s={0.8} />} /><g transform="translate(560 1100)"><Furca t={1} /></g></g>]);   // added by roman-day (src/kit/roman.tsx)
  sets.splice(sets.length - 1, 0, ['FoldWorld garden', <g><FoldWorld t={1} v={fView(10, 600)} /><PaperStack v={fView(10, 600)} h={6.55} /><FoldCounter t={1} fold="FOLD 16" value="6.55 m" sub="65,536 layers" /></g>], ['FoldWorld orbit', <g><FoldWorld t={1} v={fView(700e3, 600)} /><PaperStack v={fView(700e3, 600)} h={429.5e3} /></g>]);   // added by paper-fold (src/kit/fold.tsx)
  sets.splice(sets.length - 1, 0, ['EraRoom', <g><EraRoom t={1} era="e70" next="e80" wipe={0.5} year={1978} id="galER" /><g transform="translate(540 318)"><YearCounter t={1} v={1978} /></g><g transform="translate(720 860) rotate(8)"><PhoneArt kind="proto73" /></g></g>], ['EraRoom e99 / e26', <g><EraRoom t={1} era="e26" next="e99" wipe={0.5} year={2010} id="galER2" /><g transform="translate(540 318)"><YearCounter t={1} v={2010} /></g><g transform="translate(720 980)"><PhoneArt kind="slab26" st={{t: 1}} id="galP" /></g></g>]);   // added by phone-evolution (src/kit/eras.tsx)
  return (
    <AbsoluteFill style={{backgroundColor: C.paper}}>
      <svg viewBox="0 0 2160 1920" width={2160} height={1920}>
        {page === 'poses' && names.map((n, i) => {
          const c = i % 6, r = Math.floor(i / 6), x = 180 + c * 360, y = 420 + r * 470;
          const p = {...DEF, ...(POSE as Record<string, Pose>)[n], px: x} as Pose;
          const lying = (p.rot ?? 0) < -0.5;
          return (<g key={n}><Stickman p={{...p, px: lying ? x + 110 : x}} t={0} ground={y} scale={0.78} /><Label x={x} y={y + 50}>{n}</Label></g>);
        })}
        {page === 'outfits' && Object.entries(OUTFITS).map(([n, o], i) => {
          const x = 190 + (i % 6) * 356, y = 700 + Math.floor(i / 6) * 640, poses = [{...POSE.stand, ...POSE.lookCam}, POSE.presentUp, POSE.armsCrossed, POSE.smug, POSE.fingerUp];
          return (<g key={n}><Stickman p={{...DEF, ...(poses[i % poses.length] as Pose), px: x} as Pose} t={0} ground={y} scale={0.95} outfit={o} /><Label x={x} y={y + 60}>{n}</Label></g>);
        })}
        {page === 'moves' && MOVES.map(([n, fn, dur], r) => {
          const P = new Tracks(); P.K(0, {px: 540, face: 0.4}, 'lin'); fn(P);
          return (<g key={n}><Label x={150} y={230 + r * 262}>{n}</Label>{[0, 1, 2, 3, 4, 5].map((k) => { const p = P.pose(0.2 + (dur * k) / 5); return <Stickman key={k} p={{...p, px: 420 + k * 300 + (p.px - 540) * 0.5} as Pose} t={0} ground={250 + r * 262} scale={0.5} />; })}</g>);
        })}
        {page === 'sets' && sets.map(([n, el], i) => {
          const cols = Math.max(4, Math.ceil(sets.length / 3)), w = Math.floor(2100 / cols) - 30, h = Math.round(w * 1920 / 1080);   // three rows, however many sets
          return (
            <g key={n} transform={`translate(${30 + (i % cols) * (w + 30)} ${30 + Math.floor(i / cols) * (h + 50)})`}>
              <svg viewBox="0 0 1080 1920" width={w} height={h}>{el}</svg>
              <rect width={w} height={h} fill="none" stroke={INK} strokeWidth={5} /><Label x={w / 2} y={h - 18}>{n}</Label>
            </g>
          );
        })}
        {page === 'props' && (
          <g>
            {([
              ['Calendar', <Calendar month="NOV" day="12" />, 0.9], ['Stamp', <Stamp text="FINAL." color={C.red} size={80} />, 0.9], ['Pill', <Pill text="6 DAYS LATER" size={44} />, 0.9],
              ['BigWord', <BigWord size={90} fill={C.red}>WEIRD</BigWord>, 0.9], ['Phone', <Phone t={0.1} ring />, 0.6], ['Mug', <Mug t={0} steam />, 1.6],
              ['Magnifier', <g transform="translate(-60 0)"><Magnifier /></g>, 1.1], ['Popcorn', <Popcorn />, 1.5], ['Mic', <g transform="translate(0 50)"><Mic /></g>, 1.5],
              ['SpeechBubble', <SpeechBubble w={320} h={160}><Txt size={54} y={18}>hello</Txt></SpeechBubble>, 0.9], ['LineChart', <g><rect x={-180} y={-110} width={360} height={220} fill="#fff" stroke={INK} strokeWidth={6} /><LineChart w={300} h={170} values={[0.2, 0.35, 0.3, 0.6, 0.5, 0.9]} /></g>, 0.9], ['Arrow', <g transform="translate(-130 0)"><Arrow len={260} /></g>, 0.9],
              ['Chip', <Chip label="AI" />, 0.9], ['Wafer', <Wafer r={150} cut={1} bad={[3, 17]} shine={0.4} id="gal" />, 1], ['Ingot', <g transform="translate(0 -120)"><Ingot len={260} /></g>, 0.8], ['LightBeam + SandPile', <g><rect x={-150} y={-160} width={300} height={260} fill="#1b1b1f" /><g transform="translate(0 -150)"><LightBeam w1={200} h={240} id="gal" /></g><g transform="translate(0 160)"><SandPile w={240} /></g></g>, 0.8],
            ] as [string, React.ReactNode, number][]).map(([n, el, s], i) => {
              const x = 280 + (i % 4) * 530, y = 280 + Math.floor(i / 4) * 450;
              return (<g key={n}><g transform={`translate(${x} ${y}) scale(${s})`}>{el}</g><Label x={x} y={y + 200}>{n}</Label></g>);
            })}
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
