// node tools/brand.mjs ["CHANNEL NAME"]   -> all channel branding images in out/brand/
// Without a name the "_name" versions use the placeholder from src/Root.tsx. Set CHROME=/usr/bin/google-chrome if needed.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import fs from 'fs';
const name = process.argv[2];
const only = process.argv[3] ? process.argv[3].split(',') : null;
// [still id, output file, takes the channel name?]
const JOBS = [
  ['brand-icon-blue', 'icon_1_blue.png'],
  ['brand-icon-yellow', 'icon_2_yellow.png'],
  ['brand-icon-red', 'icon_3_red.png'],
  ['brand-banner-studio', 'banner_1_studio_noname.png'],
  ['brand-banner-studio-name', 'banner_1_studio_name.png', true],
  ['brand-banner-city', 'banner_2_city_noname.png'],
  ['brand-banner-city-name', 'banner_2_city_name.png', true],
  ['brand-watermark-150', 'watermark_150.png'],
  ['brand-mark-600', 'mark_600.png'],
  ['brand-thumb-1', 'thumb_example_1.png'],
  ['brand-thumb-2', 'thumb_example_2.png'],
  ['brand-endcard', 'endcard_noname.png'],
  ['brand-endcard-name', 'endcard_name.png', true],
];
const serveUrl = await bundle({entryPoint: 'src/index.ts'});
const browser = await openBrowser('chrome', {browserExecutable: process.env.CHROME || undefined});
fs.mkdirSync('out/brand', {recursive: true});
for (const [id, file, named] of JOBS) {
  if (only && !only.includes(id)) continue;
  const base = await selectComposition({serveUrl, id, puppeteerInstance: browser});
  const inputProps = named && name ? {...base.props, name} : base.props;
  const composition = await selectComposition({serveUrl, id, inputProps, puppeteerInstance: browser});
  let output = `out/brand/${file}`;
  await renderStill({composition, serveUrl, inputProps, output, imageFormat: 'png', puppeteerInstance: browser});
  // YouTube's banner limit is 6 MB: fall back to JPG when the PNG is bigger
  if (file.startsWith('banner') && fs.statSync(output).size > 6e6) {
    const jpg = output.replace('.png', '.jpg');
    await renderStill({composition, serveUrl, inputProps, output: jpg, imageFormat: 'jpeg', jpegQuality: 92, puppeteerInstance: browser});
    fs.unlinkSync(output); output = jpg;
  } else if (file.startsWith('banner') && fs.existsSync(output.replace('.png', '.jpg'))) fs.unlinkSync(output.replace('.png', '.jpg'));
  console.log(output, Math.round(fs.statSync(output).size / 1024) + ' KB');
}
await browser.close({silent: true});
