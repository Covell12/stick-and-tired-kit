import React from 'react';
import {Img, staticFile} from 'remotion';
import {DEF, Pose, runPose} from '../../kit/anim';
import {POSE} from '../../kit/acts';
import {Stickman} from '../../kit/Stickman';
import {Outfit, OUTFITS} from '../../kit/outfits';
import {OldFilm, Painted} from '../../kit/painted';
import {Cannon, MapArrow, Musket, musketFlash, Ridge, ridgeGround, RidgeKind, Smoke} from '../../kit/battlefield';
import {SceneShot, StickEditRun} from '../../kit/EditStick';
import {Credit} from '../../kit/Edit';
import {beatPulses, beatsOf, EditData, SERIF} from '../../kit/EditRun';
import edit from './edit.json';

// STICKMAN EDIT: "On this day", the Battle of Gettysburg, July 1-3, 1863. Music in the file: "Undaunted", Kevin MacLeod (CC BY 3.0), 95 BPM.
// Look: aged film. Lead-in (beats 0-8) letterboxed and cold: the field at dusk, then the 1876 survey map pushing in on the town.
// Drop (beat 8): a day per two beats, maps with arrows drawing themselves, then stickmen in period uniform on our own painted ridge (OldFilm + Painted),
// gun flashes and smoke on the beat, the charge carrying its motion to the right across the cuts. Then it slows: the casualty count over the empty
// field (no pulses, no shake), the turning point, Lincoln (named on screen) and his words on his own manuscript as the music comes back.
// Tone: serious. No jokes, no comic sounds, nobody is shown being hit; the loss is told by the number over the empty field.
const E = edit as unknown as EditData;
const N = beatsOf(E);
const M = (f: string) => `gettysburg-edit/media/${f}`;
const SEPIA = 'sepia(0.7) contrast(1.14) brightness(0.8) saturate(0.85)';
const MAPLOOK = 'sepia(0.42) saturate(0.85) contrast(1.06) brightness(0.86)';
const RED = '#a3221b', BLUE = '#1d3d8f';

// ---------- figures ----------
type Fig = {o: Outfit; x: number; y: number; s: number; p: Pose; flash?: number; op?: number};
const Figs: React.FC<{t: number; figs: Fig[]}> = ({t, figs}) => <>{figs.map((f, i) => <g key={i} opacity={f.op ?? 1}><Stickman p={{...DEF, ...f.p, px: f.x} as Pose} t={t} ground={f.y} scale={f.s} outfit={f.o} handB={<Musket flash={f.flash ?? 0} />} /></g>)}</>;
/** A soldier aiming to the left (defending), with the musket along the forearm. */
const AIM_L: Pose = {face: -0.9, lx: -1, ly: 0.3, a1: -1.15, a2: -1.75, b1: -0.95, b2: -1.62, lean: -0.06, tilt: 0.05, eo: 1, brow: -1, mo: 0, smile: 0};
/** A soldier running to the right with the musket held forward (charging). phase = run cycle. */
const charging = (phase: number): Pose => ({...runPose(phase), a1: 0.85, a2: 1.45, b1: 0.6, b2: 1.5, eo: 1.1, brow: -1, mo: 0.15, smile: 0});
const RUN_V = (s: number, cad: number) => 350 * s * cad;   // px/s that keeps the feet planted (RUN_STRIDE * scale * cadence)

/** Old-film painted set wrapper used by every drawn scene. */
const Set: React.FC<{t: number; kind: RidgeKind; time?: 'day' | 'dusk' | 'smoke'; haze?: number}> = ({t, kind, time = 'smoke', haze = 0.5}) => (
  <OldFilm t={t}><Painted wobble={7} grain={0.35} light="#ffe2b0"><Ridge t={t} kind={kind} time={time} haze={haze} /></Painted></OldFilm>
);

