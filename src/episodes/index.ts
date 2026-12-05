import React from 'react';
import {duration as nvidiaDuration, NvidiaEpisode} from './nvidia/Episode';
import {duration as iranDuration, IranEpisode} from './iran/Episode';
import {duration as rename_aiDuration, RenameAiEpisode} from './rename-ai/Episode';
import {duration as openai_limitsDuration, OpenaiLimitsEpisode} from './openai-limits/Episode';
import {duration as google_rentDuration, GoogleRentEpisode} from './google-rent/Episode';
import {duration as slow_aiDuration, SlowAiEpisode} from './slow-ai/Episode';
import {duration as ai_planetDuration, AiPlanetEpisode} from './ai-planet/Episode';
import {duration as locked_boxDuration, LockedBoxEpisode} from './locked-box/Episode';
import {duration as emu_warDuration, EmuWarEpisode} from './emu-war/Episode';
import {duration as no_sleepDuration, NoSleepEpisode} from './no-sleep/Episode';
import {duration as faa_routerDuration, FaaRouterEpisode} from './faa-router/Episode';
import {duration as same_wavelengthDuration, SameWavelengthEpisode} from './same-wavelength/Episode';
import {duration as nvidia_editDuration, NvidiaEditEpisode} from './nvidia-edit/Episode';
import {duration as nvidia_edit2Duration, NvidiaEdit2Episode} from './nvidia-edit2/Episode';
import {duration as super_editDuration, SuperEditEpisode} from './super-edit/Episode';
import {duration as ipo_editDuration, IpoEditEpisode} from './ipo-edit/Episode';
import {duration as iran_editDuration, IranEditEpisode} from './iran-edit/Episode';
import {duration as chip_explainerDuration, ChipExplainerEpisode} from './chip-explainer/Episode';
import {duration as ipo_scaleDuration, IpoScaleEpisode} from './ipo-scale/Episode';
import {duration as fight_editDuration, FightEditEpisode} from './fight-edit/Episode';
import {duration as gettysburg_editDuration, GettysburgEditEpisode} from './gettysburg-edit/Episode';
import {duration as myth_quizDuration, MythQuizEpisode} from './myth-quiz/Episode';
import {duration as deep_countdownDuration, DeepCountdownEpisode} from './deep-countdown/Episode';
import {duration as backrooms_loopDuration, BackroomsLoopEpisode} from './backrooms-loop/Episode';
import {duration as atom_zoomDuration, AtomZoomEpisode} from './atom-zoom/Episode';
import {duration as jupiter_fallDuration, JupiterFallEpisode} from './jupiter-fall/Episode';
import {duration as earth_digDuration, EarthDigEpisode} from './earth-dig/Episode';
import {duration as record_scaleDuration, RecordScaleEpisode} from './record-scale/Episode';
import {duration as planet_rankingDuration, PlanetRankingEpisode} from './planet-ranking/Episode';
import {duration as spot_differenceDuration, SpotDifferenceEpisode} from './spot-difference/Episode';
import {duration as would_you_ratherDuration, WouldYouRatherEpisode} from './would-you-rather/Episode';
import {duration as earth_speedrunDuration, EarthSpeedrunEpisode} from './earth-speedrun/Episode';
import {duration as afterimageDuration, AfterimageEpisode} from './afterimage/Episode';
import {duration as pause_challengeDuration, PauseChallengeEpisode} from './pause-challenge/Episode';
import {duration as everyone_jumpsDuration, EveryoneJumpsEpisode} from './everyone-jumps/Episode';
import {duration as dollar_povDuration, DollarPovEpisode} from './dollar-pov/Episode';
import {duration as roman_dayDuration, RomanDayEpisode} from './roman-day/Episode';
import {duration as paper_foldDuration, PaperFoldEpisode} from './paper-fold/Episode';
import {duration as phone_evolutionDuration, PhoneEvolutionEpisode} from './phone-evolution/Episode';

