import React from 'react';
import {duration as nvidiaDuration, NvidiaEpisode} from './nvidia/Episode';
import {duration as iranDuration, IranEpisode} from './iran/Episode';
import {duration as rename_aiDuration, RenameAiEpisode} from './rename-ai/Episode';
import {duration as openai_limitsDuration, OpenaiLimitsEpisode} from './openai-limits/Episode';
import {Thumbnail as nvidiaThumb} from './nvidia/thumb';
import {Thumbnail as iranThumb} from './iran/thumb';
import {Thumbnail as rename_aiThumb} from './rename-ai/thumb';
import {Thumbnail as openai_limitsThumb} from './openai-limits/thumb';
import {duration as google_rentDuration, GoogleRentEpisode} from './google-rent/Episode';
import {Thumbnail as google_rentThumb} from './google-rent/thumb';

/** Every episode is listed here; Root.tsx turns each into a 1080x1920, 30 fps composition. tools/new_episode.py adds to this list. */
export const EPISODES: {id: string; component: React.FC; duration: number}[] = [
  {id: 'nvidia', component: NvidiaEpisode, duration: nvidiaDuration},
  {id: 'iran', component: IranEpisode, duration: iranDuration},
  {id: 'rename-ai', component: RenameAiEpisode, duration: rename_aiDuration},
  {id: 'openai-limits', component: OpenaiLimitsEpisode, duration: openai_limitsDuration},
  {id: 'google-rent', component: GoogleRentEpisode, duration: google_rentDuration},
  // NEW_EPISODES_ABOVE
];

/** One thumbnail per episode (src/episodes/<name>/thumb.tsx); Root.tsx turns each into the still "thumb-<name>". */
export const THUMBS: Record<string, React.FC> = {
  'nvidia': nvidiaThumb,
  'iran': iranThumb,
  'rename-ai': rename_aiThumb,
  'openai-limits': openai_limitsThumb,
  'google-rent': google_rentThumb,
  // NEW_THUMBS_ABOVE
};