// ---------- scene: Little Round Top (beats 12-14) ----------
const HillScene = (t: number) => {
  const a = N(12), vol = [12.5, 13, 13.5].map(N);
  const defenders: Fig[] = [770, 865, 955, 1045].map((x, i) => ({o: OUTFITS.union, x, y: ridgeGround('hill', x) + 6, s: 0.62, p: {...AIM_L, b2: -1.85, b1: -1.15}, flash: musketFlash(t, [vol[i % 3] + i * 0.04])}));
  const climbers: Fig[] = [0, 1, 2, 3].map((i) => { const cad = 1.5, s = 0.6, x = 40 + i * 95 + RUN_V(s, cad) * 0.55 * (t - a); return {o: OUTFITS.confederate, x, y: ridgeGround('hill', x), s, p: {...charging(t * cad + i * 0.27), lean: 0.42, rot: -0.12}}; });
  return (<g>
    <Set t={t} kind="hill" haze={0.35} />
    <Figs t={t} figs={[...climbers, ...defenders]} />
    <Smoke t={t} puffs={defenders.flatMap((f, i) => [[f.x - 120, ridgeGround('hill', f.x) - 70, vol[i % 3] + i * 0.04, 60]] as [number, number, number, number][])} life={2.4} wind={-30} />
    <Smoke t={t} puffs={[[380, 1240, a - 1, 110], [600, 1120, a - 0.5, 120]]} life={4} />
  </g>);
};

// ---------- scene: the bombardment (beats 14-16) ----------
const FIRE = [14, 14.5, 15, 15.5, 15.75].map(N);
const GunScene = (t: number) => {
  const crew: Fig[] = [[150, 1545, 0.8], [560, 1425, 0.56]].map(([x, y, s], i) => ({o: OUTFITS.confederate, x, y, s, p: {face: 0.7, lx: 1, a1: -0.4, a2: -0.2, b1: 0.3, b2: 0.2, lean: t > FIRE[i] && t < FIRE[i] + 0.3 ? -0.18 : 0, eo: 1, brow: -1, smile: 0}}));
  return (<g>
    <Set t={t} kind="field" haze={0.35} />
    <Cannon t={t} x={950} y={1330} dir={1} scale={0.5} fire={[FIRE[1] + 0.1, FIRE[3] + 0.1]} />
    <Cannon t={t} x={700} y={1415} dir={1} scale={0.85} fire={[FIRE[1], FIRE[3]]} />
    <Cannon t={t} x={420} y={1520} dir={1} scale={1.4} fire={[FIRE[0], FIRE[2], FIRE[4]]} />
    <Figs t={t} figs={crew} />
    <Smoke t={t} puffs={[...[FIRE[0], FIRE[2], FIRE[4]].map((f): [number, number, number, number] => [690, 1370, f, 110]), ...[FIRE[1], FIRE[3]].map((f): [number, number, number, number] => [860, 1310, f, 75]), [1080, 1250, FIRE[1] + 0.1, 50], [1080, 1250, FIRE[3] + 0.1, 50]]} life={2.2} wind={90} />
  </g>);
};

// ---------- scene: the charge and the wall (beats 16-18 and 20-22) ----------
const WallScene = (a: number, close: boolean) => (t: number) => {
  const vol = close ? [20, 20.5, 21, 21.5].map(N) : [16.5, 17, 17.5].map(N);
  const cad = 1.6;
  const rows = [{s: 0.46, dy: -46, n: 6, x0: -320, gap: 120}, {s: 0.66, dy: 0, n: 5, x0: -260, gap: 150}];
  const runners: Fig[] = rows.flatMap((r, k) => Array.from({length: r.n}, (_, i) => {
    const x = r.x0 + (close ? 330 : 0) + i * r.gap + RUN_V(r.s, cad) * (t - a);
    return {o: OUTFITS.confederate, x, y: ridgeGround('wall', x) + r.dy, s: r.s, p: charging(t * cad + i * 0.31 + k * 0.13), op: Math.max(0, Math.min(1, (660 - x) / 180))};
  })).filter((f) => f.op > 0);   // they disappear into the smoke before the wall; nobody is shown being hit
  const defenders: Fig[] = [860, 930, 1000, 1066].map((x, i) => ({o: OUTFITS.union, x, y: ridgeGround('wall', x), s: 0.62, p: AIM_L, flash: musketFlash(t, vol.map((v) => v + i * 0.05))}));
  return (<g>
    <Set t={t} kind="wall" haze={close ? 0.6 : 0.4} />
    <Figs t={t} figs={[...runners, ...defenders]} />
    <Smoke t={t} puffs={[...defenders.flatMap((f, i) => vol.map((v): [number, number, number, number] => [f.x - 150, ridgeGround('wall', f.x) - 90, v + i * 0.05, close ? 95 : 70])),
      ...(close ? [[560, 1250, a - 0.4, 120], [330, 1330, a + 0.2, 110]] as [number, number, number, number][] : [])]} life={2.4} wind={-25} />
  </g>);
};

