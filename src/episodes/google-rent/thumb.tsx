import React from 'react';
import {POSE} from '../../kit/acts';
import {LaunchPad} from '../../kit/backgrounds';
import {C} from '../../kit/props';
import {Thumb} from '../../kit/Thumb';

// Thumbnail rules: GUIDE.md section 7b. Every word here must be true of the video.
export const Thumbnail: React.FC = () => (
  <Thumb bg={<LaunchPad t={1} />} pose={POSE.shock} tag="EVERY MONTH" shade={0.45}
    lines={[{text: 'GOOGLE PAYS', fill: '#fff'}, {text: 'MUSK', fill: C.yel, max: 230}, {text: '$920M', fill: C.red}]} />
);
