// Draw every pet picture as SVG (src/<id>-<kind>.svg) and render it to a trimmed transparent PNG (../<kind>-<id>.png).
// Run: node images/pets/src/render.mjs [ids,comma] [kinds,comma] [--sheet path.png]
// Needs puppeteer-core (tests/node_modules) and Chrome.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { animal } from './animals.mjs';
import { egg, food, toy, META } from './things.mjs';
import { evolve } from './evolve.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, '..');
const require = createRequire(path.resolve(here, '../../../tests/package.json'));
const puppeteer = require('puppeteer-core');

const IDS = ['dog', 'cat', 'frog', 'panda', 'monkey', 'tiger', 'lion', 'pig', 'chick', 'cow', 'koala', 'elephant', 'hamster'];
const KINDS = ['egg', 'baby', 'pet', 'adult', 'food', 'toy'];
const args = process.argv.slice(2);
const sheetAt = args.indexOf('--sheet');
const sheet = sheetAt >= 0 ? args.splice(sheetAt, 2)[1] : null;
const ids = args[0] && args[0] !== 'all' ? args[0].split(',') : IDS;
const kinds = args[1] && args[1] !== 'all' ? args[1].split(',') : KINDS;

const draw = (id, kind) => (kind === 'egg' ? egg(id) : kind === 'food' ? food(id) : kind === 'toy' ? toy(id) : kind === 'baby' ? animal(id, kind) : evolve(id, kind)); // young + grown: evolve.mjs

const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setContent('<html><body></body></html>');

const jsonPath = path.join(outDir, 'drawn.json');
const prev = fs.existsSync(jsonPath) ? JSON.parse(fs.readFileSync(jsonPath, 'utf8')) : [];
const byId = Object.fromEntries(prev.map((p) => [p.id, p]));

for (const id of ids) {
  const entry = byId[id] || { id, ...META[id], sizes: {} };
  Object.assign(entry, { food: META[id].food, toy: META[id].toy, color: META[id].color });
  for (const kind of kinds) {
    const svg = draw(id, kind);
    fs.writeFileSync(path.join(here, `${id}-${kind}.svg`), svg);
    const res = await page.evaluate(async (svgText) => {
      const img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText);
      await img.decode();
      const S = 1400; // draw big, trim, scale down
      const c = document.createElement('canvas'); c.width = S; c.height = S;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0, S, S);
      const a = x.getImageData(0, 0, S, S).data;
      let x0 = S, y0 = S, x1 = -1, y1 = -1;
      for (let y = 0; y < S; y++) for (let i = 0; i < S; i++) if (a[(y * S + i) * 4 + 3] > 6) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const w = x1 - x0 + 1, h = y1 - y0 + 1, k = 256 / Math.max(w, h);
      const W = Math.round(w * k), H = Math.round(h * k);
      // two-step downscale for smooth edges
      const m = document.createElement('canvas'); m.width = Math.round(w / 2); m.height = Math.round(h / 2);
      const mx = m.getContext('2d'); mx.imageSmoothingQuality = 'high'; mx.drawImage(c, x0, y0, w, h, 0, 0, m.width, m.height);
      const o = document.createElement('canvas'); o.width = W; o.height = H;
      const ox = o.getContext('2d'); ox.imageSmoothingQuality = 'high'; ox.drawImage(m, 0, 0, W, H);
      return { url: o.toDataURL('image/png'), W, H };
    }, svg);
    fs.writeFileSync(path.join(outDir, `${kind}-${id}.png`), Buffer.from(res.url.split(',')[1], 'base64'));
    entry.sizes[kind] = [res.W, res.H];
  }
  byId[id] = entry;
}
const ordered = IDS.filter((i) => byId[i]).map((i) => { const e = byId[i]; return { id: e.id, food: e.food, toy: e.toy, color: e.color, sizes: Object.fromEntries(KINDS.filter((k) => e.sizes[k]).map((k) => [k, e.sizes[k]])) }; });
fs.writeFileSync(jsonPath, JSON.stringify(ordered, null, 2) + '\n');

if (sheet) {
  const rows = ids.map((id) => `<div class="row">${kinds.map((k) => `<div class="cell"><img src="data:image/png;base64,${fs.readFileSync(path.join(outDir, `${k}-${id}.png`)).toString('base64')}"></div>`).join('')}</div>`).join('');
  await page.setViewport({ width: kinds.length * 150 + 20, height: 100, deviceScaleFactor: 1 });
  await page.setContent(`<html><body style="margin:0;padding:10px;background:linear-gradient(#efe6ff,#e3dcff)"><style>.row{display:flex}.cell{width:150px;height:150px;display:flex;align-items:center;justify-content:center}.cell img{max-width:132px;max-height:132px}</style>${rows}</body></html>`);
  await page.screenshot({ path: sheet, fullPage: true });
  console.log('sheet', sheet);
}
await browser.close();
console.log('done', ids.join(','), kinds.join(','));