// ---------- scene: Lincoln at the dedication (beats 26-28) ----------
const Paper: React.FC = () => <g transform="translate(-6 -64) rotate(-8)"><rect x={-26} y={-34} width={52} height={68} rx={2} fill="#f4ecd8" stroke="#3a2e22" strokeWidth={3} />{[-20, -10, 0, 10, 20].map((y) => <line key={y} x1={-18} y1={y} x2={18} y2={y} stroke="#6b5a44" strokeWidth={2} />)}</g>;
const LincolnScene = (t: number) => {
  const look = t > N(27) ? 1 : 0;
  const p: Pose = {...DEF, ...POSE.holdOut, b1: 0.55, b2: 2.2, a1: -0.25, a2: -0.1, face: 0.15, ly: look ? -0.1 : 0.7, tilt: look ? -0.04 : 0.12, eo: 1, mo: 0, smile: 0.1, px: 540};
  return (<g>
    <Set t={t} kind="field" time="day" haze={0.25} />
    <rect x={300} y={1350} width={480} height={60} fill="#7a5a3a" /><rect x={300} y={1350} width={480} height={12} fill="#9a7650" />{[330, 520, 750].map((x) => <rect key={x} x={x - 10} y={1410} width={20} height={90} fill="#5a4028" />)}
    <Stickman p={p} t={t} ground={1352} scale={1.3} outfit={OUTFITS.lincoln} handBUp={<Paper />} />
  </g>);
};

// ---------- map overlays (frame coordinates of the cropped map) ----------
const Ring: React.FC<{t: number; at: number; x: number; y: number; color: string}> = ({t, at, x, y, color}) => (t < at ? null : <g>{[0, 0.5].map((d) => { const u = ((t - at - d) % 1 + 1) % 1; return t - at < d ? null : <circle key={d} cx={x} cy={y} r={30 + 90 * u} fill="none" stroke={color} strokeWidth={10 * (1 - u)} opacity={1 - u} />; })}<circle cx={x} cy={y} r={16} fill={color} stroke="#fff8e6" strokeWidth={5} /></g>);
const Day1 = (t: number) => (<g>
  {['M20 482 L128 490', 'M480 128 L480 262', 'M740 148 L692 222', 'M222 172 L302 254'].map((d, i) => <MapArrow key={i} t={t} d={d} a={N(8) + i * 0.08} b={N(8.9) + i * 0.08} color={RED} />)}
  {['M380 428 Q470 560 535 705', 'M612 388 L600 690', 'M270 626 Q420 590 490 760'].map((d, i) => <MapArrow key={i} t={t} d={d} a={N(9) + i * 0.08} b={N(9.8) + i * 0.08} color={BLUE} dashed />)}
  <Ring t={t} at={N(9.5)} x={588} y={748} color={BLUE} />
</g>);
const Day2 = (t: number) => (<g>
  {['M108 1452 Q200 1440 296 1432', 'M138 1506 L322 1512 L432 1446'].map((d, i) => <MapArrow key={i} t={t} d={d} a={N(10.1) + i * 0.1} b={N(11) + i * 0.1} color={RED} />)}
  <MapArrow t={t} d="M702 1182 Q560 1250 452 1392" a={N(10.6)} b={N(11.4)} color={BLUE} />
  <Ring t={t} at={N(11)} x={492} y={1440} color={BLUE} />
</g>);
const Day3 = (t: number) => (<g>
  {['M196 1002 L380 1012 L460 934', 'M244 830 L388 890', 'M268 700 L370 778'].map((d, i) => <MapArrow key={i} t={t} d={d} a={N(18) + i * 0.1} b={N(19.2) + i * 0.1} color={RED} />)}
  <Ring t={t} at={N(19)} x={478} y={935} color={BLUE} />
</g>);

