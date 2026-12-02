import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';
loadFont({family: 'Poppins', url: staticFile('fonts/Poppins-Bold.ttf'), weight: '700'});
loadFont({family: 'Poppins', url: staticFile('fonts/Poppins-Medium.ttf'), weight: '500'});
// EDIT lettering since Dec 1, 2026 (owner: no "AI font"): Instrument Serif, SIL Open Font License (public/fonts/InstrumentSerif-OFL.txt)
loadFont({family: 'Instrument Serif', url: staticFile('fonts/InstrumentSerif-Regular.woff2'), weight: '400', style: 'normal'});
loadFont({family: 'Instrument Serif', url: staticFile('fonts/InstrumentSerif-Italic.woff2'), weight: '400', style: 'italic'});
