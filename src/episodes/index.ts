import React from 'react';
import {duration as nvidiaDuration, NvidiaEpisode} from './nvidia/Episode';

/** Every episode is listed here; Root.tsx turns each into a 1080x1920, 30 fps composition. tools/new_episode.py adds to this list. */
export const EPISODES: {id: string; component: React.FC; duration: number}[] = [
  {id: 'nvidia', component: NvidiaEpisode, duration: nvidiaDuration},
  // NEW_EPISODES_ABOVE
];
