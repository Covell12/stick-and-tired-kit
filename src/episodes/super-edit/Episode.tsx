import React from 'react';
import {EC} from '../../kit/Edit';
import {Shot} from '../../kit/EditFx';
import {beatPulses, beatsOf, EditData, EditRun} from '../../kit/EditRun';
import edit from './edit.json';

// EDIT: Trump renames AI "super intelligence". Song (added in the YouTube app): METAMORPHOSIS, INTERWORLD. Lead-in beats 0-8, drop on 8 into his
// own rally clip. Comic engine: the camera-click punch-ins land on "really super" and "too super", then a black-and-white freeze with a scratch.
const E = edit as unknown as EditData;
const N = beatsOf(E), DUR = N(29);
const O = (f: string) => `super-edit/owner/${f}`;
const UNF: [number, number] = [77, 33], CAP: [number, number] = [50, 58];

const SHOTS: Shot[] = [
  {a: N(0), b: N(3), src: O('un.jpg'), inset: 1, look: 'lead', from: [1.0, 0, 2], to: [1.14, 0, 0], focus: UNF},
  {a: N(3), b: N(6), src: O('flags.jpg'), inset: 1, inT: 'fade', look: 'lead', from: [1.05, 0, 0], to: [1.2, 0, -2], focus: [50, 35]},
  {a: N(6), b: N(8), src: O('un.jpg'), inset: 1, inT: 'fade', look: 'dark', from: [1.2, 0, 0], to: [2.4, 0, 0], ease: 'in', focus: UNF, rgb: [N(7), N(7.5)]},
  // drop: his own words, from the clip's captions
  {a: N(8), b: N(10), src: O('rally.mp4'), clip: true, clipFrom: 14.5, rate: 1.1, inT: 'zoom', from: [1.0, 0, 0], to: [1.06, 0, 0], focus: CAP},
  {a: N(10), b: N(12), src: O('rally.mp4'), clip: true, clipFrom: 16.0, inT: 'whipL', from: [1.02, 0, 0], to: [1.06, 0, 0], focus: CAP, punches: [[N(11), 1.22]], rgb: [N(11)]},
  {a: N(12), b: N(15), src: O('rally.mp4'), clip: true, clipFrom: 18.75, inT: 'whipR', from: [1.02, 0, 0], to: [1.05, 0, 0], focus: CAP, punches: [[N(13.5), 1.14], [N(14.5), 1.3]]},
  {a: N(15), b: N(16), src: O('flags.jpg'), inset: 1, look: 'bw', from: [2.3, 0, 0], to: [2.45, 0, 0], focus: [52, 38], rgb: [N(15)]},
  {a: N(16), b: N(18), src: O('rally.mp4'), clip: true, clipFrom: 21.25, rate: 1.15, inT: 'zoom', from: [1.0, 0, 0], to: [1.08, 0, 0], focus: CAP},
  {a: N(18), b: N(20), src: O('un.jpg'), inset: 1, look: 'red', inT: 'glitch', from: [1.05, 0, 0], to: [1.2, 0, 0], focus: [50, 50], rgb: [N(19)]},
  {a: N(20), b: N(22), src: O('portrait.jpg'), inT: 'whipU', from: [1.1, 0, 0], to: [1.2, 0, 0], focus: [50, 40], punches: [[N(21), 1.5]], rgb: [N(21)]},
  {a: N(22), b: N(25), src: O('un.jpg'), inset: 1, inT: 'spin', from: [1.3, 0, 0, -4], to: [1.15, 0, 0, 0], focus: UNF, punches: [[N(23), 1.6], [N(24), 2.3]]},
  {a: N(25), b: N(29), color: '#0b0b0f', inT: 'dip'},
];

export const SuperEditEpisode: React.FC = () => (
  <EditRun
    E={E} shots={SHOTS}
    layout={{2: {y: 1000}, 6: {y: 1250, rot: -5, max: 150}, 8: {accent: EC.red}, 9: {y: 1500}, 10: {y: 1500}}}
    pulses={[...beatPulses(N, 6, 8, [], 0.6, 0.5), ...beatPulses(N, 8, 25, [15], 1, 0.5)]}
    hits={[N(8), N(18), N(22)]}
    shake={[[N(8), 16], [N(11), 7], [N(13.5), 5], [N(14.5), 8], [N(15), 12], [N(18), 10], [N(21), 8], [N(23), 6], [N(24), 10]]}
    flashes={[[N(11), 0.5], [N(13.5), 0.45], [N(14.5), 0.6], [N(23), 0.5], [N(24), 0.65]]}
    sfx={[
      ['heartbeat', 0.15, 0.5], ...[0.5, 1.5, 3.5, 4.5, 6, 7].map((n): [string, number, number] => ['type', N(n), 0.5]),
      ...[6, 6.5, 7, 7.5].map((n): [string, number, number] => ['tick', N(n), 0.45]), ['whoosh', N(7.6), 0.6],
      ['boom', N(8), 0.95], ['whoosh', N(10) - 0.1, 0.45], ['shutter', N(11), 0.75], ['whoosh', N(12) - 0.1, 0.45],
      ['shutter', N(13.5), 0.7], ['shutter', N(14.5), 0.8], ['scratch2', N(15), 0.85], ['whoosh', N(16) - 0.1, 0.45],
      ['record_stop', N(18), 0.7], ['stamp', N(19), 0.6], ['whoosh_down', N(20) - 0.1, 0.45], ['boom', N(21), 0.6],
      ['whoosh', N(22) - 0.1, 0.5], ['shutter', N(23), 0.75], ['shutter', N(24), 0.8], ['gong', N(25), 0.4], ['snore', N(26), 0.3],
    ]}
  />
);
export const duration = DUR;
