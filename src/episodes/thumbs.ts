import React from 'react';
import {Thumbnail as ai_planetThumb} from './ai-planet/thumb';
import {Thumbnail as atom_zoomThumb} from './atom-zoom/thumb';
import {Thumbnail as backrooms_loopThumb} from './backrooms-loop/thumb';
import {Thumbnail as chip_explainerThumb} from './chip-explainer/thumb';
import {Thumbnail as deep_countdownThumb} from './deep-countdown/thumb';
import {Thumbnail as earth_digThumb} from './earth-dig/thumb';
import {Thumbnail as emu_warThumb} from './emu-war/thumb';
import {Thumbnail as faa_routerThumb} from './faa-router/thumb';
import {Thumbnail as fight_editThumb} from './fight-edit/thumb';
import {Thumbnail as gettysburg_editThumb} from './gettysburg-edit/thumb';
import {Thumbnail as google_rentThumb} from './google-rent/thumb';
import {Thumbnail as gps_einsteinThumb} from './gps-einstein/thumb';
import {Thumbnail as ipo_editThumb} from './ipo-edit/thumb';
import {Thumbnail as ipo_scaleThumb} from './ipo-scale/thumb';
import {Thumbnail as iranThumb} from './iran/thumb';
import {Thumbnail as iran_editThumb} from './iran-edit/thumb';
import {Thumbnail as jupiter_fallThumb} from './jupiter-fall/thumb';
import {Thumbnail as locked_boxThumb} from './locked-box/thumb';
import {Thumbnail as myth_quizThumb} from './myth-quiz/thumb';
import {Thumbnail as no_sleepThumb} from './no-sleep/thumb';
import {Thumbnail as nvidiaThumb} from './nvidia/thumb';
import {Thumbnail as nvidia_edit2Thumb} from './nvidia-edit2/thumb';
import {Thumbnail as openai_limitsThumb} from './openai-limits/thumb';
import {Thumbnail as rename_aiThumb} from './rename-ai/thumb';
import {Thumbnail as same_wavelengthThumb} from './same-wavelength/thumb';
import {Thumbnail as stock_banThumb} from './stock-ban/thumb';
import {Thumbnail as super_editThumb} from './super-edit/thumb';
import {Thumbnail as record_scaleThumb} from './record-scale/thumb';
import {Thumbnail as planet_rankingThumb} from './planet-ranking/thumb';
import {Thumbnail as spot_differenceThumb} from './spot-difference/thumb';
import {Thumbnail as would_you_ratherThumb} from './would-you-rather/thumb';
import {Thumbnail as earth_speedrunThumb} from './earth-speedrun/thumb';
import {Thumbnail as afterimageThumb} from './afterimage/thumb';
import {Thumbnail as pause_challengeThumb} from './pause-challenge/thumb';
import {Thumbnail as everyone_jumpsThumb} from './everyone-jumps/thumb';
import {Thumbnail as dollar_povThumb} from './dollar-pov/thumb';
import {Thumbnail as roman_dayThumb} from './roman-day/thumb';
import {Thumbnail as paper_foldThumb} from './paper-fold/thumb';
import {Thumbnail as phone_evolutionThumb} from './phone-evolution/thumb';
// NEW_THUMB_IMPORTS_ABOVE

/** One custom thumbnail per Short (src/episodes/<name>/thumb.tsx, GUIDE.md section 7b). Root.tsx turns each into the still "thumb-<name>";
 *  `bash tools/thumb.sh <name>` renders it. tools/new_episode.py adds to this list. gps-einstein and stock-ban are thumbnails only: those
 *  two Shorts were made outside this repo. */
export const THUMBS: Record<string, React.FC> = {
  'ai-planet': ai_planetThumb,
  'atom-zoom': atom_zoomThumb,
  'backrooms-loop': backrooms_loopThumb,
  'chip-explainer': chip_explainerThumb,
  'deep-countdown': deep_countdownThumb,
  'earth-dig': earth_digThumb,
  'emu-war': emu_warThumb,
  'faa-router': faa_routerThumb,
  'fight-edit': fight_editThumb,
  'gettysburg-edit': gettysburg_editThumb,
  'google-rent': google_rentThumb,
  'gps-einstein': gps_einsteinThumb,
  'ipo-edit': ipo_editThumb,
  'ipo-scale': ipo_scaleThumb,
  'iran': iranThumb,
  'iran-edit': iran_editThumb,
  'jupiter-fall': jupiter_fallThumb,
  'locked-box': locked_boxThumb,
  'myth-quiz': myth_quizThumb,
  'no-sleep': no_sleepThumb,
  'nvidia': nvidiaThumb,
  'nvidia-edit2': nvidia_edit2Thumb,
  'openai-limits': openai_limitsThumb,
  'rename-ai': rename_aiThumb,
  'same-wavelength': same_wavelengthThumb,
  'stock-ban': stock_banThumb,
  'super-edit': super_editThumb,
  'record-scale': record_scaleThumb,
  'planet-ranking': planet_rankingThumb,
  'spot-difference': spot_differenceThumb,
  'would-you-rather': would_you_ratherThumb,
  'earth-speedrun': earth_speedrunThumb,
  'afterimage': afterimageThumb,
  'pause-challenge': pause_challengeThumb,
  'everyone-jumps': everyone_jumpsThumb,
  'dollar-pov': dollar_povThumb,
  'roman-day': roman_dayThumb,
  'paper-fold': paper_foldThumb,
  'phone-evolution': phone_evolutionThumb,
  // NEW_THUMBS_ABOVE
};
