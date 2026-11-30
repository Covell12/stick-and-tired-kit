import React from 'react';
import {POSE} from '../../kit/acts';
import {Mono, ServerRoom} from '../../kit/backgrounds';
import {C} from '../../kit/props';
import {Thumb} from '../../kit/Thumb';

// Thumbnail rules: GUIDE.md section 7b. Every word here must be true of the video.
export const Thumbnail: React.FC = () => (
  <Thumb bg={<Mono><ServerRoom t={1} /></Mono>} pose={POSE.ohNo} tag="CHATGPT" lines={[{text: 'THE FIX', fill: C.yel}, {text: 'COST YOU', fill: '#fff'}, {text: '40%', fill: C.red}]} />
);