// page 2 of the Bliss copy (1920x2376) with page 3 under it; "a new birth of free-" is at x 1020-1700, y 2020 of page 2
const PAGE_W = 1720, PK = PAGE_W / 1920;
const Manuscript = () => (
  <div style={{position: 'absolute', inset: 0, background: '#d9d2c2'}}>
    <Img src={staticFile(M('address_p2.jpg'))} style={{position: 'absolute', width: PAGE_W, left: 540 - 1360 * PK, top: 1060 - 2020 * PK}} />
    <Img src={staticFile(M('address_p3.jpg'))} style={{position: 'absolute', width: PAGE_W, left: 540 - 1360 * PK, top: 1060 - 2020 * PK + 2376 * PK - 70 * PK}} />
  </div>
);

/** Ground mist rolling across the field in the lead-in (drawn shapes over the photo). */
const Mist = (t: number) => (<g>
  <defs><filter id="mistBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={40} /></filter></defs>
  {[[-300, 1180, 480, 0.45], [200, 1320, 560, 0.4], [-700, 1450, 640, 0.42], [500, 1060, 420, 0.32], [-1100, 1250, 520, 0.4]].map(([x, y, w, o], i) => <ellipse key={i} cx={x + t * (130 + i * 25)} cy={y} rx={w} ry={w * 0.22} fill="#dcd8cf" opacity={o} filter="url(#mistBlur)" />)}
</g>);

const SHOTS: SceneShot[] = [
  // lead-in: letterbox, cold, slow
  {a: N(0), b: N(4), src: M('dusk_fence.jpg'), over: Mist, look: 'grayscale(0.5) sepia(0.25) contrast(1.12) brightness(0.86)', from: [1.04, -3, 1], to: [1.34, 5, -2], ease: 'lin', fit: '38% 50%'},
  {a: N(4), b: N(8), src: M('map_1863.jpg'), inT: 'fade', look: SEPIA, from: [1.02, 0, 0], to: [2.3, 0, 0], ease: 'in', focus: [60, 40], rgb: [N(7), N(7.5)]},
  // the drop: a day every two beats
  {a: N(8), b: N(10), src: M('map_day1.jpg'), look: MAPLOOK, over: Day1, inT: 'zoom', from: [1.4, 0, 0], to: [1.12, 0, 0], ease: 'out', focus: [48, 32], punches: [[N(9.5), 1.26]]},
  {a: N(10), b: N(12), src: M('map_day2.jpg'), look: MAPLOOK, over: Day2, inT: 'whipU', from: [1.15, 0, -4], to: [1.5, 0, -10], focus: [45, 74], punches: [[N(11), 1.62]]},
  {a: N(12), b: N(14), draw: HillScene, inT: 'zoom', from: [1.32, 0, 0], to: [1.12, -2, 0], ease: 'out', focus: [62, 55], punches: [[N(13), 1.22]]},
  {a: N(14), b: N(16), draw: GunScene, inT: 'whipR', from: [1.12, 2, 0], to: [1.24, -2, 0], focus: [40, 72], punches: [[N(14.5), 1.3], [N(15.5), 1.38]]},
  {a: N(16), b: N(18), draw: WallScene(N(16), false), inT: 'whipR', from: [1.16, 5, 0], to: [1.3, -5, 0], ease: 'lin', focus: [55, 70], punches: [[N(17), 1.36]]},
  {a: N(18), b: N(20), src: M('map_day3.jpg'), look: MAPLOOK, over: Day3, inT: 'zoom', from: [1.1, 0, 0], to: [1.55, 0, 0], focus: [44, 48], punches: [[N(19), 1.7]]},
  {a: N(20), b: N(22), draw: WallScene(N(20), true), inT: 'whipR', from: [1.45, 0, 0], to: [1.6, -3, 0], focus: [72, 70], punches: [[N(21), 1.75]]},
  // the cost: quiet, no pulses, no shake
  {a: N(22), b: N(24), src: M('cannon_wall.jpg'), inT: 'dip', look: 'grayscale(0.7) sepia(0.35) contrast(1.15) brightness(0.72)', from: [1.04, 2, 0], to: [1.22, -2, 2], ease: 'lin'},
  {a: N(24), b: N(26), src: M('lrt_view.jpg'), inT: 'whipU', look: SEPIA, from: [1.25, 0, 3], to: [1.1, 0, 0], ease: 'out'},
  {a: N(26), b: N(28), draw: LincolnScene, inT: 'zoom', from: [1.35, 0, 6], to: [1.18, 0, 4], ease: 'out', focus: [50, 62]},
  {a: N(28), b: N(31), html: Manuscript, inT: 'dip', look: 'sepia(0.35) contrast(1.2) brightness(0.8)', from: [1.0, 2, 3], to: [1.22, -2, -1], focus: [50, 55], ease: 'lin'},
  {a: N(31), b: N(34), color: '#0b0b0f', inT: 'dip'},
];

