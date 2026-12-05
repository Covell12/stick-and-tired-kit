import React from 'react';
import {Thumb} from '../../kit/Thumb';

// Thumbnail (edit lettering): the owner's photo of Trump at the UN podium, mid-gesture (public/iran-edit/owner/un.jpg, git-ignored), with the
// edit's own closing line. True of the video: "9 months. No deal." is its last card.
export const Thumbnail: React.FC = () => (
  <Thumb photo="iran-edit/owner/un.jpg" photoFocus={[70, 40]} photoZoom={1} vignette={0.6} scrimLow={0.85}
    lines={[{text: '9 months.'}, {text: 'No deal.'}]} style="serif" textY={1140} frame={false} />
);
