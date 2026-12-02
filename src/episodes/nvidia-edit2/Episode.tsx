import React from 'react';
import {AbsoluteFill} from 'remotion';
import {STAND, Tracks} from '../../kit/anim';
import {act, POSE} from '../../kit/acts';
import {Stickman} from '../../kit/Stickman';
import {Outro} from '../../kit/Short';
import {Sfx} from '../../kit/props';
import {beatGrid, Cap, Credit, EC, EditShort, LineChart, Shade, Tag, Words} from '../../kit/Edit';
import {CutOverlays, Grain, Letterbox, Shot, Shots} from '../../kit/EditFx';
import edit from './edit.json';

// Format: EDIT (GUIDE section 2c), second cut of the Nvidia story. 21.8 s on a 121 BPM grid for "Rather Be", which the owner adds in the YouTube app,
// so the file carries only real sound effects. Lead-in (beats 0-16): letterbox, cold grade, slow pushes, dissolves, heartbeat. Drop (beat 16): the board
// reverses itself; from there every cut carries motion (zoom, whip, spin, glitch) and the pictures pulse on the beat. Comic beats: the Trump punch-ins
// and freeze frame (20-24), "EVER." (30), the record stop into "ONE PROBLEM." (31).
type Cut = {beats: number[]; media?: string | string[] | null; text: string[]; at?: number[]; tag?: string; chart?: [string, number][]; end?: boolean};
const E = edit as unknown as {beats: number[]; drop_beat: number; cards: Cut[]; media: {file: string; author?: string; licence?: string; owner_supplied?: boolean}[]};
const bt = beatGrid(E.beats);
const DUR = bt(44), DROP = bt(E.drop_beat);
const credit = (f: string) => { const m = E.media.find((x) => x.file === f)!; return m.owner_supplied ? '' : `${m.author!.replace(/^Flickr - /, '')} · ${m.licence}`; };
const O = (f: string) => `nvidia-edit2/owner/${f}`, M = (f: string) => `nvidia-edit2/media/${f}`;
const N = (n: number) => bt(Math.floor(n)) + (n % 1) * (bt(1) - bt(0));   // half beats

const SHOTS: Shot[] = [
  {a: N(0), b: N(4), src: O('huang_portrait.jpg'), inset: 1, bg: 'black', look: 'lead', from: [1.0, 0, 4], to: [1.14, 0, 1], focus: [45, 38]},
  {a: N(4), b: N(8), src: M('die.jpg'), inT: 'fade', look: 'red', from: [1.35, 0, 0], to: [1.7, 0, 0, -3]},
  {a: N(8), b: N(12), src: M('boardroom.jpg'), inT: 'fade', look: 'lead', from: [1.1, -3, 0], to: [1.28, 3, 0], fit: '40% 50%'},
  {a: N(12), b: N(16), src: M('hq.jpg'), inT: 'fade', look: 'dark', from: [1.0, 0, 0], to: [1.9, 0, 0], ease: 'in', fit: '60% 50%', rgb: [N(15), N(15.5)]},
  // the drop
  {a: N(16), b: N(18), src: O('huang_stage.jpg'), inT: 'zoom', from: [1.6, 0, -2], to: [1.12, 0, 0], ease: 'out', focus: [50, 25]},
  {a: N(18), b: N(20), src: M('boardroom.jpg'), inT: 'whipL', from: [1.25, 0, 0], to: [1.35, 0, 0], fit: '45% 50%', punches: [[N(19), 1.75]], rgb: [N(19)]},
  {a: N(20), b: N(23), src: O('trump.jpg'), inset: 1, inT: 'whipU', from: [1.0, 0, 2], to: [1.06, 0, 2], focus: [50, 45], punches: [[N(21), 1.35], [N(22), 1.8]]},
  {a: N(23), b: N(24), src: O('trump.jpg'), inset: 1, look: 'bw', from: [2.6, 0, 0], to: [2.75, 0, 0], focus: [50, 44], rgb: [N(23)]},
  {a: N(24), b: N(28), src: M('h100.jpg'), inT: 'glitch', look: 'dark', from: [1.05, 0, 0], to: [1.2, -3, 0]},
  {a: N(28), b: N(31), src: M('die.jpg'), inT: 'spin', look: 'green', from: [2.2, 0, 0, 0], to: [1.6, 0, 0, 6], punches: [[N(30), 2.8]], rgb: [N(30)]},
  {a: N(31), b: N(32), src: O('huang_portrait.jpg'), inset: 1, bg: 'black', look: 'bw', from: [2.0, 0, 0], to: [2.1, 0, 0], focus: [42, 38]},
  {a: N(32), b: N(35), src: M('rayburn.jpg'), inT: 'whipR', from: [1.15, 6, 0], to: [1.2, -6, 0], fit: '55% 50%'},
  {a: N(35), b: N(37), src: M('capitol_flag.mp4'), clip: true, clipFrom: 0.2, inT: 'zoom', from: [1.05, 0, 0], to: [1.15, 0, 0]},
  {a: N(37), b: N(38), src: M('dome.jpg'), inT: 'whipU', from: [1.2, 0, 4], to: [1.4, 0, 6]},
  {a: N(38), b: N(40), color: '#0b0b0f', inT: 'flash'},
  {a: N(40), b: N(44), color: '#0b0b0f', inT: 'dip'},
];
const PULSES: [number, number][] = [
  ...[12, 13, 14, 15].map((n): [number, number] => [N(n), 0.02]),
  ...Array.from({length: 24}, (_, k) => 16 + k).filter((n) => n !== 23 && n !== 31).map((n): [number, number] => [N(n), n % 4 === 0 ? 0.06 : 0.03]),
];
const HITS = [N(16), N(24), N(38)];
const SHAKE: [number, number][] = [[N(16), 16], [N(19), 6], [N(21), 5], [N(22), 7], [N(24), 8], [N(30), 12], [N(31), 8], [N(38), 10]];
const FLASHES: [number, number][] = [[N(21), 0.5], [N(22), 0.6]];
const SFX: [string, number, number][] = [
  ['heartbeat', 0.15, 0.5], ['heartbeat', N(12), 0.6], ['heartbeat', N(14), 0.75],
  ...[1, 2.5, 4.5, 8.5, 9.5].map((n): [string, number, number] => ['type', N(n), 0.5]), ['boom', N(6), 0.35],
  ...[12, 13, 14, 15].map((n): [string, number, number] => ['tick', N(n), 0.45]), ['whoosh', N(15.5), 0.6],
  ['boom', N(16), 0.95], ['whoosh', N(18) - 0.1, 0.5], ['stamp', N(19), 0.6], ['whoosh_down', N(20) - 0.1, 0.45],
  ['shutter', N(21), 0.7], ['shutter', N(22), 0.75], ['scratch2', N(23), 0.8], ['coins', N(26), 0.45],
  ['whoosh', N(28) - 0.1, 0.5], ['boom', N(30), 0.75], ['record_stop', N(31), 0.8], ['whoosh', N(32) - 0.1, 0.5],
  ['whoosh', N(35) - 0.1, 0.5], ['whoosh', N(37) - 0.1, 0.4], ['gong', N(38), 0.6], ['snore', N(41), 0.3],
];

