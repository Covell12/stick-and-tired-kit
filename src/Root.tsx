import React from 'react';
import {Composition, Still} from 'remotion';
import './kit/fonts';
import {EPISODES} from './episodes';
import {THUMBS} from './episodes/thumbs';
import {CHANNEL} from './kit/brand';
import {Gallery, galleryIds} from './Gallery';
import {Icon, iconIds} from './Icons';
import {BrandBanner, BrandEndCard, BrandIcon, brandIconIds, BrandMark, BrandThumb} from './Brand';

/** Episodes come from src/episodes/index.ts. The rest are stills: icon drafts, brand graphics and the kit gallery. */
export const Root: React.FC = () => (
  <>
    {EPISODES.map((e) => <Composition key={e.id} id={e.id} component={e.component} width={1080} height={1920} fps={30} durationInFrames={Math.round(e.duration * 30)} />)}
    {Object.entries(THUMBS).map(([id, T]) => <Still key={id} id={`thumb-${id}`} component={T} width={1080} height={1920} />)}
    {galleryIds.map((id) => <Still key={id} id={`gallery-${id}`} component={Gallery} width={2160} height={1920} defaultProps={{page: id}} />)}
    {iconIds.map((id) => <Still key={id} id={`icon-${id}`} component={Icon} width={1024} height={1024} defaultProps={{variant: id}} />)}
    {brandIconIds.map((id) => <Still key={id} id={`brand-icon-${id}`} component={BrandIcon} width={1024} height={1024} defaultProps={{variant: id}} />)}
    <Still id="brand-banner-studio" component={BrandBanner} width={2560} height={1440} defaultProps={{variant: 'studio' as const, name: ''}} />
    <Still id="brand-banner-studio-name" component={BrandBanner} width={2560} height={1440} defaultProps={{variant: 'studio' as const, name: CHANNEL.name}} />
    <Still id="brand-banner-city" component={BrandBanner} width={2560} height={1440} defaultProps={{variant: 'city' as const, name: ''}} />
    <Still id="brand-banner-city-name" component={BrandBanner} width={2560} height={1440} defaultProps={{variant: 'city' as const, name: CHANNEL.name}} />
    <Still id="brand-watermark-150" component={BrandMark} width={150} height={150} defaultProps={{mood: 'grin'}} />
    <Still id="brand-mark-600" component={BrandMark} width={600} height={600} defaultProps={{mood: 'grin'}} />
    <Still id="brand-thumb-1" component={BrandThumb} width={1280} height={720} defaultProps={{headline: 'CEO OUT?!', mood: 'shock', side: 'left' as const}} />
    <Still id="brand-thumb-2" component={BrandThumb} width={1280} height={720} defaultProps={{headline: "HE'S BACK", mood: 'smile', side: 'left' as const}} />
    <Still id="brand-endcard" component={BrandEndCard} width={1080} height={1920} defaultProps={{name: ''}} />
    <Still id="brand-endcard-name" component={BrandEndCard} width={1080} height={1920} defaultProps={{name: CHANNEL.name}} />
  </>
);
