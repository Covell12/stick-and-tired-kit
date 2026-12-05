import React from 'react';
import {POSE} from '../../kit/acts';
import {BigStopwatch, ClockShop} from '../../kit/pause';
import {Thumb} from '../../kit/Thumb';

// Thumbnail (music-only video, so serif lettering): the big stopwatch from round 1 frozen on 9.99, one hundredth short, in the blurred clock
// shop, with the host up close in the corner, sweating, hands on his cheeks, eyes up on the readout. True of the video: round 1's watch shows
// 9.99 on frame 131 and 10.00 on frame 132 only, and the end card shows the same watch on 9.99.
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<ClockShop t={3.2} />} blur={5} dim={0.12} vignette={0.6} scrim={0.55}
    back={<g transform="translate(455 870) rotate(-5)"><BigStopwatch r={272} hund={999} /></g>}
    host={{x: 820, y: 1440, head: 410, rot: -6, pose: {...POSE.ohNo, face: -0.45, lx: -1, ly: -0.9, eo: 1.6, mo: 0.75, brow: 1, tilt: -0.1}, sweat: 4, shock: 0.7}}
    lines={[{text: 'pause on 10.00', size: 150}]} style="serif" textY={300}
  />
);
