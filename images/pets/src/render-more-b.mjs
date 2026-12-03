// Batch "b": render the 15 more-b.mjs pets to ../<kind>-<id>.png and write ../drawn-b.json.
// Run: node images/pets/src/render-more-b.mjs [ids,comma|all] [kinds,comma|all] [--sheet path.png]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { IDS_B, META_B, draw } from './more-b.mjs';
import { sheet as makeSheet } from './sheet-b.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, '..');
const require = createRequire(path.resolve(here, '../../../tests/package.json'));
const puppeteer = require('puppeteer-core');

const KINDS = ['egg', 'baby', 'pet', 'adult', 'food', 'toy'];
const args = process.argv.slice(2);
const sheetAt = args.indexOf('--sheet');
const sheetOut = sheetAt >= 0 ? args.splice(sheetAt, 2)[1] : null;
const ids = args[0] && args[0] !== 'all' ? args[0].split(',') : IDS_B;
const kinds = args[1] && args[1] !== 'all' ? args[1].split(',') : KINDS;
for (const id of ids) if (!IDS_B.includes(id)) throw new Error('not a batch-b id: ' + id);

const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setContent('<html><body></body></html>');

for (const id of ids) {
  for (const kind of kinds) {
    const svg = draw(id, kind);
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
      return { url: o.toDataURL('image/png'), W, H, edge: x0 <= 0 || y0 <= 0 || x1 >= S - 1 || y1 >= S - 1 };
    }, svg);
    if (res.edge) console.warn('WARN clipped at viewBox edge:', kind, id);
    fs.writeFileSync(path.join(outDir, `${kind}-${id}.png`), Buffer.from(res.url.split(',')[1], 'base64'));
  }
}

// drawn-b.json: sizes read back from the PNGs on disk
const pngSize = (f) => { const b = fs.readFileSync(f); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const out = IDS_B.filter((id) => KINDS.every((k) => fs.existsSync(path.join(outDir, `${k}-${id}.png`)))).map((id) => {
  const m = META_B[id];
  return { id, food: m.food, toy: m.toy, color: m.color, spark: m.spark, taps: m.taps, toyMove: m.toyMove, sizes: Object.fromEntries(KINDS.map((k) => [k, pngSize(path.join(outDir, `${k}-${id}.png`))])) };
});
fs.writeFileSync(path.join(outDir, 'drawn-b.json'), JSON.stringify(out, null, 2) + '\n');

if (sheetOut) await makeSheet(ids, sheetOut, page);
await browser.close();
console.log('done', ids.join(','), kinds.join(','));
