import React from 'react';
import {POSE} from '../../kit/acts';
import {Thumb} from '../../kit/Thumb';

// Thumbnail (edit lettering: music only, serif words): the endless yellow corridor with the red EXIT at the far end (a frame of the
// video, public/backrooms-loop/thumb_frame.jpg, at 16.4 s), the host up close, sweating, eyes sliding back to the corridor behind him.
// True of the video: the EXIT leads back to where he started; it loops.
export const Thumbnail: React.FC = () => (
  <Thumb
    photo="backrooms-loop/thumb_frame.jpg" photoFocus={[100, 40]} photoZoom={1.75} blur={3} dim={0.1} vignette={0.7}
    host={{x: 620, y: 1330, head: 430, pose: {...POSE.ohNo, face: -0.4, lx: -1, ly: -0.3, eo: 1.7, mo: 0.5, brow: 1}, sweat: 3, shock: 0}}
    lines={[{text: 'No way out'}]} style="serif" textY={330}
  />
);
