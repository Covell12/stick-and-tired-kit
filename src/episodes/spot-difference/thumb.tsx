import React from 'react';
import {POSE} from '../../kit/acts';
import {Magnifier} from '../../kit/props';
import {SpotBackdrop, SpotRoom, SpotTimer} from '../../kit/spot';
import {Thumb} from '../../kit/Thumb';

// Thumbnail (music-only, so serif lettering): round one exactly as it opens the video, the bedroom twice on the dark game backdrop,
// the timer on 10, the host big in the corner squinting through his magnifier at the pictures. True of the video: 3 differences,
// 10 seconds, the same two pictures.
const S = 0.8, X = 540 - (960 * S) / 2;
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<SpotBackdrop t={0} spin={4} />}
    back={<>
      <g transform={`translate(${X} 452) scale(${S})`}><SpotRoom kind="bedroom" t={0} id="thA" /></g>
      <g transform={`translate(${X} 902) scale(${S})`}><SpotRoom kind="bedroom" t={0} alt id="thB" /></g>
      <g transform="translate(850 1465) rotate(8)"><SpotTimer t={0} at={0} dur={10} r={125} /></g>
    </>}
    host={{x: 225, y: 1495, head: 390, pose: {...POSE.magnifyUp, face: 0.5, lx: 0.8, ly: -1, eo: 1.5, brow: -1, mo: 0.35, smile: 0, b1: 2.25, b2: 2.6}, handB: <g transform="scale(0.55)"><Magnifier /></g>, sweat: 2}}
    lines={[{text: '3 differences'}]} style="serif" textY={300}
  />
);
