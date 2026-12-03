// Young ("cool") and grown ("very strong") stages for all 23 pets: standing figures.
// pet  = teen: slimmer, smaller head, a confident face, ONE cool accessory, a lively pose.
// adult = hero: broad chest, muscles, power pose, hero gear, bigger signature features, deeper colours.
import { Doc, L, D, mix, deepen, shape, flat, ell, gloss, shadow, tube, pt, f1 } from './lib.mjs';
import { SPECIES as BASE, CX, eye, mouth, ears, earPointy } from './animals.mjs';

// ---------- the 10 Butz animals (colours matched to their painted babies) ----------
const EXTRA = {
  dragon: { main: '#A97CE8', belly: '#FCE9D6', ear: '#A97CE8', inner: '#D9B8FF', iris: '#2AA3D6', nose: '#6A3FA8', ears: 'dragon', muzzle: 'dragon', tail: 'dragon', wing: '#8E5CD6', horn: '#F6E3C2', bellyStripes: true },
  rabbit: { main: '#FDF0F2', belly: '#FFFFFF', ear: '#FDF0F2', inner: '#FFB3C8', iris: '#4A2A28', nose: '#FF8FAA', ears: 'bunny', muzzle: 'cat', tail: 'bunny', heart: '#FF9CC0' },
  penguin: { main: '#3F4C7E', belly: '#FFFFFF', iris: '#1E1A2A', ears: 'none', muzzle: 'beak', beak: '#FFB43D', feet: '#FFB43D', tail: 'none', body: 'bird', mask: 'penguin', lid: '#FFFFFF', wingArms: '#3F4C7E' },
  fox: { main: '#F48A3A', belly: '#FFF4E8', ear: '#F48A3A', inner: '#FFE2C8', iris: '#3A2418', nose: '#3A2A2A', ears: 'pointy', earTip: '#5A3428', muzzle: 'snout', tail: 'fox', cheeks: true, paws: '#7A4630' },
  unicorn: { main: '#FFF8FD', belly: '#FFFFFF', ear: '#FFF8FD', inner: '#FFC4DE', iris: '#3C8FE0', nose: '#F7B6CC', ears: 'pointy', muzzle: 'horse', tail: 'rainbow', hoof: '#F5C84C', horn: '#F7C948', unicornHorn: true, rainbow: ['#FF8FB8', '#FFD166', '#8FE3B5', '#7CC8FF', '#B79CFF'] },
  whale: { main: '#4DB3EC', belly: '#F2FBFF', iris: '#1E2A44', ears: 'none', muzzle: 'none', tail: 'none', body: 'whale', lid: '#4DB3EC' },
  bear: { main: '#A8683C', belly: '#EBCBA2', ear: '#A8683C', inner: '#EBCBA2', iris: '#2E1E18', nose: '#3A2420', ears: 'round', earR: 0.27, earA: 0.72, muzzle: 'snout', tail: 'none', scarf: '#7EC8F0' },
  owl: { main: '#BE8E64', belly: '#F7E8D4', iris: '#3A2418', ears: 'owl', muzzle: 'owl', beak: '#FFAA3B', feet: '#FFAA3B', tail: 'none', body: 'bird', disc: '#F3DDC4', wingArms: '#A87A52' },
  turtle: { main: '#94CF68', belly: '#F4DB8C', iris: '#2A3A1E', ears: 'none', muzzle: 'none', tail: 'none', shell: '#5E9E3E', body: 'turtle' },
  llama: { main: '#FBECDC', belly: '#FFF8EE', ear: '#FBECDC', inner: '#FFC9C9', iris: '#3A2A24', nose: '#C9A08A', ears: 'llama', muzzle: 'horse', tail: 'llama', fluff: true },
};
export const SPECIES = { ...BASE, ...EXTRA };
export const ALL_IDS = ['dragon', 'rabbit', 'penguin', 'fox', 'unicorn', 'whale', 'bear', 'owl', 'turtle', 'llama', 'dog', 'cat', 'frog', 'panda', 'monkey', 'tiger', 'lion', 'pig', 'chick', 'cow', 'koala', 'elephant', 'hamster'];

// ---------- what each one wears and does ----------
// young: eyes normal|half|wink|shades, mouth grin|smirk, acc = one accessory, pose wave|thumbs|hip
const YOUNG = {
  dog: { eyes: 'wink', mouth: 'grin', acc: 'cap', col: '#F2585E', pose: 'thumbs' },
  cat: { eyes: 'shades', mouth: 'smirk', acc: 'shades', col: '#2A2440', pose: 'hip' },
  frog: { eyes: 'wink', mouth: 'smirk', acc: 'phones', col: '#FF7B8C', pose: 'wave' },
  panda: { eyes: 'wink', mouth: 'grin', acc: 'bandana', col: '#F2585E', pose: 'thumbs' },
  monkey: { eyes: 'half', mouth: 'grin', acc: 'cap', col: '#4FA8F0', pose: 'wave' },
  tiger: { eyes: 'half', mouth: 'smirk', acc: 'hoodie', col: '#3FB5A8', pose: 'hip' },
  lion: { eyes: 'shades', mouth: 'grin', acc: 'shades', col: '#E0457B', pose: 'thumbs' },
  pig: { eyes: 'wink', mouth: 'grin', acc: 'phones', col: '#7C6CF0', pose: 'wave' },
  chick: { eyes: 'half', mouth: 'smirk', acc: 'cap', col: '#7C6CF0', pose: 'wave' },
  cow: { eyes: 'half', mouth: 'smirk', acc: 'neckband', col: '#F2585E', pose: 'thumbs' },
  koala: { eyes: 'half', mouth: 'smirk', acc: 'phones', col: '#FFB43D', pose: 'hip' },
  elephant: { eyes: 'wink', mouth: 'grin', acc: 'sweatband', col: '#FF7B8C', pose: 'thumbs' },
  hamster: { eyes: 'wink', mouth: 'grin', acc: 'hoodie', col: '#7C6CF0', pose: 'wave' },
  dragon: { eyes: 'shades', mouth: 'grin', acc: 'shades', col: '#1E2440', pose: 'thumbs' },
  rabbit: { eyes: 'wink', mouth: 'grin', acc: 'phones', col: '#5AB8F0', pose: 'wave' },
  penguin: { eyes: 'half', mouth: 'smirk', acc: 'cap', col: '#F2585E', pose: 'hip' },
  fox: { eyes: 'half', mouth: 'smirk', acc: 'hoodie', col: '#4A5BA8', pose: 'hip' },
  unicorn: { eyes: 'shades', mouth: 'grin', acc: 'shades', col: '#C04CA8', pose: 'wave', heartShades: true },
  whale: { eyes: 'wink', mouth: 'grin', acc: 'cap', col: '#FFB43D', pose: 'thumbs' },
  bear: { eyes: 'wink', mouth: 'grin', acc: 'scarf', col: '#7EC8F0', pose: 'thumbs' },
  owl: { eyes: 'half', mouth: 'smirk', acc: 'neckband', col: '#4FA8F0', pose: 'wave' },
  turtle: { eyes: 'half', mouth: 'grin', acc: 'sweatband', col: '#F2585E', pose: 'thumbs' },
  llama: { eyes: 'shades', mouth: 'smirk', acc: 'shades', col: '#2E8A80', pose: 'hip' },
};
// grown: pose flex|hips|one; cape colour; belt; bands (wristbands); plate (chest plate + emblem); head gear
const GROWN = {
  dog: { pose: 'flex', cape: '#E8434B', belt: '#2E3A6E', bands: '#E8434B', emblem: 'paw' },
  cat: { pose: 'hips', cape: '#7A4FD0', plate: '#C9CEDB', emblem: 'star', bands: '#7A4FD0' },
  frog: { pose: 'flex', belt: '#E8434B', bands: '#FFC93C', gear: 'crown' },
  panda: { pose: 'one', belt: '#1E1E2A', bands: '#E8434B', gear: 'headband', hb: '#E8434B' },
  monkey: { pose: 'one', cape: '#FFB21E', belt: '#7A3A1E', bands: '#FFB21E' },
  tiger: { pose: 'hips', plate: '#3A4A7A', emblem: 'bolt', bands: '#3A4A7A', cape: '#2E3A6E' },
  lion: { pose: 'hips', cape: '#C8283A', gear: 'crown', belt: '#7A1E2E', emblem: 'star' },
  pig: { pose: 'flex', cape: '#E04C8A', belt: '#4A2A6A', bands: '#E04C8A' },
  chick: { pose: 'flex', cape: '#E8434B', belt: '#2E3A6E', bands: '#E8434B' },
  cow: { pose: 'flex', belt: '#2E3A6E', bands: '#E8434B', gear: 'bell' },
  koala: { pose: 'hips', cape: '#2FA36B', plate: '#BFD8CB', emblem: 'leaf', bands: '#2FA36B', gear: 'helmet', helm: '#9FB8AE' },
  elephant: { pose: 'one', plate: '#E9B640', emblem: 'star', bands: '#E9B640', cape: '#7A4FD0' },
  hamster: { pose: 'flex', cape: '#2E86DE', belt: '#E8434B', bands: '#2E86DE', gear: 'goggles' },
  dragon: { pose: 'hips', plate: '#E9B640', emblem: 'flame', bands: '#E9B640' },
  rabbit: { pose: 'flex', cape: '#E8478A', emblem: 'heartbig', bands: '#E8478A', belt: '#7A3A6A' },
  penguin: { pose: 'one', cape: '#2E86DE', belt: '#E8434B', bands: '#FFC93C', gear: 'goggles' },
  fox: { pose: 'hips', cape: '#3A3F86', plate: '#E8EBF4', emblem: 'star', bands: '#3A3F86' },
  unicorn: { pose: 'one', cape: '#8A5BE0', plate: '#F7D8EC', emblem: 'heart', bands: '#F5C84C' },
  whale: { pose: 'flex', belt: '#F5B52A', bands: '#F5B52A', gear: 'crown', emblem: 'wave' },
  bear: { pose: 'flex', cape: '#4FA8E8', belt: '#2E3A6E', bands: '#4FA8E8' },
  owl: { pose: 'hips', cape: '#4A3A8A', plate: '#E9B640', emblem: 'moon', bands: '#4A3A8A' },
  turtle: { pose: 'flex', belt: '#7A4A1E', bands: '#E8434B', gear: 'headband', hb: '#E8434B' },
  llama: { pose: 'hips', cape: '#E8434B', plate: '#E9B640', emblem: 'star', bands: '#E8434B' },
};

