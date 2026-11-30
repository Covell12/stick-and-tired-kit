// node tools/stills.mjs <compositionId> <frame,frame,...>   -> out/stills/<id>_<frame>.jpg   (quick look at chosen moments)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import fs from 'fs';
const [id, frames] = process.argv.slice(2);
const exe = process.env.CHROME || undefined;
const serveUrl = await bundle({entryPoint: 'src/index.ts'});
const browser = await openBrowser('chrome', {browserExecutable: exe});
fs.mkdirSync('out/stills', {recursive: true});
for (const cid of id.split(',')) {
  const composition = await selectComposition({serveUrl, id: cid, puppeteerInstance: browser});
  for (const f of (frames ?? '0').split(',')) {
    await renderStill({composition, serveUrl, frame: Number(f), output: `out/stills/${cid}_${f}.jpg`, imageFormat: 'jpeg', jpegQuality: 88, puppeteerInstance: browser});
  }
}
await browser.close({silent: true});
console.log('done');
