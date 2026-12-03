// Batch "a" (plus the one-pet batches "d": capybara and "e": messi) of the extra pets: draw SVGs (src/<id>-<kind>.svg),
// render trimmed PNGs (../<kind>-<id>.png), write ../drawn-a.json, ../drawn-d.json and ../drawn-e.json.
// Run: node images/pets/src/render-more-a.mjs [ids,comma|all] [kinds,comma|all] [--sheet path.png]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { IDS_A, IDS_D, IDS_E, META_A, baby, evolve, eggA, foodA, toyA, drawE } from './more-a.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, '..');
const require = createRequire(path.resolve(here, '../../../tests/package.json'));
const puppeteer = require('puppeteer-core');

const KINDS = ['egg', 'baby', 'pet', 'adult', 'food', 'toy'];
const args = process.argv.slice(2);
const sheetAt = args.indexOf('--sheet');
const sheet = sheetAt >= 0 ? args.splice(sheetAt, 2)[1] : null;
const ids = args[0] && args[0] !== 'all' ? args[0].split(',') : IDS_A;
const kinds = args[1] && args[1] !== 'all' ? args[1].split(',') : KINDS;
for (const id of ids) if (![...IDS_A, ...IDS_D, ...IDS_E].includes(id)) throw new Error('not a batch a/d/e id: ' + id);

const draw = (id, kind) => IDS_E.includes(id) ? drawE(id, kind) : (kind === 'egg' ? eggA(id) : kind === 'food' ? foodA(id) : kind === 'toy' ? toyA(id) : kind === 'baby' ? baby(id) : evolve(id, kind));

const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setContent('<html><body></body></html>');

for (const id of ids) for (const kind of kinds) {
  const svg = draw(id, kind);
  fs.writeFileSync(path.join(here, `${id}-${kind}.svg`), svg);
  const res = await page.evaluate(async (svgText) => {
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText);
    await img.decode();
    const S = 1400;
    const c = document.createElement('canvas'); c.width = S; c.height = S;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0, S, S);
    const a = x.getImageData(0, 0, S, S).data;
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let i = 0; i < S; i++) if (a[(y * S + i) * 4 + 3] > 6) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, k = 256 / Math.max(w, h);
    const W = Math.round(w * k), H = Math.round(h * k);
    const m = document.createElement('canvas'); m.width = Math.round(w / 2); m.height = Math.round(h / 2);
    const mx = m.getContext('2d'); mx.imageSmoothingQuality = 'high'; mx.drawImage(c, x0, y0, w, h, 0, 0, m.width, m.height);
    const o = document.createElement('canvas'); o.width = W; o.height = H;
    const ox = o.getContext('2d'); ox.imageSmoothingQuality = 'high'; ox.drawImage(m, 0, 0, W, H);
    return { url: o.toDataURL('image/png'), W, H, clip: x0 <= 0 || y0 <= 0 || x1 >= S - 1 || y1 >= S - 1 };
  }, svg);
  if (res.clip) console.warn('WARNING: touches the edge', id, kind);
  fs.writeFileSync(path.join(outDir, `${kind}-${id}.png`), Buffer.from(res.url.split(',')[1], 'base64'));
}

// drawn-a.json / drawn-d.json / drawn-e.json: sizes read back from every PNG on disk
const size = (f) => { const b = fs.readFileSync(f); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const entries = (list) => list.filter((id) => KINDS.every((k) => fs.existsSync(path.join(outDir, `${k}-${id}.png`)))).map((id) => {
  const m = META_A[id];
  return { id, food: m.food, toy: m.toy, color: m.color, spark: m.spark, taps: m.taps, toyMove: m.toyMove, sizes: Object.fromEntries(KINDS.map((k) => [k, size(path.join(outDir, `${k}-${id}.png`))])) };
});
for (const [name, list] of [['drawn-a.json', IDS_A], ['drawn-d.json', IDS_D], ['drawn-e.json', IDS_E]]) {
  if (ids.some((i) => list.includes(i))) fs.writeFileSync(path.join(outDir, name), JSON.stringify(entries(list), null, 2) + '\n');
}

if (sheet) {
  const rows = ids.map((id) => `<div class="row"><div class="lab">${id}</div>${KINDS.map((k) => `<div class="cell"><img src="data:image/png;base64,${fs.readFileSync(path.join(outDir, `${k}-${id}.png`)).toString('base64')}"></div>`).join('')}</div>`).join('');
  await page.setViewport({ width: KINDS.length * 150 + 100, height: 100, deviceScaleFactor: 1 });
  await page.setContent(`<html><body style="margin:0;padding:10px;background:linear-gradient(#efe6ff,#e3dcff);font:14px sans-serif"><style>.row{display:flex;align-items:center}.lab{width:80px}.cell{width:150px;height:150px;display:flex;align-items:center;justify-content:center}.cell img{max-width:132px;max-height:132px}</style>${rows}</body></html>`);
  await page.screenshot({ path: sheet, fullPage: true });
  console.log('sheet', sheet);
}
await browser.close();
console.log('done', ids.join(','), kinds.join(','));
