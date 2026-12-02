import React from 'react';
import {EC} from '../../kit/Edit';
import {Shot} from '../../kit/EditFx';
import {beatPulses, beatsOf, EditData, EditRun} from '../../kit/EditRun';
import edit from './edit.json';

// EDIT: nine months of Trump's own lines on the Iran war. Song (added in the YouTube app): Memory Reboot, VØJ & Narvent.
// The fastest of the three: from the drop (beat 12) a new date and quote every 2 beats, punches on the half beat, a glitch on every cut.
// No jokes and no comic sounds: people are being killed in this war. The hits land on the quotes, never on the fighting (same rule as the iran episode).
const E = edit as unknown as EditData;
const N = beatsOf(E), DUR = N(40);
const O = (f: string) => `iran-edit/owner/${f}`, M = (f: string) => `iran-edit/media/${f}`;
const FACE: [number, number] = [50, 35], UNF: [number, number] = [77, 33];

const SHOTS: Shot[] = [
  {a: N(0), b: N(4), src: M('navy0.mp4'), clip: true, clipFrom: 7.5, rate: 0.8, look: 'lead', from: [1.1, 0, 0], to: [1.25, 0, 0]},
  {a: N(4), b: N(8), src: M('navy1.mp4'), clip: true, clipFrom: 25, inT: 'fade', look: 'lead', from: [1.35, 0, 0], to: [1.55, 0, 0]},
  {a: N(8), b: N(12), src: O('portrait.jpg'), inT: 'fade', look: 'dark', from: [1.1, 0, 0], to: [2.2, 0, 0], ease: 'in', focus: FACE, rgb: [N(11), N(11.5)]},
  // drop: a date and a line every 2 beats
  {a: N(12), b: N(14), src: O('un.jpg'), inset: 1, inT: 'zoom', from: [1.3, 0, 0], to: [1.1, 0, 0], ease: 'out', focus: UNF, punches: [[N(13), 1.5]]},
  {a: N(14), b: N(16), src: O('araghchi.jpg'), fit: '30% 50%', inT: 'whipL', from: [1.2, 0, 0], to: [1.3, 0, 0], focus: [40, 30], punches: [[N(15), 1.55]]},
  {a: N(16), b: N(18), src: O('portrait.jpg'), inT: 'glitch', look: 'bw', from: [1.2, 0, 0], to: [1.3, 0, 0], focus: FACE, punches: [[N(17), 1.75]], rgb: [N(17)]},
  {a: N(18), b: N(20), src: M('navy1.mp4'), clip: true, clipFrom: 33, inT: 'zoom', look: 'dark', from: [1.4, 0, 0], to: [1.6, 0, 0]},
  {a: N(20), b: N(22), src: M('navy0.mp4'), clip: true, clipFrom: 15, rate: 1.3, inT: 'whipR', from: [1.2, 0, 0], to: [1.35, -4, 0]},
  {a: N(22), b: N(24), src: O('vance.jpg'), inT: 'whipU', from: [1.15, 0, 0], to: [1.25, 0, 0], focus: [50, 33], punches: [[N(23), 1.45]]},
  {a: N(24), b: N(26), src: O('flags.jpg'), inset: 1, inT: 'spin', from: [1.5, 0, 0, -6], to: [1.25, 0, 0, 0], focus: [52, 38], punches: [[N(25), 1.7]]},
  {a: N(26), b: N(28), src: M('navy0.mp4'), clip: true, clipFrom: 18, rate: 1.2, inT: 'glitch', from: [1.25, 0, 0], to: [1.4, 0, 0], rgb: [N(27)]},
  {a: N(28), b: N(30), src: O('un.jpg'), inset: 1, inT: 'zoom', from: [1.2, 0, 0], to: [1.25, 0, 0], focus: UNF, punches: [[N(28.5), 1.45], [N(29), 1.85], [N(29.5), 2.4]]},
  {a: N(30), b: N(32), src: O('portrait.jpg'), inT: 'whipD', look: 'bw', from: [1.2, 0, 0], to: [1.25, 0, 0], focus: FACE, punches: [[N(30.5), 1.5], [N(31), 2.0], [N(31.5), 2.7]], rgb: [N(31), N(31.5)]},
  {a: N(32), b: N(34), src: M('navy3.mp4'), clip: true, clipFrom: 13, inT: 'zoom', look: 'dark', from: [1.3, 0, 0], to: [1.5, 0, 0]},
  {a: N(34), b: N(36), color: '#1a0606', inT: 'glitch', rgb: [N(35)]},
  {a: N(36), b: N(40), color: '#0b0b0f', inT: 'dip'},
];
const STAMPS = [12, 14, 16, 17, 18, 20, 22, 24, 26, 28, 30, 32, 33, 34, 35];

export const IranEditEpisode: React.FC = () => (
  <EditRun
    E={E} shots={SHOTS}
    layout={{0: {y: 1450}, 1: {y: 1450}, 2: {y: 1450}, 3: {y: 1450, max: 170}, 4: {y: 1450}, 5: {y: 1450}, 6: {y: 1450}, 7: {y: 1450}, 8: {y: 1480}, 9: {y: 1480},
      10: {y: 1450}, 11: {y: 1480}, 12: {y: 1480}, 13: {y: 960, accent: EC.red}, 14: {y: 960, accent: EC.red}}}
    pulses={[...beatPulses(N, 8, 12, [], 0.5), ...beatPulses(N, 12, 36, [], 1.4, 0.5)]}
    hits={[12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34].map((b) => N(b))}
    shake={[[N(12), 20], ...[13, 15, 17, 19, 21, 23, 25, 27].map((b): [number, number] => [N(b), 7]), [N(29.5), 10], [N(31.5), 12], [N(32), 14], [N(34), 12]]}
    flashes={[[N(28.5), 0.3], [N(29), 0.4], [N(29.5), 0.5], [N(30.5), 0.3], [N(31), 0.4], [N(31.5), 0.55]]}
    sfx={[
      ['heartbeat', 0.1, 0.5], ['type', N(0.5), 0.5], ['type', N(1.5), 0.5], ['type', N(4.5), 0.5], ['type', N(6), 0.5], ['type', N(8.5), 0.55], ['type', N(10), 0.55],
      ['heartbeat', N(8), 0.65], ['heartbeat', N(10), 0.8], ...[10, 10.5, 11, 11.5].map((n): [string, number, number] => ['tick', N(n), 0.5]), ['whoosh', N(11.6), 0.6],
      ['boom', N(12), 1.0], ...STAMPS.map((n): [string, number, number] => ['stamp', N(n) + 0.02, 0.45]),
      ...[14, 16, 18, 20, 22, 24, 26, 28, 30, 32].map((n): [string, number, number] => ['whoosh', N(n) - 0.1, 0.4]),
      ['thud', N(29.5), 0.6], ['thud', N(31.5), 0.7], ['boom', N(32), 0.7], ['thunder', N(34), 0.5], ['gong', N(36), 0.45],
    ]}
  />
);
export const duration = DUR;
