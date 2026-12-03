// Contact sheet for any ids from the PNGs on disk: egg | baby | young | grown | food | toy.
// Run: node images/pets/src/sheet-b.mjs id1,id2 out.png
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, '..');
const require = createRequire(path.resolve(here, '../../../tests/package.json'));
const puppeteer = require('puppeteer-core');

export async function sheet(ids, out, page) {
  const kinds = ['egg', 'baby', 'pet', 'adult', 'food', 'toy'];
  const rows = ids.map((id) => `<div class="row"><div class="id">${id}</div>${kinds.map((k) => `<div class="cell"><img src="data:image/png;base64,${fs.readFileSync(path.join(outDir, `${k}-${id}.png`)).toString('base64')}"></div>`).join('')}</div>`).join('');
  await page.setViewport({ width: kinds.length * 190 + 110, height: 100, deviceScaleFactor: 1 });
  await page.setContent(`<html><body style="margin:0;padding:10px;background:linear-gradient(#efe6ff,#e3dcff);font-family:sans-serif"><style>.row{display:flex;align-items:center;border-bottom:1px solid #d8ccf5}.id{width:90px;color:#8a78c0;font-size:14px}.cell{width:190px;height:190px;display:flex;align-items:center;justify-content:center}.cell img{max-width:176px;max-height:176px}</style>${rows}</body></html>`);
  await page.screenshot({ path: out, fullPage: true });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await sheet(process.argv[2].split(','), process.argv[3], page);
  await browser.close();
}