const DARK = '#3A1A30';
const line = (p, col, w, extra = '') => `<path d="${p}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const star = (x, y, r, fill, stroke) => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; p.push(pt(x + Math.cos(a) * rr, y + Math.sin(a) * rr)); } return `<path d="M${p.join(' L')}Z" fill="${fill}" ${stroke ? `stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"` : ''}/>`; };
const heart = (x, y, r, fill, stroke) => `<path d="M${pt(x, y + r * 0.9)} C${pt(x - r * 1.5, y - r * 0.1)} ${pt(x - r * 0.8, y - r * 1.2)} ${pt(x, y - r * 0.4)} C${pt(x + r * 0.8, y - r * 1.2)} ${pt(x + r * 1.5, y - r * 0.1)} ${pt(x, y + r * 0.9)}Z" fill="${fill}" ${stroke ? `stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"` : ''}/>`;

// ---------------- head ----------------
function head(d, id, sp, G, face) {
  const { hy, hrx, hry, H, es, c, stage } = G;
  const main = c(sp.main), belly = c(sp.belly);
  const adult = stage === 'adult';
  const out = { ey: hy + hry * 0.06, ex: hrx * 0.4, erx: H * 0.17 * es, ery: H * 0.2 * es };

  // --- behind the head ---
  if (sp.marks === 'mane') {
    const n = adult ? 16 : 12, R = adult ? 1.3 : 1.06, r = hrx * (adult ? 0.44 : 0.32);
    const mc = c(sp.mane);
    for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; d.add(shape(d, 'circle', { cx: CX + Math.cos(t) * hrx * R, cy: hy + hry * 0.1 + Math.sin(t) * hry * R, r }, mc, { grad: { cx: 0.5, cy: 0.4 } })); }
    d.add(flat('ellipse', { cx: CX, cy: hy + hry * 0.1, rx: hrx * R, ry: hry * R, fill: d.rg(mc) }));
    if (adult) for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2 + 0.2; d.add(flat('circle', { cx: CX + Math.cos(t) * hrx * R * 0.92, cy: hy + hry * 0.1 + Math.sin(t) * hry * R * 0.92, r: r * 0.55, fill: L(mc, 0.18), opacity: 0.7 })); }
  }
  if (sp.fluff) { // llama wool behind the head
    for (let i = 0; i < 9; i++) { const t = Math.PI + (i / 8) * Math.PI; d.add(shape(d, 'circle', { cx: CX + Math.cos(t) * hrx * 0.82, cy: hy - hry * 0.15 + Math.sin(t) * hry * 0.95, r: hrx * 0.3 }, main)); }
  }
  if (sp.ears === 'dragon') {
    const k = adult ? 1.5 : 1.15;
    for (const side of [-1, 1]) {
      // horns
      const bx = CX + side * hrx * 0.42, by = hy - hry * 0.78;
      d.add(shape(d, 'path', { d: `M${pt(bx - side * 12, by + 10)} Q${pt(bx + side * 6 * k, by - 30 * k)} ${pt(bx + side * 30 * k, by - 52 * k)} Q${pt(bx + side * 22 * k, by - 18 * k)} ${pt(bx + side * 18, by + 8)}Z` }, c(sp.horn)));
      // fin ears
      d.add(earPointy(d, G, sp, side, { a: 1.25, len: 1.45, w: 0.28, col: main, inner: c(sp.inner) }));
    }
  }
  if (sp.ears === 'bunny') {
    for (const side of [-1, 1]) {
      const x = CX + side * hrx * 0.34, y = hy - hry * 0.95, len = hry * (adult ? 1.25 : 1.15);
      const tilt = side * (adult ? 8 : face.earTilt ? 22 : 10);
      d.add(`<g transform="rotate(${tilt} ${f1(x)} ${f1(y + 10)})">${shape(d, 'ellipse', { cx: x, cy: y - len * 0.45, rx: hrx * 0.22, ry: len * 0.58 }, main)}${flat('ellipse', { cx: x, cy: y - len * 0.42, rx: hrx * 0.11, ry: len * 0.45, fill: d.rg(c(sp.inner)) })}</g>`);
    }
  }
  if (sp.ears === 'llama') for (const side of [-1, 1]) d.add(earPointy(d, G, sp, side, { a: 0.55, len: 1.62, w: 0.2, col: main, inner: c(sp.inner) }));
  if (sp.ears === 'owl') for (const side of [-1, 1]) d.add(earPointy(d, G, sp, side, { a: 0.62, len: adult ? 1.5 : 1.32, w: 0.26, col: c(sp.wingArms), inner: c(sp.main) }));
  if (sp.ears === 'pointy' && sp.earTip) {
    for (const side of [-1, 1]) {
      d.add(earPointy(d, G, sp, side, { a: 0.62, len: 1.55, w: 0.34, col: main, inner: c(sp.inner) }));
      const A = side * 0.62, tip = [CX + Math.sin(A + side * 0.08) * hrx * 1.55, hy - Math.cos(A + side * 0.08) * hry * 1.55];
      d.add(`<path d="M${pt(tip[0] - 13, tip[1] + 22)} L${pt(...tip)} L${pt(tip[0] + 13, tip[1] + 22)} Q${pt(tip[0], tip[1] + 28)} ${pt(tip[0] - 13, tip[1] + 22)}Z" fill="${c(sp.earTip)}" stroke="${D(c(sp.earTip), 0.4)}" stroke-width="2.5" stroke-linejoin="round" transform="rotate(${side * 20} ${f1(tip[0])} ${f1(tip[1])})"/>`);
    }
  } else if (sp.ears === 'pointy' && sp.muzzle === 'horse') for (const side of [-1, 1]) d.add(earPointy(d, G, sp, side, { a: 0.7, len: 1.35, w: 0.24, col: main, inner: c(sp.inner) }));
  else d.add(ears(d, G, sp, false));
  if (sp.tail === 'rainbow') { // unicorn mane flowing behind
    sp.rainbow.forEach((col, i) => d.add(tube(d, `M${pt(CX + hrx * 0.3, hy - hry * 0.9)} C${pt(CX + hrx * (1.0 + i * 0.06), hy - hry * (0.7 - i * 0.12))} ${pt(CX + hrx * (1.25 + i * 0.05), hy + hry * (0.2 + i * 0.15))} ${pt(CX + hrx * (0.95 + i * 0.08), hy + hry * (0.9 + i * 0.12))}`, hrx * 0.2, c(col), { line: i === 0 })));
  }
  if (face.hood) d.add(shape(d, 'path', { d: `M${pt(CX - hrx * 1.18, hy + hry * 0.9)} C${pt(CX - hrx * 1.35, hy - hry * 0.4)} ${pt(CX - hrx * 0.9, hy - hry * 1.25)} ${pt(CX, hy - hry * 1.2)} C${pt(CX + hrx * 0.9, hy - hry * 1.25)} ${pt(CX + hrx * 1.35, hy - hry * 0.4)} ${pt(CX + hrx * 1.18, hy + hry * 0.9)}Z` }, face.hood));

  // --- head shape ---
  let hp;
  if (sp.head === 'hamster') hp = `M${pt(CX, hy - hry)} C${pt(CX + hrx * 0.7, hy - hry)} ${pt(CX + hrx, hy - hry * 0.4)} ${pt(CX + hrx, hy + hry * 0.15)} C${pt(CX + hrx, hy + hry * 0.75)} ${pt(CX + hrx * 0.6, hy + hry)} ${pt(CX, hy + hry)} C${pt(CX - hrx * 0.6, hy + hry)} ${pt(CX - hrx, hy + hry * 0.75)} ${pt(CX - hrx, hy + hry * 0.15)} C${pt(CX - hrx, hy - hry * 0.4)} ${pt(CX - hrx * 0.7, hy - hry)} ${pt(CX, hy - hry)}Z`;
  else {
    const jaw = adult && !['frog', 'whale', 'chick', 'penguin', 'owl'].includes(id) && sp.head !== 'frog' ? 0.66 : 0.58; // a stronger jaw for the hero
    hp = `M${pt(CX, hy - hry)} C${pt(CX + hrx * 0.62, hy - hry)} ${pt(CX + hrx, hy - hry * 0.55)} ${pt(CX + hrx, hy + hry * 0.02)} C${pt(CX + hrx, hy + hry * 0.62)} ${pt(CX + hrx * jaw, hy + hry)} ${pt(CX, hy + hry)} C${pt(CX - hrx * jaw, hy + hry)} ${pt(CX - hrx, hy + hry * 0.62)} ${pt(CX - hrx, hy + hry * 0.02)} C${pt(CX - hrx, hy - hry * 0.55)} ${pt(CX - hrx * 0.62, hy - hry)} ${pt(CX, hy - hry)}Z`;
  }
  d.add(shape(d, 'path', { d: hp }, main, { grad: { cx: 0.36, cy: 0.26, r: 0.85 } }));
  const hc = d.clip(`<path d="${hp}"/>`);
  const inHead = (s) => d.add(`<g clip-path="${hc}">${s}</g>`);

  // --- marks ---
  if (sp.body === 'hamster' || sp.cheeks) inHead(flat('ellipse', { cx: CX, cy: hy + hry * (sp.cheeks ? 0.78 : 0.62), rx: hrx * (sp.cheeks ? 0.9 : 0.95), ry: hry * (sp.cheeks ? 0.55 : 0.62), fill: d.rg(belly, { hl: 0.4, sh: 0.08 }) }));
  if (sp.marks === 'tiger' || sp.marks === 'tabby') {
    const col = c(sp.dark), op = sp.marks === 'tabby' ? 0.75 : 1, m = [];
    for (const dx of [-0.22, 0, 0.22]) { const x = CX + dx * hrx, y0 = hy - hry, len = hry * (dx === 0 ? 0.42 : 0.3); m.push(`<path d="M${pt(x - 7, y0)} Q${pt(x - 3, y0 + len * 0.7)} ${pt(x, y0 + len)} Q${pt(x + 3, y0 + len * 0.7)} ${pt(x + 7, y0)}Z" fill="${col}" opacity="${op}"/>`); }
    for (const side of [-1, 1]) for (const dy of [0.05, 0.3]) { const x = CX + side * hrx, y = hy + dy * hry; m.push(`<path d="M${pt(x, y - 7)} Q${pt(x - side * hrx * 0.2, y - 1)} ${pt(x - side * hrx * 0.3, y + 1)} Q${pt(x - side * hrx * 0.2, y + 4)} ${pt(x, y + 7)}Z" fill="${col}" opacity="${op}"/>`); }
    inHead(m.join(''));
  }
  if (sp.marks === 'cow') inHead(flat('ellipse', { ...ell(CX + hrx * 0.72, hy - hry * 0.62, hrx * 0.42, hry * 0.36, 25), fill: d.rg(c(sp.dark)) }));
  if (sp.marks === 'frogspots') inHead(flat('circle', { cx: CX + hrx * 0.6, cy: hy - hry * 0.15, r: hrx * 0.1, fill: c(sp.dark), opacity: 0.8 }) + flat('ellipse', { cx: CX, cy: hy + hry * 0.6, rx: hrx * 0.7, ry: hry * 0.36, fill: belly, opacity: 0.6, filter: 'url(#blur6)' }));
  if (id === 'dog') inHead(flat('ellipse', { ...ell(CX + hrx * 0.42, hy - hry * 0.05, hrx * 0.32, hry * 0.36, -15), fill: d.rg(c(sp.ear)), opacity: 0.85 }));
  if (id === 'whale' || id === 'turtle') inHead(flat('ellipse', { cx: CX, cy: hy + hry * 0.85, rx: hrx * 0.85, ry: hry * 0.42, fill: d.rg(belly, { hl: 0.3, sh: 0.06 }) }));
  if (sp.mask === 'penguin') {
    const w = c(sp.belly);
    d.add(flat('circle', { cx: CX - hrx * 0.34, cy: hy + hry * 0.05, r: hrx * 0.4, fill: d.rg(w, { hl: 0.2, sh: 0.06 }) }), flat('circle', { cx: CX + hrx * 0.34, cy: hy + hry * 0.05, r: hrx * 0.4, fill: d.rg(w, { hl: 0.2, sh: 0.06 }) }), flat('ellipse', { cx: CX, cy: hy + hry * 0.45, rx: hrx * 0.6, ry: hry * 0.42, fill: d.rg(w, { hl: 0.2, sh: 0.06 }) }));
  }
  if (sp.disc) for (const side of [-1, 1]) d.add(flat('circle', { cx: CX + side * hrx * 0.38, cy: hy + hry * 0.05, r: hrx * 0.42, fill: d.rg(c(sp.disc), { hl: 0.3, sh: 0.08 }) }));
  if (sp.muzzle === 'monkey') { const fc = belly; d.add(flat('circle', { cx: CX - hrx * 0.3, cy: hy - hry * 0.02, r: hrx * 0.34, fill: d.rg(fc, { hl: 0.3, sh: 0.06 }) }), flat('circle', { cx: CX + hrx * 0.3, cy: hy - hry * 0.02, r: hrx * 0.34, fill: d.rg(fc, { hl: 0.3, sh: 0.06 }) }), flat('ellipse', { cx: CX, cy: hy + hry * 0.4, rx: hrx * 0.55, ry: hry * 0.42, fill: d.rg(fc, { hl: 0.3, sh: 0.06 }) })); }
  if (sp.marks === 'panda') for (const side of [-1, 1]) d.add(flat('ellipse', { ...ell(CX + side * hrx * 0.38, hy + hry * 0.1, hrx * 0.25, hry * 0.31, side * -32), fill: d.rg(c(sp.dark)) }));
  if (sp.tail === 'rainbow') { // forelock
    sp.rainbow.slice(0, 3).forEach((col, i) => d.add(shape(d, 'path', { d: `M${pt(CX - hrx * (0.2 - i * 0.25), hy - hry * 1.02)} q${f1(-hrx * 0.35)},${f1(hry * 0.1)} ${f1(-hrx * 0.42)},${f1(hry * 0.48)} q${f1(hrx * 0.28)},${f1(-hry * 0.12)} ${f1(hrx * 0.5)},${f1(-hry * 0.46)}Z` }, c(col), { sw: 2.5 })));
  }

  // --- eyes ---
  let { ey, ex, erx, ery } = out;
  if (sp.head === 'frog') { ey = hy - hry * 0.62; ex = hrx * 0.48; erx *= 1.05; ery *= 1.05; }
  if (sp.muzzle === 'trunk') { ey = hy - hry * 0.02; ex = hrx * 0.42; }
  if (sp.marks === 'panda') { ey = hy + hry * 0.08; ex = hrx * 0.38; erx *= 0.9; ery *= 0.9; }
  if (sp.disc || sp.mask) { ey = hy + hry * 0.04; ex = hrx * 0.38; }
  Object.assign(out, { ey, ex, erx, ery });
  const lidCol = sp.marks === 'panda' ? c(sp.dark) : c(sp.lid || (sp.disc || main));
  const browCol = sp.marks === 'panda' || id === 'penguin' ? '#2A2436' : D(main === '#FFFFFF' ? '#B8A8C8' : main, 0.55);
  for (const side of [-1, 1]) {
    const x = CX + side * ex;
    const mode = face.eyes === 'wink' ? (side === 1 ? 'closed' : 'normal') : face.eyes;
    if (mode === 'shades') continue;
    if (mode === 'closed') { d.add(line(`M${pt(x - erx * 1.05, ey + ery * 0.15)} Q${pt(x, ey - ery * 0.95)} ${pt(x + erx * 1.05, ey + ery * 0.15)}`, '#2A1C30', 5.5)); continue; }
    d.add(eye(d, x, ey, erx, ery, sp.iris));
    if (mode === 'half' || mode === 'brave') {
      const cl = d.clip(`<ellipse cx="${f1(x)}" cy="${f1(ey)}" rx="${f1(erx + 1)}" ry="${f1(ery + 1)}"/>`);
      // half: a level lid (cool, relaxed). brave: a lid sloping down to the inside (determined but friendly)
      const yo = mode === 'half' ? ey - ery * 0.12 : ey - ery * 0.55, yi = mode === 'half' ? ey - ery * 0.12 : ey - ery * 0.22;
      const xo = x + side * erx * 1.1, xi = x - side * erx * 1.1;
      d.add(`<g clip-path="${cl}"><path d="M${pt(xo, ey - ery * 1.3)} L${pt(xo, yo)} Q${pt(x, (yo + yi) / 2 - ery * 0.1)} ${pt(xi, yi)} L${pt(xi, ey - ery * 1.3)}Z" fill="${d.rg(lidCol, { hl: 0.15, sh: 0.15 })}"/></g>`);
      d.add(line(`M${pt(xo + side * 2, yo)} Q${pt(x, (yo + yi) / 2 - ery * 0.1)} ${pt(xi - side * 1, yi)}`, '#2A1C30', 3.6));
    }
    if (mode === 'half' && side === -1) d.add(line(`M${pt(x - erx * 1.0, ey - ery * 1.15)} Q${pt(x, ey - ery * 1.75)} ${pt(x + erx * 1.0, ey - ery * 1.3)}`, browCol, 4.5));
    if (face.brows) {
      const bx0 = x + side * erx * 1.15, bx1 = x - side * erx * 0.95, by0 = ey - ery * 1.5, by1 = ey - ery * 1.12;
      d.add(`<path d="M${pt(bx0, by0 + 2)} Q${pt((bx0 + bx1) / 2, by0 - 5)} ${pt(bx1, by1)} Q${pt((bx0 + bx1) / 2, by0 + 4)} ${pt(bx0, by0 + 2)}Z" fill="${browCol}" stroke="${browCol}" stroke-width="5" stroke-linejoin="round"/>`);
    }
  }
  if (sp.head === 'frog') for (const side of [-1, 1]) d.add(gloss(CX + side * hrx * 0.48 - 8, hy - hry * 0.88, 10, 5, 0.5));
  // blush
  for (const side of [-1, 1]) d.add(flat('ellipse', { cx: CX + side * hrx * (sp.head === 'frog' ? 0.7 : 0.64), cy: sp.head === 'frog' ? hy + hry * 0.15 : hy + hry * 0.36, rx: hrx * 0.16, ry: hry * 0.09, fill: '#FF7FA0', opacity: adult ? 0.3 : 0.42, filter: 'url(#blur3)' }));

  // --- nose + mouth ---
  const m = hrx * 0.13;
  const M = (x, y, mm, o = {}) => {
    if (face.mouth === 'smirk') return line(`M${pt(x - mm * 1.05, y + mm * 0.3)} Q${pt(x + mm * 0.15, y + mm * 1.15)} ${pt(x + mm * 1.3, y - mm * 0.3)}`, '#4A1A2E', 3.8) + line(`M${pt(x + mm * 1.15, y - mm * 0.55)} q${f1(mm * 0.35)},${f1(mm * 0.15)} ${f1(mm * 0.3)},${f1(mm * 0.5)}`, '#4A1A2E', 2.6);
    if (face.mouth === 'grin') return grin(d, x, y, mm * 1.05, (o.wide || 1) * 1.3, face.fang);
    return mouth(d, x, y, mm, o);
  };
  const muz = sp.muzzle;
  if (['snout', 'cat', 'panda', 'hamster', 'dragon'].includes(muz)) {
    const mc = muz === 'panda' || muz === 'cat' ? belly : muz === 'dragon' ? L(main, 0.25) : L(belly, 0.2);
    const k = muz === 'cat' ? 0.8 : muz === 'hamster' ? 1.25 : muz === 'dragon' ? 1.15 : 1;
    if (muz !== 'hamster') for (const side of [-1, 1]) d.add(flat('ellipse', { cx: CX + side * hrx * 0.16 * k, cy: hy + hry * 0.44, rx: hrx * 0.22 * k, ry: hry * 0.19 * k, fill: d.rg(mc, { hl: 0.4, sh: 0.06 }) }));
    const ny = hy + hry * (muz === 'hamster' ? 0.28 : 0.3), nw = hrx * (muz === 'cat' || muz === 'hamster' ? 0.07 : 0.11);
    if (muz === 'dragon') for (const side of [-1, 1]) d.add(flat('ellipse', { cx: CX + side * hrx * 0.1, cy: ny, rx: 3.5, ry: 2.6, fill: c(sp.nose) }));
    else d.add(shape(d, 'path', { d: `M${pt(CX - nw, ny - nw * 0.55)} Q${pt(CX, ny - nw * 0.85)} ${pt(CX + nw, ny - nw * 0.55)} Q${pt(CX + nw * 0.9, ny + nw * 0.35)} ${pt(CX, ny + nw * 0.75)} Q${pt(CX - nw * 0.9, ny + nw * 0.35)} ${pt(CX - nw, ny - nw * 0.55)}Z` }, c(sp.nose), { sw: 2 }), gloss(CX - nw * 0.3, ny - nw * 0.3, nw * 0.35, nw * 0.2, 0.8));
    d.add(M(CX, ny + nw * 0.95 + 2, m * (muz === 'cat' ? 0.85 : 1)));
    if (sp.whiskers) for (const side of [-1, 1]) for (const dy of [-5, 4]) d.add(line(`M${pt(CX + side * hrx * 0.42, hy + hry * 0.42 + dy)} Q${pt(CX + side * hrx * 0.62, hy + hry * 0.38 + dy * 1.3)} ${pt(CX + side * hrx * 0.78, hy + hry * 0.4 + dy * 2)}`, D(main, 0.45), 2, 'opacity="0.7"'));
  }
  if (muz === 'monkey') { const ny = hy + hry * 0.3; for (const side of [-1, 1]) d.add(flat('ellipse', { cx: CX + side * 5, cy: ny, rx: 3.2, ry: 2.4, fill: c(sp.nose) })); d.add(M(CX, ny + 8, m * 1.15, { wide: 1.3 })); }
  if (muz === 'pig' || muz === 'cow' || muz === 'horse') {
    const big = muz !== 'pig';
    const lm = id === 'llama';
    const sy = hy + hry * (big ? (lm ? 0.5 : 0.52) : 0.36), srx = hrx * (big ? (lm ? 0.36 : 0.5) : 0.3), sry = hry * (big ? (lm ? 0.28 : 0.3) : 0.2);
    const sc = lm ? L(c(sp.belly), 0.3) : muz === 'horse' ? L(c(sp.nose), 0.45) : c(sp.nose);
    d.add(shape(d, 'ellipse', { cx: CX, cy: sy, rx: srx, ry: sry }, sc, { sw: 2.5, grad: { hl: 0.35 } }), gloss(CX - srx * 0.35, sy - sry * 0.45, srx * 0.35, sry * 0.2, 0.6));
    for (const side of [-1, 1]) d.add(flat('ellipse', { cx: CX + side * srx * 0.38, cy: sy - (big ? sry * 0.28 : 0), rx: srx * 0.12, ry: sry * 0.2, fill: D(sc, 0.5) }));
    if (big) d.add(M(CX, sy + sry * 0.22, m * 0.85, { wide: 1.3 }));
    else d.add(M(CX, sy + sry + 5, m * 0.9));
  }
  if (muz === 'koala') { const ny = hy + hry * 0.3; d.add(shape(d, 'ellipse', { cx: CX, cy: ny, rx: hrx * 0.17, ry: hry * 0.25 }, c(sp.nose), { sw: 2 }), gloss(CX - hrx * 0.06, ny - hry * 0.12, hrx * 0.06, hry * 0.07, 0.6)); d.add(M(CX, ny + hry * 0.27, m * 0.75)); }
  if (muz === 'none') d.add(M(CX, hy + hry * (sp.head === 'frog' ? 0.28 : 0.4), m * 1.15, { wide: 1.7 }));
  if (muz === 'beak' || muz === 'owl') {
    const by2 = hy + hry * (muz === 'owl' ? 0.3 : 0.34), bw2 = hrx * (muz === 'owl' ? 0.14 : 0.2), bc = c(sp.beak);
    if (muz === 'owl') {
      d.add(shape(d, 'path', { d: `M${pt(CX - bw2, by2 - 4)} Q${pt(CX, by2 - 10)} ${pt(CX + bw2, by2 - 4)} Q${pt(CX + 2, by2 + bw2 * 1.6)} ${pt(CX, by2 + bw2 * 1.8)} Q${pt(CX - 2, by2 + bw2 * 1.6)} ${pt(CX - bw2, by2 - 4)}Z` }, bc, { sw: 2.2 }));
      d.add(face.mouth === 'smirk' ? line(`M${pt(CX + bw2 * 0.6, by2 + bw2 * 1.1)} q${f1(bw2)},${f1(2)} ${f1(bw2 * 1.6)},${f1(-bw2 * 0.6)}`, '#4A1A2E', 3) : '');
    } else {
      const open = face.mouth === 'grin' ? 1.3 : 0.7;
      d.add(shape(d, 'path', { d: `M${pt(CX - bw2, by2 + 4)} Q${pt(CX, by2 + bw2 * open)} ${pt(CX + bw2, by2 + 4)}Z` }, '#E2503A', { sw: 2.2 }));
      d.add(shape(d, 'path', { d: `M${pt(CX - bw2 * 0.85, by2 + 6)} Q${pt(CX, by2 + bw2 * (open + 0.1))} ${pt(CX + bw2 * 0.85, by2 + 6)} Q${pt(CX, by2 + bw2 * 0.6)} ${pt(CX - bw2 * 0.85, by2 + 6)}Z` }, bc, { sw: 2.2 }));
      d.add(shape(d, 'path', { d: `M${pt(CX - bw2 * 1.1, by2 + 4)} Q${pt(CX, by2 - bw2 * 0.9)} ${pt(CX + bw2 * 1.1, by2 + 4)} Q${pt(CX + bw2 * 0.3, by2 + bw2 * (face.mouth === 'smirk' ? 0.55 : 0.35))} ${pt(CX - bw2 * 1.1, by2 + 4)}Z` }, bc, { sw: 2.2 }));
    }
    if (id === 'chick') {
      if (adult) d.add(shape(d, 'path', { d: `M${pt(CX - 22, hy - hry + 8)} Q${pt(CX - 34, hy - hry - 18)} ${pt(CX - 16, hy - hry - 22)} Q${pt(CX - 10, hy - hry - 46)} ${pt(CX + 6, hy - hry - 34)} Q${pt(CX + 18, hy - hry - 50)} ${pt(CX + 26, hy - hry - 24)} Q${pt(CX + 40, hy - hry - 14)} ${pt(CX + 22, hy - hry + 8)}Z` }, '#FF5A5A'));
      else d.add(shape(d, 'path', { d: `M${pt(CX - 8, hy - hry + 6)} Q${pt(CX - 30, hy - hry - 20)} ${pt(CX - 10, hy - hry - 30)} Q${pt(CX - 4, hy - hry - 12)} ${pt(CX + 2, hy - hry - 10)} Q${pt(CX + 12, hy - hry - 34)} ${pt(CX + 32, hy - hry - 22)} Q${pt(CX + 14, hy - hry - 4)} ${pt(CX + 10, hy - hry + 6)}Z` }, main));
    }
  }
  if (muz === 'trunk') {
    const ty = hy + hry * 0.22, tw = hrx * 0.27;
    d.add(M(CX - hrx * 0.3, hy + hry * 0.58, m * 0.8));
    if (adult) for (const side of [-1, 1]) d.add(shape(d, 'path', { d: `M${pt(CX + side * hrx * 0.42, hy + hry * 0.6)} Q${pt(CX + side * hrx * 0.5, hy + hry * 1.1)} ${pt(CX + side * hrx * 0.25, hy + hry * 1.25)} Q${pt(CX + side * hrx * 0.32, hy + hry * 0.95)} ${pt(CX + side * hrx * 0.26, hy + hry * 0.7)}Z` }, '#FFF8EA'));
    const p = `M${pt(CX, ty)} C${pt(CX - 2, ty + hry * 0.45)} ${pt(CX + 2, ty + hry * 0.75)} ${pt(CX + hrx * 0.22, ty + hry * 0.8)} C${pt(CX + hrx * 0.4, ty + hry * 0.82)} ${pt(CX + hrx * 0.5, ty + hry * 0.65)} ${pt(CX + hrx * 0.5, ty + hry * 0.5)}`;
    d.add(tube(d, p, tw, main));
    d.add(flat('ellipse', { cx: CX + hrx * 0.5, cy: ty + hry * 0.5, rx: tw * 0.48, ry: tw * 0.3, fill: D(main, 0.18) }));
  }
  if (sp.tuft) d.add(shape(d, 'path', { d: `M${pt(CX - 14, hy - hry + 4)} Q${pt(CX - 16, hy - hry - 20)} ${pt(CX + 2, hy - hry - 24)} Q${pt(CX - 2, hy - hry - 10)} ${pt(CX + 18, hy - hry - 12)} Q${pt(CX + 12, hy - hry)} ${pt(CX + 14, hy - hry + 4)}Z` }, main));
  if (sp.fluff) for (let i = 0; i < 5; i++) d.add(shape(d, 'circle', { cx: CX + (i - 2) * hrx * 0.2, cy: hy - hry * (0.95 - Math.abs(i - 2) * 0.06), r: hrx * 0.17 }, L(main, 0.2), { sw: 2.5 }));
  if (sp.ears === 'dragon') for (const k of [-1, 0, 1]) d.add(shape(d, 'path', { d: `M${pt(CX + k * 14 - 8, hy - hry + 6)} L${pt(CX + k * 14, hy - hry - (k ? 12 : 18) * (adult ? 1.4 : 1))} L${pt(CX + k * 14 + 8, hy - hry + 6)}Z` }, c(sp.wing), { sw: 2.5 }));
  if (sp.unicornHorn) {
    if (adult) d.add(flat('circle', { cx: CX, cy: hy - hry * 1.35, r: hrx * 0.75, fill: d.rg('#FFF3B0', { hl: 0.5, sh: 0, cx: 0.5, cy: 0.5, r: 0.5 }), opacity: 0.55, filter: 'url(#blur10)' }));
    const hb = hy - hry * 0.82, hh = hry * (adult ? 1.0 : 0.7);
    d.add(shape(d, 'path', { d: `M${pt(CX - 11, hb)} L${pt(CX, hb - hh)} L${pt(CX + 11, hb)}Q${pt(CX, hb + 6)} ${pt(CX - 11, hb)}Z` }, c(sp.horn)));
    for (let i = 1; i < 4; i++) d.add(line(`M${pt(CX - 11 * (1 - i / 4), hb - hh * i / 4 + 2)} l${f1(22 * (1 - i / 4))},-6`, D(c(sp.horn), 0.35), 2));
    if (adult) d.add(`<path d="M${pt(CX, hb - hh - 10)} l3,7 l7,3 l-7,3 l-3,7 l-3,-7 l-7,-3 l7,-3Z" fill="#fff"/>`);
  }
  d.add(ears(d, G, sp, true));
  d.add(gloss(CX - hrx * 0.42, hy - hry * 0.55, hrx * 0.28, hry * 0.13, 0.45, -25));
  return out;
}

function grin(d, x, y, m, wide, fang) {
  const mw = m * wide;
  const p = `M${pt(x - mw, y)} Q${pt(x, y + m * 0.25)} ${pt(x + mw, y)} Q${pt(x + mw * 0.9, y + m * 1.7)} ${pt(x, y + m * 1.75)} Q${pt(x - mw * 0.9, y + m * 1.7)} ${pt(x - mw, y)}Z`;
  const c = d.clip(`<path d="${p}"/>`);
  return `<path d="${p}" fill="#7A2340"/><g clip-path="${c}"><rect x="${f1(x - mw)}" y="${f1(y - 4)}" width="${f1(mw * 2)}" height="${f1(m * 0.62)}" fill="#fff"/><ellipse cx="${f1(x)}" cy="${f1(y + m * 1.55)}" rx="${f1(mw * 0.55)}" ry="${f1(m * 0.45)}" fill="#FF8FA6"/></g>${fang ? `<path d="M${pt(x + mw * 0.42, y + m * 0.3)} l${f1(m * 0.22)},${f1(m * 0.55)} l${f1(m * 0.22)},${f1(-m * 0.5)}Z" fill="#fff" stroke="#4A1A2E" stroke-width="1.6" stroke-linejoin="round"/>` : ''}<path d="${p}" fill="none" stroke="#4A1A2E" stroke-width="2.8" stroke-linejoin="round"/>`;
}

// ---------------- head gear ----------------
function headGear(d, kind, G, E, col, opts = {}) {
  const { hy, hrx, hry } = G;
  const top = hy - hry;
  switch (kind) {
    case 'shades': {
      const lw = E.erx * 1.75, lh = E.ery * 1.25, y = E.ey;
      const lens = (x) => opts.heart
        ? `M${pt(x, y + lh * 0.95)} C${pt(x - lw * 1.3, y)} ${pt(x - lw * 0.8, y - lh * 1.1)} ${pt(x, y - lh * 0.35)} C${pt(x + lw * 0.8, y - lh * 1.1)} ${pt(x + lw * 1.3, y)} ${pt(x, y + lh * 0.95)}Z`
        : `M${pt(x - lw, y - lh * 0.7)} Q${pt(x, y - lh * 0.95)} ${pt(x + lw, y - lh * 0.7)} Q${pt(x + lw * 1.05, y + lh * 0.5)} ${pt(x + lw * 0.5, y + lh * 0.8)} Q${pt(x, y + lh * 0.95)} ${pt(x - lw * 0.6, y + lh * 0.7)} Q${pt(x - lw * 1.05, y + lh * 0.3)} ${pt(x - lw, y - lh * 0.7)}Z`;
      const s = [line(`M${pt(CX - E.ex - lw, y - lh * 0.4)} L${pt(CX - hrx * 0.98, y - lh * 0.7)} M${pt(CX + E.ex + lw, y - lh * 0.4)} L${pt(CX + hrx * 0.98, y - lh * 0.7)}`, D(col, 0.3), 5)];
      s.push(line(`M${pt(CX - E.ex + lw * 0.7, y - lh * 0.55)} Q${pt(CX, y - lh * 0.9)} ${pt(CX + E.ex - lw * 0.7, y - lh * 0.55)}`, D(col, 0.3), 5));
      for (const side of [-1, 1]) {
        const x = CX + side * E.ex;
        s.push(`<path d="${lens(x)}" fill="${d.lg([[0, L(col, 0.25)], [1, col]])}" stroke="${D(col, 0.5)}" stroke-width="3.5" stroke-linejoin="round"/>`);
        s.push(`<path d="M${pt(x - lw * 0.55, y - lh * 0.25)} L${pt(x - lw * 0.15, y - lh * 0.6)}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.75"/><path d="M${pt(x - lw * 0.5, y + lh * 0.15)} L${pt(x - lw * 0.3, y - lh * 0.05)}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.6"/>`);
      }
      return s.join('');
    }
    case 'cap': {
      const w = hrx * 0.86, y0 = top + hry * 0.5;
      const dome = `M${pt(CX - w, y0)} C${pt(CX - w, top - hry * 0.22)} ${pt(CX + w, top - hry * 0.22)} ${pt(CX + w, y0)} Q${pt(CX, y0 + hry * 0.1)} ${pt(CX - w, y0)}Z`;
      return [
        shape(d, 'path', { d: `M${pt(CX + w * 0.35, top + hry * 0.05)} Q${pt(CX + w * 1.25, top - hry * 0.35)} ${pt(CX + w * 1.45, top - hry * 0.05)} Q${pt(CX + w * 1.1, top + hry * 0.25)} ${pt(CX + w * 0.55, top + hry * 0.25)}Z` }, D(col, 0.15)), // brim to the back
        shape(d, 'path', { d: dome }, col),
        `<path d="M${pt(CX - w * 0.32, y0 + 1)} Q${pt(CX, y0 - hry * 0.3)} ${pt(CX + w * 0.32, y0 + 1)}" fill="${L(col, 0.85)}" stroke="${D(col, 0.5)}" stroke-width="2.5"/>`,
        line(`M${pt(CX - w * 0.32, y0 - hry * 0.08)} L${pt(CX + w * 0.32, y0 - hry * 0.08)}`, D(col, 0.3), 3),
        shape(d, 'circle', { cx: CX, cy: top - hry * 0.06, r: 6 }, L(col, 0.3), { sw: 2 }),
        line(`M${pt(CX - w * 0.6, y0 - hry * 0.4)} Q${pt(CX, top - hry * 0.18)} ${pt(CX + w * 0.6, y0 - hry * 0.4)}`, L(col, 0.35), 3, 'opacity="0.7"'),
        gloss(CX - w * 0.45, top + hry * 0.02, w * 0.22, hry * 0.08, 0.5, -20),
      ].join('');
    }
    case 'phones': {
      const y = hy + hry * 0.05;
      return [
        tube(d, `M${pt(CX - hrx * 0.98, y - hry * 0.2)} C${pt(CX - hrx * 1.05, top - hry * 0.45)} ${pt(CX + hrx * 1.05, top - hry * 0.45)} ${pt(CX + hrx * 0.98, y - hry * 0.2)}`, 11, col),
        ...[-1, 1].map((side) => shape(d, 'ellipse', { cx: CX + side * hrx * 1.0, cy: y, rx: hrx * 0.2, ry: hry * 0.32 }, col) + shape(d, 'ellipse', { cx: CX + side * hrx * 1.06, cy: y, rx: hrx * 0.12, ry: hry * 0.24 }, '#3A3450', { sw: 2 }) + flat('circle', { cx: CX + side * hrx * 1.06, cy: y, r: hrx * 0.05, fill: L(col, 0.4) })),
      ].join('');
    }
    case 'bandana': case 'headband': case 'sweatband': {
      const y1 = hy - hry * 0.62, y2 = hy - hry * 0.36;
      const hc = d.clip(`<rect x="${CX - hrx - 10}" y="${f1(y1)}" width="${f1(hrx * 2 + 20)}" height="${f1(y2 - y1)}"/>`);
      const band = `<g clip-path="${hc}"><path d="${G.headPath}" fill="${d.rg(col, { cx: 0.4, cy: 0.3 })}" stroke="${D(col, 0.5)}" stroke-width="3"/></g>${line(`M${pt(CX - hrx * 0.98, y1)} Q${pt(CX, y1 - 6)} ${pt(CX + hrx * 0.98, y1)} M${pt(CX - hrx * 0.99, y2)} Q${pt(CX, y2 - 4)} ${pt(CX + hrx * 0.99, y2)}`, D(col, 0.5), 3)}`;
      const extra = [];
      if (kind === 'sweatband') extra.push(line(`M${pt(CX - hrx * 0.95, (y1 + y2) / 2)} Q${pt(CX, (y1 + y2) / 2 - 5)} ${pt(CX + hrx * 0.95, (y1 + y2) / 2)}`, '#fff', 5, 'opacity="0.9"'));
      else {
        const kx = CX + hrx * 0.95, ky = (y1 + y2) / 2;
        extra.push(shape(d, 'path', { d: `M${pt(kx, ky)} Q${pt(kx + 30, ky + 10)} ${pt(kx + 44, ky + 38)} Q${pt(kx + 28, ky + 30)} ${pt(kx + 14, ky + 34)}Z` }, col), shape(d, 'path', { d: `M${pt(kx, ky)} Q${pt(kx + 36, ky - 6)} ${pt(kx + 54, ky + 14)} Q${pt(kx + 36, ky + 12)} ${pt(kx + 20, ky + 18)}Z` }, D(col, 0.1)), shape(d, 'circle', { cx: kx, cy: ky, r: 9 }, col));
        if (kind === 'bandana') for (const x of [-0.5, 0, 0.5]) extra.push(flat('circle', { cx: CX + x * hrx, cy: (y1 + y2) / 2, r: 3.5, fill: '#fff', opacity: 0.9 }));
        if (kind === 'headband' && opts.emblem) extra.push(star(CX, (y1 + y2) / 2, 10, '#FFE066', D('#FFE066', 0.5)));
      }
      return band + extra.join('');
    }
    case 'crown': {
      const w = hrx * 0.62, yb = top + hry * 0.18, hh = hry * 0.62;
      const p = `M${pt(CX - w, yb)} L${pt(CX - w * 1.1, yb - hh)} L${pt(CX - w * 0.5, yb - hh * 0.5)} L${pt(CX, yb - hh * 1.15)} L${pt(CX + w * 0.5, yb - hh * 0.5)} L${pt(CX + w * 1.1, yb - hh)} L${pt(CX + w, yb)}Z`;
      return [shape(d, 'path', { d: p }, '#FFC93C'), shape(d, 'rect', { x: CX - w * 1.02, y: yb - 12, width: w * 2.04, height: 16, rx: 5 }, '#F5B52A'), ...[[-1.1, 1], [0, 1.15], [1.1, 1]].map(([k, j]) => shape(d, 'circle', { cx: CX + k * w, cy: yb - hh * j, r: 6 }, '#FFE27A', { sw: 2 })), shape(d, 'circle', { cx: CX, cy: yb - 4, r: 6 }, '#F2585E', { sw: 2 }), shape(d, 'circle', { cx: CX - w * 0.6, cy: yb - 4, r: 4.5 }, '#5AA9F0', { sw: 2 }), shape(d, 'circle', { cx: CX + w * 0.6, cy: yb - 4, r: 4.5 }, '#6FD08C', { sw: 2 }), gloss(CX - w * 0.6, yb - hh * 0.5, 4, 10, 0.7)].join('');
    }
    case 'helmet': {
      const w = hrx * 1.04, y0 = hy - hry * 0.3;
      const dome = `M${pt(CX - w, y0)} C${pt(CX - w, top - hry * 0.3)} ${pt(CX + w, top - hry * 0.3)} ${pt(CX + w, y0)} L${pt(CX + w * 0.8, y0 + 6)} Q${pt(CX, y0 - 8)} ${pt(CX - w * 0.8, y0 + 6)}Z`;
      return [shape(d, 'path', { d: `M${pt(CX - 12, top - hry * 0.1)} Q${pt(CX - 6, top - hry * 0.75)} ${pt(CX + 30, top - hry * 0.85)} Q${pt(CX + 16, top - hry * 0.4)} ${pt(CX + 12, top - hry * 0.05)}Z` }, '#E8434B'), shape(d, 'path', { d: dome }, col, { grad: { hl: 0.5, sh: 0.25 } }), shape(d, 'rect', { x: CX - 8, y: top - hry * 0.18, width: 16, height: y0 - top + hry * 0.18 - 4, rx: 6 }, D(col, 0.12), { sw: 2.5 }), star(CX, y0 - hry * 0.42, 9, '#fff', D(col, 0.4)), gloss(CX - w * 0.5, top + hry * 0.05, w * 0.18, hry * 0.12, 0.7, -30)].join('');
    }
    case 'goggles': { // pushed up on the forehead
      const y = hy - hry * 0.62;
      return [line(`M${pt(CX - hrx, y + 4)} Q${pt(CX, y - 8)} ${pt(CX + hrx, y + 4)}`, '#3A3450', 8), ...[-1, 1].map((side) => shape(d, 'circle', { cx: CX + side * hrx * 0.34, cy: y, r: hrx * 0.26 }, '#F5B52A') + flat('circle', { cx: CX + side * hrx * 0.34, cy: y, r: hrx * 0.18, fill: d.lg([[0, '#BFE9FF'], [1, '#4FA8E8']]) }) + gloss(CX + side * hrx * 0.34 - 5, y - 5, 4, 3, 0.9))].join('');
    }
    case 'bell': return ''; // cow bell sits on the collar (body)
  }
  return '';
}

// ---------------- body ----------------
function limb(d, a, b, c2, w, col) { return tube(d, `M${pt(...a)} L${pt(...b)} L${pt(...c2)}`, w, col); }

function handShape(d, sp, x, y, r, col, kind, side, G) {
  const s = [];
  if ((sp.body === 'bird' || sp.chickWing) && (kind === 'open' || kind === 'down')) { // feather tips
    for (const t of [-1, 0, 1]) s.push(shape(d, 'ellipse', ell(x + t * r * 0.45, y - (kind === 'up' ? r * 0.5 : -r * 0.2), r * 0.38, r * 0.9, t * 22 + (kind === 'up' ? 0 : 180)), col));
    return s.join('');
  }
  if (sp.body === 'whale') { s.push(shape(d, 'ellipse', ell(x, y, r * 1.25, r * 0.7, side * 30), col)); return s.join(''); }
  const hoof = sp.hoof ? G.c(sp.hoof) : null;
  s.push(shape(d, 'circle', { cx: x, cy: y, r }, col));
  if (kind === 'thumbs') {
    s.push(shape(d, 'rect', { x: x - r * 0.32, y: y - r * 1.75, width: r * 0.64, height: r * 1.2, rx: r * 0.32 }, col));
    for (const k of [0.15, 0.55]) s.push(line(`M${pt(x - side * r * 0.75, y - r * 0.2 + k * r)} L${pt(x + side * r * 0.4, y - r * 0.2 + k * r)}`, D(col, 0.4), 2.2));
  } else if (kind === 'open') {
    for (const t of [-1, 0, 1]) s.push(shape(d, 'circle', { cx: x + t * r * 0.55, cy: y - r * 0.85, r: r * 0.36 }, col, { sw: 2.5 }));
    s.push(flat('ellipse', { cx: x, cy: y + r * 0.1, rx: r * 0.45, ry: r * 0.35, fill: '#FFB3C6', opacity: sp.marks === 'panda' || col === G.c('#3D3A4E') ? 0 : 0.6 }));
  } else if (kind === 'fist') {
    for (const k of [-0.35, 0.05, 0.45]) s.push(line(`M${pt(x - r * 0.6, y + k * r)} q${f1(r * 0.25)},${f1(-r * 0.12)} ${f1(r * 0.5)},0`, D(col, 0.42), 2.2));
  }
  if (hoof && kind !== 'open') s.push(flat('path', { d: `M${pt(x - r * 0.95, y + r * 0.2)} Q${pt(x, y + r * 0.55)} ${pt(x + r * 0.95, y + r * 0.2)} Q${pt(x + r * 0.7, y + r * 1.0)} ${pt(x, y + r * 1.0)} Q${pt(x - r * 0.7, y + r * 1.0)} ${pt(x - r * 0.95, y + r * 0.2)}Z`, fill: d.rg(hoof), stroke: D(hoof, 0.45), 'stroke-width': 2.5 }));
  return s.join('');
}

function band(d, from, to, w, col) { // wristband on a forearm, near the hand
  const dx = to[0] - from[0], dy = to[1] - from[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
  const cx = to[0] - ux * w * 0.9, cy = to[1] - uy * w * 0.9;
  return tube(d, `M${pt(cx - ux * 7, cy - uy * 7)} L${pt(cx + ux * 7, cy + uy * 7)}`, w + 7, col, { cap: 'butt' });
}

function emblem(kind, x, y, r) {
  switch (kind) {
    case 'star': return star(x, y, r, '#FFE066', '#B8861E');
    case 'heart': case 'heartbig': return heart(x, y, r * 0.85, '#FF6FA8', '#B83A6A');
    case 'paw': return `<g fill="#FFE066" stroke="#B8861E" stroke-width="2">${`<ellipse cx="${x}" cy="${y + r * 0.25}" rx="${r * 0.5}" ry="${r * 0.4}"/>`}${[[-0.55, -0.3], [-0.2, -0.65], [0.2, -0.65], [0.55, -0.3]].map(([a, b]) => `<circle cx="${f1(x + a * r)}" cy="${f1(y + b * r)}" r="${f1(r * 0.2)}"/>`).join('')}</g>`;
    case 'bolt': return `<path d="M${pt(x + r * 0.2, y - r)} L${pt(x - r * 0.55, y + r * 0.1)} L${pt(x - r * 0.05, y + r * 0.1)} L${pt(x - r * 0.25, y + r)} L${pt(x + r * 0.55, y - r * 0.15)} L${pt(x + r * 0.05, y - r * 0.15)}Z" fill="#FFE066" stroke="#B8861E" stroke-width="2.5" stroke-linejoin="round"/>`;
    case 'flame': return `<path d="M${pt(x, y - r)} C${pt(x + r * 0.9, y - r * 0.2)} ${pt(x + r * 0.7, y + r)} ${pt(x, y + r)} C${pt(x - r * 0.7, y + r)} ${pt(x - r * 0.9, y)} ${pt(x - r * 0.3, y - r * 0.4)} C${pt(x - r * 0.2, y - r * 0.05)} ${pt(x + r * 0.1, y - r * 0.2)} ${pt(x, y - r)}Z" fill="#FF8A3D" stroke="#B8461E" stroke-width="2.5"/><path d="M${pt(x, y - r * 0.1)} C${pt(x + r * 0.45, y + r * 0.3)} ${pt(x + r * 0.3, y + r * 0.8)} ${pt(x, y + r * 0.8)} C${pt(x - r * 0.3, y + r * 0.8)} ${pt(x - r * 0.4, y + r * 0.3)} ${pt(x, y - r * 0.1)}Z" fill="#FFE066"/>`;
    case 'leaf': return `<path d="M${pt(x - r * 0.8, y + r * 0.7)} C${pt(x - r * 0.8, y - r * 0.6)} ${pt(x + r * 0.2, y - r)} ${pt(x + r * 0.9, y - r * 0.9)} C${pt(x + r * 0.9, y + r * 0.1)} ${pt(x + r * 0.1, y + r * 0.8)} ${pt(x - r * 0.8, y + r * 0.7)}Z" fill="#7CD08C" stroke="#2E7A4A" stroke-width="2.5"/><path d="M${pt(x - r * 0.7, y + r * 0.6)} L${pt(x + r * 0.6, y - r * 0.6)}" stroke="#2E7A4A" stroke-width="2"/>`;
    case 'moon': return `<path d="M${pt(x + r * 0.3, y - r * 0.9)} A${f1(r * 0.95)},${f1(r * 0.95)} 0 1 0 ${pt(x + r * 0.5, y + r * 0.8)} A${f1(r * 0.75)},${f1(r * 0.75)} 0 1 1 ${pt(x + r * 0.3, y - r * 0.9)}Z" fill="#FFE066" stroke="#B8861E" stroke-width="2.5"/>`;
    case 'wave': return `<path d="M${pt(x - r, y + r * 0.3)} Q${pt(x - r * 0.5, y - r * 0.6)} ${pt(x, y)} T${pt(x + r, y)} Q${pt(x + r * 0.6, y + r * 0.7)} ${pt(x - r, y + r * 0.3)}Z" fill="#7CC8FF" stroke="#2E6EA8" stroke-width="2.5"/>`;
  }
  return '';
}

export function evolve(id, stage) {
  const sp = { ...SPECIES[id] };
  if (id === 'chick') sp.chickWing = true;
  const adult = stage === 'adult';
  const Y = YOUNG[id], Gx = GROWN[id];
  const d = new Doc();
  const c = (col) => (adult ? deepen(col, col === sp.belly ? 0.35 : 1.1) : deepen(col, 0.35));
  const main = c(sp.main), belly = c(sp.belly), limbs = c(sp.limbs || sp.main);
  const bird = sp.body === 'bird' || id === 'chick';
  const whale = sp.body === 'whale';
  const ground = 380;

  // ---- proportions ----
  const P = adult
    ? { H: 57, hy: 84, y0: 138, sw: 76, yw: 240, ww: 46, yh: 266, hw: 54, ybot: 290, arm: 30, leg: 44, footX: 62, hipX: 32 }
    : { H: 62, hy: 98, y0: 160, sw: 43, yw: 230, ww: 35, yh: 270, hw: 43, ybot: 290, arm: 25, leg: 33, footX: 30, hipX: 21 };
  if (bird) Object.assign(P, adult ? { yw: 260, ww: 60, yh: 300, hw: 66, ybot: 336, hipX: 30, footX: 44 } : { yw: 245, ww: 44, yh: 300, hw: 48, ybot: 336, hipX: 20, footX: 26, sw: 44 });
  if (whale) Object.assign(P, adult ? { ww: 60, hw: 52 } : { ww: 42, hw: 36 });
  if (id === 'hamster' || id === 'pig' || id === 'panda' || id === 'koala') Object.assign(P, adult ? {} : { ww: 38, hw: 44 });
  let hrx = P.H * 1.1, hry = P.H * 0.94, hy = P.hy;
  if (sp.head === 'frog') { hrx = P.H * 1.28; hry = P.H * 0.8; hy += 8; }
  if (sp.head === 'hamster') { hrx = P.H * 1.16; }
  if (whale) { hrx = P.H * 1.22; hry = P.H * 1.0; }
  const G = { stage, H: P.H, hy, hrx, hry, c, es: adult ? 0.95 : 1.02 };
  const { y0, sw, yw, ww, yh, hw, ybot } = P;

  d.add(shadow(CX, ground + 2, adult ? 120 : 75, adult ? 14 : 10));

  // ---- cape (behind everything) ----
  if (adult && Gx.cape) {
    const cc = c(Gx.cape), hx = sw + 70, yb = ground - 22;
    const p = `M${pt(CX - sw * 0.85, y0 + 4)} C${pt(CX - sw * 1.2, y0 + 60)} ${pt(CX - hx, yb - 80)} ${pt(CX - hx - 8, yb)} Q${pt(CX - hx * 0.66, yb - 18)} ${pt(CX - hx * 0.5, yb + 6)} Q${pt(CX - hx * 0.18, yb - 16)} ${pt(CX, yb + 8)} Q${pt(CX + hx * 0.18, yb - 16)} ${pt(CX + hx * 0.5, yb + 6)} Q${pt(CX + hx * 0.66, yb - 18)} ${pt(CX + hx + 8, yb)} C${pt(CX + hx, yb - 80)} ${pt(CX + sw * 1.2, y0 + 60)} ${pt(CX + sw * 0.85, y0 + 4)}Z`;
    d.add(shape(d, 'path', { d: p }, cc, { grad: { cx: 0.3, cy: 0.2, r: 1 } }));
    d.add(line(`M${pt(CX - hx * 0.62, y0 + 120)} Q${pt(CX - hx * 0.7, yb - 60)} ${pt(CX - hx * 0.7, yb - 12)} M${pt(CX + hx * 0.62, y0 + 120)} Q${pt(CX + hx * 0.7, yb - 60)} ${pt(CX + hx * 0.7, yb - 12)}`, D(cc, 0.3), 4, 'opacity="0.5"'));
  }
  // ---- dragon wings ----
  if (id === 'dragon') {
    const k = adult ? 1.5 : 1.0, wc = c(sp.wing);
    for (const side of [-1, 1]) {
      const bx = CX + side * sw * 0.6, by = y0 + 20;
      const tip = [bx + side * 120 * k, by - 95 * k];
      const p = `M${pt(bx, by)} L${pt(...tip)} Q${pt(bx + side * 118 * k, by - 30 * k)} ${pt(bx + side * 100 * k, by + 10 * k)} Q${pt(bx + side * 80 * k, by - 12 * k)} ${pt(bx + side * 64 * k, by + 30 * k)} Q${pt(bx + side * 44 * k, by + 10 * k)} ${pt(bx + side * 24 * k, by + 48 * k)}Z`;
      d.add(shape(d, 'path', { d: p }, wc, { grad: { cx: 0.5, cy: 0.3 } }));
      for (const [ex2, ey2] of [[100, 10], [64, 30], [24, 48]]) d.add(line(`M${pt(bx, by)} L${pt(bx + side * ex2 * k * 0.95, by + ey2 * k * 0.8)}`, D(wc, 0.4), 3));
      d.add(line(`M${pt(bx, by)} L${pt(...tip)}`, D(wc, 0.45), 6), shape(d, 'circle', { cx: tip[0], cy: tip[1], r: 5 * k }, c(sp.horn), { sw: 2 }));
    }
  }
  // ---- tails ----
  const tx = CX + hw * 0.6, ty = yh - 12, k = adult ? 1.35 : 1;
  const tcol = main;
  switch (sp.tail) {
    case 'dog': d.add(tube(d, `M${pt(tx, ty)} C${pt(tx + 40 * k, ty - 4)} ${pt(tx + 55 * k, ty - 40 * k)} ${pt(tx + 48 * k, ty - 75 * k)}`, 18 * k, tcol)); break;
    case 'cat': case 'tiger': {
      const p = `M${pt(tx, ty)} C${pt(tx + 70 * k, ty)} ${pt(tx + 40 * k, ty - 80 * k)} ${pt(tx + 75 * k, ty - 115 * k)}`;
      d.add(tube(d, p, 17 * k, tcol));
      if (sp.tail === 'tiger') d.add(`<path d="${p}" fill="none" stroke="${c(sp.dark)}" stroke-width="${f1(17 * k)}" stroke-dasharray="7 16" stroke-dashoffset="-14"/>`);
      break;
    }
    case 'lion': case 'cow': {
      const end = [tx + 70 * k, ty - 75 * k];
      d.add(tube(d, `M${pt(tx, ty)} C${pt(tx + 60 * k, ty + 5)} ${pt(tx + 70 * k, ty - 30 * k)} ${pt(...end)}`, 9 * k, tcol));
      d.add(shape(d, 'path', { d: `M${pt(end[0] - 12 * k, end[1] + 6 * k)} Q${pt(end[0] - 16 * k, end[1] - 22 * k)} ${pt(end[0] + 4 * k, end[1] - 26 * k)} Q${pt(end[0] + 20 * k, end[1] - 12 * k)} ${pt(end[0] + 10 * k, end[1] + 8 * k)}Z` }, sp.tail === 'lion' ? c(sp.mane) : c(sp.dark)));
      break;
    }
    case 'pig': d.add(tube(d, `M${pt(tx, ty)} c${pt(25 * k, -2)} ${pt(30 * k, -28 * k)} ${pt(12 * k, -28 * k)} c${pt(-14 * k, 0)} ${pt(-10 * k, 18 * k)} ${pt(6 * k, 14 * k)} c${pt(14 * k, -4 * k)} ${pt(16 * k, -14 * k)} ${pt(22 * k, -16 * k)}`, 8 * k, tcol)); break;
    case 'monkey': d.add(tube(d, `M${pt(tx, ty)} C${pt(tx + 80 * k, ty + 10)} ${pt(tx + 95 * k, ty - 90 * k)} ${pt(tx + 60 * k, ty - 110 * k)} C${pt(tx + 35 * k, ty - 122 * k)} ${pt(tx + 25 * k, ty - 90 * k)} ${pt(tx + 48 * k, ty - 88 * k)}`, 12 * k, tcol)); break;
    case 'elephant': d.add(tube(d, `M${pt(tx, ty)} Q${pt(tx + 35 * k, ty + 2)} ${pt(tx + 40 * k, ty - 30 * k)}`, 8 * k, tcol)); break;
    case 'dragon': {
      const end = [tx + 95 * k, ty - 40 * k];
      d.add(tube(d, `M${pt(tx - 10, ty)} C${pt(tx + 50 * k, ty + 30)} ${pt(tx + 90 * k, ty + 10)} ${pt(...end)}`, 22 * k, tcol));
      d.add(shape(d, 'path', { d: `M${pt(end[0] - 14, end[1] + 4)} L${pt(end[0] + 10 * k, end[1] - 30 * k)} L${pt(end[0] + 18, end[1] + 10)} Q${pt(end[0], end[1] + 4)} ${pt(end[0] - 14, end[1] + 4)}Z` }, c(sp.wing)));
      break;
    }
    case 'fox': {
      const p = `M${pt(tx - 10, ty)} C${pt(tx + 60 * k, ty + 20)} ${pt(tx + 95 * k, ty - 30 * k)} ${pt(tx + 70 * k, ty - 100 * k)} C${pt(tx + 50 * k, ty - 60 * k)} ${pt(tx + 30 * k, ty - 30 * k)} ${pt(tx - 10, ty - 24)}Z`;
      d.add(shape(d, 'path', { d: p }, tcol));
      const cl = d.clip(`<path d="${p}"/>`);
      d.add(`<g clip-path="${cl}">${flat('circle', { cx: tx + 72 * k, cy: ty - 100 * k, r: 34 * k, fill: d.rg('#FFF8F0') })}</g>`);
      break;
    }
    case 'rainbow': sp.rainbow.forEach((col, i) => d.add(tube(d, `M${pt(tx, ty - 4)} C${pt(tx + (40 + i * 6) * k, ty - (20 - i * 8) * k)} ${pt(tx + (70 + i * 4) * k, ty + (10 + i * 8) * k)} ${pt(tx + (60 + i * 10) * k, ty + (50 + i * 6) * k)}`, 11 * k, c(col), { line: i === 0 }))); break;
    case 'bunny': break; // drawn in front later
    case 'llama': d.add(shape(d, 'circle', { cx: tx + 10, cy: ty - 8, r: 16 * k }, L(main, 0.2))); break;
  }

  // ---- turtle shell (behind the torso) ----
  if (sp.body === 'turtle') {
    const sc = c(sp.shell), sx = adult ? sw * 1.22 : sw * 1.35;
    d.add(shape(d, 'ellipse', { cx: CX, cy: (y0 + ybot) / 2 + 4, rx: sx, ry: (ybot - y0) * 0.6 }, sc));
    if (adult) for (let i = 0; i < 7; i++) { const t = Math.PI * (0.15 + i * 0.7 / 6) + Math.PI / 2 * 0; for (const side of [-1, 1]) { const a = Math.PI / 2 - side * (Math.PI / 2) + side * (i - 3) * 0.32; const bx2 = CX + Math.cos(a) * sx * (side === 1 ? 1 : 1), by2 = (y0 + ybot) / 2 + 4 + Math.sin(a) * (ybot - y0) * 0.6; void t; d.add(shape(d, 'path', { d: `M${pt(bx2 - 8, by2 - 6)} L${pt(bx2 + side * 16, by2 - 2)} L${pt(bx2 - 2, by2 + 9)}Z` }, '#F4E9C8', { sw: 2.5 })); } }
  }

  // ---- legs ----
  const footY = ground - 10;
  const lc = limbs, footCol = sp.paws ? c(sp.paws) : limbs;
  if (whale) {
    const p = `M${pt(CX - ww, yw)} C${pt(CX - ww * 0.8, ybot)} ${pt(CX - 18, ground - 50)} ${pt(CX - 10, ground - 28)} L${pt(CX + 10, ground - 28)} C${pt(CX + 18, ground - 50)} ${pt(CX + ww * 0.8, ybot)} ${pt(CX + ww, yw)}Z`;
    d.add(shape(d, 'path', { d: p }, main));
    const fw = adult ? 90 : 62;
    d.add(shape(d, 'path', { d: `M${pt(CX, ground - 34)} C${pt(CX - fw * 0.4, ground - 30)} ${pt(CX - fw, ground - 40)} ${pt(CX - fw, ground - 6)} C${pt(CX - fw * 0.6, ground)} ${pt(CX - fw * 0.2, ground - 6)} ${pt(CX, ground - 14)} C${pt(CX + fw * 0.2, ground - 6)} ${pt(CX + fw * 0.6, ground)} ${pt(CX + fw, ground - 6)} C${pt(CX + fw, ground - 40)} ${pt(CX + fw * 0.4, ground - 30)} ${pt(CX, ground - 34)}Z` }, main));
  } else if (bird) {
    const fc = c(sp.feet || sp.beak);
    for (const side of [-1, 1]) {
      const fx = CX + side * P.footX;
      if (!sp.feet || id === 'owl' || id === 'chick') d.add(line(`M${pt(CX + side * P.hipX, ybot - 10)} L${pt(fx, footY - 4)}`, fc, adult ? 10 : 7));
      for (const t of [-1, 0, 1]) d.add(shape(d, 'ellipse', ell(fx + t * (adult ? 13 : 9) + side * 4, footY + 2, adult ? 9 : 6.5, adult ? 17 : 12, t * 32 + 90 * 0 + (side * 90 - 90 * side) + 90), fc, { sw: 2.2 }));
    }
  } else {
    for (const side of [-1, 1]) {
      const hip = [CX + side * P.hipX, yh - 14], foot = [CX + side * P.footX, footY - 8];
      const knee = [(hip[0] + foot[0]) / 2 + side * (adult ? 12 : 3), (hip[1] + foot[1]) / 2];
      d.add(limb(d, hip, knee, foot, P.leg, lc));
      if (adult) d.add(shape(d, 'ellipse', ell(hip[0] + side * 8, hip[1] + 26, P.leg * 0.62, P.leg * 0.95, side * -12), lc, { grad: { cx: 0.4, cy: 0.3 } }));
      const fx = foot[0] + side * 6, frx = adult ? 34 : 22, fry = adult ? 17 : 13;
      if (sp.hoof) d.add(shape(d, 'ellipse', ell(fx, footY, frx * 0.85, fry), c(sp.hoof)), line(`M${pt(fx, footY - fry * 0.3)} L${pt(fx, footY + fry * 0.9)}`, D(c(sp.hoof), 0.45), 2.4));
      else if (sp.head === 'frog') for (const t of [-1, 0, 1]) d.add(shape(d, 'ellipse', ell(fx + t * frx * 0.6, footY + 2, frx * 0.42, fry * 0.8, t * 30), lc));
      else {
        d.add(shape(d, 'ellipse', ell(fx, footY, frx, fry), footCol));
        if (sp.nails) for (const t of [-1, 0, 1]) d.add(flat('ellipse', { cx: fx + t * frx * 0.5, cy: footY + fry * 0.4, rx: frx * 0.17, ry: fry * 0.4, fill: sp.nails }));
        else for (const t of [-0.33, 0.33]) d.add(line(`M${pt(fx + t * frx, footY + fry * 0.1)} L${pt(fx + t * frx, footY + fry * 0.85)}`, D(lc, 0.45), 2.2));
      }
    }
  }

  // ---- torso ----
  const torsoCol = !adult && Y.acc === 'hoodie' ? c(Y.col) : main;
  const torso = `M${pt(CX - sw * 0.55, y0 - 8)} Q${pt(CX - sw, y0 - 6)} ${pt(CX - sw, y0 + 16)} C${pt(CX - sw, yw - 30)} ${pt(CX - ww, yw - 16)} ${pt(CX - ww, yw)} C${pt(CX - ww, yh - 16)} ${pt(CX - hw, yh - 10)} ${pt(CX - hw, yh)} Q${pt(CX - hw, ybot)} ${pt(CX, ybot)} Q${pt(CX + hw, ybot)} ${pt(CX + hw, yh)} C${pt(CX + hw, yh - 10)} ${pt(CX + ww, yh - 16)} ${pt(CX + ww, yw)} C${pt(CX + ww, yw - 16)} ${pt(CX + sw, yw - 30)} ${pt(CX + sw, y0 + 16)} Q${pt(CX + sw, y0 - 6)} ${pt(CX + sw * 0.55, y0 - 8)}Z`;
  d.add(shape(d, 'path', { d: torso }, torsoCol, { grad: { cx: 0.38, cy: 0.3, r: 0.9 } }));
  const tc = d.clip(`<path d="${torso}"/>`);
  const inT = (s) => d.add(`<g clip-path="${tc}">${s}</g>`);
  if (!adult && Y.acc === 'hoodie') {
    inT(shape(d, 'path', { d: `M${pt(CX - ww * 0.8, yh - 34)} L${pt(CX + ww * 0.8, yh - 34)} L${pt(CX + ww * 0.95, ybot - 4)} L${pt(CX - ww * 0.95, ybot - 4)}Z` }, D(torsoCol, 0.12), { sw: 2.5 }) + flat('rect', { x: CX - hw - 4, y: ybot - 14, width: hw * 2 + 8, height: 14, fill: D(torsoCol, 0.2) }));
    d.add(line(`M${pt(CX - 9, y0 - 4)} L${pt(CX - 11, y0 + 34)} M${pt(CX + 9, y0 - 4)} L${pt(CX + 11, y0 + 34)}`, '#fff', 3), flat('circle', { cx: CX - 11, cy: y0 + 36, r: 3.5, fill: '#fff' }), flat('circle', { cx: CX + 11, cy: y0 + 36, r: 3.5, fill: '#fff' }));
    if (sp.marks === 'tiger') inT(flat('path', { d: `M${pt(CX - 10, y0 + 54)} l10,-14 l10,14 l-5,0 l0,12 l-10,0 l0,-12Z`, fill: '#FFE066' }));
  } else if (sp.body === 'turtle') {
    inT(shape(d, 'path', { d: `M${pt(CX - ww * 0.95, y0 + 8)} Q${pt(CX, y0 - 4)} ${pt(CX + ww * 0.95, y0 + 8)} Q${pt(CX + hw * 1.0, (y0 + ybot) / 2)} ${pt(CX + hw * 0.8, ybot - 4)} Q${pt(CX, ybot + 6)} ${pt(CX - hw * 0.8, ybot - 4)} Q${pt(CX - hw * 1.0, (y0 + ybot) / 2)} ${pt(CX - ww * 0.95, y0 + 8)}Z` }, belly, { sw: 2.5 }));
    for (const f of [0.3, 0.5, 0.7]) inT(line(`M${pt(CX - hw, y0 + (ybot - y0) * f)} Q${pt(CX, y0 + (ybot - y0) * f + 8)} ${pt(CX + hw, y0 + (ybot - y0) * f)}`, D(belly, 0.35), 3));
    inT(line(`M${pt(CX, y0 + 6)} L${pt(CX, ybot)}`, D(belly, 0.35), 3));
  } else if (adult && !bird && !whale) {
    // pecs + abs
    const pc = mix(belly, main, belly === main ? 0 : 0.0);
    const usePlate = !!Gx.plate;
    if (!usePlate) {
      for (const side of [-1, 1]) inT(shape(d, 'path', { d: `M${pt(CX + side * 4, y0 + 8)} Q${pt(CX + side * sw * 0.75, y0 + 2)} ${pt(CX + side * sw * 0.8, y0 + 34)} Q${pt(CX + side * sw * 0.6, y0 + 66)} ${pt(CX + side * 6, y0 + 58)}Z` }, pc, { sw: 2.5, outline: D(main, 0.35) }));
      inT(shape(d, 'path', { d: `M${pt(CX - ww * 0.7, y0 + 66)} L${pt(CX + ww * 0.7, y0 + 66)} L${pt(CX + ww * 0.62, yw)} L${pt(CX - ww * 0.62, yw)}Z` }, pc, { line: false }));
      for (const y of [y0 + 82, y0 + 98]) inT(line(`M${pt(CX - ww * 0.55, y)} Q${pt(CX - ww * 0.3, y + 3)} ${pt(CX - 4, y)} M${pt(CX + 4, y)} Q${pt(CX + ww * 0.3, y + 3)} ${pt(CX + ww * 0.55, y)}`, D(pc, 0.3), 2.6));
      inT(line(`M${pt(CX, y0 + 64)} L${pt(CX, yw - 4)}`, D(pc, 0.3), 2.6));
      if (sp.marks === 'cow') inT(flat('ellipse', { ...ell(CX - sw * 0.9, y0 + 70, 26, 34, 20), fill: d.rg(c(sp.dark)) }) + flat('ellipse', { ...ell(CX + sw * 0.95, yw - 6, 24, 30, -15), fill: d.rg(c(sp.dark)) }));
    }
    if (sp.marks === 'tiger') for (const side of [-1, 1]) for (let i = 0; i < 3; i++) { const y = y0 + 40 + i * 32, x = CX + side * (sw + 4); inT(`<path d="M${pt(x, y - 10)} Q${pt(x - side * 30, y)} ${pt(x - side * 42, y + 2)} Q${pt(x - side * 28, y + 6)} ${pt(x, y + 10)}Z" fill="${c(sp.dark)}"/>`); }
  } else {
    // young belly patch, bird/whale belly
    const bp = bird || whale ? { cx: CX, cy: (y0 + ybot) / 2 + 12, rx: (bird ? hw : ww) * 0.82, ry: (ybot - y0) * 0.5 } : { cx: CX, cy: (y0 + yh) / 2 + 10, rx: ww * 0.72, ry: (yh - y0) * 0.45 };
    if (belly !== main) inT(shape(d, 'ellipse', bp, belly, { line: false, grad: { hl: 0.35, sh: 0.08 } }));
    if (sp.bellyStripes) for (let i = 0; i < 4; i++) inT(line(`M${pt(CX - bp.rx * 0.7, bp.cy - bp.ry * 0.55 + i * bp.ry * 0.35)} Q${pt(CX, bp.cy - bp.ry * 0.5 + i * bp.ry * 0.35 + 5)} ${pt(CX + bp.rx * 0.7, bp.cy - bp.ry * 0.55 + i * bp.ry * 0.35)}`, D(belly, 0.25), 2.5));
    if (sp.marks === 'tiger') for (const side of [-1, 1]) for (let i = 0; i < 3; i++) { const y = y0 + 30 + i * 28, x = CX + side * (sw + 4); inT(`<path d="M${pt(x, y - 8)} Q${pt(x - side * 18, y)} ${pt(x - side * 26, y + 2)} Q${pt(x - side * 16, y + 5)} ${pt(x, y + 8)}Z" fill="${c(sp.dark)}"/>`); }
    if (sp.marks === 'cow') inT(flat('ellipse', { ...ell(CX - sw * 0.9, y0 + 50, 18, 24, 20), fill: d.rg(c(sp.dark)) }));
    if (sp.marks === 'panda') inT(flat('ellipse', { cx: CX, cy: y0 - 4, rx: sw * 1.4, ry: 30, fill: d.rg(c(sp.dark)) }));
    if (adult && (bird || whale)) {
      // bird/whale hero: a strong chest curve
      for (const side of [-1, 1]) inT(line(`M${pt(CX + side * 6, y0 + 50)} Q${pt(CX + side * sw * 0.5, y0 + 62)} ${pt(CX + side * sw * 0.72, y0 + 30)}`, D(belly, 0.3), 3));
    }
  }
  if (sp.heart) d.add(heart(CX, adult ? y0 + 40 : (y0 + yh) / 2 + 8, adult ? 0 : 13, c(sp.heart)));
  if (sp.marks === 'panda' && adult) inT(flat('ellipse', { cx: CX, cy: y0 - 10, rx: sw * 1.4, ry: 26, fill: d.rg(c(sp.dark)) }));

  // chest plate
  if (adult && Gx.plate) {
    const pc = Gx.plate, w = sw * 0.82, y1 = y0 + 4, y2 = y0 + 82;
    d.add(shape(d, 'path', { d: `M${pt(CX - w, y1 + 6)} Q${pt(CX, y1 - 10)} ${pt(CX + w, y1 + 6)} L${pt(CX + w * 0.86, y2 - 30)} Q${pt(CX + w * 0.5, y2)} ${pt(CX, y2 + 6)} Q${pt(CX - w * 0.5, y2)} ${pt(CX - w * 0.86, y2 - 30)}Z` }, pc, { grad: { hl: 0.55, sh: 0.3 }, sw: 3.5 }));
    d.add(line(`M${pt(CX - w * 0.8, y1 + 12)} Q${pt(CX, y1)} ${pt(CX + w * 0.8, y1 + 12)}`, L(pc, 0.6), 3, 'opacity="0.8"'));
    d.add(shape(d, 'circle', { cx: CX, cy: y0 + 42, r: 25 }, D(pc, 0.15), { sw: 2.5 }), emblem(Gx.emblem, CX, y0 + 42, 17));
    if (!bird && !whale && sp.body !== 'turtle') {
      // abs under the plate
      for (const y of [y0 + 100, y0 + 116]) inT(line(`M${pt(CX - ww * 0.5, y)} Q${pt(CX - ww * 0.25, y + 3)} ${pt(CX - 4, y)} M${pt(CX + 4, y)} Q${pt(CX + ww * 0.25, y + 3)} ${pt(CX + ww * 0.5, y)}`, D(belly === main ? main : belly, 0.3), 2.6));
    }
  } else if (adult && Gx.emblem === 'heartbig') d.add(heart(CX, y0 + 36, 22, c(sp.heart), D(c(sp.heart), 0.45)));
  else if (adult && Gx.emblem && !Gx.belt) d.add(emblem(Gx.emblem, CX, y0 + 40, 18));

  // champion belt
  if (adult && Gx.belt) {
    const bc = c(Gx.belt), by = yw - 8, bh = 24;
    inT(flat('rect', { x: CX - hw - 10, y: by, width: hw * 2 + 20, height: bh, fill: d.lg([[0, L(bc, 0.25)], [1, D(bc, 0.2)]]) }) + line(`M${pt(CX - hw - 10, by + 1)} L${pt(CX + hw + 10, by + 1)} M${pt(CX - hw - 10, by + bh - 1)} L${pt(CX + hw + 10, by + bh - 1)}`, D(bc, 0.5), 2.5));
    for (const side of [-1, 1]) d.add(shape(d, 'circle', { cx: CX + side * ww * 0.68, cy: by + bh / 2, r: 6 }, '#FFD54A', { sw: 2 }));
    d.add(shape(d, 'ellipse', { cx: CX, cy: by + bh / 2, rx: 30, ry: 21 }, '#FFC93C', { sw: 3, grad: { hl: 0.5 } }), shape(d, 'ellipse', { cx: CX, cy: by + bh / 2, rx: 21, ry: 14 }, '#F5A623', { sw: 2 }), emblem(Gx.emblem === 'heartbig' ? 'heart' : Gx.emblem || 'star', CX, by + bh / 2, 11));
  }
  // collar / scarf / neckband (in front of torso, under the head)
  const neckY = y0 - 2;
  if ((!adult && (Y.acc === 'scarf' || Y.acc === 'neckband')) || (adult && id === 'bear') || (adult && Gx.gear === 'bell')) {
    const nc = adult ? c(id === 'bear' ? sp.scarf : '#8A5E4A') : c(Y.col);
    d.add(shape(d, 'path', { d: `M${pt(CX - sw * 0.78, neckY - 6)} Q${pt(CX, neckY + 18)} ${pt(CX + sw * 0.78, neckY - 6)} L${pt(CX + sw * 0.8, neckY + 8)} Q${pt(CX, neckY + 34)} ${pt(CX - sw * 0.8, neckY + 8)}Z` }, nc));
    if (!adult && Y.acc === 'scarf') d.add(shape(d, 'path', { d: `M${pt(CX + sw * 0.3, neckY + 14)} L${pt(CX + sw * 0.62, neckY + 76)} L${pt(CX + sw * 0.18, neckY + 80)} L${pt(CX + sw * 0.02, neckY + 18)}Z` }, nc), line(`M${pt(CX + sw * 0.22, neckY + 72)} L${pt(CX + sw * 0.6, neckY + 70)}`, L(nc, 0.5), 3));
    if (!adult && Y.acc === 'neckband') d.add(shape(d, 'path', { d: `M${pt(CX - 22, neckY + 18)} L${pt(CX + 22, neckY + 18)} L${pt(CX, neckY + 52)}Z` }, nc), ...[-12, 0, 12].map((x) => flat('circle', { cx: CX + x * 0.8, cy: neckY + 26 + Math.abs(x) * -0.2, r: 3, fill: '#fff' })));
    if (adult && id === 'bear') d.add(shape(d, 'path', { d: `M${pt(CX - sw * 0.35, neckY + 18)} L${pt(CX - sw * 0.62, neckY + 70)} L${pt(CX - sw * 0.2, neckY + 74)} L${pt(CX - sw * 0.08, neckY + 22)}Z` }, nc));
    if (adult && Gx.gear === 'bell') d.add(shape(d, 'path', { d: `M${pt(CX - 18, neckY + 52)} Q${pt(CX - 16, neckY + 20)} ${pt(CX, neckY + 20)} Q${pt(CX + 16, neckY + 20)} ${pt(CX + 18, neckY + 52)}Z` }, '#FFC93C'), shape(d, 'circle', { cx: CX, cy: neckY + 54, r: 6 }, '#D99A2B', { sw: 2 }), gloss(CX - 8, neckY + 32, 3, 8, 0.7));
  }
  if (sp.tail === 'bunny') d.add(shape(d, 'circle', { cx: CX + hw * 0.95, cy: yh - 6, r: adult ? 20 : 15 }, '#FFFFFF'));

  // ---- arms ----
  const armCol = !adult && Y.acc === 'hoodie' ? c(Y.col) : bird ? c(sp.wingArms || sp.main) : limbs;
  const handCol = sp.paws ? c(sp.paws) : bird ? armCol : limbs;
  const A = P.arm, hr = adult ? 19 : 13;
  const shoulder = (side) => [CX + side * (sw - A * 0.35), y0 + (adult ? 18 : 14)];
  const poses = [];
  const pose = adult ? Gx.pose : Y.pose;
  for (const side of [-1, 1]) {
    const s0 = shoulder(side);
    let e, h, kind;
    if (adult) {
      const flex = pose === 'flex' || (pose === 'one' && side === 1);
      if (flex) { e = [CX + side * (sw + 52), y0 + 30]; h = [CX + side * (sw + 44), y0 - 34]; kind = 'fist'; }
      else { e = [CX + side * (sw + 34), yw - 30]; h = [CX + side * (ww + 6), yw + 4]; kind = 'fist'; }
    } else {
      const right = side === 1;
      if (pose === 'wave' && right) { e = [CX + sw + 40, y0 + 6]; h = [CX + sw + 66, y0 - 36]; kind = 'open'; }
      else if (pose === 'thumbs' && right) { e = [CX + sw + 26, y0 + 50]; h = [CX + sw + 40, y0 + 12]; kind = 'thumbs'; }
      else if (pose === 'hip' && !right) { e = [CX - sw - 30, y0 + 44]; h = [CX - ww - 4, yw + 6]; kind = 'fist'; }
      else { e = [CX + side * (sw + 8), y0 + 50]; h = [CX + side * (sw + 10), y0 + 92]; kind = bird ? 'down' : 'fist'; }
    }
    poses.push({ side, s0, e, h, kind });
  }
  for (const { side, s0, e, h, kind } of poses) {
    if (whale) d.add(limb(d, s0, e, h, A, armCol), handShape(d, sp, h[0], h[1], hr, handCol, kind, side, G));
    else {
      d.add(limb(d, s0, e, h, A, armCol));
      if (bird) for (const t of [-1, 0, 1]) d.add(shape(d, 'ellipse', ell(e[0] + side * (A * 0.4) + t * 3, e[1] + A * 0.5 + Math.abs(t) * -4, A * 0.22, A * 0.6, side * -20 + t * 18), armCol, { sw: 2.5 }));
      if (adult) {
        // deltoid + biceps bulge
        d.add(shape(d, 'circle', { cx: s0[0] + side * 4, cy: s0[1] - 2, r: A * 0.82 }, armCol, { grad: { cx: 0.4, cy: 0.3 } }));
        const mx = (s0[0] + e[0]) / 2, my = (s0[1] + e[1]) / 2;
        const ang = (Math.atan2(e[1] - s0[1], e[0] - s0[0]) * 180) / Math.PI;
        const up = h[1] < e[1];
        d.add(shape(d, 'ellipse', ell(mx + side * 4, my + (up ? -A * 0.28 : 0), A * 0.95, A * 0.66, ang), armCol, { grad: { cx: 0.4, cy: 0.25 } }));
        d.add(gloss(mx - 4, my - A * 0.45, A * 0.32, A * 0.14, 0.5, ang));
      }
      if (!adult && Y.acc === 'hoodie') d.add(flat('circle', { cx: h[0], cy: h[1] + (kind === 'thumbs' ? 4 : 0), r: hr * 1.05, fill: D(armCol, 0.15) }));
      d.add(handShape(d, sp, h[0], h[1], hr, handCol, kind, side, G));
    }
    if (adult && Gx.bands && !bird) d.add(band(d, e, h, A * 0.9, c(Gx.bands)));
    if (adult && Gx.bands && bird) d.add(band(d, e, h, A * 0.9, c(Gx.bands)));
    if (!adult && Y.acc === 'sweatband' && side === 1) d.add(band(d, e, h, A * 0.9, c(Y.col)));
  }
  // cape clasps
  if (adult && Gx.cape) for (const side of [-1, 1]) d.add(shape(d, 'circle', { cx: CX + side * sw * 0.62, cy: y0 + 2, r: 9 }, '#FFC93C', { sw: 2.5 }), gloss(CX + side * sw * 0.62 - 3, y0 - 1, 3, 2, 0.9));

  if (sp.fluff) { // a fluffy wool bib: a cloud = outlined bumps, then one fill on top hides the inner lines
    const rx = adult ? sw * 0.82 : sw * 0.72, ry = adult ? 44 : 30, cy = y0 + (adult ? 22 : 14), br = adult ? 17 : 12, wc = L(main, 0.15), bumps = [];
    for (let i = 0; i < 16; i++) { const t = (i / 16) * Math.PI * 2; bumps.push([CX + Math.cos(t) * rx, cy + Math.sin(t) * ry]); }
    for (const [x, y] of bumps) d.add(shape(d, 'circle', { cx: x, cy: y, r: br }, wc, { sw: 2.5 }));
    for (const [x, y] of bumps) d.add(flat('circle', { cx: x, cy: y, r: br - 2.2, fill: d.rg(wc, { hl: 0.4, sh: 0.1 }) }));
    d.add(flat('ellipse', { cx: CX, cy, rx, ry, fill: d.rg(wc, { hl: 0.35, sh: 0.08 }) }));
    for (let i = 0; i < 5; i++) d.add(line(`M${pt(CX - rx * 0.6 + i * rx * 0.3, cy - 4 + (i % 2) * 10)} q6,-6 12,0`, D(wc, 0.22), 2.5));
  }
  // ---- head ----
  const face = adult
    ? { eyes: 'brave', brows: true, mouth: 'grin', fang: ['dog', 'cat', 'tiger', 'lion', 'fox', 'dragon', 'bear', 'panda', 'koala'].includes(id) }
    : { eyes: Y.eyes, mouth: Y.mouth, hood: Y.acc === 'hoodie' ? c(Y.col) : null };
  // keep the head path for clipped bands
  G.headPath = sp.head === 'hamster'
    ? `M${pt(CX, hy - hry)} C${pt(CX + hrx * 0.7, hy - hry)} ${pt(CX + hrx, hy - hry * 0.4)} ${pt(CX + hrx, hy + hry * 0.15)} C${pt(CX + hrx, hy + hry * 0.75)} ${pt(CX + hrx * 0.6, hy + hry)} ${pt(CX, hy + hry)} C${pt(CX - hrx * 0.6, hy + hry)} ${pt(CX - hrx, hy + hry * 0.75)} ${pt(CX - hrx, hy + hry * 0.15)} C${pt(CX - hrx, hy - hry * 0.4)} ${pt(CX - hrx * 0.7, hy - hry)} ${pt(CX, hy - hry)}Z`
    : `M${pt(CX, hy - hry)} C${pt(CX + hrx * 0.62, hy - hry)} ${pt(CX + hrx, hy - hry * 0.55)} ${pt(CX + hrx, hy + hry * 0.02)} C${pt(CX + hrx, hy + hry * 0.62)} ${pt(CX + hrx * 0.62, hy + hry)} ${pt(CX, hy + hry)} C${pt(CX - hrx * 0.62, hy + hry)} ${pt(CX - hrx, hy + hry * 0.62)} ${pt(CX - hrx, hy + hry * 0.02)} C${pt(CX - hrx, hy - hry * 0.55)} ${pt(CX - hrx * 0.62, hy - hry)} ${pt(CX, hy - hry)}Z`;
  if (whale) { // spout
    const s = adult ? 1.5 : 1;
    d.add(shape(d, 'path', { d: `M${pt(CX - 6, hy - hry + 6)} Q${pt(CX - 4, hy - hry - 30 * s)} ${pt(CX - 30 * s, hy - hry - 40 * s)} Q${pt(CX - 8, hy - hry - 48 * s)} ${pt(CX, hy - hry - 36 * s)} Q${pt(CX + 8, hy - hry - 48 * s)} ${pt(CX + 30 * s, hy - hry - 40 * s)} Q${pt(CX + 4, hy - hry - 30 * s)} ${pt(CX + 6, hy - hry + 6)}Z` }, '#8FD6FF'));
  }
  const E = head(d, id, sp, G, face);
  if (!adult && ['shades', 'cap', 'phones', 'bandana', 'sweatband'].includes(Y.acc)) d.add(headGear(d, Y.acc, G, E, c(Y.col), { heart: Y.heartShades }));
  if (adult && Gx.gear && Gx.gear !== 'bell') d.add(headGear(d, Gx.gear, G, E, Gx.gear === 'headband' ? c(Gx.hb) : Gx.helm || '#C9CEDB', { emblem: true }));
  if (adult && sp.marks === 'cow') { // bigger horns for the grown bull... drawn over the head edge
    for (const side of [-1, 1]) { const hx = CX + side * hrx * 0.5, hyy = hy - hry * 0.8; d.add(shape(d, 'path', { d: `M${pt(hx - side * 10, hyy + 8)} Q${pt(hx + side * 10, hyy - hry * 0.55)} ${pt(hx + side * hrx * 0.5, hyy - hry * 0.6)} Q${pt(hx + side * hrx * 0.3, hyy - hry * 0.25)} ${pt(hx + side * 14, hyy + 10)}Z` }, '#F6E7C4')); }
  }
  return d.svg();
}

export const describe = (id) => ({ young: YOUNG[id], grown: GROWN[id] });
