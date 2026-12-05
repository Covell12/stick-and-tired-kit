import React from 'react';
import {Thumb} from '../../kit/Thumb';

// Thumbnail (edit lettering): the owner's photo of Dario Amodei (public/ipo-edit/owner/dario.jpg, git-ignored) with the first-trade jump.
// True of the video: priced at $83, first trade $111.50, +34%.
export const Thumbnail: React.FC = () => (
  <Thumb photo="ipo-edit/owner/dario.jpg" photoFocus={[45, 35]} vignette={0.6} scrimLow={0.85}
    lines={[{text: '+34%', size: 290}, {text: 'on day one', size: 120}]} style="serif" textY={1190} frame={false} />
);
