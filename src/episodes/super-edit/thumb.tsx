import React from 'react';
import {Thumb} from '../../kit/Thumb';

// Thumbnail (edit lettering): the owner's close portrait (public/super-edit/owner/portrait.jpg, git-ignored) and the quote the edit is built on.
// True of the video: "too super." is his own word on screen, said at a rally.
export const Thumbnail: React.FC = () => (
  <Thumb photo="super-edit/owner/portrait.jpg" photoFocus={[50, 30]} vignette={0.7} scrim={0.85}
    lines={[{text: '“too super.”', italic: true, size: 210}]} style="serif" textY={330} frame={false} />
);
