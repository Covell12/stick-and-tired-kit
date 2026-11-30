import React from 'react';
import {duration as nvidiaDuration, NvidiaEpisode} from './nvidia/Episode';
import {duration as iranDuration, IranEpisode} from './iran/Episode';
import {duration as rename_aiDuration, RenameAiEpisode} from './rename-ai/Episode';
import {duration as openai_limitsDuration, OpenaiLimitsEpisode} from './openai-limits/Episode';
import {duration as google_rentDuration, GoogleRentEpisode} from './google-rent/Episode';

/** Every episode is listed here; Root.tsx turns each into a 1080x1920, 30 fps composition. tools/new_episode.py adds to this list. */
export const EPISODES: {id: string; component: React.FC; duration: number}[] = [
  {id: 'nvidia', component: NvidiaEpisode, duration: nvidiaDuration},
  {id: 'iran', component: IranEpisode, duration: iranDuration},
  {id: 'rename-ai', component: RenameAiEpisode, duration: rename_aiDuration},
  {id: 'openai-limits', component: OpenaiLimitsEpisode, duration: openai_limitsDuration},
  {id: 'google-rent', component: GoogleRentEpisode, duration: google_rentDuration},
  // NEW_EPISODES_ABOVE
];
