// Batch "c" (people + fantasy): render egg/baby/pet/adult/food/toy PNGs with more-c.mjs and write drawn-c.json.
// Run: node images/pets/src/render-more-c.mjs [ids|all] [--sheet out.png]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { drawC, IDS_C, META_C } from './more-c.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, '..');
const require = createRequire(path.resolve(here, '../../../tests/package.json'));
const puppeteer = require('puppeteer-core');

const args = process.argv.slice(2);
const sheetAt = args.indexOf('--sheet');
const sheet = sheetAt >= 0 ? args.splice(sheetAt, 2)[1] : null;
const ids = args[0] && args[0] !== 'all' ? args[0].split(',') : IDS_C;
const KINDS = ['egg', 'baby', 'pet', 'adult', 'food', 'toy'];
const kAt = args.indexOf('--kinds');
const ONLY = kAt >= 0 ? args.splice(kAt, 2)[1].split(',') : KINDS;
const pngSize = (f) => { const b = fs.readFileSync(f); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setContent('<html><body></body></html>');

for (const id of ids) for (const kind of ONLY) {
  const svg = drawC(id, kind);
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
  }, svg).catch((e) => { throw new Error(`${id}-${kind}: ${e.message}`); });
  fs.writeFileSync(path.join(outDir, `${kind}-${id}.png`), Buffer.from(url.split(',')[1], 'base64'));
}

const out = IDS_C.filter((id) => KINDS.every((k) => fs.existsSync(path.join(outDir, `${k}-${id}.png`)))).map((id) => ({
  id, ...META_C[id], sizes: Object.fromEntries(KINDS.map((k) => [k, pngSize(path.join(outDir, `${k}-${id}.png`))])),
}));
fs.writeFileSync(path.join(outDir, 'drawn-c.json'), JSON.stringify(out, null, 2) + '\n');

if (sheet) {
  const C = 180;
  const rows = ids.map((id) => `<div class="row"><div class="id">${id}</div>${KINDS.map((k) => `<div class="cell"><img src="data:image/png;base64,${fs.readFileSync(path.join(outDir, `${k}-${id}.png`)).toString('base64')}"></div>`).join('')}</div>`).join('');
  await page.setViewport({ width: 90 + KINDS.length * (C + 8) + 24, height: 100 });
  await page.setContent(`<html><body style="margin:0;padding:12px;background:linear-gradient(#efe6ff,#e3dcff);font-family:sans-serif"><style>.row{display:flex;align-items:center;border-bottom:1px solid #d8ccf5;padding:4px 0}.cell{width:${C}px;height:${C}px;margin-right:8px;display:flex;justify-content:center;align-items:center}.cell img{max-width:${C}px;max-height:${C}px}.id{width:90px;color:#6a58a0;font-size:14px}</style>${rows}</body></html>`);
  await page.screenshot({ path: sheet, fullPage: true });
  console.log('sheet', sheet);
}
await browser.close();
console.log('done', ids.join(','));
