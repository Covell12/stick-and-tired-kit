import React from 'react';
import {EC, LineChart} from '../../kit/Edit';
import {Shot} from '../../kit/EditFx';
import {beatPulses, beatsOf, EditData, EditRun} from '../../kit/EditRun';
import edit from './edit.json';

// EDIT: Anthropic's IPO. Song (added in the YouTube app): Sahara, Hensonn. Lead-in (beats 0-12): its own filing warns of "existential risks".
// Drop (12): the money. Faster than the Trump edit: a cut every 2 beats, punch-ins on every price, the crab bouncing on the beat, a scratch on the slide.
const E = edit as unknown as EditData & {cards: {chart?: [string, number][]}[]};
const N = beatsOf(E), DUR = N(40);
const O = (f: string) => `ipo-edit/owner/${f}`;
const FACE: [number, number] = [50, 34], STAR: [number, number] = [50, 50];
const bounce = (from: number, to: number, hi = 1.18, lo = 1.0): [number, number][] => { const p: [number, number][] = []; for (let b = from; b < to; b += 0.5) p.push([N(b), b % 1 === 0 ? hi : lo]); return p; };

const SHOTS: Shot[] = [
  {a: N(0), b: N(4), src: O('claude_icon.png'), inset: 0.62, bg: 'black', look: 'lead', from: [0.9, 0, 0], to: [1.02, 0, 0], focus: STAR},
  {a: N(4), b: N(8), src: O('claude_icon.png'), inset: 0.62, bg: 'black', inT: 'fade', look: 'lead', from: [1.6, 0, 0, 0], to: [2.6, 0, 0, 25], focus: STAR},
  {a: N(8), b: N(12), src: O('dario.jpg'), inT: 'fade', look: 'dark', from: [1.05, 0, 0], to: [1.9, 0, 0], ease: 'in', focus: FACE, rgb: [N(11), N(11.5)]},
  // drop: the money
  {a: N(12), b: N(14), src: O('nasdaq.jpg'), inT: 'zoom', from: [1.5, 0, 0], to: [1.12, 0, 0], ease: 'out', focus: [50, 40], punches: [[N(13), 1.3]]},
  {a: N(14), b: N(16), src: O('dario.jpg'), inT: 'whipL', from: [1.1, 0, 0], to: [1.15, 0, 0], focus: FACE, punches: [[N(14.5), 1.3], [N(15), 1.55], [N(15.5), 1.9]]},
  {a: N(16), b: N(18), src: O('crab_card.jpg'), inT: 'flash', from: [1.0, 0, 0], to: [1.0, 0, 0], focus: [50, 44], punches: bounce(16, 18)},
  {a: N(18), b: N(21), src: O('nasdaq.jpg'), inT: 'spin', from: [1.6, 0, 0, 8], to: [1.15, 0, 0, 0], ease: 'out', focus: [50, 40], punches: [[N(20), 1.4]]},
  {a: N(21), b: N(24), src: O('claude_icon.png'), inset: 0.7, bg: 'black', inT: 'whipU', from: [1.0, 0, 0, 0], to: [1.15, 0, 0, -20], focus: STAR, punches: [[N(22), 1.35], [N(23), 1.7]], rgb: [N(22), N(23)]},
  {a: N(24), b: N(25), src: O('dario.jpg'), look: 'bw', from: [1.9, 0, 0], to: [2.0, 0, 0], focus: FACE, rgb: [N(24)]},
  {a: N(25), b: N(29), src: O('nasdaq.jpg'), inT: 'glitch', look: 'dark', from: [1.05, 0, 0], to: [1.2, 0, 0], focus: [50, 40]},
  {a: N(29), b: N(32), src: O('claude_icon.png'), inset: 0.7, bg: 'black', inT: 'zoom', look: 'red', from: [1.4, 0, 0], to: [1.1, 0, 0], ease: 'out', focus: STAR, rgb: [N(30), N(31)], punches: [[N(31), 1.5]]},
  {a: N(32), b: N(36), src: O('crab_card.jpg'), inT: 'whipR', from: [1.0, 0, 0], to: [1.0, 0, 0], focus: [50, 44], punches: bounce(32, 36, 1.22)},
  {a: N(36), b: N(40), color: '#0b0b0f', inT: 'dip'},
];
const chart = E.cards[9].chart!;

export const IpoEditEpisode: React.FC = () => (
  <EditRun
    E={E} shots={SHOTS}
    layout={{0: {y: 1500}, 1: {y: 1500, accent: EC.red}, 2: {y: 1500}, 3: {y: 1450}, 4: {y: 1450, accent: EC.green}, 5: {y: 1500, accent: EC.green, max: 260},
      6: {y: 1450}, 7: {y: 1450}, 8: {y: 1450, rot: -4}, 9: {y: 380}, 10: {y: 1500, accent: EC.red}, 11: {y: 1520, accent: EC.green}}}
    pulses={[...beatPulses(N, 8, 12, [], 0.5), ...beatPulses(N, 12, 36, [24], 1.2, 0.5)]}
    hits={[N(12), N(21), N(25), N(29)]}
    shake={[[N(12), 18], [N(13), 6], [N(15), 6], [N(15.5), 9], [N(16), 10], [N(18), 8], [N(20), 8], [N(23), 8], [N(24), 12], [N(29), 14], [N(31), 9], [N(32), 8]]}
    flashes={[[N(14.5), 0.45], [N(15), 0.5], [N(15.5), 0.65], [N(20), 0.4], [N(33), 0.35], [N(35), 0.35]]}
    sfx={[
      ['heartbeat', 0.1, 0.45], ['type', N(0.5), 0.5], ['type', N(1.5), 0.5], ['type', N(4.5), 0.55], ['type', N(6), 0.55],
      ['heartbeat', N(8), 0.6], ['heartbeat', N(10), 0.75], ...[10, 10.5, 11, 11.5].map((n): [string, number, number] => ['tick', N(n), 0.45]), ['whoosh', N(11.6), 0.6],
      ['boom', N(12), 0.95], ['coins', N(13), 0.6], ['whoosh', N(14) - 0.1, 0.45], ['shutter', N(14.5), 0.7], ['shutter', N(15), 0.75], ['shutter', N(15.5), 0.8],
      ['coins', N(15), 0.5], ['pop', N(16), 0.6], ['boing', N(16.5), 0.35], ['whoosh', N(18) - 0.1, 0.5], ['coins', N(19), 0.6], ['stamp', N(20), 0.6],
      ['whoosh_down', N(21) - 0.1, 0.45], ['stamp', N(22), 0.5], ['stamp', N(23), 0.6], ['record_stop', N(24), 0.85], ['crunch', N(25), 0.4],
      ['boom', N(29), 0.7], ['thud', N(31), 0.6], ['whoosh', N(32) - 0.1, 0.45], ['coins', N(33), 0.5], ['boing', N(34), 0.3], ['gong', N(36), 0.4], ['snore', N(37), 0.3],
    ]}
    extra={(t) => <LineChart t={t} a={N(25) + 0.05} b={N(27.5)} out={N(29)} pts={chart} y={760} h={520} min={75} max={125} fmt={(v) => `$${v % 1 ? v.toFixed(2) : v.toFixed(0)}`} />}
  />
);
export const duration = DUR;
