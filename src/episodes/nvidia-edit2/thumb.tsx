import React from 'react';
import {Thumb} from '../../kit/Thumb';

// Thumbnail (edit lettering): the owner's photo of Jensen Huang (public/nvidia-edit2/owner/huang_portrait.jpg, git-ignored).
// True of the video: its last card, "Out for 11 days".
export const Thumbnail: React.FC = () => (
  <Thumb photo="nvidia-edit2/owner/huang_portrait.jpg" photoFocus={[45, 30]} vignette={0.6} scrimLow={0.85}
    lines={[{text: 'Out for'}, {text: '11 days'}]} style="serif" textY={1130} frame={false} />
);
