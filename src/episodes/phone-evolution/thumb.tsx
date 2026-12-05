import React from 'react';
import {POSE} from '../../kit/acts';
import {EraRoom, PhoneArt} from '../../kit/eras';
import {Debris, StarBurst, Thumb} from '../../kit/Thumb';

// Thumbnail (music-only, so serif lettering): the room split down the middle, 1970s wallpaper on the left and 2026 on the right, the 1973
// brick huge on the left and today's phone on the right at the same scale, the host between them, shocked, eyes on the brick.
// True of the video: both phones are in it, drawn the same way, and the counter runs 1973 to 2026.
export const Thumbnail: React.FC = () => (
  <Thumb
    bg={<EraRoom t={1.2} era="e26" next="e70" wipe={0.5} dir={1} year={2000} id="th" />} blur={3} dim={0.18} vignette={0.5}
    back={<>
      <StarBurst x={250} y={930} r={330} fill="#ffd75e" n={16} seed="thb" />
      <Debris x={250} y={760} n={8} kind="spark" colors={['#fff', '#ffd75e']} seed="ths" />
      <g transform="translate(250 965) rotate(-8) scale(1.75)"><PhoneArt kind="proto73" st={{t: 0}} id="thA" /></g>
      <g transform="translate(860 1075) rotate(7) scale(1.75)"><PhoneArt kind="slab26" st={{t: 0.6}} id="thB" /></g>
    </>}
    host={{x: 585, y: 1235, head: 400, pose: {...POSE.shock, face: -0.55, lx: -1, ly: -0.3, eo: 1.8, mo: 1, a1: -2.1, a2: -2.6, b1: 2.1, b2: 2.6}, shock: 1}}
    lines={[{text: '1973 to 2026'}]} style="serif" textY={300}
  />
);