const BOOM = (b: number, v: number): [string, number, number] => ['boom', N(b), v];
export const GettysburgEditEpisode: React.FC = () => (
  <StickEditRun
    E={E} shots={SHOTS} music="gettysburg-edit/music.mp3" musicVol={0.95}
    shade={(t) => (t >= N(28) && t < N(31) ? 0.5 : (t >= N(8) && t < N(12)) || (t >= N(18) && t < N(20)) ? 0.3 : t < N(8) ? 0.3 : 0.2)}
    layout={{0: {y: 640}, 1: {y: 1480}, 2: {y: 1400}, 3: {y: 560}, 4: {y: 560}, 5: {y: 560}, 6: {y: 560}, 7: {y: 1400}, 8: {y: 560}, 9: {y: 560}, 10: {y: 520}, 11: {y: 460}, 12: {y: 640, max: 116}}}
    extra={(t) => (<>
      <defs><filter id="padBlur" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation={46} /></filter></defs>
      {([[N(8), N(10), 1400], [N(10), N(12), 560], [N(18), N(20), 1400], [N(28), N(31), 640], [N(4), N(8), 1480]] as [number, number, number][]).map(([a, b, y], i) => (t >= a && t < b ? <ellipse key={i} cx={540} cy={y} rx={500} ry={130} fill="#000" opacity={0.5 * Math.min(1, (t - a) / 0.15)} filter="url(#padBlur)" /> : null))}
      <Credit t={t} a={N(28)} b={N(31)} font={SERIF}>Abraham Lincoln, Bliss copy · Public domain</Credit>
    </>)}
    pulses={[...beatPulses(N, 4, 8, [], 0.4), ...beatPulses(N, 8, 22, [], 1.2), ...beatPulses(N, 24, 28, [], 0.6)]}
    hits={[N(8), N(16)]}
    shake={[[N(8), 18], ...FIRE.map((f): [number, number] => [f, 9]), [N(16), 10], [N(17), 6], ...[20, 20.5, 21, 21.5].map((b): [number, number] => [N(b), 8]), [N(24), 7]]}
    flashes={[...FIRE.map((f): [number, number] => [f, 0.38]), ...[16.5, 17, 17.5, 20, 20.5, 21, 21.5].map((b): [number, number] => [N(b), 0.16])]}
    sfx={[
      ['heartbeat', 0.1, 0.45], ['thunder', N(1.5), 0.3], ['heartbeat', N(4), 0.55], ['paper', N(4) + 0.05, 0.35], ['heartbeat', N(6), 0.7],
      ...[6, 6.5, 7, 7.5].map((b): [string, number, number] => ['tick', N(b), 0.4]), ['whoosh', N(7.6), 0.55],
      BOOM(8, 1.0), ['thunder', N(8) + 0.05, 0.35], ['whoosh', N(10) - 0.1, 0.4], ['paper', N(10), 0.3],
      ['whoosh', N(12) - 0.1, 0.4], ...[12.5, 13, 13.5].map((b) => BOOM(b, 0.22)),
      ...FIRE.map((f, i): [string, number, number] => ['boom', f, i % 2 ? 0.7 : 0.9]), ['thunder', N(14) + 0.1, 0.5],
      ['whoosh', N(16) - 0.1, 0.45], ...[16.5, 17, 17.5].map((b) => BOOM(b, 0.3)), ['whoosh', N(18) - 0.1, 0.4], ['paper', N(18), 0.3],
      ['whoosh', N(20) - 0.1, 0.4], ...[20, 20.5, 21, 21.5].map((b) => BOOM(b, 0.4)), ['thunder', N(20), 0.4],
      ['gong', N(22), 0.3], ['whoosh', N(24) - 0.1, 0.35], BOOM(24, 0.5), ['paper', N(26) + 0.1, 0.4],
    ]}
  />
);
export const duration = N(34);
