// node tools/thumb.mjs <ep,ep,...|all>   -> out/thumbs/_png/<ep>.png  (bundles once; tools/thumb.sh calls this and makes the JPEGs)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, getCompositions, openBrowser} from '@remotion/renderer';
import fs from 'fs';
const arg = process.argv[2] ?? 'all';
const exe = process.env.CHROME || (fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined);
const serveUrl = await bundle({entryPoint: 'src/index.ts'});
const browser = await openBrowser('chrome', {browserExecutable: exe, logLevel: 'error'});
const ids = arg === 'all'
  ? (await getCompositions(serveUrl, {puppeteerInstance: browser, logLevel: 'error'})).map((c) => c.id).filter((id) => id.startsWith('thumb-')).map((id) => id.slice(6))
  : arg.split(',');
fs.mkdirSync('out/thumbs/_png', {recursive: true});
for (const ep of ids) {
  const composition = await selectComposition({serveUrl, id: `thumb-${ep}`, puppeteerInstance: browser, logLevel: 'error'});
  await renderStill({composition, serveUrl, frame: 0, output: `out/thumbs/_png/${ep}.png`, imageFormat: 'png', puppeteerInstance: browser, logLevel: 'error'});
  console.log('rendered', ep);
}
await browser.close({silent: true});
fs.writeFileSync('out/thumbs/_png/_last.txt', ids.join('\n'));