/** Every episode is listed here; Root.tsx turns each into a 1080x1920, 30 fps composition. tools/new_episode.py adds to this list. */
export const EPISODES: {id: string; component: React.FC; duration: number}[] = [
  {id: 'nvidia', component: NvidiaEpisode, duration: nvidiaDuration},
  {id: 'iran', component: IranEpisode, duration: iranDuration},
  {id: 'rename-ai', component: RenameAiEpisode, duration: rename_aiDuration},
  {id: 'openai-limits', component: OpenaiLimitsEpisode, duration: openai_limitsDuration},
  {id: 'google-rent', component: GoogleRentEpisode, duration: google_rentDuration},
  {id: 'slow-ai', component: SlowAiEpisode, duration: slow_aiDuration},
  {id: 'ai-planet', component: AiPlanetEpisode, duration: ai_planetDuration},
  {id: 'locked-box', component: LockedBoxEpisode, duration: locked_boxDuration},
  {id: 'emu-war', component: EmuWarEpisode, duration: emu_warDuration},
  {id: 'no-sleep', component: NoSleepEpisode, duration: no_sleepDuration},
  {id: 'faa-router', component: FaaRouterEpisode, duration: faa_routerDuration},
  {id: 'same-wavelength', component: SameWavelengthEpisode, duration: same_wavelengthDuration},
  {id: 'nvidia-edit', component: NvidiaEditEpisode, duration: nvidia_editDuration},
  {id: 'nvidia-edit2', component: NvidiaEdit2Episode, duration: nvidia_edit2Duration},
  {id: 'super-edit', component: SuperEditEpisode, duration: super_editDuration},
  {id: 'ipo-edit', component: IpoEditEpisode, duration: ipo_editDuration},
  {id: 'iran-edit', component: IranEditEpisode, duration: iran_editDuration},
  {id: 'chip-explainer', component: ChipExplainerEpisode, duration: chip_explainerDuration},
  {id: 'ipo-scale', component: IpoScaleEpisode, duration: ipo_scaleDuration},
  {id: 'fight-edit', component: FightEditEpisode, duration: fight_editDuration},
  {id: 'gettysburg-edit', component: GettysburgEditEpisode, duration: gettysburg_editDuration},
  {id: 'myth-quiz', component: MythQuizEpisode, duration: myth_quizDuration},
  {id: 'deep-countdown', component: DeepCountdownEpisode, duration: deep_countdownDuration},
  {id: 'backrooms-loop', component: BackroomsLoopEpisode, duration: backrooms_loopDuration},
  {id: 'atom-zoom', component: AtomZoomEpisode, duration: atom_zoomDuration},
  {id: 'jupiter-fall', component: JupiterFallEpisode, duration: jupiter_fallDuration},
  {id: 'earth-dig', component: EarthDigEpisode, duration: earth_digDuration},
  {id: 'record-scale', component: RecordScaleEpisode, duration: record_scaleDuration},
  {id: 'planet-ranking', component: PlanetRankingEpisode, duration: planet_rankingDuration},
  {id: 'spot-difference', component: SpotDifferenceEpisode, duration: spot_differenceDuration},
  {id: 'would-you-rather', component: WouldYouRatherEpisode, duration: would_you_ratherDuration},
  {id: 'earth-speedrun', component: EarthSpeedrunEpisode, duration: earth_speedrunDuration},
  {id: 'afterimage', component: AfterimageEpisode, duration: afterimageDuration},
  {id: 'pause-challenge', component: PauseChallengeEpisode, duration: pause_challengeDuration},
  {id: 'everyone-jumps', component: EveryoneJumpsEpisode, duration: everyone_jumpsDuration},
  {id: 'dollar-pov', component: DollarPovEpisode, duration: dollar_povDuration},
  {id: 'roman-day', component: RomanDayEpisode, duration: roman_dayDuration},
  {id: 'paper-fold', component: PaperFoldEpisode, duration: paper_foldDuration},
  {id: 'phone-evolution', component: PhoneEvolutionEpisode, duration: phone_evolutionDuration},
  // NEW_EPISODES_ABOVE
];
