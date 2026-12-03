// Draw the young (pet-<id>) and grown (adult-<id>) stages of all 23 pets with evolve.mjs,
// render trimmed transparent PNGs (longest side 256), update drawn.json for every id,
// and optionally make a baby | young | grown sheet (heights 0.62 / 0.82 / 1).
// Run: node images/pets/src/render-evolve.mjs [ids|all] [--sheet out.png] [--only-sheet]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { evolve, ALL_IDS } from './evolve.mjs';
import { META } from './things.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, '..');
const require = createRequire(path.resolve(here, '../../../tests/package.json'));
const puppeteer = require('puppeteer-core');

const args = process.argv.slice(2);
const sheetAt = args.indexOf('--sheet');
const sheet = sheetAt >= 0 ? args.splice(sheetAt, 2)[1] : null;
const onlySheet = args.includes('--only-sheet');
const ids = args[0] && !args[0].startsWith('--') && args[0] !== 'all' ? args[0].split(',') : ALL_IDS;
const KINDS = ['egg', 'baby', 'pet', 'adult', 'food', 'toy'];
const pngSize = (f) => { const b = fs.readFileSync(f); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setContent('<html><body></body></html>');

if (!onlySheet) for (const id of ids) for (const kind of ['pet', 'adult']) {
  const svg = evolve(id, kind);
  fs.writeFileSync(path.join(here, `${id}-${kind}.svg`), svg);
  const url = await page.evaluate(async (svgText) => {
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
    return o.toDataURL('image/png');
  }, svg);
  fs.writeFileSync(path.join(outDir, `${kind}-${id}.png`), Buffer.from(url.split(',')[1], 'base64'));
}

// drawn.json: every id, sizes read from the files on disk
const jsonPath = path.join(outDir, 'drawn.json');
const prev = fs.existsSync(jsonPath) ? JSON.parse(fs.readFileSync(jsonPath, 'utf8')) : [];
const byId = Object.fromEntries(prev.map((p) => [p.id, p]));
const all = ALL_IDS.map((id) => {
  const m = META[id] || byId[id] || {};
  return { id, food: m.food || '', toy: m.toy || '', color: m.color || '', sizes: Object.fromEntries(KINDS.map((k) => [k, pngSize(path.join(outDir, `${k}-${id}.png`))])) };
});
fs.writeFileSync(jsonPath, JSON.stringify(all, null, 2) + '\n');

if (sheet) {
  const H = 210, hs = { baby: 0.62, pet: 0.82, adult: 1 };
  const rows = ids.map((id) => `<div class="row"><div class="id">${id}</div>${['baby', 'pet', 'adult'].map((k) => {
    const [w, h] = pngSize(path.join(outDir, `${k}-${id}.png`));
    const ht = H * hs[k], wd = Math.round((w / h) * ht);
    return `<div class="cell"><img style="height:${ht}px;width:${wd}px" src="data:image/png;base64,${fs.readFileSync(path.join(outDir, `${k}-${id}.png`)).toString('base64')}"></div>`;
  }).join('<div class="arrow">➜</div>')}</div>`).join('');
  await page.setViewport({ width: 900, height: 100, deviceScaleFactor: 1 });
  await page.setContent(`<html><body style="margin:0;padding:12px;background:linear-gradient(#efe6ff,#e3dcff);font-family:sans-serif"><style>.row{display:flex;align-items:flex-end;height:${H + 16}px;border-bottom:1px solid #d8ccf5}.cell{width:250px;display:flex;justify-content:center;align-items:flex-end}.arrow{color:#b9a6e8;font-size:28px;padding-bottom:70px}.id{width:70px;color:#8a78c0;font-size:14px;padding-bottom:90px}</style>${rows}</body></html>`);
  await page.screenshot({ path: sheet, fullPage: true });
  console.log('sheet', sheet);
}
await browser.close();
console.log('done', ids.join(','));
