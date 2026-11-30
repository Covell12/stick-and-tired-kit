import React from 'react';
import {POSE} from '../../kit/acts';
import {TradingFloor} from '../../kit/backgrounds';
import {C} from '../../kit/props';
import {Thumb} from '../../kit/Thumb';

// Thumbnail rules: GUIDE.md section 7b. Every word here must be true of the video.
export const Thumbnail: React.FC = () => (
  <Thumb bg={<TradingFloor t={1} />} pose={POSE.shock} tag="NVIDIA CEO" lines={[{text: 'HE QUIT.', fill: '#fff'}, {text: 'BACK IN', fill: C.yel}, {text: '11 DAYS', fill: C.red}]} />
);