// the host only appears on the end card, lying down, as at the end of every episode
const P = new Tracks();
P.K(0, {...STAND, ...POSE.weary, px: 640, face: 0}, 'lin');
act.sleep(P, N(40) + 0.05, 640);

/** Where each card's words sit (keep faces clear), its accent colour and tilt. */
const LAYOUT: Record<number, {y?: number; accent?: string; rot?: number}> = {
  0: {y: 1400}, 1: {accent: EC.red}, 4: {y: 1450}, 5: {rot: -4}, 6: {y: 1540}, 7: {y: 1540, rot: 3}, 8: {y: 420, accent: EC.green}, 9: {accent: EC.green}, 10: {y: 1560},
};
const Lines: React.FC<{t: number; i: number}> = ({t, i}) => {
  const c = E.cards[i], n = c.text.length, L = LAYOUT[i] ?? {}, cy = L.y ?? 960, out = bt(c.beats[1]);
  const rows = c.text.map((line) => { const quote = /^[“"]|[”"]$/.test(line); const size = Math.min(quote ? (i === 7 ? 120 : 78) : 132, Math.floor(960 / (line.length * (quote ? 0.54 : 0.7)))); return {line, quote, size, h: quote ? size * 1.3 : size * 1.08}; });
  const total = rows.reduce((h, r) => h + r.h, 0); let top = cy - total / 2;
  return (
    <>
      {rows.map((r, k) => {
        const y = top + r.h * 0.5 + r.size * 0.35; top += r.h;
        return <Cap key={k} t={t} at={N(c.at?.[k] ?? c.beats[0] + k * 0.5) + 0.02} out={out} y={y} size={r.size} rot={L.rot ?? 0} weight={r.quote ? 700 : 800} fill={k === n - 1 && !r.quote && n > 1 ? L.accent ?? EC.yel : EC.white}>{r.line}</Cap>;
      })}
    </>
  );
};

export const NvidiaEdit2Episode: React.FC = () => (
  <EditShort duration={DUR} shake={SHAKE}>
    {(t) => (
      <>
        <Shots t={t} shots={SHOTS} pulses={PULSES} hits={HITS} />
        {t >= N(40) && <AbsoluteFill><svg viewBox="0 0 1080 1920" width="100%" height="100%"><Outro t={t} at={N(40)} /><Stickman p={P.pose(t)} t={t} ground={1400} scale={1.55} mouth={0} /></svg></AbsoluteFill>}
        {t < N(38) && <Shade mid={0.25} />}
        <Grain t={t} amount={t < DROP ? 0.12 : 0.06} />
        <Letterbox t={t} until={DROP} />
        <Words>
          {E.cards.map((c, i) => (c.tag ? <Tag key={i} t={t} at={N(c.at?.[0] ?? c.beats[0])} out={bt(c.beats[1])} y={i < 4 ? 340 : 250}>{c.tag}</Tag> : null))}
          {E.cards.map((c, i) => (c.end ? null : <Lines key={i} t={t} i={i} />))}
          {E.cards[8].chart && <LineChart t={t} a={N(24) + 0.1} b={N(26)} out={N(28)} pts={E.cards[8].chart} y={820} h={480} min={110} max={190} />}
          {SHOTS.map((s, i) => { const f = s.src?.split('/').pop(); const cr = f && credit(f); return cr ? <Credit key={i} t={t} a={s.a} b={s.b}>{cr + (f === 'h100.jpg' ? ' · chart: closing prices' : '')}</Credit> : null; })}
        </Words>
        <CutOverlays t={t} shots={SHOTS} flashes={FLASHES} />
        {SFX.map(([name, at, vol], i) => <Sfx key={i} name={name} at={at} vol={vol} />)}
      </>
    )}
  </EditShort>
);
export const duration = DUR;
