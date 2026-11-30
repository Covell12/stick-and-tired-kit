import React from 'react';
import {POSE} from '../../kit/acts';
import {PressRoom} from '../../kit/backgrounds';
import {C} from '../../kit/props';
import {Thumb} from '../../kit/Thumb';

// Thumbnail rules: GUIDE.md section 7b. Every word here must be true of the video.
export const Thumbnail: React.FC = () => (
  <Thumb bg={<PressRoom t={1} />} pose={POSE.shrug} tag="MONTH 9" lines={[{text: 'BOTH SIDES', fill: C.yel}, {text: 'SAY THEY', fill: '#fff'}, {text: 'WON', fill: C.red}]} />
);
