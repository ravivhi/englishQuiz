// Batch "b": 15 more pets (butterfly ... ghost). Baby (sitting chibi), young (cool teen), grown (strong hero),
// plus egg, food and toy. Same style as animals.mjs / evolve.mjs / things.mjs; this file only imports from them.
import { Doc, L, D, mix, deepen, shape, flat, ell, gloss, shadow, tube, pt, f1 } from './lib.mjs';
import { CX, eye, mouth } from './animals.mjs';

export const IDS_B = ['butterfly', 'parrot', 'flamingo', 'shark', 'swan', 'peacock', 'eagle', 'dino', 'sauropod', 'snowman', 'pumpkin', 'robot', 'alien', 'monster', 'ghost'];

// ---------------- small helpers ----------------
const line = (p, col, w, extra = '') => `<path d="${p}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const star = (x, y, r, fill, stroke, k = 0.45) => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * k : r; p.push(pt(x + Math.cos(a) * rr, y + Math.sin(a) * rr)); } return `<path d="M${p.join(' L')}Z" fill="${fill}" ${stroke ? `stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"` : ''}/>`; };
const heart = (x, y, r, fill, stroke) => `<path d="M${pt(x, y + r * 0.9)} C${pt(x - r * 1.5, y - r * 0.1)} ${pt(x - r * 0.8, y - r * 1.2)} ${pt(x, y - r * 0.4)} C${pt(x + r * 0.8, y - r * 1.2)} ${pt(x + r * 1.5, y - r * 0.1)} ${pt(x, y + r * 0.9)}Z" fill="${fill}" ${stroke ? `stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"` : ''}/>`;
const sparkle = (x, y, r, op = 0.95, fill = '#fff') => `<path d="M${pt(x, y - r)} Q${pt(x + r * 0.18, y - r * 0.18)} ${pt(x + r, y)} Q${pt(x + r * 0.18, y + r * 0.18)} ${pt(x, y + r)} Q${pt(x - r * 0.18, y + r * 0.18)} ${pt(x - r, y)} Q${pt(x - r * 0.18, y - r * 0.18)} ${pt(x, y - r)}Z" fill="${fill}" opacity="${op}"/>`;
const ballG = (x, y, r) => gloss(x - r * 0.35, y - r * 0.4, r * 0.3, r * 0.18, 0.75, -35) + sparkle(x - r * 0.42, y - r * 0.45, r * 0.12);

function grin(d, x, y, m, wide, fang, teethRow = false) {
  const mw = m * wide;
  const p = `M${pt(x - mw, y)} Q${pt(x, y + m * 0.25)} ${pt(x + mw, y)} Q${pt(x + mw * 0.9, y + m * 1.7)} ${pt(x, y + m * 1.75)} Q${pt(x - mw * 0.9, y + m * 1.7)} ${pt(x - mw, y)}Z`;
  const c = d.clip(`<path d="${p}"/>`);
  let teeth = `<rect x="${f1(x - mw)}" y="${f1(y - 4)}" width="${f1(mw * 2)}" height="${f1(m * 0.62)}" fill="#fff"/>`;
  if (teethRow) { // little triangle teeth (shark)
    const n = 6, tw = (mw * 2) / n, t = [];
    for (let i = 0; i < n; i++) t.push(`${pt(x - mw + i * tw, y - 2)} L${pt(x - mw + (i + 0.5) * tw, y + m * 0.7)} L${pt(x - mw + (i + 1) * tw, y - 2)}`);
    teeth = `<path d="M${t.join(' L')}Z" fill="#fff" stroke="#C9B8D0" stroke-width="1.2" stroke-linejoin="round"/>`;
  }
  return `<path d="${p}" fill="#7A2340"/><g clip-path="${c}">${teeth}<ellipse cx="${f1(x)}" cy="${f1(y + m * 1.55)}" rx="${f1(mw * 0.55)}" ry="${f1(m * 0.45)}" fill="#FF8FA6"/></g>${fang ? `<path d="M${pt(x + mw * 0.42, y + m * 0.3)} l${f1(m * 0.22)},${f1(m * 0.55)} l${f1(m * 0.22)},${f1(-m * 0.5)}Z" fill="#fff" stroke="#4A1A2E" stroke-width="1.6" stroke-linejoin="round"/>` : ''}<path d="${p}" fill="none" stroke="#4A1A2E" stroke-width="2.8" stroke-linejoin="round"/>`;
}
const smirk = (x, y, mm) => line(`M${pt(x - mm * 1.05, y + mm * 0.3)} Q${pt(x + mm * 0.15, y + mm * 1.15)} ${pt(x + mm * 1.3, y - mm * 0.3)}`, '#4A1A2E', 3.8) + line(`M${pt(x + mm * 1.15, y - mm * 0.55)} q${f1(mm * 0.35)},${f1(mm * 0.15)} ${f1(mm * 0.3)},${f1(mm * 0.5)}`, '#4A1A2E', 2.6);

// a feather (pointed leaf shape) from base (x,y) along angle a (deg), length len, width w
const feather = (d, x, y, a, len, w, col, o = {}) => {
  const r = (a * Math.PI) / 180, ux = Math.cos(r), uy = Math.sin(r), nx = -uy, ny = ux;
  const tip = [x + ux * len, y + uy * len];
  const p = `M${pt(x, y)} Q${pt(x + ux * len * 0.45 + nx * w, y + uy * len * 0.45 + ny * w)} ${pt(...tip)} Q${pt(x + ux * len * 0.45 - nx * w, y + uy * len * 0.45 - ny * w)} ${pt(x, y)}Z`;
  return shape(d, 'path', { d: p }, col, { sw: o.sw || 2.5, grad: o.grad }) + (o.rib ? line(`M${pt(x, y)} L${pt(x + ux * len * 0.85, y + uy * len * 0.85)}`, D(col, 0.3), 2, 'opacity="0.6"') : '');
};
// tapered tail: from a base centred at (x,y) with half-width w, curving to a tip
const taper = (x, y, w, tip, ctrl) => `M${pt(x, y - w)} Q${pt(ctrl[0], ctrl[1] - w * 0.6)} ${pt(...tip)} Q${pt(ctrl[0], ctrl[1] + w * 0.9)} ${pt(x, y + w)}Z`;

// ---------------- the 15 characters ----------------
// body: std | bird | fish | snow | ghost.   head: round | box | pumpkin | alien.   muzzle: none | beak | hook | flamingo | swan | dino | carrot | pumpkin
const SP = {
  butterfly: { main: '#C3A6F2', belly: '#F6EEFF', iris: '#5A3FA8', wing: '#FF9FD0', wing2: '#FFC98A', spot: '#FFF3A6', body: 'std', muzzle: 'none', stripes: true },
  parrot: { main: '#6CCB64', belly: '#FFEE9A', iris: '#3A2418', beak: '#FF7A5C', wingArms: '#4FA8F0', body: 'bird', muzzle: 'hook', feet: '#9A8AB0' },
  flamingo: { main: '#FFA0BE', belly: '#FFD3E0', iris: '#3A2030', beak: '#FFF1E6', wingArms: '#FF8AAE', body: 'bird', muzzle: 'flamingo', feet: '#F7799E', longLegs: true },
  shark: { main: '#8DB3DA', belly: '#F6FAFF', iris: '#1E2A44', body: 'fish', muzzle: 'none', teeth: true, fin: '#7AA2CC' },
  swan: { main: '#FFFFFF', belly: '#FFFFFF', iris: '#2E2A44', beak: '#FF9A3C', wingArms: '#F4F0FA', body: 'bird', muzzle: 'swan', feet: '#5E5A70', lineCol: '#B8A8C8', neck: 'swan' },
  peacock: { main: '#4C9AE0', belly: '#9FDDE8', iris: '#1E2A44', beak: '#F2D6A6', wingArms: '#3FB59A', body: 'bird', muzzle: 'beak', feet: '#B8A0D8', fan: '#3FB59A' },
  eagle: { main: '#A06E46', belly: '#D9B48E', headCol: '#FFFFFF', iris: '#5A3A18', beak: '#FFC93C', wingArms: '#8A5A38', body: 'bird', muzzle: 'hook', feet: '#FFC93C', lineCol: '#B8A8C8' },
  dino: { main: '#7FCB6A', belly: '#F5ECB2', iris: '#3A2A18', spike: '#FFB04D', body: 'std', muzzle: 'dino', tinyArms: true, stripes: true },
  sauropod: { main: '#78C4BE', belly: '#E8F6D6', iris: '#2A3A3A', spot: '#5BA8A2', body: 'std', muzzle: 'none', neck: true },
  snowman: { main: '#FBFDFF', belly: '#FBFDFF', iris: '#2A2440', scarf: '#F2585E', body: 'snow', muzzle: 'carrot', lineCol: '#A9B8D8' },
  pumpkin: { main: '#FFA544', belly: '#FFDDA6', iris: '#5A2A10', limbs: '#7CC85A', body: 'std', head: 'pumpkin', muzzle: 'pumpkin' },
  robot: { main: '#BCCBDF', belly: '#E9F1FB', iris: '#1E3A6A', accent: '#4FB8F0', limbs: '#9FB0C8', body: 'std', head: 'box', muzzle: 'none', robot: true },
  alien: { main: '#9CE07C', belly: '#E8FAD8', iris: '#1E2A2A', body: 'std', head: 'alien', muzzle: 'none', eyeK: 1.3, spot: '#7CC85E' },
  monster: { main: '#B99CF5', belly: '#F1E8FF', iris: '#2E8A6A', horn: '#FFE7B0', spot: '#9C7AE8', body: 'std', muzzle: 'none', cyclops: true, fang: true },
  ghost: { main: '#FAF8FF', belly: '#FAF8FF', iris: '#3A2A5A', body: 'ghost', muzzle: 'none', lineCol: '#B6A8D8' },
};

// young: eyes normal|half|wink|shades, mouth grin|smirk, acc, pose wave|thumbs|hip
const YOUNG = {
  butterfly: { eyes: 'wink', mouth: 'grin', acc: 'phones', col: '#4FA8F0', pose: 'wave' },
  parrot: { eyes: 'half', mouth: 'grin', acc: 'cap', col: '#F2585E', pose: 'thumbs' },
  flamingo: { eyes: 'shades', mouth: 'smirk', acc: 'shades', col: '#2FB5A8', pose: 'hip', heart: true },
  shark: { eyes: 'shades', mouth: 'grin', acc: 'shades', col: '#1E2440', pose: 'thumbs' },
  swan: { eyes: 'wink', mouth: 'grin', acc: 'neckband', col: '#8A5BE0', pose: 'wave' },
  peacock: { eyes: 'shades', mouth: 'smirk', acc: 'shades', col: '#7A4FD0', pose: 'hip' },
  eagle: { eyes: 'half', mouth: 'smirk', acc: 'bandana', col: '#F2585E', pose: 'thumbs' },
  dino: { eyes: 'wink', mouth: 'grin', acc: 'cap', col: '#FFB43D', pose: 'thumbs' },
  sauropod: { eyes: 'half', mouth: 'smirk', acc: 'phones', col: '#FF7B8C', pose: 'wave' },
  snowman: { eyes: 'shades', mouth: 'grin', acc: 'shades', col: '#2A2440', pose: 'thumbs' },
  pumpkin: { eyes: 'half', mouth: 'smirk', acc: 'bandana', col: '#7A4FD0', pose: 'hip' },
  robot: { eyes: 'wink', mouth: 'grin', acc: 'phones', col: '#FFB43D', pose: 'wave' },
  alien: { eyes: 'shades', mouth: 'grin', acc: 'shades', col: '#1E2440', pose: 'wave' },
  monster: { eyes: 'half', mouth: 'grin', acc: 'sweatband', col: '#FF7B8C', pose: 'thumbs' },
  ghost: { eyes: 'wink', mouth: 'grin', acc: 'cap', col: '#F2585E', pose: 'wave' },
};
// grown: pose flex|hips|one; cape; belt; bands; plate + emblem; gear
const GROWN = {
  butterfly: { pose: 'one', plate: '#F7D8EC', emblem: 'heart', bands: '#E8478A', gear: 'crown' },
  parrot: { pose: 'flex', cape: '#E8434B', belt: '#2E3A6E', bands: '#FFC93C', emblem: 'star' },
  flamingo: { pose: 'hips', cape: '#2FA8A0', plate: '#E9B640', emblem: 'star', bands: '#2FA8A0' },
  shark: { pose: 'flex', belt: '#F5B52A', bands: '#F5B52A', gear: 'goggles', emblem: 'wave' },
  swan: { pose: 'one', cape: '#8A5BE0', plate: '#E9B640', emblem: 'heart', bands: '#E9B640', gear: 'crown' },
  peacock: { pose: 'hips', plate: '#E9B640', emblem: 'star', bands: '#E9B640' },
  eagle: { pose: 'flex', cape: '#C8283A', belt: '#2E3A6E', bands: '#C8283A', emblem: 'star' },
  dino: { pose: 'flex', cape: '#E8434B', belt: '#2E3A6E', bands: '#E8434B', emblem: 'bolt' },
  sauropod: { pose: 'one', cape: '#7A4FD0', plate: '#E9B640', emblem: 'leaf', bands: '#E9B640' },
  snowman: { pose: 'hips', cape: '#2E86DE', belt: '#2E3A6E', bands: '#2E86DE', gear: 'tophat', emblem: 'snow' },
  pumpkin: { pose: 'flex', cape: '#7A4FD0', belt: '#4A2A6A', bands: '#7A4FD0', emblem: 'star' },
  robot: { pose: 'one', plate: '#4FB8F0', emblem: 'bolt', bands: '#FFC93C' },
  alien: { pose: 'hips', cape: '#7A4FD0', plate: '#C9CEDB', emblem: 'planet', bands: '#7A4FD0' },
  monster: { pose: 'flex', belt: '#E8434B', bands: '#3FB5A8', gear: 'crown', emblem: 'star' },
  ghost: { pose: 'flex', belt: '#7C6CF0', bands: '#7C6CF0', gear: 'crown', emblem: 'star' },
};

export const META_B = {
  butterfly: { food: 'פרח', toy: 'שבשבת', color: '#FCE8F6', spark: '🦋🌸', taps: ['float', 'spin', 'dance'], toyMove: 'toss' },
  parrot: { food: 'קרקר', toy: 'מיקרופון', color: '#E4F7E2', spark: '🦜🎵', taps: ['dance', 'jump', 'wiggle'], toyMove: 'notes' },
  flamingo: { food: 'שרימפס', toy: 'גלגל ים', color: '#FFE6EF', spark: '🦩💗', taps: ['dance', 'spin', 'float'], toyMove: 'ride' },
  shark: { food: 'סושי', toy: 'גלשן', color: '#E3F0FB', spark: '🦈🌊', taps: ['flip', 'wiggle', 'jump'], toyMove: 'ride' },
  swan: { food: 'לחם', toy: 'תיבת נגינה', color: '#EEF1FB', spark: '🦢✨', taps: ['spin', 'float', 'dance'], toyMove: 'notes' },
  peacock: { food: 'ענבים', toy: 'מראה', color: '#E2F3F5', spark: '🦚✨', taps: ['spin', 'dance', 'wiggle'], toyMove: 'stars' },
  eagle: { food: 'סלמון', toy: 'עפיפון', color: '#F4ECE2', spark: '🦅☁️', taps: ['float', 'jump', 'flip'], toyMove: 'fly' },
  dino: { food: 'המבורגר', toy: 'כדורגל', color: '#E8F6DE', spark: '🦖💥', taps: ['jump', 'tumble', 'wiggle'], toyMove: 'roll' },
  sauropod: { food: 'ברוקולי', toy: 'כדור קפיצי', color: '#E2F3EF', spark: '🦕🌿', taps: ['wiggle', 'jump', 'squish'], toyMove: 'bounce' },
  snowman: { food: 'קרטיב', toy: 'מזחלת', color: '#E8F2FD', spark: '⛄❄️', taps: ['squish', 'spin', 'tumble'], toyMove: 'ride' },
  pumpkin: { food: 'סוכרייה', toy: 'קופסת הפתעות', color: '#FFEEDC', spark: '🎃🍬', taps: ['tumble', 'jump', 'squish'], toyMove: 'open' },
  robot: { food: 'סוללה', toy: 'מגנט', color: '#E6ECF5', spark: '🤖⚡', taps: ['dance', 'spin', 'jump'], toyMove: 'stars' },
  alien: { food: 'פיצה', toy: 'חללית', color: '#E9F8E3', spark: '👽🛸', taps: ['float', 'flip', 'wiggle'], toyMove: 'fly' },
  monster: { food: 'עוגייה', toy: 'דובי', color: '#EFE6FB', spark: '👾💜', taps: ['squish', 'tumble', 'dance'], toyMove: 'toss' },
  ghost: { food: 'מרשמלו', toy: 'פנס', color: '#F0EEFA', spark: '👻✨', taps: ['float', 'spin', 'wiggle'], toyMove: 'stars' },
};

// ---------------- per-character features (hooks) ----------------
// X = { d, c, sp, id, baby, adult, hy, hrx, hry, top, bot, w, ground, ax, ay }   (ax/ay: back anchor)
const K = (X) => (X.baby ? 1 : X.adult ? 0.95 : 0.66); // feature scale relative to the baby

const HOOK = {
  butterfly: {
    back(X) {
      const { d, c, sp } = X, s = X.baby ? 1 : X.adult ? 1.05 : 0.72, ax = CX, ay = X.ay;
      for (const side of [-1, 1]) {
        const up = `M${pt(ax + side * 8, ay)} C${pt(ax + side * 40 * s, ay - 150 * s)} ${pt(ax + side * 205 * s, ay - 185 * s)} ${pt(ax + side * 192 * s, ay - 70 * s)} C${pt(ax + side * 185 * s, ay - 10 * s)} ${pt(ax + side * 90 * s, ay + 14 * s)} ${pt(ax + side * 8, ay + 14)}Z`;
        const lo = `M${pt(ax + side * 8, ay + 8)} C${pt(ax + side * 120 * s, ay + 6 * s)} ${pt(ax + side * 160 * s, ay + 80 * s)} ${pt(ax + side * 120 * s, ay + 118 * s)} C${pt(ax + side * 80 * s, ay + 150 * s)} ${pt(ax + side * 30 * s, ay + 100 * s)} ${pt(ax + side * 6, ay + 34)}Z`;
        d.add(shape(d, 'path', { d: lo }, c(sp.wing2), { grad: { cx: 0.5, cy: 0.4 } }));
        const cl2 = d.clip(`<path d="${lo}"/>`);
        d.add(`<g clip-path="${cl2}">${flat('circle', { cx: ax + side * 112 * s, cy: ay + 92 * s, r: 22 * s, fill: d.rg(c('#FF9FD0'), { hl: 0.3 }) })}${flat('circle', { cx: ax + side * 112 * s, cy: ay + 92 * s, r: 10 * s, fill: '#fff', opacity: 0.85 })}</g>`);
        d.add(shape(d, 'path', { d: up }, c(sp.wing), { grad: { cx: 0.6, cy: 0.3 } }));
        const cl = d.clip(`<path d="${up}"/>`);
        const dots = [[150, -120, 15], [178, -88, 12], [186, -50, 10], [110, -150, 11]].map(([x, y, r]) => flat('circle', { cx: ax + side * x * s, cy: ay + y * s, r: r * s, fill: '#fff', opacity: 0.9 })).join('');
        d.add(`<g clip-path="${cl}">${flat('ellipse', { ...ell(ax + side * 110 * s, ay - 82 * s, 50 * s, 38 * s, side * -30), fill: d.rg(c(sp.spot), { hl: 0.4 }) })}${flat('ellipse', { ...ell(ax + side * 110 * s, ay - 82 * s, 26 * s, 19 * s, side * -30), fill: d.rg(c('#B98CF0')) })}${dots}</g>`);
        d.add(gloss(ax + side * 120 * s, ay - 130 * s, 26 * s, 9 * s, 0.6, side * 30));
      }
    },
    headBack(X) {
      const { d, c, hy, hrx, hry } = X, k = K(X);
      for (const side of [-1, 1]) {
        const x0 = CX + side * hrx * 0.25, y0 = hy - hry * 0.8, tip = [CX + side * hrx * 0.8, hy - hry * 1.75];
        d.add(line(`M${pt(x0, y0)} C${pt(x0 + side * 4, y0 - hry * 0.6)} ${pt(tip[0] - side * hrx * 0.45, tip[1] - hry * 0.05)} ${pt(...tip)}`, D(c(X.sp.main), 0.55), 9 * k + 3), line(`M${pt(x0, y0)} C${pt(x0 + side * 4, y0 - hry * 0.6)} ${pt(tip[0] - side * hrx * 0.45, tip[1] - hry * 0.05)} ${pt(...tip)}`, c('#8A6AD8'), 6 * k + 2));
        d.add(shape(d, 'circle', { cx: tip[0], cy: tip[1], r: hrx * 0.13 }, c(X.sp.wing)), gloss(tip[0] - hrx * 0.04, tip[1] - hrx * 0.05, hrx * 0.04, hrx * 0.025, 0.9));
      }
    },
  },
  parrot: {
    back(X) {
      const { d, c } = X, k = K(X), x = CX + X.w * 0.2, y = X.bot - 30 * k;
      d.add(feather(d, x, y, 62, 150 * k, 22 * k, c('#4FA8F0'), { rib: true }), feather(d, x - 8, y, 82, 135 * k, 20 * k, c('#FFD24A'), { rib: true }), feather(d, x + 6, y, 45, 130 * k, 20 * k, c('#F2585E'), { rib: true }));
    },
    headBack(X) {
      const { d, c, hy, hrx, hry } = X;
      const y = hy - hry * 0.85;
      d.add(feather(d, CX + 6, y, -60, hry * 0.75, hrx * 0.13, c('#F2585E')), feather(d, CX - 4, y, -95, hry * 0.85, hrx * 0.14, c('#FFD24A')), feather(d, CX - 10, y, -125, hry * 0.7, hrx * 0.12, c('#6CCB64')));
    },
    headMarks(X, inHead) { // a yellow face patch around the eyes + a pink neck ring
      const { d, c, hy, hrx, hry } = X;
      inHead(flat('ellipse', { cx: CX, cy: hy + hry * 0.2, rx: hrx * 0.8, ry: hry * 0.62, fill: d.rg(c('#C8F08A'), { hl: 0.4, sh: 0.05 }), opacity: 0.85 }) + line(`M${pt(CX - hrx, hy + hry * 0.75)} Q${pt(CX, hy + hry * 1.12)} ${pt(CX + hrx, hy + hry * 0.75)}`, c('#FF8FB8'), 7));
    },
  },
  flamingo: {
    back(X) {
      const { d, c } = X, k = K(X), x = CX + X.w * 0.3, y = X.bot - 40 * k;
      for (const [a, l] of [[-10, 70], [10, 80], [30, 66]]) d.add(feather(d, x, y, a, l * k, 16 * k, c('#FF85AA')));
    },
    headBack(X) {
      const { d, c, hy, hry } = X;
      d.add(feather(d, CX, hy - hry * 0.85, -70, hry * 0.5, hry * 0.12, c('#FF85AA')), feather(d, CX - 4, hy - hry * 0.85, -100, hry * 0.42, hry * 0.1, c('#FFA0BE')));
    },
  },
  shark: {
    headBack(X) { // the dorsal fin, on top
      const { d, c, hy, hrx, hry } = X, s = X.adult ? 1.25 : 1;
      d.add(shape(d, 'path', { d: `M${pt(CX - hrx * 0.42, hy - hry * 0.7)} Q${pt(CX - hrx * 0.05, hy - hry * 1.2 * s)} ${pt(CX + hrx * 0.28, hy - hry * 1.62 * s)} Q${pt(CX + hrx * 0.22, hy - hry * 1.05)} ${pt(CX + hrx * 0.45, hy - hry * 0.7)}Z` }, c(X.sp.fin), { grad: { cx: 0.3, cy: 0.3 } }));
    },
    headMarks(X, inHead) {
      const { d, c, hy, hrx, hry } = X;
      inHead(flat('ellipse', { cx: CX, cy: hy + hry * 0.85, rx: hrx * 0.9, ry: hry * 0.5, fill: d.rg(c(X.sp.belly), { hl: 0.3, sh: 0.05 }) }));
      for (const side of [-1, 1]) for (const k of [0, 1, 2]) d.add(line(`M${pt(CX + side * hrx * (0.78 + k * 0.07), hy + hry * 0.05)} q${f1(side * 4)},${f1(hry * 0.18)} 0,${f1(hry * 0.34)}`, D(c(X.sp.main), 0.4), 2.6, 'opacity="0.7"'));
    },
    back(X) { // tail fin behind the sitting baby
      if (!X.baby) return;
      const { d, c } = X;
      d.add(shape(d, 'path', { d: `M${pt(CX + 40, X.ground - 20)} Q${pt(CX + 120, X.ground - 30)} ${pt(CX + 175, X.ground - 110)} Q${pt(CX + 160, X.ground - 50)} ${pt(CX + 190, X.ground + 2)} Q${pt(CX + 130, X.ground - 10)} ${pt(CX + 60, X.ground + 2)}Z` }, c(X.sp.fin)));
    },
  },
  swan: {
    neck(X) { // a graceful S-curved neck
      const { c } = X, w = X.hrx * 0.5;
      const p = `M${pt(CX, X.neckBot)} C${pt(CX + w * 0.9, X.neckBot - 18)} ${pt(CX - w * 0.9, X.hy + X.hry * 0.9)} ${pt(CX, X.hy + X.hry * 0.4)}`;
      X.d.add(tubeL(X, p, w, c(X.sp.main)));
    },
    back(X) {
      const { d, c } = X, k = K(X), x = CX + X.w * 0.4, y = X.bot - 34 * k;
      for (const [a, l] of [[-40, 60], [-20, 72], [0, 60]]) d.add(feather(d, x, y, a, l * k, 16 * k, c('#F4F0FA')));
    },
    headBack(X) {
      const { d, c, hy, hry } = X;
      if (!X.adult) d.add(feather(d, CX + 2, hy - hry * 0.88, -80, hry * 0.38, hry * 0.1, c('#F4F0FA')), feather(d, CX - 2, hy - hry * 0.88, -110, hry * 0.3, hry * 0.08, c('#F4F0FA')));
    },
  },
  peacock: {
    back(X) { // the big fan of eye-feathers
      const { d, c } = X, s = X.baby ? 1 : X.adult ? 1.2 : 0.72;
      const fx = CX, fy = X.baby ? X.top + 70 : (X.top + X.bot) / 2 + 10, R = 190 * s;
      const n = 11;
      for (let i = 0; i < n; i++) {
        const a = (-170 + (160 * i) / (n - 1)) * Math.PI / 180;
        const ex = fx + Math.cos(a) * R, ey = fy + Math.sin(a) * R * 0.9;
        d.add(line(`M${pt(fx, fy)} L${pt(ex, ey)}`, D(c('#3FB59A'), 0.45), 8 * s), line(`M${pt(fx, fy)} L${pt(ex, ey)}`, c('#7ED6B8'), 4 * s));
      }
      d.add(shape(d, 'path', { d: `M${pt(fx - R * 0.95, fy + 10)} A${f1(R * 0.95)},${f1(R * 0.85)} 0 0 1 ${pt(fx + R * 0.95, fy + 10)}Z` }, c('#3FB59A'), { grad: { cx: 0.5, cy: 0.9, r: 1 } }));
      for (let i = 0; i < n; i++) {
        const a = (-170 + (160 * i) / (n - 1)) * Math.PI / 180;
        const ex = fx + Math.cos(a) * R, ey = fy + Math.sin(a) * R * 0.9, r = 26 * s;
        d.add(shape(d, 'ellipse', ell(ex, ey, r * 1.05, r * 1.25, (a * 180) / Math.PI + 90), c('#5CC9A6'), { sw: 2.5 }));
        d.add(flat('ellipse', { ...ell(ex, ey + 2, r * 0.72, r * 0.85, (a * 180) / Math.PI + 90), fill: d.rg(c('#FFD24A'), { hl: 0.3 }) }), flat('ellipse', { ...ell(ex, ey + 3, r * 0.45, r * 0.55, (a * 180) / Math.PI + 90), fill: d.rg(c('#2E6FC8'), { hl: 0.35 }) }), flat('circle', { cx: ex - r * 0.15, cy: ey - r * 0.1, r: r * 0.12, fill: '#fff', opacity: 0.9 }));
      }
      for (let i = 0; i < n - 1; i++) { // inner row
        const a = (-165 + (150 * (i + 0.5)) / (n - 1)) * Math.PI / 180;
        const ex = fx + Math.cos(a) * R * 0.6, ey = fy + Math.sin(a) * R * 0.55, r = 17 * s;
        d.add(flat('ellipse', { ...ell(ex, ey, r * 0.7, r * 0.85, (a * 180) / Math.PI + 90), fill: d.rg(c('#FFD24A'), { hl: 0.3 }) }), flat('ellipse', { ...ell(ex, ey + 2, r * 0.42, r * 0.5, (a * 180) / Math.PI + 90), fill: c('#2E6FC8') }));
      }
    },
    headBack(X) {
      const { d, c, hy, hrx, hry } = X;
      for (const a of [-60, -90, -120]) {
        const r = (a * Math.PI) / 180, len = hry * 0.7, x0 = CX, y0 = hy - hry * 0.85, tip = [x0 + Math.cos(r) * len, y0 + Math.sin(r) * len];
        d.add(line(`M${pt(x0, y0)} L${pt(...tip)}`, D(c('#3F6FA8'), 0.3), 4), shape(d, 'ellipse', ell(tip[0], tip[1], hrx * 0.08, hrx * 0.12, a + 90), c('#3FB59A'), { sw: 2 }));
      }
    },
    headMarks(X, inHead) {
      const { d, hy, hrx, hry } = X;
      for (const side of [-1, 1]) inHead(flat('ellipse', { ...ell(CX + side * hrx * 0.42, hy - hry * 0.02, hrx * 0.3, hry * 0.12, side * 12), fill: '#fff', opacity: 0.8 }));
    },
  },
  eagle: {
    back(X) {
      const { d, c } = X, k = K(X), x = CX, y = X.bot - 24 * k;
      for (const [a, l] of [[60, 70], [90, 76], [120, 70]]) d.add(feather(d, x, y, a, l * k, 18 * k, c('#FFFFFF')));
      if (X.adult) { // big hero wings spread behind
        for (const side of [-1, 1]) {
          const bx = CX + side * 40, by = X.top + 40;
          for (let i = 0; i < 6; i++) {
            const a = side === 1 ? -50 + i * 16 : -130 - i * 16;
            d.add(feather(d, bx, by, a, 150 - i * 10, 22, c(i % 2 ? '#8A5A38' : '#A06E46'), { rib: true }));
          }
        }
      }
    },
    headMarks(X) { // fierce feather tufts at the cheeks
      const { d, c, hy, hrx, hry } = X;
      for (const side of [-1, 1]) d.add(feather(d, CX + side * hrx * 0.85, hy + hry * 0.4, side === 1 ? 20 : 160, hrx * 0.35, hrx * 0.1, c('#FFFFFF')));
    },
  },
  dino: {
    back(X) { // thick tail with spikes
      const { d, c } = X, k = X.baby ? 1 : X.adult ? 1.25 : 0.85;
      const x = CX + X.w * 0.5, y = X.bot - 30 * k, tip = [x + 150 * k, y - 70 * k];
      const p = taper(x, y, 30 * k, tip, [x + 110 * k, y + 10 * k]);
      for (let i = 0; i < 4; i++) { const t = 0.25 + i * 0.18, px = x + (tip[0] - x) * t, py = y - 30 * k * (1 - t) + (tip[1] - y) * t * t - 6; d.add(shape(d, 'path', { d: `M${pt(px - 12 * k, py + 6)} L${pt(px + 2 * k, py - 26 * k * (1 - t * 0.5))} L${pt(px + 14 * k, py + 4)}Z` }, c(X.sp.spike), { sw: 2.5 })); }
      d.add(shape(d, 'path', { d: p }, c(X.sp.main)));
    },
    headBack(X) {
      const { d, c, hy, hrx, hry } = X;
      for (const [dx, h] of [[-0.42, 0.32], [-0.14, 0.44], [0.16, 0.42], [0.44, 0.3]]) {
        const x = CX + dx * hrx, y = hy - hry * Math.sqrt(1 - dx * dx) * 0.98 + 6;
        d.add(shape(d, 'path', { d: `M${pt(x - hrx * 0.13, y + 6)} Q${pt(x - hrx * 0.05, y - hry * h * 0.6)} ${pt(x + hrx * 0.02, y - hry * h)} Q${pt(x + hrx * 0.08, y - hry * h * 0.5)} ${pt(x + hrx * 0.13, y + 6)}Z` }, c(X.sp.spike), { sw: 2.5 }));
      }
    },
    headMarks(X, inHead) {
      const { d, c, hy, hrx, hry } = X;
      inHead(flat('ellipse', { cx: CX, cy: hy + hry * 0.78, rx: hrx * 0.82, ry: hry * 0.48, fill: d.rg(c(X.sp.belly), { hl: 0.3, sh: 0.05 }) }) + [[0.62, -0.5, 0.1], [0.78, -0.25, 0.07], [-0.7, -0.45, 0.08]].map(([x, y, r]) => flat('circle', { cx: CX + x * hrx, cy: hy + y * hry, r: r * hrx, fill: D(c(X.sp.main), 0.18), opacity: 0.7 })).join(''));
    },
  },
  sauropod: {
    back(X) { // a long tail lying on the ground
      const { d, c } = X, k = X.baby ? 1 : X.adult ? 1.2 : 0.85;
      const x = CX + X.w * 0.5, y = X.ground - 28 * k, tip = [x + 175 * k, X.ground - 50 * k];
      d.add(shape(d, 'path', { d: taper(x, y, 26 * k, tip, [x + 120 * k, y + 22 * k]) }, c(X.sp.main)));
      for (const t of [0.3, 0.55]) d.add(flat('circle', { cx: x + (tip[0] - x) * t, cy: y + 4 - 8 * t, r: 8 * k * (1 - t * 0.6), fill: c(X.sp.spot), opacity: 0.8 }));
    },
    neck(X) {
      const { d, c } = X, w = X.hrx * 0.72;
      const p = `M${pt(CX, X.neckBot)} C${pt(CX - 6, X.neckBot - 30)} ${pt(CX + 10, X.hy + X.hry * 0.4)} ${pt(CX, X.hy + X.hry * 0.4)}`;
      d.add(tube(d, p, w, c(X.sp.main)));
      d.add(line(`M${pt(CX - w * 0.15, X.neckBot - 6)} L${pt(CX - w * 0.15, X.hy + X.hry * 0.9)}`, L(c(X.sp.belly), 0.1), w * 0.45, 'opacity="0.9"'));
      for (const y of [0.3, 0.6]) d.add(flat('circle', { cx: CX + w * 0.32, cy: X.neckBot + (X.hy + X.hry - X.neckBot) * y, r: w * 0.12, fill: c(X.sp.spot), opacity: 0.8 }));
    },
    headBack(X) {
      const { d, c, hy, hrx, hry } = X;
      for (const side of [-1, 1]) d.add(shape(d, 'circle', { cx: CX + side * hrx * 0.35, cy: hy - hry * 0.86, r: hrx * 0.13 }, c(X.sp.spot)));
    },
    headMarks(X, inHead) {
      const { d, c, hy, hrx, hry } = X;
      inHead([[0.66, -0.45, 0.1], [0.8, -0.15, 0.07], [-0.72, -0.4, 0.09]].map(([x, y, r]) => flat('circle', { cx: CX + x * hrx, cy: hy + y * hry, r: r * hrx, fill: c(X.sp.spot), opacity: 0.8 })).join(''));
    },
    body(X, inT) {
      const { d, c } = X;
      inT([[-0.85, 0.3, 0.2], [0.9, 0.45, 0.17], [-0.75, 0.7, 0.13], [0.8, 0.8, 0.1]].map(([x, y, r]) => flat('circle', { cx: CX + x * X.w, cy: X.top + y * (X.bot - X.top), r: r * X.w, fill: c(X.sp.spot), opacity: 0.8 })).join(''));
    },
  },
  snowman: {
    headFront(X) {
      const { d, c, hy, hrx, hry } = X;
      if (X.baby) { // a little twig sprout
        d.add(line(`M${pt(CX + 4, hy - hry * 0.92)} Q${pt(CX + 2, hy - hry * 1.25)} ${pt(CX + 14, hy - hry * 1.4)} M${pt(CX + 4, hy - hry * 1.1)} q-12,-8 -16,-20`, '#6A4A32', 7));
      }
    },
    collar(X) { // the red scarf, every stage
      const { d, c } = X, y = X.neckY, w = X.neckW, col = c(X.sp.scarf);
      d.add(shape(d, 'path', { d: `M${pt(CX - w, y - 8)} Q${pt(CX, y + 14)} ${pt(CX + w, y - 8)} L${pt(CX + w * 1.02, y + 8)} Q${pt(CX, y + 34)} ${pt(CX - w * 1.02, y + 8)}Z` }, col));
      for (const x of [-0.6, -0.2, 0.2, 0.6]) d.add(line(`M${pt(CX + x * w, y + 1 + Math.abs(x) * -10 + 10)} l0,${f1(12)}`, L(col, 0.6), 4, 'opacity="0.8"'));
      const sx = CX + w * 0.45, sl = X.baby ? 58 : X.adult ? 62 : 46;
      d.add(shape(d, 'path', { d: `M${pt(sx - 12, y + 16)} L${pt(sx + 18, y + 16)} L${pt(sx + 24, y + sl)} L${pt(sx - 4, y + sl + 2)}Z` }, col));
      d.add(line(`M${pt(sx - 3, y + sl - 12)} L${pt(sx + 22, y + sl - 13)}`, L(col, 0.6), 4), ...[0, 1, 2].map((i) => line(`M${pt(sx - 2 + i * 9, y + sl + 1)} l1,9`, col, 4)));
    },
    body(X, inT) { // coal buttons
      const { d } = X, n = X.baby ? 2 : 3, y0 = X.baby ? X.top + 70 : X.top + 50, step = X.baby ? 36 : X.adult ? 30 : 28;
      for (let i = 0; i < n; i++) d.add(shape(d, 'circle', { cx: CX, cy: y0 + i * step, r: X.baby ? 9 : 7 }, '#4A4660', { sw: 2 }), gloss(CX - 2, y0 + i * step - 3, 2.5, 1.6, 0.8));
    },
  },
  pumpkin: {
    headFront(X) {
      const { d, c, hy, hrx, hry } = X, k = X.baby ? 1 : 0.8;
      const sx = CX + 2, sy = hy - hry * 0.88;
      d.add(shape(d, 'path', { d: `M${pt(sx - 9 * k, sy + 8)} Q${pt(sx - 10 * k, sy - 24 * k)} ${pt(sx + 6 * k, sy - 34 * k)} L${pt(sx + 16 * k, sy - 28 * k)} Q${pt(sx + 6 * k, sy - 16 * k)} ${pt(sx + 9 * k, sy + 8)}Z` }, '#8A6A3E', { sw: 2.5 }));
      d.add(shape(d, 'path', { d: `M${pt(sx + 6, sy - 6)} Q${pt(sx + 30 * k, sy - 40 * k)} ${pt(sx + 62 * k, sy - 22 * k)} Q${pt(sx + 40 * k, sy + 4)} ${pt(sx + 6, sy - 6)}Z` }, c('#7CC85A'), { sw: 2.5 }));
      d.add(line(`M${pt(sx - 6, sy - 4)} q${f1(-26 * k)},${f1(-10 * k)} ${f1(-26 * k)},${f1(-26 * k)} q0,${f1(-12 * k)} ${f1(12 * k)},${f1(-10 * k)}`, c('#6DB244'), 4));
    },
    body(X, inT) {
      const { d, c } = X;
      for (const x of [-0.5, 0, 0.5]) inT(line(`M${pt(CX + x * X.w * 0.9, X.top)} Q${pt(CX + x * X.w * 1.4, (X.top + X.bot) / 2)} ${pt(CX + x * X.w * 0.9, X.bot)}`, D(c(X.sp.main), 0.22), 3.5, 'opacity="0.6"'));
    },
  },
  robot: {
    headBack(X) { // ear bolts
      const { d, c, hy, hrx, hry } = X;
      for (const side of [-1, 1]) d.add(shape(d, 'rect', { x: CX + side * hrx * 1.04 - hrx * 0.11, y: hy - hry * 0.3, width: hrx * 0.22, height: hry * 0.6, rx: hrx * 0.08 }, c(X.sp.accent)), flat('circle', { cx: CX + side * hrx * 1.08, cy: hy, r: hrx * 0.04, fill: '#fff', opacity: 0.9 }));
    },
    headMarks(X, inHead) { // a light face plate
      const { d, c, hy, hrx, hry } = X;
      d.add(shape(d, 'rect', { x: CX - hrx * 0.82, y: hy - hry * 0.55, width: hrx * 1.64, height: hry * 1.28, rx: hrx * 0.32 }, c(X.sp.belly), { sw: 2.5, grad: { hl: 0.4, sh: 0.06 } }));
      for (const [x, y] of [[-0.88, -0.75], [0.88, -0.75], [-0.88, 0.78], [0.88, 0.78]]) d.add(flat('circle', { cx: CX + x * hrx, cy: hy + y * hry, r: 3.2, fill: D(c(X.sp.main), 0.35) }));
    },
    headFront(X) { // antenna
      const { d, c, hy, hrx, hry } = X;
      if (X.noAntenna) return;
      d.add(line(`M${pt(CX, hy - hry * 0.92)} L${pt(CX, hy - hry * 1.38)}`, D(c(X.sp.main), 0.4), 7), line(`M${pt(CX, hy - hry * 0.92)} L${pt(CX, hy - hry * 1.38)}`, c('#DCE4F0'), 3.5));
      d.add(shape(d, 'circle', { cx: CX, cy: hy - hry * 1.42, r: hrx * 0.13 }, c('#FF6B7A')), gloss(CX - 3, hy - hry * 1.47, 3, 2, 0.9));
      d.add(shape(d, 'rect', { x: CX - hrx * 0.16, y: hy - hry * 1.02, width: hrx * 0.32, height: hry * 0.12, rx: 3 }, c(X.sp.limbs), { sw: 2.2 }));
    },
    body(X, inT) { // a chest panel with lights
      const { d, c } = X;
      if (X.adult) return;
      const w = X.baby ? 40 : 26, y = X.baby ? X.top + 60 : X.top + 24, h = X.baby ? 44 : 34;
      d.add(shape(d, 'rect', { x: CX - w, y, width: w * 2, height: h, rx: 8 }, c('#5A6A8A'), { sw: 2.5 }));
      [['#FF6B7A', -0.55], ['#FFD24A', 0], ['#6FE08C', 0.55]].forEach(([col, x]) => d.add(flat('circle', { cx: CX + x * w, cy: y + h * 0.38, r: X.baby ? 6.5 : 5, fill: col }), flat('circle', { cx: CX + x * w - 1.5, cy: y + h * 0.38 - 1.5, r: 1.8, fill: '#fff' })));
      d.add(flat('rect', { x: CX - w * 0.7, y: y + h * 0.66, width: w * 1.4, height: 5, rx: 2.5, fill: c(X.sp.accent) }));
    },
  },
  alien: {
    headBack(X) {
      const { d, c, hy, hrx, hry } = X, k = K(X);
      for (const side of [-1, 1]) {
        const x0 = CX + side * hrx * 0.4, y0 = hy - hry * 0.75, tip = [CX + side * hrx * 0.72, hy - hry * 1.55];
        const p = `M${pt(x0, y0)} Q${pt(x0 + side * hrx * 0.02, tip[1] + hry * 0.25)} ${pt(...tip)}`;
        d.add(line(p, D(c(X.sp.main), 0.5), 9 * k + 5), line(p, c(X.sp.main), 9 * k + 1));
        d.add(shape(d, 'circle', { cx: tip[0], cy: tip[1], r: hrx * 0.12 }, c('#FFD24A')), gloss(tip[0] - 3, tip[1] - 4, 3, 2, 0.9));
      }
    },
    headMarks(X, inHead) {
      const { d, c, hy, hrx, hry } = X;
      inHead([[0.62, -0.62, 0.09], [0.78, -0.35, 0.06], [-0.66, -0.58, 0.07]].map(([x, y, r]) => flat('circle', { cx: CX + x * hrx, cy: hy + y * hry, r: r * hrx, fill: c(X.sp.spot), opacity: 0.85 })).join(''));
    },
    body(X, inT) {
      const { d, c } = X;
      inT([[-0.8, 0.35, 0.14], [0.85, 0.55, 0.11]].map(([x, y, r]) => flat('circle', { cx: CX + x * X.w, cy: X.top + y * (X.bot - X.top), r: r * X.w, fill: c(X.sp.spot), opacity: 0.85 })).join(''));
    },
  },
  monster: {
    headBack(X) { // two horns
      const { d, c, hy, hrx, hry } = X, s = X.adult ? 1.3 : 1;
      for (const side of [-1, 1]) {
        const bx = CX + side * hrx * 0.55, by = hy - hry * 0.7;
        d.add(shape(d, 'path', { d: `M${pt(bx - side * hrx * 0.18, by + 6)} Q${pt(bx - side * hrx * 0.05, by - hry * 0.5 * s)} ${pt(bx + side * hrx * 0.25 * s, by - hry * 0.72 * s)} Q${pt(bx + side * hrx * 0.12, by - hry * 0.3)} ${pt(bx + side * hrx * 0.2, by + 8)}Z` }, c(X.sp.horn)));
      }
    },
    headMarks(X, inHead) {
      const { d, c, hy, hrx, hry } = X;
      inHead([[0.68, -0.4, 0.11], [0.82, -0.08, 0.07], [-0.74, -0.3, 0.09], [-0.6, 0.62, 0.06]].map(([x, y, r]) => flat('circle', { cx: CX + x * hrx, cy: hy + y * hry, r: r * hrx, fill: c(X.sp.spot), opacity: 0.85 })).join(''));
    },
    headFront(X) { // a fluffy tuft
      const { d, c, hy, hrx, hry } = X;
      if (X.adult) return;
      d.add(shape(d, 'path', { d: `M${pt(CX - hrx * 0.2, hy - hry + 6)} Q${pt(CX - hrx * 0.3, hy - hry * 1.3)} ${pt(CX - hrx * 0.05, hy - hry * 1.32)} Q${pt(CX - hrx * 0.08, hy - hry * 1.12)} ${pt(CX + hrx * 0.04, hy - hry * 1.08)} Q${pt(CX + hrx * 0.12, hy - hry * 1.38)} ${pt(CX + hrx * 0.3, hy - hry * 1.2)} Q${pt(CX + hrx * 0.18, hy - hry * 1.05)} ${pt(CX + hrx * 0.2, hy - hry + 6)}Z` }, c(X.sp.main)));
    },
    body(X, inT) {
      const { d, c } = X;
      inT([[-0.85, 0.3, 0.16], [0.88, 0.5, 0.13], [-0.7, 0.75, 0.1]].map(([x, y, r]) => flat('circle', { cx: CX + x * X.w, cy: X.top + y * (X.bot - X.top), r: r * X.w, fill: c(X.sp.spot), opacity: 0.85 })).join(''));
    },
  },
  ghost: {},
};
const hook = (name, X, ...a) => { const h = HOOK[X.id][name]; if (h) h(X, ...a); };

// ---------------- head ----------------
function headPath(sp, hy, hrx, hry, jaw = 0.58) {
  if (sp.head === 'box') {
    const w = hrx * 0.98, h = hry * 0.92, r = hrx * 0.38;
    return `M${pt(CX - w + r, hy - h)} L${pt(CX + w - r, hy - h)} Q${pt(CX + w, hy - h)} ${pt(CX + w, hy - h + r)} L${pt(CX + w, hy + h - r)} Q${pt(CX + w, hy + h)} ${pt(CX + w - r, hy + h)} L${pt(CX - w + r, hy + h)} Q${pt(CX - w, hy + h)} ${pt(CX - w, hy + h - r)} L${pt(CX - w, hy - h + r)} Q${pt(CX - w, hy - h)} ${pt(CX - w + r, hy - h)}Z`;
  }
  if (sp.head === 'pumpkin') {
    return `M${pt(CX, hy - hry * 0.86)} C${pt(CX + hrx * 0.25, hy - hry * 1.04)} ${pt(CX + hrx * 0.98, hy - hry * 1.02)} ${pt(CX + hrx * 1.02, hy - hry * 0.02)} C${pt(CX + hrx * 1.04, hy + hry * 0.78)} ${pt(CX + hrx * 0.6, hy + hry * 1.0)} ${pt(CX, hy + hry * 0.98)} C${pt(CX - hrx * 0.6, hy + hry * 1.0)} ${pt(CX - hrx * 1.04, hy + hry * 0.78)} ${pt(CX - hrx * 1.02, hy - hry * 0.02)} C${pt(CX - hrx * 0.98, hy - hry * 1.02)} ${pt(CX - hrx * 0.25, hy - hry * 1.04)} ${pt(CX, hy - hry * 0.86)}Z`;
  }
  if (sp.head === 'alien') {
    return `M${pt(CX, hy - hry * 1.04)} C${pt(CX + hrx * 0.78, hy - hry * 1.04)} ${pt(CX + hrx * 1.06, hy - hry * 0.45)} ${pt(CX + hrx * 0.98, hy + hry * 0.15)} C${pt(CX + hrx * 0.88, hy + hry * 0.75)} ${pt(CX + hrx * 0.42, hy + hry * 0.98)} ${pt(CX, hy + hry * 0.98)} C${pt(CX - hrx * 0.42, hy + hry * 0.98)} ${pt(CX - hrx * 0.88, hy + hry * 0.75)} ${pt(CX - hrx * 0.98, hy + hry * 0.15)} C${pt(CX - hrx * 1.06, hy - hry * 0.45)} ${pt(CX - hrx * 0.78, hy - hry * 1.04)} ${pt(CX, hy - hry * 1.04)}Z`;
  }
  return `M${pt(CX, hy - hry)} C${pt(CX + hrx * 0.62, hy - hry)} ${pt(CX + hrx, hy - hry * 0.55)} ${pt(CX + hrx, hy + hry * 0.02)} C${pt(CX + hrx, hy + hry * 0.62)} ${pt(CX + hrx * jaw, hy + hry)} ${pt(CX, hy + hry)} C${pt(CX - hrx * jaw, hy + hry)} ${pt(CX - hrx, hy + hry * 0.62)} ${pt(CX - hrx, hy + hry * 0.02)} C${pt(CX - hrx, hy - hry * 0.55)} ${pt(CX - hrx * 0.62, hy - hry)} ${pt(CX, hy - hry)}Z`;
}

// face: { eyes: normal|half|wink|shades|brave, brows, mouth: open|grin|smirk, fang }
function drawHead(X, F) {
  const { d, c, sp, hy, hrx, hry } = X;
  const adult = X.adult;
  const headCol = c(sp.headCol || sp.main), main = c(sp.main), belly = c(sp.belly);
  const outline = sp.lineCol ? { outline: sp.lineCol } : {};
  hook('headBack', X);
  if (F.hood) d.add(shape(d, 'path', { d: `M${pt(CX - hrx * 1.18, hy + hry * 0.9)} C${pt(CX - hrx * 1.35, hy - hry * 0.4)} ${pt(CX - hrx * 0.9, hy - hry * 1.25)} ${pt(CX, hy - hry * 1.2)} C${pt(CX + hrx * 0.9, hy - hry * 1.25)} ${pt(CX + hrx * 1.35, hy - hry * 0.4)} ${pt(CX + hrx * 1.18, hy + hry * 0.9)}Z` }, F.hood));
  const jaw = adult && !['shark', 'ghost', 'snowman'].includes(X.id) && sp.body !== 'bird' ? 0.66 : 0.58;
  const hp = headPath(sp, hy, hrx, hry, jaw);
  X.headPath = hp;
  if (X.mergedHead) d.add(`<path d="${hp}" fill="${d.rg(headCol, { cx: 0.36, cy: 0.26, r: 0.85 })}"/>`);
  else d.add(shape(d, 'path', { d: hp }, headCol, { grad: { cx: 0.36, cy: 0.26, r: 0.85 }, ...outline }));
  const hc = d.clip(`<path d="${hp}"/>`);
  const inHead = (s) => d.add(`<g clip-path="${hc}">${s}</g>`);
  if (sp.head === 'pumpkin') for (const x of [-0.62, -0.25, 0.25, 0.62]) inHead(line(`M${pt(CX + x * hrx * 0.45, hy - hry * 0.92)} Q${pt(CX + x * hrx * 1.5, hy)} ${pt(CX + x * hrx * 0.7, hy + hry)}`, D(headCol, 0.25), 4, 'opacity="0.55"'));
  if (sp.body === 'bird' && !sp.headCol && X.id !== 'swan') inHead(flat('ellipse', { cx: CX, cy: hy + hry * 0.75, rx: hrx * 0.7, ry: hry * 0.4, fill: d.rg(belly, { hl: 0.35, sh: 0.05 }), opacity: 0.9 }));
  hook('headMarks', X, inHead);

  // eyes
  const H = hrx / 1.1;
  const es = X.es * (sp.eyeK || 1);
  let ey = hy + hry * 0.06, ex = hrx * 0.4, erx = H * 0.17 * es, ery = H * 0.2 * es;
  if (sp.head === 'alien') { ey = hy + hry * 0.08; ex = hrx * 0.42; }
  if (sp.cyclops) { ex = 0; erx *= 1.7; ery *= 1.6; ey = hy - hry * 0.02; }
  if (sp.head === 'box') { ey = hy - hry * 0.02; }
  const E = { ey, ex, erx, ery };
  const lidCol = headCol;
  const browCol = sp.lineCol ? D(sp.lineCol, 0.35) : D(headCol, 0.55);
  const sides = sp.cyclops ? [0] : [-1, 1];
  for (const side of sides) {
    const x = CX + side * ex;
    const mode = F.eyes === 'wink' ? (side === 1 || sp.cyclops ? 'closed' : 'normal') : F.eyes;
    if (mode === 'shades') continue;
    if (mode === 'closed') { d.add(line(`M${pt(x - erx * 1.05, ey + ery * 0.15)} Q${pt(x, ey - ery * 0.95)} ${pt(x + erx * 1.05, ey + ery * 0.15)}`, '#2A1C30', 5.5)); continue; }
    if (sp.cyclops) d.add(shape(d, 'ellipse', { cx: x, cy: ey, rx: erx * 1.28, ry: ery * 1.22 }, '#FFFFFF', { sw: 3, outline: D(main, 0.5) }));
    d.add(eye(d, x, ey, erx, ery, sp.iris));
    if (mode === 'half' || mode === 'brave') {
      const cl = d.clip(`<ellipse cx="${f1(x)}" cy="${f1(ey)}" rx="${f1(erx + 1)}" ry="${f1(ery + 1)}"/>`);
      let yo = mode === 'half' ? ey - ery * 0.12 : ey - ery * 0.55, yi = mode === 'half' ? ey - ery * 0.12 : ey - ery * 0.22;
      const sd = side || 1;
      if (sp.cyclops && mode === 'brave') { yo = ey - ery * 0.62; yi = ey - ery * 0.62; }
      const xo = x + sd * erx * 1.1, xi = x - sd * erx * 1.1;
      const mid = sp.cyclops && mode === 'brave' ? ey - ery * 0.38 : (yo + yi) / 2 - ery * 0.1;
      d.add(`<g clip-path="${cl}"><path d="M${pt(xo, ey - ery * 1.3)} L${pt(xo, yo)} Q${pt(x, mid)} ${pt(xi, yi)} L${pt(xi, ey - ery * 1.3)}Z" fill="${d.rg(sp.cyclops ? '#FFFFFF' : lidCol, { hl: 0.15, sh: 0.15 })}"/></g>`);
      d.add(line(`M${pt(xo + sd * 2, yo)} Q${pt(x, mid)} ${pt(xi - sd * 1, yi)}`, '#2A1C30', 3.6));
    }
    if (mode === 'half' && side <= 0) d.add(line(`M${pt(x - erx * 1.0, ey - ery * (sp.cyclops ? 1.5 : 1.15))} Q${pt(x, ey - ery * (sp.cyclops ? 2.0 : 1.75))} ${pt(x + erx * 1.0, ey - ery * (sp.cyclops ? 1.6 : 1.3))}`, browCol, 4.5));
    if (F.brows) {
      if (sp.cyclops) {
        for (const s2 of [-1, 1]) { const bx0 = x + s2 * erx * 1.3, bx1 = x + s2 * erx * 0.15, by0 = ey - ery * 1.75, by1 = ey - ery * 1.45; d.add(`<path d="M${pt(bx0, by0 + 2)} Q${pt((bx0 + bx1) / 2, by0 - 5)} ${pt(bx1, by1)} Q${pt((bx0 + bx1) / 2, by0 + 4)} ${pt(bx0, by0 + 2)}Z" fill="${browCol}" stroke="${browCol}" stroke-width="5" stroke-linejoin="round"/>`); }
      } else {
        const bx0 = x + side * erx * 1.15, bx1 = x - side * erx * 0.95, by0 = ey - ery * 1.5, by1 = ey - ery * 1.12;
        d.add(`<path d="M${pt(bx0, by0 + 2)} Q${pt((bx0 + bx1) / 2, by0 - 5)} ${pt(bx1, by1)} Q${pt((bx0 + bx1) / 2, by0 + 4)} ${pt(bx0, by0 + 2)}Z" fill="${browCol}" stroke="${browCol}" stroke-width="5" stroke-linejoin="round"/>`);
      }
    }
  }
  // blush
  for (const side of [-1, 1]) d.add(flat('ellipse', { cx: CX + side * hrx * (sp.cyclops ? 0.68 : 0.64), cy: hy + hry * 0.38, rx: hrx * 0.16, ry: hry * 0.09, fill: '#FF7FA0', opacity: adult ? 0.3 : X.baby ? 0.45 : 0.42, filter: 'url(#blur3)' }));

  // mouth / beak / nose
  const m = hrx * 0.13;
  const M = (x, y, mm, o = {}) => {
    if (F.mouth === 'smirk') return smirk(x, y, mm);
    if (F.mouth === 'grin') return grin(d, x, y, mm * 1.05, (o.wide || 1) * 1.3, F.fang, sp.teeth);
    return mouth(d, x, y, mm, o);
  };
  const mz = sp.muzzle;
  if (mz === 'none') {
    const my = hy + hry * (sp.cyclops ? 0.5 : sp.head === 'alien' ? 0.5 : 0.4);
    if (X.id === 'ghost' && F.mouth === 'open') d.add(mouth(d, CX, my, m * 1.05, { wide: 1.3 }));
    else d.add(M(CX, my, m * (sp.head === 'alien' ? 0.9 : 1.1), { wide: sp.teeth ? 1.9 : 1.6 }));
  }
  if (mz === 'dino') {
    d.add(flat('ellipse', { cx: CX - hrx * 0.13, cy: hy + hry * 0.3, rx: 4, ry: 3, fill: D(main, 0.45) }), flat('ellipse', { cx: CX + hrx * 0.13, cy: hy + hry * 0.3, rx: 4, ry: 3, fill: D(main, 0.45) }));
    d.add(M(CX, hy + hry * 0.45, m * 1.15, { wide: 1.8 }));
    if (F.mouth !== 'smirk') for (const side of [-1, 1]) d.add(`<path d="M${pt(CX + side * m * 1.1, hy + hry * 0.45 + 1)} l${f1(side * -4)},9 l${f1(side * -5)},-8Z" fill="#fff" stroke="#4A1A2E" stroke-width="1.6" stroke-linejoin="round"/>`);
  }
  if (mz === 'carrot') {
    const ny = hy + hry * 0.26;
    d.add(M(CX, hy + hry * 0.55, m * 0.95, { wide: 1.4 }));
    d.add(shape(d, 'path', { d: `M${pt(CX - 6, ny - hrx * 0.1)} Q${pt(CX + hrx * 0.25, ny - hrx * 0.07)} ${pt(CX + hrx * 0.6, ny + hrx * 0.06)} Q${pt(CX + hrx * 0.25, ny + hrx * 0.12)} ${pt(CX - 6, ny + hrx * 0.1)} Q${pt(CX - hrx * 0.12, ny)} ${pt(CX - 6, ny - hrx * 0.1)}Z` }, c('#FF9A3C'), { sw: 2.5, grad: { cx: 0.3, cy: 0.3 } }));
    for (const t of [0.25, 0.45]) d.add(line(`M${pt(CX + hrx * t, ny - hrx * 0.06 * (1 - t))} l2,${f1(hrx * 0.09)}`, D(c('#FF9A3C'), 0.4), 2));
  }
  if (mz === 'pumpkin') { // carved, glowing: a triangle nose + the mouth
    const ny = hy + hry * 0.3, nw = hrx * 0.09;
    d.add(`<path d="M${pt(CX, ny - nw)} L${pt(CX + nw, ny + nw * 0.6)} L${pt(CX - nw, ny + nw * 0.6)}Z" fill="${d.rg('#FFE066', { hl: 0.4 })}" stroke="#8A3A14" stroke-width="3" stroke-linejoin="round"/>`);
    const my = hy + hry * 0.5;
    if (F.mouth === 'smirk') d.add(smirk(CX, my, m * 1.1));
    else {
      const mw = m * (F.mouth === 'grin' ? 2.3 : 1.6), mh = m * (F.mouth === 'grin' ? 1.5 : 1.3);
      const top = `M${pt(CX - mw, my)} L${pt(CX - mw * 0.55, my + 4)} L${pt(CX - mw * 0.35, my - 3)} L${pt(CX - mw * 0.1, my + 4)} L${pt(CX + mw * 0.1, my + 4)} L${pt(CX + mw * 0.35, my - 3)} L${pt(CX + mw * 0.55, my + 4)} L${pt(CX + mw, my)}`;
      const p = `${top} Q${pt(CX + mw * 0.8, my + mh)} ${pt(CX, my + mh)} Q${pt(CX - mw * 0.8, my + mh)} ${pt(CX - mw, my)}Z`;
      d.add(`<path d="${p}" fill="${d.rg('#FFD84A', { hl: 0.45, cx: 0.5, cy: 0.3 })}" stroke="#8A3A14" stroke-width="3" stroke-linejoin="round"/>`);
      d.add(`<path d="M${pt(CX - mw * 0.2, my + mh * 0.98)} L${pt(CX - mw * 0.08, my + mh * 0.6)} L${pt(CX + mw * 0.04, my + mh * 0.98)}Z" fill="#8A3A14"/>`);
    }
  }
  if (mz === 'beak' || mz === 'hook' || mz === 'flamingo' || mz === 'swan') {
    const by2 = hy + hry * 0.34, bw2 = hrx * (mz === 'hook' ? 0.2 : mz === 'flamingo' ? 0.19 : 0.18), bc = c(sp.beak);
    const open = F.mouth === 'grin' || F.mouth === 'open' ? 1 : 0;
    if (mz === 'swan') d.add(shape(d, 'path', { d: `M${pt(CX - bw2 * 1.15, by2 + 2)} Q${pt(CX, by2 - bw2 * 1.5)} ${pt(CX + bw2 * 1.15, by2 + 2)}Z` }, '#3D3A4E', { sw: 2 }));
    if (open) { // open mouth under the beak
      d.add(shape(d, 'path', { d: `M${pt(CX - bw2 * 0.9, by2 + 6)} Q${pt(CX, by2 + bw2 * 2.0)} ${pt(CX + bw2 * 0.9, by2 + 6)}Z` }, '#C2405A', { sw: 2.2 }), flat('ellipse', { cx: CX, cy: by2 + bw2 * 1.1, rx: bw2 * 0.45, ry: bw2 * 0.28, fill: '#FF8FA6' }));
    }
    if (mz === 'hook') {
      d.add(shape(d, 'path', { d: `M${pt(CX - bw2 * 0.7, by2 + bw2 * 0.6)} Q${pt(CX, by2 + bw2 * (open ? 1.9 : 1.2))} ${pt(CX + bw2 * 0.7, by2 + bw2 * 0.6)}Z` }, D(bc, 0.25), { sw: 2 }));
      d.add(shape(d, 'path', { d: `M${pt(CX - bw2, by2 - 2)} Q${pt(CX, by2 - bw2 * 0.9)} ${pt(CX + bw2, by2 - 2)} Q${pt(CX + bw2 * 0.75, by2 + bw2 * 0.9)} ${pt(CX + 2, by2 + bw2 * 1.45)} Q${pt(CX - bw2 * 0.25, by2 + bw2 * 1.2)} ${pt(CX - bw2 * 0.5, by2 + bw2 * 0.75)} Q${pt(CX - bw2 * 0.9, by2 + bw2 * 0.5)} ${pt(CX - bw2, by2 - 2)}Z` }, bc, { sw: 2.4, grad: { cx: 0.35, cy: 0.25 } }));
      if (F.mouth === 'smirk') d.add(line(`M${pt(CX + bw2 * 0.6, by2 + bw2 * 0.9)} q${f1(bw2 * 0.6)},${f1(bw2 * 0.1)} ${f1(bw2 * 1.1)},${f1(-bw2 * 0.5)}`, '#4A1A2E', 3));
    } else if (mz === 'flamingo') {
      const p = `M${pt(CX - bw2, by2)} Q${pt(CX, by2 - bw2 * 0.8)} ${pt(CX + bw2, by2)} Q${pt(CX + bw2 * 0.9, by2 + bw2 * 1.1)} ${pt(CX + bw2 * 0.2, by2 + bw2 * 1.9)} Q${pt(CX - bw2 * 0.2, by2 + bw2 * 2.1)} ${pt(CX - bw2 * 0.4, by2 + bw2 * 1.6)} Q${pt(CX - bw2 * 0.9, by2 + bw2 * 0.8)} ${pt(CX - bw2, by2)}Z`;
      d.add(shape(d, 'path', { d: p }, bc, { sw: 2.4, outline: '#B87890' }));
      const cl = d.clip(`<path d="${p}"/>`);
      d.add(`<g clip-path="${cl}"><rect x="${f1(CX - bw2 * 1.2)}" y="${f1(by2 + bw2 * 1.05)}" width="${f1(bw2 * 2.4)}" height="${f1(bw2 * 1.5)}" fill="#3D3A4E"/></g>`, `<path d="${p}" fill="none" stroke="#5A3A50" stroke-width="2.4" stroke-linejoin="round"/>`);
      if (F.mouth === 'smirk') d.add(line(`M${pt(CX + bw2 * 0.95, by2 + bw2 * 0.4)} q${f1(bw2 * 0.6)},${f1(bw2 * 0.1)} ${f1(bw2 * 1.0)},${f1(-bw2 * 0.6)}`, '#4A1A2E', 3));
    } else {
      d.add(shape(d, 'path', { d: `M${pt(CX - bw2 * 1.1, by2 + 4)} Q${pt(CX, by2 - bw2 * 0.9)} ${pt(CX + bw2 * 1.1, by2 + 4)} Q${pt(CX + bw2 * 0.3, by2 + bw2 * (F.mouth === 'smirk' ? 0.8 : 0.5))} ${pt(CX - bw2 * 1.1, by2 + 4)}Z` }, bc, { sw: 2.2 }));
      if (!open) d.add(shape(d, 'path', { d: `M${pt(CX - bw2 * 0.8, by2 + 6)} Q${pt(CX, by2 + bw2 * 0.9)} ${pt(CX + bw2 * 0.8, by2 + 6)}Z` }, D(bc, 0.12), { sw: 2 }));
      if (F.mouth === 'smirk') d.add(line(`M${pt(CX + bw2 * 0.9, by2 + 6)} q${f1(bw2 * 0.5)},${f1(bw2 * 0.1)} ${f1(bw2 * 0.9)},${f1(-bw2 * 0.6)}`, '#4A1A2E', 3));
    }
  }
  hook('headFront', X);
  d.add(gloss(CX - hrx * 0.42, hy - hry * 0.55, hrx * 0.28, hry * 0.13, 0.45, -25));
  return E;
}

// ---------------- head gear ----------------
function headGear(X, kind, E, col, opts = {}) {
  const { d, hy, hrx, hry } = X;
  const top = hy - hry;
  switch (kind) {
    case 'shades': {
      const lw = Math.max(E.erx * 1.75, hrx * 0.3), lh = Math.max(E.ery * 1.25, hry * 0.27), y = E.ey;
      const ex = E.ex || 0;
      const lens = (x, w = lw) => opts.heart
        ? `M${pt(x, y + lh * 0.95)} C${pt(x - w * 1.3, y)} ${pt(x - w * 0.8, y - lh * 1.1)} ${pt(x, y - lh * 0.35)} C${pt(x + w * 0.8, y - lh * 1.1)} ${pt(x + w * 1.3, y)} ${pt(x, y + lh * 0.95)}Z`
        : `M${pt(x - w, y - lh * 0.7)} Q${pt(x, y - lh * 0.95)} ${pt(x + w, y - lh * 0.7)} Q${pt(x + w * 1.05, y + lh * 0.5)} ${pt(x + w * 0.5, y + lh * 0.8)} Q${pt(x, y + lh * 0.95)} ${pt(x - w * 0.6, y + lh * 0.7)} Q${pt(x - w * 1.05, y + lh * 0.3)} ${pt(x - w, y - lh * 0.7)}Z`;
      const s = [];
      if (ex === 0) { // one wide visor for a one-eyed monster
        const w = lw * 1.6;
        s.push(line(`M${pt(CX - w, y - lh * 0.4)} L${pt(CX - hrx * 0.98, y - lh * 0.7)} M${pt(CX + w, y - lh * 0.4)} L${pt(CX + hrx * 0.98, y - lh * 0.7)}`, D(col, 0.3), 5));
        s.push(`<path d="${lens(CX, w)}" fill="${d.lg([[0, L(col, 0.25)], [1, col]])}" stroke="${D(col, 0.5)}" stroke-width="3.5" stroke-linejoin="round"/>`);
        s.push(`<path d="M${pt(CX - w * 0.55, y - lh * 0.25)} L${pt(CX - w * 0.25, y - lh * 0.6)}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.75"/>`);
        return s.join('');
      }
      s.push(line(`M${pt(CX - ex - lw, y - lh * 0.4)} L${pt(CX - hrx * 0.98, y - lh * 0.7)} M${pt(CX + ex + lw, y - lh * 0.4)} L${pt(CX + hrx * 0.98, y - lh * 0.7)}`, D(col, 0.3), 5));
      s.push(line(`M${pt(CX - ex + lw * 0.7, y - lh * 0.55)} Q${pt(CX, y - lh * 0.9)} ${pt(CX + ex - lw * 0.7, y - lh * 0.55)}`, D(col, 0.3), 5));
      for (const side of [-1, 1]) {
        const x = CX + side * ex;
        s.push(`<path d="${lens(x)}" fill="${d.lg([[0, L(col, 0.25)], [1, col]])}" stroke="${D(col, 0.5)}" stroke-width="3.5" stroke-linejoin="round"/>`);
        s.push(`<path d="M${pt(x - lw * 0.55, y - lh * 0.25)} L${pt(x - lw * 0.15, y - lh * 0.6)}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.75"/><path d="M${pt(x - lw * 0.5, y + lh * 0.15)} L${pt(x - lw * 0.3, y - lh * 0.05)}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.6"/>`);
      }
      return s.join('');
    }
    case 'cap': {
      const w = hrx * 0.86, y0 = top + hry * 0.5;
      const dome = `M${pt(CX - w, y0)} C${pt(CX - w, top - hry * 0.22)} ${pt(CX + w, top - hry * 0.22)} ${pt(CX + w, y0)} Q${pt(CX, y0 + hry * 0.1)} ${pt(CX - w, y0)}Z`;
      return [
        shape(d, 'path', { d: `M${pt(CX + w * 0.35, top + hry * 0.05)} Q${pt(CX + w * 1.25, top - hry * 0.35)} ${pt(CX + w * 1.45, top - hry * 0.05)} Q${pt(CX + w * 1.1, top + hry * 0.25)} ${pt(CX + w * 0.55, top + hry * 0.25)}Z` }, D(col, 0.15)),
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
      const y1 = hy - hry * 0.66, y2 = hy - hry * 0.4;
      const hc = d.clip(`<rect x="${CX - hrx * 1.2}" y="${f1(y1)}" width="${f1(hrx * 2.4)}" height="${f1(y2 - y1)}"/>`);
      const band = `<g clip-path="${hc}"><path d="${X.headPath}" fill="${d.rg(col, { cx: 0.4, cy: 0.3 })}" stroke="${D(col, 0.5)}" stroke-width="3"/></g>${line(`M${pt(CX - hrx * 0.98, y1)} Q${pt(CX, y1 - 6)} ${pt(CX + hrx * 0.98, y1)} M${pt(CX - hrx * 0.99, y2)} Q${pt(CX, y2 - 4)} ${pt(CX + hrx * 0.99, y2)}`, D(col, 0.5), 3)}`;
      const extra = [];
      if (kind === 'sweatband') extra.push(line(`M${pt(CX - hrx * 0.95, (y1 + y2) / 2)} Q${pt(CX, (y1 + y2) / 2 - 5)} ${pt(CX + hrx * 0.95, (y1 + y2) / 2)}`, '#fff', 5, 'opacity="0.9"'));
      else {
        const kx = CX + hrx * 0.97, ky = (y1 + y2) / 2;
        extra.push(shape(d, 'path', { d: `M${pt(kx, ky)} Q${pt(kx + 30, ky + 10)} ${pt(kx + 44, ky + 38)} Q${pt(kx + 28, ky + 30)} ${pt(kx + 14, ky + 34)}Z` }, col), shape(d, 'path', { d: `M${pt(kx, ky)} Q${pt(kx + 36, ky - 6)} ${pt(kx + 54, ky + 14)} Q${pt(kx + 36, ky + 12)} ${pt(kx + 20, ky + 18)}Z` }, D(col, 0.1)), shape(d, 'circle', { cx: kx, cy: ky, r: 9 }, col));
        if (kind === 'bandana') for (const x of [-0.5, 0, 0.5]) extra.push(flat('circle', { cx: CX + x * hrx, cy: (y1 + y2) / 2, r: 3.5, fill: '#fff', opacity: 0.9 }));
      }
      return band + extra.join('');
    }
    case 'crown': {
      const w = hrx * 0.6, yb = top + hry * (opts.lift ? -0.1 : 0.18), hh = hry * 0.62;
      const p = `M${pt(CX - w, yb)} L${pt(CX - w * 1.1, yb - hh)} L${pt(CX - w * 0.5, yb - hh * 0.5)} L${pt(CX, yb - hh * 1.15)} L${pt(CX + w * 0.5, yb - hh * 0.5)} L${pt(CX + w * 1.1, yb - hh)} L${pt(CX + w, yb)}Z`;
      return [shape(d, 'path', { d: p }, '#FFC93C'), shape(d, 'rect', { x: CX - w * 1.02, y: yb - 12, width: w * 2.04, height: 16, rx: 5 }, '#F5B52A'), ...[[-1.1, 1], [0, 1.15], [1.1, 1]].map(([k, j]) => shape(d, 'circle', { cx: CX + k * w, cy: yb - hh * j, r: 6 }, '#FFE27A', { sw: 2 })), shape(d, 'circle', { cx: CX, cy: yb - 4, r: 6 }, '#F2585E', { sw: 2 }), shape(d, 'circle', { cx: CX - w * 0.6, cy: yb - 4, r: 4.5 }, '#5AA9F0', { sw: 2 }), shape(d, 'circle', { cx: CX + w * 0.6, cy: yb - 4, r: 4.5 }, '#6FD08C', { sw: 2 }), gloss(CX - w * 0.6, yb - hh * 0.5, 4, 10, 0.7)].join('');
    }
    case 'goggles': {
      const y = hy - hry * 0.62;
      return [line(`M${pt(CX - hrx, y + 4)} Q${pt(CX, y - 8)} ${pt(CX + hrx, y + 4)}`, '#3A3450', 8), ...[-1, 1].map((side) => shape(d, 'circle', { cx: CX + side * hrx * 0.34, cy: y, r: hrx * 0.26 }, '#F5B52A') + flat('circle', { cx: CX + side * hrx * 0.34, cy: y, r: hrx * 0.18, fill: d.lg([[0, '#BFE9FF'], [1, '#4FA8E8']]) }) + gloss(CX + side * hrx * 0.34 - 5, y - 5, 4, 3, 0.9))].join('');
    }
    case 'tophat': {
      const w = hrx * 0.55, yb = top + hry * 0.22, hh = hry * 0.95;
      return [
        shape(d, 'ellipse', { cx: CX, cy: yb, rx: w * 1.55, ry: hry * 0.16 }, '#3D3A55', { grad: { hl: 0.25 } }),
        shape(d, 'path', { d: `M${pt(CX - w, yb)} L${pt(CX - w * 0.95, yb - hh)} Q${pt(CX, yb - hh - 10)} ${pt(CX + w * 0.95, yb - hh)} L${pt(CX + w, yb)} Q${pt(CX, yb + 8)} ${pt(CX - w, yb)}Z` }, '#3D3A55', { grad: { hl: 0.25 } }),
        flat('rect', { x: CX - w * 0.99, y: yb - hh * 0.36, width: w * 1.98, height: hh * 0.22, fill: col }),
        star(CX, yb - hh * 0.25, 10, '#FFE066', '#B8861E'),
        flat('rect', { x: CX - w * 0.7, y: yb - hh * 0.9, width: w * 0.2, height: hh * 0.45, rx: 4, fill: '#fff', opacity: 0.25 }),
      ].join('');
    }
  }
  return '';
}

function emblem(kind, x, y, r) {
  switch (kind) {
    case 'star': return star(x, y, r, '#FFE066', '#B8861E');
    case 'heart': return heart(x, y, r * 0.85, '#FF6FA8', '#B83A6A');
    case 'bolt': return `<path d="M${pt(x + r * 0.2, y - r)} L${pt(x - r * 0.55, y + r * 0.1)} L${pt(x - r * 0.05, y + r * 0.1)} L${pt(x - r * 0.25, y + r)} L${pt(x + r * 0.55, y - r * 0.15)} L${pt(x + r * 0.05, y - r * 0.15)}Z" fill="#FFE066" stroke="#B8861E" stroke-width="2.5" stroke-linejoin="round"/>`;
    case 'leaf': return `<path d="M${pt(x - r * 0.8, y + r * 0.7)} C${pt(x - r * 0.8, y - r * 0.6)} ${pt(x + r * 0.2, y - r)} ${pt(x + r * 0.9, y - r * 0.9)} C${pt(x + r * 0.9, y + r * 0.1)} ${pt(x + r * 0.1, y + r * 0.8)} ${pt(x - r * 0.8, y + r * 0.7)}Z" fill="#7CD08C" stroke="#2E7A4A" stroke-width="2.5"/><path d="M${pt(x - r * 0.7, y + r * 0.6)} L${pt(x + r * 0.6, y - r * 0.6)}" stroke="#2E7A4A" stroke-width="2"/>`;
    case 'wave': return `<path d="M${pt(x - r, y + r * 0.3)} Q${pt(x - r * 0.5, y - r * 0.6)} ${pt(x, y)} T${pt(x + r, y)} Q${pt(x + r * 0.6, y + r * 0.7)} ${pt(x - r, y + r * 0.3)}Z" fill="#7CC8FF" stroke="#2E6EA8" stroke-width="2.5"/>`;
    case 'snow': return `<g stroke="#2E6EA8" stroke-width="3.5" stroke-linecap="round">${[0, 60, 120].map((a) => `<path d="M${pt(x - Math.cos(a * Math.PI / 180) * r, y - Math.sin(a * Math.PI / 180) * r)} L${pt(x + Math.cos(a * Math.PI / 180) * r, y + Math.sin(a * Math.PI / 180) * r)}"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="${f1(r * 0.3)}" fill="#BFE6FF" stroke="#2E6EA8" stroke-width="2"/>`;
    case 'planet': return `<circle cx="${x}" cy="${y}" r="${f1(r * 0.62)}" fill="#FFB84D" stroke="#B8661E" stroke-width="2.5"/><ellipse cx="${x}" cy="${y}" rx="${f1(r * 1.05)}" ry="${f1(r * 0.3)}" fill="none" stroke="#FFE066" stroke-width="4" transform="rotate(-20 ${x} ${y})"/>`;
  }
  return '';
}

// ---------------- hands ----------------
function hand(X, x, y, r, col, kind, side) {
  const { d, sp } = X; const s = [];
  if (sp.body === 'bird' && (kind === 'open' || kind === 'down')) {
    for (const t of [-1, 0, 1]) s.push(shape(d, 'ellipse', ell(x + t * r * 0.45, y + (kind === 'open' ? -r * 0.5 : r * 0.2), r * 0.38, r * 0.9, t * 22 + (kind === 'open' ? 0 : 180)), col));
    return s.join('');
  }
  if (sp.body === 'fish') { s.push(shape(d, 'path', { d: `M${pt(x - r, y + r * 0.4)} Q${pt(x - r * 0.4, y - r * 1.4)} ${pt(x + side * r * 0.4, y - r * 1.5)} Q${pt(x + r * 0.6, y - r * 0.4)} ${pt(x + r, y + r * 0.5)} Q${pt(x, y + r * 0.9)} ${pt(x - r, y + r * 0.4)}Z` }, col)); if (kind !== 'thumbs') return s.join(''); }
  if (sp.robot && kind !== 'thumbs' && kind !== 'open') { // claw hand
    s.push(shape(d, 'circle', { cx: x, cy: y, r: r * 0.85 }, col));
    for (const t of [-1, 1]) s.push(shape(d, 'path', { d: `M${pt(x + t * r * 0.5, y + r * 0.3)} Q${pt(x + t * r * 1.0, y + r * 1.1)} ${pt(x + t * r * 0.3, y + r * 1.5)} Q${pt(x + t * r * 0.45, y + r * 0.9)} ${pt(x + t * r * 0.05, y + r * 0.6)}Z` }, X.c(sp.accent), { sw: 2.2 }));
    s.push(flat('circle', { cx: x, cy: y, r: r * 0.3, fill: X.c(sp.accent) }));
    return s.join('');
  }
  if (sp.body !== 'fish') s.push(shape(d, 'circle', { cx: x, cy: y, r }, col));
  if (kind === 'thumbs') {
    s.push(shape(d, 'rect', { x: x - r * 0.32, y: y - r * 1.75, width: r * 0.64, height: r * 1.2, rx: r * 0.32 }, col));
    for (const k of [0.15, 0.55]) s.push(line(`M${pt(x - side * r * 0.75, y - r * 0.2 + k * r)} L${pt(x + side * r * 0.4, y - r * 0.2 + k * r)}`, D(col, 0.4), 2.2));
  } else if (kind === 'open') {
    for (const t of [-1, 0, 1]) s.push(shape(d, 'circle', { cx: x + t * r * 0.55, cy: y - r * 0.85, r: r * 0.36 }, col, { sw: 2.5 }));
  } else if (kind === 'fist') {
    for (const k of [-0.35, 0.05, 0.45]) s.push(line(`M${pt(x - r * 0.6, y + k * r)} q${f1(r * 0.25)},${f1(-r * 0.12)} ${f1(r * 0.5)},0`, D(col, 0.42), 2.2));
  }
  return s.join('');
}
function limb(d, a, b, c2, w, col, o = {}) { return tube(d, `M${pt(...a)} L${pt(...b)} L${pt(...c2)}`, w, col, o); }
function band(d, from, to, w, col) {
  const dx = to[0] - from[0], dy = to[1] - from[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
  const cx = to[0] - ux * w * 0.9, cy = to[1] - uy * w * 0.9;
  return tube(d, `M${pt(cx - ux * 7, cy - uy * 7)} L${pt(cx + ux * 7, cy + uy * 7)}`, w + 7, col, { cap: 'butt' });
}
const tubeL = (X, p, w, col) => { // tube with a custom outline colour (white characters)
  const { d, sp } = X;
  if (!sp.lineCol) return tube(X.d, p, w, col);
  return `<path d="${p}" fill="none" stroke="${sp.lineCol}" stroke-width="${f1(w + 6)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${p}" fill="none" stroke="${d.rg(col, { cx: 0.4, cy: 0.3, r: 0.9 })}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
};
const shp = (X, tag, a, col, o = {}) => shape(X.d, tag, a, col, { ...(X.sp.lineCol ? { outline: X.sp.lineCol } : {}), ...o });

// ---------------- the sitting baby ----------------
const pear = (cx, top, ground, neck, bw) => {
  const h = ground - top;
  return `M${pt(cx, top)} C${pt(cx - neck * 1.1, top)} ${pt(cx - neck, top + h * 0.12)} ${pt(cx - neck * 1.08, top + h * 0.3)}
  C${pt(cx - bw * 1.12, top + h * 0.55)} ${pt(cx - bw * 1.1, ground + 2)} ${pt(cx - bw * 0.5, ground + 2)}
  L${pt(cx + bw * 0.5, ground + 2)} C${pt(cx + bw * 1.1, ground + 2)} ${pt(cx + bw * 1.12, top + h * 0.55)} ${pt(cx + neck * 1.08, top + h * 0.3)}
  C${pt(cx + neck, top + h * 0.12)} ${pt(cx + neck * 1.1, top)} ${pt(cx, top)}Z`;
};
const ghostSheet = (top, bot, wTop, wBot, waves = 4, amp = 16) => {
  let p = `M${pt(CX - wTop, top)} C${pt(CX - wTop * 1.1, top + (bot - top) * 0.5)} ${pt(CX - wBot, bot - 40)} ${pt(CX - wBot, bot)}`;
  const step = (wBot * 2) / waves;
  for (let i = 0; i < waves; i++) { const x0 = CX - wBot + i * step; p += ` Q${pt(x0 + step * 0.25, bot + amp)} ${pt(x0 + step * 0.5, bot)} Q${pt(x0 + step * 0.75, bot - amp * 0.9)} ${pt(x0 + step, bot)}`; }
  p += ` C${pt(CX + wBot, bot - 40)} ${pt(CX + wTop * 1.1, top + (bot - top) * 0.5)} ${pt(CX + wTop, top)} Q${pt(CX, top - 30)} ${pt(CX - wTop, top)}Z`;
  return p;
};

export function baby(id) {
  const sp = SP[id], d = new Doc(), c = (x) => x;
  const H = 100;
  let hy = 165, hrx = H * 1.1, hry = H * 0.94;
  if (sp.head === 'pumpkin') { hrx *= 1.1; hry *= 0.92; }
  if (sp.head === 'alien') { hrx *= 1.06; hry *= 1.0; }
  if (sp.head === 'box') { hrx *= 0.98; hry *= 0.94; }
  const top = 225, ground = 368;
  let bw = 74, neck = 52;
  if (sp.body === 'bird') { bw *= 1.18; neck *= 1.3; }
  if (sp.neck === 'swan') { hrx *= 0.9; hry *= 0.9; hy -= 26; } else if (sp.neck) { hrx *= 0.86; hry *= 0.86; hy -= 30; }
  const h = ground - top;
  const X = { d, c, sp, id, baby: true, adult: false, hy, hrx, hry, es: 1.16, top, bot: ground, w: bw, ground, ay: top + 26, neckBot: top + 30, neckY: hy + hry * 0.92, neckW: neck * 1.25 };
  const main = sp.main, belly = sp.belly, limbs = sp.limbs || sp.main;
  d.add(shadow(CX, ground + 4, bw * 1.5));
  hook('back', X);

  if (sp.body === 'ghost') {
    const p = ghostSheet(hy + 20, ground - 6, hrx * 0.78, bw * 1.15, 4, 14);
    d.add(`<path d="${headPath(sp, hy, hrx, hry)}" fill="none" stroke="${sp.lineCol}" stroke-width="6"/>`, `<path d="${p}" fill="none" stroke="${sp.lineCol}" stroke-width="6" stroke-linejoin="round"/>`);
    d.add(`<path d="${p}" fill="${d.rg(main, { cx: 0.38, cy: 0.35 })}"/>`);
    for (const side of [-1, 1]) d.add(shp(X, 'ellipse', ell(CX + side * bw * 1.02, top + 40, 22, 32, side * -40), main));
    X.mergedHead = true;
  } else if (sp.body === 'snow') {
    const r = 84, cy = ground - r + 4;
    d.add(shp(X, 'circle', { cx: CX, cy, r }, main, { grad: { cx: 0.38, cy: 0.3 } }));
    X.top = cy - r; X.bot = ground; X.w = r;
    hook('body', X, (s) => d.add(s));
    for (const side of [-1, 1]) { // stubby arms with mittens
      const ax = CX + side * r * 0.82, ay = cy - r * 0.3;
      d.add(tubeL(X, `M${pt(ax, ay)} L${pt(ax + side * 30, ay + 26)}`, 26, main));
      d.add(shape(d, 'circle', { cx: ax + side * 34, cy: ay + 32, r: 18 }, sp.scarf), shape(d, 'ellipse', ell(ax + side * 22, ay + 26, 8, 12, side * -30), sp.scarf, { sw: 2.5 }), flat('rect', { x: ax + side * 34 - 14, y: ay + 18, width: 28, height: 7, rx: 3, fill: '#fff', opacity: 0.8, transform: `rotate(${side * 40} ${ax + side * 34} ${ay + 22})` }));
    }
  } else {
    const bodyPath = pear(CX, top, ground, neck, bw);
    d.add(shp(X, 'path', { d: bodyPath }, main, { grad: { cx: 0.38, cy: 0.35 } }));
    const bc = d.clip(`<path d="${bodyPath}"/>`);
    const inT = (s) => d.add(`<g clip-path="${bc}">${s}</g>`);
    if (belly !== main) d.add(shape(d, 'ellipse', { cx: CX, cy: top + h * 0.6, rx: bw * (sp.body === 'bird' ? 0.72 : 0.6), ry: h * 0.38 }, belly, { line: false, grad: { hl: 0.4, sh: 0.1 } }));
    if (sp.stripes) for (let i = 0; i < 3; i++) d.add(line(`M${pt(CX - bw * 0.42, top + h * (0.42 + i * 0.17))} Q${pt(CX, top + h * (0.46 + i * 0.17))} ${pt(CX + bw * 0.42, top + h * (0.42 + i * 0.17))}`, D(belly, 0.25), 3));
    hook('body', X, inT);
    if (sp.body === 'bird') {
      const fc = sp.feet || sp.beak;
      for (const side of [-1, 1]) { const fx = CX + side * bw * 0.4, fy = ground - 2; for (const t of [-1, 0, 1]) d.add(shape(d, 'ellipse', ell(fx + t * 9 + side * 2, fy + (t === 0 ? 2 : 0), 6, 12, t * 30 + 90), fc, { sw: 2 })); }
      const wc = sp.wingArms || main;
      for (const side of [-1, 1]) {
        const x = CX + side * bw * 0.98, y = top + h * 0.48;
        d.add(shp(X, 'path', { d: `M${pt(x - side * 10, y - 26)} Q${pt(x + side * 34, y - 30)} ${pt(x + side * 40, y + 18)} Q${pt(x + side * 22, y + 10)} ${pt(x + side * 22, y + 26)} Q${pt(x + side * 8, y + 14)} ${pt(x - side * 4, y + 24)} Q${pt(x - side * 18, y)} ${pt(x - side * 10, y - 26)}Z` }, wc));
      }
    } else if (sp.body === 'fish') {
      for (const side of [-1, 1]) { const x = CX + side * bw * 0.95, y = top + h * 0.5; d.add(shp(X, 'path', { d: `M${pt(x - side * 8, y - 20)} Q${pt(x + side * 40, y - 6)} ${pt(x + side * 46, y + 34)} Q${pt(x + side * 20, y + 22)} ${pt(x - side * 6, y + 18)}Z` }, sp.fin)); }
      for (const side of [-1, 1]) d.add(line(`M${pt(CX + side * bw * 0.5, top + h * 0.3)} q${f1(side * 5)},10 0,20`, D(main, 0.4), 2.6, 'opacity="0.6"'));
    } else {
      for (const side of [-1, 1]) d.add(shp(X, 'ellipse', ell(CX + side * bw * 0.66, ground - h * 0.17, bw * 0.42, h * 0.19, side * -12), limbs, { grad: { cx: 0.4, cy: 0.3 } }));
      for (const side of [-1, 1]) {
        const fx = CX + side * bw * 0.44, fy = ground - 4, frx = bw * 0.27, fry = 13;
        if (sp.robot) { d.add(shape(d, 'rect', { x: fx - frx, y: fy - fry, width: frx * 2, height: fry * 2, rx: 8 }, sp.accent)); continue; }
        d.add(shp(X, 'ellipse', ell(fx, fy, frx, fry), limbs));
        if (id === 'dino' || id === 'monster') for (const t of [-0.5, 0, 0.5]) d.add(flat('ellipse', { cx: fx + t * frx, cy: fy + fry * 0.45, rx: frx * 0.15, ry: fry * 0.35, fill: '#FFF4E0' }));
        else for (const t of [-0.33, 0.33]) d.add(line(`M${pt(fx + t * frx, fy + fry * 0.15)} L${pt(fx + t * frx, fy + fry * 0.85)}`, D(limbs, 0.45), 2.2));
      }
      const ak = sp.tinyArms ? 0.7 : 1;
      for (const side of [-1, 1]) {
        const ax = CX + side * neck * 0.66, ay = top + h * 0.4;
        d.add(shp(X, 'ellipse', ell(ax, ay, neck * 0.3 * ak, h * 0.16 * ak, side * -18), limbs));
        if (sp.robot) d.add(hand(X, ax - side * 4, ay + h * 0.12, neck * 0.25, sp.limbs, 'fist', side));
        else d.add(shp(X, 'ellipse', ell(ax - side * 4, ay + h * 0.12 * ak, neck * 0.27 * ak, neck * 0.22 * ak), limbs));
      }
    }
  }
  if (sp.neck) hook('neck', X);
  hook('collar', X);
  drawHead(X, { eyes: 'normal', mouth: 'open' });
  if (sp.body !== 'ghost' && sp.body !== 'snow') d.add(gloss(CX - bw * 0.55, top + h * 0.45, bw * 0.12, h * 0.12, 0.3, 10));
  return d.svg();
}

// ---------------- the standing young / grown figure ----------------
export function figure(id, stage) {
  const sp = SP[id], adult = stage === 'adult';
  const Y = YOUNG[id], Gx = GROWN[id];
  const d = new Doc();
  const c = (col) => (adult ? deepen(col, col === sp.belly ? 0.35 : 1.1) : deepen(col, 0.35));
  const main = c(sp.main), belly = c(sp.belly), limbs = c(sp.limbs || sp.main);
  const bird = sp.body === 'bird', fish = sp.body === 'fish', snow = sp.body === 'snow', ghost = sp.body === 'ghost';
  const ground = 380;
  const P = adult
    ? { H: 57, hy: 84, y0: 138, sw: 76, yw: 240, ww: 46, yh: 266, hw: 54, ybot: 290, arm: 30, leg: 44, footX: 62, hipX: 32 }
    : { H: 62, hy: 98, y0: 160, sw: 43, yw: 230, ww: 35, yh: 270, hw: 43, ybot: 290, arm: 25, leg: 33, footX: 30, hipX: 21 };
  if (bird) Object.assign(P, adult ? { yw: 260, ww: 60, yh: 300, hw: 66, ybot: 336, hipX: 30, footX: 44 } : { yw: 245, ww: 44, yh: 300, hw: 48, ybot: 336, hipX: 20, footX: 26, sw: 44 });
  if (bird && sp.longLegs) Object.assign(P, adult ? { yw: 230, yh: 260, ybot: 286 } : { yw: 222, yh: 255, ybot: 280 });
  if (fish) Object.assign(P, adult ? { ww: 60, hw: 52 } : { ww: 42, hw: 36 });
  if (ghost) Object.assign(P, adult ? { ww: 70, hw: 80 } : { sw: 56, ww: 56, hw: 66 });
  let hrx = P.H * 1.1, hry = P.H * 0.94, hy = P.hy;
  if (fish) { hrx = P.H * 1.2; hry = P.H * 1.0; }
  if (sp.head === 'pumpkin') { hrx *= 1.12; hry *= 0.92; }
  if (sp.head === 'alien') { hrx *= 1.1; hry *= 1.02; }
  if (sp.neck === 'swan') { hrx *= 0.92; hry *= 0.92; hy -= adult ? 30 : 40; } else if (sp.neck) { hrx *= 0.88; hry *= 0.88; hy -= adult ? 46 : 52; }
  const { y0, sw, yw, ww, yh, hw, ybot } = P;
  const X = { d, c, sp, id, baby: false, adult, hy, hrx, hry, es: adult ? 0.95 : 1.02, top: y0, bot: ybot, w: Math.max(sw, hw), ground, ay: y0 + 36, neckBot: y0 + 10, neckY: y0 - 2, neckW: sw * 0.8, noAntenna: !adult && Y.acc === 'phones' };

  d.add(shadow(CX, ground + 2, adult ? 120 : 75, adult ? 14 : 10));
  // cape
  if (adult && Gx.cape) {
    const cc = c(Gx.cape), hx = sw + 70, yb = ground - 22;
    const p = `M${pt(CX - sw * 0.85, y0 + 4)} C${pt(CX - sw * 1.2, y0 + 60)} ${pt(CX - hx, yb - 80)} ${pt(CX - hx - 8, yb)} Q${pt(CX - hx * 0.66, yb - 18)} ${pt(CX - hx * 0.5, yb + 6)} Q${pt(CX - hx * 0.18, yb - 16)} ${pt(CX, yb + 8)} Q${pt(CX + hx * 0.18, yb - 16)} ${pt(CX + hx * 0.5, yb + 6)} Q${pt(CX + hx * 0.66, yb - 18)} ${pt(CX + hx + 8, yb)} C${pt(CX + hx, yb - 80)} ${pt(CX + sw * 1.2, y0 + 60)} ${pt(CX + sw * 0.85, y0 + 4)}Z`;
    d.add(shape(d, 'path', { d: p }, cc, { grad: { cx: 0.3, cy: 0.2, r: 1 } }));
    d.add(line(`M${pt(CX - hx * 0.62, y0 + 120)} Q${pt(CX - hx * 0.7, yb - 60)} ${pt(CX - hx * 0.7, yb - 12)} M${pt(CX + hx * 0.62, y0 + 120)} Q${pt(CX + hx * 0.7, yb - 60)} ${pt(CX + hx * 0.7, yb - 12)}`, D(cc, 0.3), 4, 'opacity="0.5"'));
  }
  hook('back', X);

  // ---- legs ----
  const footY = ground - 10;
  if (fish) {
    const p = `M${pt(CX - ww, yw)} C${pt(CX - ww * 0.8, ybot)} ${pt(CX - 18, ground - 50)} ${pt(CX - 10, ground - 28)} L${pt(CX + 10, ground - 28)} C${pt(CX + 18, ground - 50)} ${pt(CX + ww * 0.8, ybot)} ${pt(CX + ww, yw)}Z`;
    d.add(shape(d, 'path', { d: p }, main));
    const fw = adult ? 90 : 62, fc = c(sp.fin);
    d.add(shape(d, 'path', { d: `M${pt(CX, ground - 34)} C${pt(CX - fw * 0.4, ground - 34)} ${pt(CX - fw, ground - 60)} ${pt(CX - fw * 1.05, ground - 4)} C${pt(CX - fw * 0.6, ground - 10)} ${pt(CX - fw * 0.2, ground - 6)} ${pt(CX, ground - 14)} C${pt(CX + fw * 0.2, ground - 6)} ${pt(CX + fw * 0.6, ground - 10)} ${pt(CX + fw * 1.05, ground - 4)} C${pt(CX + fw, ground - 60)} ${pt(CX + fw * 0.4, ground - 34)} ${pt(CX, ground - 34)}Z` }, fc));
  } else if (bird) {
    const fc = c(sp.feet || sp.beak);
    for (const side of [-1, 1]) {
      const fx = CX + side * P.footX;
      d.add(line(`M${pt(CX + side * P.hipX, ybot - 10)} L${pt(fx, footY - 4)}`, D(fc, 0.45), (adult ? 10 : 7) + 5), line(`M${pt(CX + side * P.hipX, ybot - 10)} L${pt(fx, footY - 4)}`, fc, adult ? 10 : 7));
      if (sp.longLegs) d.add(shape(d, 'circle', { cx: (CX + side * P.hipX + fx) / 2, cy: (ybot - 10 + footY) / 2, r: adult ? 9 : 7 }, fc, { sw: 2 }));
      for (const t of [-1, 0, 1]) d.add(shape(d, 'ellipse', ell(fx + t * (adult ? 13 : 9) + side * 4, footY + 2, adult ? 9 : 6.5, adult ? 17 : 12, t * 32 + 90), fc, { sw: 2.2 }));
    }
  } else if (snow) {
    const r = adult ? 74 : 56, cy = ground - r + 2;
    d.add(shp(X, 'ellipse', { cx: CX, cy, rx: r * 1.08, ry: r }, main, { grad: { cx: 0.38, cy: 0.3 } }));
    d.add(gloss(CX - r * 0.5, cy - r * 0.45, r * 0.22, r * 0.1, 0.5, -25));
  } else if (!ghost) {
    for (const side of [-1, 1]) {
      const hip = [CX + side * P.hipX, yh - 14], foot = [CX + side * P.footX, footY - 8];
      const knee = [(hip[0] + foot[0]) / 2 + side * (adult ? 12 : 3), (hip[1] + foot[1]) / 2];
      if (sp.robot) {
        d.add(limb(d, hip, knee, foot, P.leg * 0.7, limbs));
        d.add(shape(d, 'circle', { cx: knee[0], cy: knee[1], r: P.leg * 0.48 }, c(sp.accent)));
      } else d.add(limb(d, hip, knee, foot, P.leg, limbs));
      if (adult) d.add(shape(d, 'ellipse', ell(hip[0] + side * 8, hip[1] + 26, P.leg * 0.62, P.leg * 0.95, side * -12), limbs, { grad: { cx: 0.4, cy: 0.3 } }));
      const fx = foot[0] + side * 6, frx = adult ? 34 : 22, fry = adult ? 17 : 13;
      if (sp.robot) d.add(shape(d, 'path', { d: `M${pt(fx - frx, footY + fry)} L${pt(fx - frx * 0.8, footY - fry)} L${pt(fx + frx * 0.8, footY - fry)} L${pt(fx + frx, footY + fry)}Z` }, c(sp.accent)), line(`M${pt(fx - frx * 0.7, footY)} L${pt(fx + frx * 0.7, footY)}`, '#fff', 3, 'opacity="0.6"'));
      else {
        d.add(shape(d, 'ellipse', ell(fx, footY, frx, fry), limbs));
        if (id === 'dino' || id === 'monster') for (const t of [-0.5, 0, 0.5]) d.add(flat('ellipse', { cx: fx + t * frx, cy: footY + fry * 0.45, rx: frx * 0.15, ry: fry * 0.35, fill: '#FFF4E0' }));
        else for (const t of [-0.33, 0.33]) d.add(line(`M${pt(fx + t * frx, footY + fry * 0.1)} L${pt(fx + t * frx, footY + fry * 0.85)}`, D(limbs, 0.45), 2.2));
      }
    }
  }

  // ---- torso ----
  const hoodie = !adult && Y.acc === 'hoodie';
  const torsoCol = hoodie ? c(Y.col) : main;
  let torso;
  if (snow) { const r = adult ? 70 : 46, cy = adult ? 210 : 232; torso = `M${pt(CX - r * 1.12, cy)} A${f1(r * 1.12)},${f1(r)} 0 1 1 ${pt(CX + r * 1.12, cy)} A${f1(r * 1.12)},${f1(r)} 0 1 1 ${pt(CX - r * 1.12, cy)}Z`; X.top = cy - r; X.bot = cy + r; X.w = r; }
  else if (ghost) torso = ghostSheet(hy + hry * 0.5, ground - 8, sw * 0.85, hw * 1.15, adult ? 5 : 4, adult ? 18 : 14);
  else torso = `M${pt(CX - sw * 0.55, y0 - 8)} Q${pt(CX - sw, y0 - 6)} ${pt(CX - sw, y0 + 16)} C${pt(CX - sw, yw - 30)} ${pt(CX - ww, yw - 16)} ${pt(CX - ww, yw)} C${pt(CX - ww, yh - 16)} ${pt(CX - hw, yh - 10)} ${pt(CX - hw, yh)} Q${pt(CX - hw, ybot)} ${pt(CX, ybot)} Q${pt(CX + hw, ybot)} ${pt(CX + hw, yh)} C${pt(CX + hw, yh - 10)} ${pt(CX + ww, yh - 16)} ${pt(CX + ww, yw)} C${pt(CX + ww, yw - 16)} ${pt(CX + sw, yw - 30)} ${pt(CX + sw, y0 + 16)} Q${pt(CX + sw, y0 - 6)} ${pt(CX + sw * 0.55, y0 - 8)}Z`;
  if (ghost) {
    X.mergedHead = true;
    d.add(`<path d="${headPath(sp, hy, hrx, hry)}" fill="none" stroke="${sp.lineCol}" stroke-width="6"/>`, `<path d="${torso}" fill="none" stroke="${sp.lineCol}" stroke-width="6" stroke-linejoin="round"/>`, `<path d="${torso}" fill="${d.rg(main, { cx: 0.38, cy: 0.3, r: 0.9 })}"/>`);
  } else d.add(shp(X, 'path', { d: torso }, torsoCol, { grad: { cx: 0.38, cy: 0.3, r: 0.9 } }));
  const tc = d.clip(`<path d="${torso}"/>`);
  const inT = (s) => d.add(`<g clip-path="${tc}">${s}</g>`);
  const std = !bird && !fish && !snow && !ghost;
  if (adult && std && !Gx.plate) {
    const pc = belly;
    for (const side of [-1, 1]) inT(shape(d, 'path', { d: `M${pt(CX + side * 4, y0 + 8)} Q${pt(CX + side * sw * 0.75, y0 + 2)} ${pt(CX + side * sw * 0.8, y0 + 34)} Q${pt(CX + side * sw * 0.6, y0 + 66)} ${pt(CX + side * 6, y0 + 58)}Z` }, pc, { sw: 2.5, outline: D(main, 0.35) }));
    inT(shape(d, 'path', { d: `M${pt(CX - ww * 0.7, y0 + 66)} L${pt(CX + ww * 0.7, y0 + 66)} L${pt(CX + ww * 0.62, yw)} L${pt(CX - ww * 0.62, yw)}Z` }, pc, { line: false }));
    for (const y of [y0 + 82, y0 + 98]) inT(line(`M${pt(CX - ww * 0.55, y)} Q${pt(CX - ww * 0.3, y + 3)} ${pt(CX - 4, y)} M${pt(CX + 4, y)} Q${pt(CX + ww * 0.3, y + 3)} ${pt(CX + ww * 0.55, y)}`, D(pc, 0.3), 2.6));
    inT(line(`M${pt(CX, y0 + 64)} L${pt(CX, yw - 4)}`, D(pc, 0.3), 2.6));
  } else if (!snow && !ghost && !hoodie) {
    const bp = bird || fish ? { cx: CX, cy: (y0 + ybot) / 2 + 12, rx: (bird ? hw : ww) * 0.82, ry: (ybot - y0) * 0.5 } : { cx: CX, cy: (y0 + yh) / 2 + 10, rx: ww * 0.72, ry: (yh - y0) * 0.45 };
    if (belly !== main) inT(shape(d, 'ellipse', bp, belly, { line: false, grad: { hl: 0.35, sh: 0.08 } }));
    if (sp.stripes) for (let i = 0; i < 4; i++) inT(line(`M${pt(CX - bp.rx * 0.7, bp.cy - bp.ry * 0.55 + i * bp.ry * 0.35)} Q${pt(CX, bp.cy - bp.ry * 0.5 + i * bp.ry * 0.35 + 5)} ${pt(CX + bp.rx * 0.7, bp.cy - bp.ry * 0.55 + i * bp.ry * 0.35)}`, D(belly, 0.25), 2.5));
    if (adult && (bird || fish)) for (const side of [-1, 1]) inT(line(`M${pt(CX + side * 6, y0 + 50)} Q${pt(CX + side * sw * 0.5, y0 + 62)} ${pt(CX + side * sw * 0.72, y0 + 30)}`, D(belly, 0.3), 3));
    if (fish) for (const side of [-1, 1]) for (const k of [0, 1, 2]) inT(line(`M${pt(CX + side * (sw * 0.75 - k * 7), y0 + 18)} q${f1(side * 4)},12 0,24`, D(main, 0.4), 2.6, 'opacity="0.7"'));
  }
  if (hoodie) inT(shape(d, 'path', { d: `M${pt(CX - ww * 0.8, yh - 34)} L${pt(CX + ww * 0.8, yh - 34)} L${pt(CX + ww * 0.95, ybot - 4)} L${pt(CX - ww * 0.95, ybot - 4)}Z` }, D(torsoCol, 0.12), { sw: 2.5 }));
  if (ghost && adult) for (const side of [-1, 1]) inT(line(`M${pt(CX + side * 6, y0 + 40)} Q${pt(CX + side * sw * 0.5, y0 + 52)} ${pt(CX + side * sw * 0.72, y0 + 20)}`, sp.lineCol, 3));
  if (!(adult && Gx.plate && id === 'robot')) hook('body', X, inT);

  // chest plate
  if (adult && Gx.plate) {
    const pc = Gx.plate, w = sw * 0.82, y1 = y0 + 4, y2 = y0 + 82;
    d.add(shape(d, 'path', { d: `M${pt(CX - w, y1 + 6)} Q${pt(CX, y1 - 10)} ${pt(CX + w, y1 + 6)} L${pt(CX + w * 0.86, y2 - 30)} Q${pt(CX + w * 0.5, y2)} ${pt(CX, y2 + 6)} Q${pt(CX - w * 0.5, y2)} ${pt(CX - w * 0.86, y2 - 30)}Z` }, pc, { grad: { hl: 0.55, sh: 0.3 }, sw: 3.5 }));
    d.add(line(`M${pt(CX - w * 0.8, y1 + 12)} Q${pt(CX, y1)} ${pt(CX + w * 0.8, y1 + 12)}`, L(pc, 0.6), 3, 'opacity="0.8"'));
    d.add(shape(d, 'circle', { cx: CX, cy: y0 + 42, r: 25 }, D(pc, 0.15), { sw: 2.5 }), emblem(Gx.emblem, CX, y0 + 42, 17));
    if (std) for (const y of [y0 + 100, y0 + 116]) inT(line(`M${pt(CX - ww * 0.5, y)} Q${pt(CX - ww * 0.25, y + 3)} ${pt(CX - 4, y)} M${pt(CX + 4, y)} Q${pt(CX + ww * 0.25, y + 3)} ${pt(CX + ww * 0.5, y)}`, D(belly === main ? main : belly, 0.3), 2.6));
  } else if (adult && Gx.emblem && !Gx.belt) d.add(emblem(Gx.emblem, CX, y0 + 40, 18));
  // belt
  if (adult && Gx.belt) {
    const bc = c(Gx.belt), by = snow ? X.bot - 30 : ghost ? yw + 10 : yw - 8, bh = 24, bx = snow ? X.w * 1.2 : ghost ? ww + 20 : hw + 10;
    inT(flat('rect', { x: CX - bx, y: by, width: bx * 2, height: bh, fill: d.lg([[0, L(bc, 0.25)], [1, D(bc, 0.2)]]) }) + line(`M${pt(CX - bx, by + 1)} L${pt(CX + bx, by + 1)} M${pt(CX - bx, by + bh - 1)} L${pt(CX + bx, by + bh - 1)}`, D(bc, 0.5), 2.5));
    for (const side of [-1, 1]) d.add(shape(d, 'circle', { cx: CX + side * (bx - 22) * 0.75, cy: by + bh / 2, r: 6 }, '#FFD54A', { sw: 2 }));
    d.add(shape(d, 'ellipse', { cx: CX, cy: by + bh / 2, rx: 30, ry: 21 }, '#FFC93C', { sw: 3, grad: { hl: 0.5 } }), shape(d, 'ellipse', { cx: CX, cy: by + bh / 2, rx: 21, ry: 14 }, '#F5A623', { sw: 2 }), emblem(Gx.emblem || 'star', CX, by + bh / 2, 11));
  }
  // young neck accessories
  const neckY = y0 - 2;
  if (!adult && (Y.acc === 'neckband')) {
    const nc = c(Y.col);
    d.add(shape(d, 'path', { d: `M${pt(CX - sw * 0.78, neckY - 6)} Q${pt(CX, neckY + 18)} ${pt(CX + sw * 0.78, neckY - 6)} L${pt(CX + sw * 0.8, neckY + 8)} Q${pt(CX, neckY + 34)} ${pt(CX - sw * 0.8, neckY + 8)}Z` }, nc));
    d.add(shape(d, 'path', { d: `M${pt(CX - 22, neckY + 18)} L${pt(CX + 22, neckY + 18)} L${pt(CX, neckY + 52)}Z` }, nc), ...[-12, 0, 12].map((x) => flat('circle', { cx: CX + x * 0.8, cy: neckY + 26, r: 3, fill: '#fff' })));
  }

  // ---- arms ----
  const armCol = hoodie ? c(Y.col) : bird ? c(sp.wingArms || sp.main) : snow ? main : limbs;
  const handCol = snow ? c(sp.scarf) : armCol;
  const A = P.arm * (sp.tinyArms ? 0.9 : 1), hr = adult ? 19 : 13;
  const pose = adult ? Gx.pose : Y.pose;
  const sx0 = snow ? X.w * 0.95 : ghost ? sw * 0.85 : sw - A * 0.35;
  const sy0 = snow ? X.top + X.w * 0.45 : ghost ? y0 + 8 : y0 + (adult ? 18 : 14);
  const ext = sp.tinyArms ? 0.62 : 1;
  const arms = [];
  for (const side of [-1, 1]) {
    const s0 = [CX + side * sx0, sy0];
    const R = (dx, dy) => [s0[0] + side * dx * ext, s0[1] + dy * ext];
    let e, h, kind;
    if (adult) {
      const flex = pose === 'flex' || (pose === 'one' && side === 1);
      if (flex) { e = R(52 + A * 0.35, 12); h = R(44 + A * 0.35, -52); kind = 'fist'; }
      else { e = R(34 + A * 0.35, (yw - 30) - sy0); h = [CX + side * ((snow ? X.w : ww) + 6), sy0 + ((yw + 4) - sy0) * ext]; kind = 'fist'; if (snow) h = R(10, 92); }
    } else {
      const right = side === 1;
      if (pose === 'wave' && right) { e = R(40 + A * 0.35, -8); h = R(66 + A * 0.35, -50); kind = 'open'; }
      else if (pose === 'thumbs' && right) { e = R(26 + A * 0.35, 36); h = R(40 + A * 0.35, -2); kind = 'thumbs'; }
      else if (pose === 'hip' && !right) { e = R(30 + A * 0.35, 30); h = [CX + side * ((snow ? X.w : ww) + 4), sy0 + (yw + 6 - sy0) * ext]; if (snow) h = R(8, 70); kind = 'fist'; }
      else { e = R(8 + A * 0.35, 36); h = R(10 + A * 0.35, 78); kind = bird ? 'down' : 'fist'; }
    }
    arms.push({ side, s0, e, h, kind });
  }
  for (const { side, s0, e, h, kind } of arms) {
    if (sp.robot) {
      d.add(limb(d, s0, e, h, A * 0.72, armCol), shape(d, 'circle', { cx: e[0], cy: e[1], r: A * 0.5 }, c(sp.accent)));
      d.add(shape(d, 'circle', { cx: s0[0], cy: s0[1], r: A * (adult ? 0.85 : 0.62) }, c(sp.main)), flat('circle', { cx: s0[0], cy: s0[1], r: 4, fill: D(c(sp.main), 0.35) }));
    } else d.add(X.sp.lineCol ? tubeL(X, `M${pt(...s0)} L${pt(...e)} L${pt(...h)}`, A, armCol) : limb(d, s0, e, h, A, armCol));
    if (bird) for (const t of [-1, 0, 1]) d.add(shp(X, 'ellipse', ell(e[0] + side * (A * 0.4) + t * 3, e[1] + A * 0.5 + Math.abs(t) * -4, A * 0.22, A * 0.6, side * -20 + t * 18), armCol, { sw: 2.5 }));
    if (adult && !sp.robot) {
      d.add(shp(X, 'circle', { cx: s0[0] + side * 4, cy: s0[1] - 2, r: A * 0.82 }, armCol, { grad: { cx: 0.4, cy: 0.3 } }));
      const mx = (s0[0] + e[0]) / 2, my = (s0[1] + e[1]) / 2, ang = (Math.atan2(e[1] - s0[1], e[0] - s0[0]) * 180) / Math.PI, up = h[1] < e[1];
      d.add(shp(X, 'ellipse', ell(mx + side * 4, my + (up ? -A * 0.28 : 0), A * 0.95 * ext, A * 0.66 * Math.max(ext, 0.8), ang), armCol, { grad: { cx: 0.4, cy: 0.25 } }));
      d.add(gloss(mx - 4, my - A * 0.45, A * 0.32, A * 0.14, 0.5, ang));
    }
    if (adult && sp.robot) d.add(shape(d, 'circle', { cx: s0[0] + side * 4, cy: s0[1] - 2, r: A * 0.82 }, c(sp.main), { grad: { hl: 0.5 } }), flat('circle', { cx: s0[0] + side * 4, cy: s0[1] - 2, r: A * 0.35, fill: c(sp.accent) }));
    if (snow) { d.add(shape(d, 'circle', { cx: h[0], cy: h[1], r: hr * 1.1 }, handCol), shape(d, 'ellipse', ell(h[0] - side * hr * 0.75, h[1] - hr * 0.3, hr * 0.38, hr * 0.55, side * 30), handCol, { sw: 2.5 })); if (kind === 'thumbs') d.add(shape(d, 'rect', { x: h[0] - hr * 0.32, y: h[1] - hr * 1.75, width: hr * 0.64, height: hr * 1.2, rx: hr * 0.32 }, handCol)); if (kind === 'open') d.add(shape(d, 'ellipse', ell(h[0], h[1] - hr * 0.9, hr * 0.7, hr * 0.6), handCol)); d.add(flat('rect', { x: h[0] - hr, y: h[1] + hr * 0.55, width: hr * 2, height: hr * 0.4, rx: 3, fill: '#fff', opacity: 0.85 })); }
    else if (ghost) d.add(shp(X, 'circle', { cx: h[0], cy: h[1], r: hr * 0.95 }, armCol) + (kind === 'thumbs' ? shp(X, 'rect', { x: h[0] - hr * 0.3, y: h[1] - hr * 1.7, width: hr * 0.6, height: hr * 1.15, rx: hr * 0.3 }, armCol) : ''));
    else d.add(hand(X, h[0], h[1], hr, sp.body === 'fish' ? c(sp.fin) : armCol, kind, side));
    if (adult && Gx.bands) d.add(band(d, e, h, A * 0.9, c(Gx.bands)));
    if (!adult && Y.acc === 'sweatband' && side === 1) d.add(band(d, e, h, A * 0.9, c(Y.col)));
  }
  if (adult && Gx.cape) for (const side of [-1, 1]) d.add(shape(d, 'circle', { cx: CX + side * sw * 0.62, cy: y0 + 2, r: 9 }, '#FFC93C', { sw: 2.5 }));
  if (sp.neck) hook('neck', X);
  hook('collar', X);

  // ---- head ----
  const F = adult ? { eyes: 'brave', brows: true, mouth: 'grin', fang: !!sp.fang || id === 'dino' } : { eyes: Y.eyes, mouth: Y.mouth, hood: hoodie ? c(Y.col) : null, fang: !!sp.fang };
  const E = drawHead(X, F);
  if (!adult && ['shades', 'cap', 'phones', 'bandana', 'sweatband'].includes(Y.acc)) d.add(headGear(X, Y.acc, E, c(Y.col), { heart: Y.heart }));
  if (adult && Gx.gear) d.add(headGear(X, Gx.gear, E, Gx.gear === 'tophat' ? c(Gx.cape) : '#C9CEDB', { lift: ['monster', 'butterfly'].includes(id) }));
  return d.svg();
}

// ---------------- eggs ----------------
const EGG = 'M200,92 C258,92 286,186 286,226 C286,280 248,312 200,312 C152,312 114,280 114,226 C114,186 142,92 200,92Z';
export function egg(id) {
  const d = new Doc(), s = [];
  const blob = (x, y, rx, ry, col, rot = 0, op = 1) => flat('ellipse', { ...ell(x, y, rx, ry, rot), fill: d.rg(col, { hl: 0.25, sh: 0.15 }), opacity: op });
  const face = (y, sep, col, { mouthY = y + 26, blush = true, mouth = true } = {}) => {
    const f = [];
    for (const side of [-1, 1]) f.push(`<path d="M${200 + side * sep - 10},${y + 3} Q${200 + side * sep},${y - 8} ${200 + side * sep + 10},${y + 3}" stroke="${col}" stroke-width="5" fill="none" stroke-linecap="round"/>`);
    if (blush) for (const side of [-1, 1]) f.push(flat('ellipse', { cx: 200 + side * (sep + 16), cy: y + 16, rx: 11, ry: 6, fill: '#FF7FA0', opacity: 0.5, filter: 'url(#blur3)' }));
    if (mouth) f.push(`<path d="M190,${mouthY} Q195,${mouthY + 6} 200,${mouthY} Q205,${mouthY + 6} 210,${mouthY}" stroke="${col}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`);
    return f.join('');
  };
  const B = {
    butterfly: '#D9C4F7', parrot: '#7CD474', flamingo: '#FFB3CA', shark: '#9DC0E2', swan: '#FBF9FF', peacock: '#5AA6E6', eagle: '#B48058', dino: '#8DD478', sauropod: '#86CCC6', snowman: '#F4F9FF', pumpkin: '#FFAD52', robot: '#C6D3E6', alien: '#A6E488', monster: '#C4A8F7', ghost: '#ECE6FF',
  };
  const base = B[id];
  const after = []; // drawn on top of the shell (outside the clip)
  switch (id) {
    case 'butterfly':
      for (const side of [-1, 1]) { s.push(blob(200 + side * 58, 168, 46, 54, '#FF9FD0', side * -25), blob(200 + side * 50, 248, 34, 30, '#FFC98A', side * 20), blob(200 + side * 64, 160, 16, 16, '#FFF3A6'), flat('circle', { cx: 200 + side * 44, cy: 196, r: 7, fill: '#fff', opacity: 0.9 })); }
      s.push(flat('ellipse', { cx: 200, cy: 210, rx: 16, ry: 70, fill: d.rg('#9E80E0') }));
      for (const y of [180, 210, 240]) s.push(line(`M188,${y} Q200,${y + 5} 212,${y}`, '#7A5CC8', 3));
      break;
    case 'parrot':
      s.push(flat('ellipse', { cx: 200, cy: 290, rx: 76, ry: 42, fill: d.rg('#FFEE9A') }), blob(200, 150, 34, 30, '#C8F08A'));
      for (const [x, col] of [[180, '#F2585E'], [200, '#FFD24A'], [220, '#4FA8F0']]) s.push(`<path d="M${x - 12},100 Q${x},60 ${x + 12},100Z" fill="${d.rg(col)}"/>`);
      s.push(face(160, 22, '#3A5A2A', { mouth: false }), `<path d="M188,176 Q200,168 212,176 Q206,196 200,200 Q196,190 188,176Z" fill="${d.rg('#FF7A5C')}" stroke="#B8503A" stroke-width="2.5"/>`);
      for (const side of [-1, 1]) for (const y of [210, 240]) s.push(`<path d="M${200 + side * 90},${y} Q${200 + side * 60},${y + 4} ${200 + side * 50},${y + 24}" stroke="#4FA8F0" stroke-width="12" fill="none" stroke-linecap="round"/>`);
      break;
    case 'flamingo':
      for (const [x, y, r] of [[150, 150, 14], [245, 180, 18], [165, 250, 12], [235, 268, 10], [200, 120, 8]]) s.push(`<path d="M${x},${y + r * 0.9} C${x - r * 1.5},${y - r * 0.1} ${x - r * 0.8},${y - r * 1.2} ${x},${y - r * 0.4} C${x + r * 0.8},${y - r * 1.2} ${x + r * 1.5},${y - r * 0.1} ${x},${y + r * 0.9}Z" fill="#FF7FA8" opacity="0.85"/>`);
      s.push(face(196, 30, '#7A3A50', { mouth: false }), `<path d="M186,214 Q200,204 214,214 Q212,236 200,242 Q194,236 190,228Z" fill="#FFF1E6" stroke="#B87890" stroke-width="2.5"/><path d="M191,228 Q200,236 207,228 Q204,240 200,242 Q194,238 191,228Z" fill="#3D3A4E"/>`);
      break;
    case 'shark':
      s.push(flat('path', { d: 'M100,230 Q150,250 200,236 Q250,222 300,240 L300,320 L100,320Z', fill: d.rg('#F6FAFF') }), `<path d="M168,96 Q200,40 236,100Z" fill="${d.rg('#7AA2CC')}"/>`);
      s.push(face(190, 32, '#2E4A6E', { mouth: false }));
      s.push(`<path d="M176,222 L224,222 Q216,244 200,246 Q184,244 176,222Z" fill="#7A2340"/><path d="M176,222 L182,231 L188,222 L194,231 L200,222 L206,231 L212,222 L218,231 L224,222Z" fill="#fff"/>`);
      for (const side of [-1, 1]) for (const k of [0, 1, 2]) s.push(line(`M${200 + side * (66 + k * 9)},196 q${side * 4},14 0,28`, '#6A8AB0', 3));
      break;
    case 'swan':
      s.push(`<path d="M100,250 Q130,230 160,250 Q190,270 220,250 Q250,230 300,250 L300,320 L100,320Z" fill="${d.rg('#BFE3FF', { hl: 0.4 })}"/>`, `<path d="M100,268 Q130,250 160,268 Q190,286 220,268 Q250,250 300,268" stroke="#8CC8F0" stroke-width="5" fill="none"/>`);
      s.push(face(180, 28, '#3D3A4E', { mouth: false }), `<path d="M186,198 Q200,184 214,198Z" fill="#3D3A4E"/><path d="M184,200 Q200,190 216,200 Q208,218 200,220 Q192,218 184,200Z" fill="${d.rg('#FF9A3C')}" stroke="#B8661E" stroke-width="2.5"/>`);
      after.push(`<g transform="translate(200,98)">${['M-34,10 L-38,-22 L-18,-4 L0,-30 L18,-4 L38,-22 L34,10Z'].map((p) => `<path d="${p}" fill="${d.rg('#FFC93C')}" stroke="#B8861E" stroke-width="3" stroke-linejoin="round"/>`).join('')}<circle cx="0" cy="-30" r="5" fill="#FFE27A"/><circle cx="0" cy="2" r="5" fill="#F2585E"/></g>`);
      break;
    case 'peacock':
      for (let i = 0; i < 9; i++) { const a = (-160 + i * 17.5) * Math.PI / 180, x = 200 + Math.cos(a) * 95, y = 230 + Math.sin(a) * 110; s.push(flat('ellipse', { cx: x, cy: y, rx: 20, ry: 24, fill: d.rg('#3FB59A') }), flat('ellipse', { cx: x, cy: y + 2, rx: 13, ry: 16, fill: d.rg('#FFD24A') }), flat('ellipse', { cx: x, cy: y + 3, rx: 7, ry: 9, fill: '#2E6FC8' })); }
      s.push(flat('ellipse', { cx: 200, cy: 236, rx: 54, ry: 60, fill: d.rg('#4C9AE0') }), face(226, 22, '#1E2A44', { mouth: false }), `<path d="M192,242 Q200,236 208,242 Q204,254 200,256 Q196,254 192,242Z" fill="#F2D6A6" stroke="#B8966A" stroke-width="2"/>`);
      break;
    case 'eagle':
      s.push(flat('path', { d: 'M100,92 L300,92 L300,232 Q250,250 200,238 Q150,250 100,232Z', fill: d.rg('#FFFFFF', { hl: 0.2, sh: 0.1 }) }));
      s.push(face(176, 30, '#5A3A18', { mouth: false }));
      for (const side of [-1, 1]) s.push(`<path d="M${200 + side * 48},158 L${200 + side * 14},166" stroke="#5A3A18" stroke-width="5" stroke-linecap="round"/>`);
      s.push(`<path d="M184,194 Q200,182 216,194 Q212,214 202,224 Q196,212 184,194Z" fill="${d.rg('#FFC93C')}" stroke="#B8861E" stroke-width="2.5"/>`);
      for (const [x, y] of [[150, 280], [200, 270], [250, 280], [175, 300], [225, 300]]) s.push(`<path d="M${x - 14},${y - 10} Q${x},${y + 14} ${x + 14},${y - 10}" stroke="#7A4E2E" stroke-width="4" fill="none" stroke-linecap="round"/>`);
      break;
    case 'dino':
      after.push(...[[150, 118, -30], [176, 98, -14], [204, 92, 0], [232, 100, 16], [256, 120, 32]].map(([x, y, r]) => `<path d="M${x - 13},${y + 10} L${x},${y - 18} L${x + 13},${y + 10}Z" fill="${d.rg('#FFB04D')}" stroke="#B8661E" stroke-width="3" stroke-linejoin="round" transform="rotate(${r} ${x} ${y})"/>`));
      for (const [x, y, r] of [[150, 170, 14], [252, 200, 18], [150, 250, 12], [248, 268, 10]]) s.push(blob(x, y, r, r * 0.9, '#5FAE4E'));
      s.push(flat('ellipse', { cx: 200, cy: 290, rx: 70, ry: 40, fill: d.rg('#F5ECB2') }), face(200, 30, '#2E5A1E', { mouthY: 232 }));
      break;
    case 'sauropod':
      for (const [x, y, r] of [[150, 160, 16], [240, 140, 12], [250, 220, 20], [160, 250, 14], [205, 290, 10]]) s.push(blob(x, y, r, r * 0.9, '#5BA8A2'));
      s.push(face(196, 30, '#2A4A4A', { mouthY: 226 }));
      s.push(`<path d="M100,300 Q150,280 200,300 Q250,320 300,300 L300,320 L100,320Z" fill="${d.rg('#8CCB5E')}"/>`);
      break;
    case 'snowman':
      for (const [x, y, r] of [[140, 140, 9], [250, 130, 7], [270, 210, 10], [130, 230, 8], [230, 280, 6], [160, 290, 7]]) s.push(`<g stroke="#9CC8F0" stroke-width="3" stroke-linecap="round">${[0, 60, 120].map((a) => `<path d="M${f1(x - Math.cos(a * Math.PI / 180) * r)},${f1(y - Math.sin(a * Math.PI / 180) * r)} L${f1(x + Math.cos(a * Math.PI / 180) * r)},${f1(y + Math.sin(a * Math.PI / 180) * r)}"/>`).join('')}</g>`);
      s.push(face(190, 30, '#3D3A4E', { mouthY: 232 }), `<path d="M196,206 Q220,206 250,216 Q220,222 196,218Z" fill="${d.rg('#FF9A3C')}" stroke="#B8661E" stroke-width="2.5"/>`);
      s.push(`<path d="M100,246 Q200,276 300,246 L300,272 Q200,302 100,272Z" fill="${d.rg('#F2585E')}"/>`, ...[150, 200, 250].map((x) => `<path d="M${x},${256 + (x === 200 ? 10 : 4)} l0,18" stroke="#FFFFFF" stroke-width="5" opacity="0.8"/>`));
      break;
    case 'pumpkin':
      for (const x of [-60, -24, 24, 60]) s.push(line(`M${200 + x * 0.4},92 Q${200 + x * 1.6},210 ${200 + x * 0.6},312`, '#D9782A', 5, 'opacity="0.6"'));
      s.push(`<path d="M186,${190} L200,170 L214,190Z" fill="#FFE066" stroke="#8A3A14" stroke-width="3"/>`.replace('M186,190 L200,170 L214,190Z', 'M178,196 L192,176 L206,196Z'));
      s.push(`<path d="M164,170 L184,150 L194,176Z" fill="${d.rg('#FFE066')}" stroke="#8A3A14" stroke-width="3" stroke-linejoin="round"/><path d="M236,170 L216,150 L206,176Z" fill="${d.rg('#FFE066')}" stroke="#8A3A14" stroke-width="3" stroke-linejoin="round"/>`);
      s.push(`<path d="M150,214 L168,226 L180,214 L192,226 L208,226 L220,214 L232,226 L250,214 Q240,262 200,264 Q160,262 150,214Z" fill="${d.rg('#FFD84A', { hl: 0.4 })}" stroke="#8A3A14" stroke-width="3" stroke-linejoin="round"/>`);
      s.splice(s.length - 3, 1);
      after.push(`<path d="M194,100 Q192,74 206,62 L216,68 Q206,80 208,100Z" fill="${d.rg('#8A6A3E')}" stroke="#5A3A1E" stroke-width="3"/><path d="M208,86 Q236,56 264,74 Q240,96 208,86Z" fill="${d.rg('#7CC85A')}" stroke="#3E7A2A" stroke-width="3"/>`);
      break;
    case 'robot':
      s.push(flat('rect', { x: 140, y: 150, width: 120, height: 92, rx: 26, fill: d.rg('#2E3A5E', { hl: 0.2 }) }));
      for (const side of [-1, 1]) s.push(`<path d="M${200 + side * 28 - 12},${196} Q${200 + side * 28},${182} ${200 + side * 28 + 12},${196}" stroke="#7FE0FF" stroke-width="6" fill="none" stroke-linecap="round"/>`);
      s.push(`<path d="M186,218 Q200,228 214,218" stroke="#7FE0FF" stroke-width="5" fill="none" stroke-linecap="round"/>`);
      for (const [x, y] of [[130, 270], [270, 270], [150, 120], [250, 120]]) s.push(flat('circle', { cx: x, cy: y, r: 6, fill: '#8A9AB8' }));
      s.push(...[['#FF6B7A', 170], ['#FFD24A', 200], ['#6FE08C', 230]].map(([col, x]) => flat('circle', { cx: x, cy: 280, r: 9, fill: col })));
      after.push(`<path d="M200,92 L200,66" stroke="#6A7A98" stroke-width="7" stroke-linecap="round"/><circle cx="200" cy="60" r="12" fill="${d.rg('#FF6B7A')}" stroke="#B83A4A" stroke-width="3"/>`);
      break;
    case 'alien':
      for (const side of [-1, 1]) s.push(flat('ellipse', { ...ell(200 + side * 36, 196, 26, 34, side * -20), fill: d.rg('#1E2A2A', { hl: 0.2 }) }), flat('circle', { cx: 200 + side * 36 + 8, cy: 184, r: 8, fill: '#fff' }));
      s.push(`<path d="M190,240 Q200,248 210,240" stroke="#2E5A1E" stroke-width="4" fill="none" stroke-linecap="round"/>`);
      for (const [x, y, r] of [[146, 140, 10], [258, 150, 8], [150, 270, 12], [250, 270, 9]]) s.push(blob(x, y, r, r, '#7CC85E'));
      for (const side of [-1, 1]) after.push(`<path d="M${200 + side * 24},100 Q${200 + side * 30},70 ${200 + side * 46},58" stroke="#5FAE4E" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="${200 + side * 48}" cy="56" r="10" fill="${d.rg('#FFD24A')}" stroke="#B8861E" stroke-width="3"/>`);
      break;
    case 'monster':
      for (const [x, y, r] of [[146, 150, 14], [258, 170, 12], [150, 262, 12], [250, 270, 16]]) s.push(blob(x, y, r, r, '#9C7AE8'));
      s.push(`<path d="M168,196 Q200,170 232,196" stroke="#4A2A6A" stroke-width="6" fill="none" stroke-linecap="round"/>`, `<path d="M182,228 Q200,244 218,228" stroke="#4A2A6A" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M204,232 l4,9 l4,-8Z" fill="#fff" stroke="#4A2A6A" stroke-width="1.5"/>`);
      for (const side of [-1, 1]) after.push(`<path d="M${200 + side * 40},108 Q${200 + side * 46},76 ${200 + side * 66},66 Q${200 + side * 60},90 ${200 + side * 62},112Z" fill="${d.rg('#FFE7B0')}" stroke="#B8966A" stroke-width="3"/>`);
      break;
    case 'ghost':
      s.push(flat('path', { d: 'M100,262 Q118,248 136,262 Q154,276 172,262 Q190,248 208,262 Q226,276 244,262 Q262,248 280,262 Q290,268 300,262 L300,320 L100,320Z', fill: d.rg('#C9BCF5') }));
      s.push(face(196, 32, '#4A3A6A', { mouth: false }), `<path d="M186,222 Q200,236 214,222 Q210,244 200,244 Q190,244 186,222Z" fill="#7A2340"/><ellipse cx="200" cy="238" rx="7" ry="5" fill="#FF8FA6"/>`);
      for (const [x, y] of [[150, 140], [256, 150], [262, 220]]) s.push(sparkle(x, y, 10, 0.9, '#C9BCF5'));
      break;
  }
  const clip = d.clip(`<path d="${EGG}"/>`);
  d.add(shadow(200, 312, 80, 12));
  d.add(shape(d, 'path', { d: EGG }, base, { sw: 3.5, grad: { cx: 0.36, cy: 0.3, r: 0.8, hl: 0.4 }, ...(['swan', 'snowman', 'ghost'].includes(id) ? { outline: '#A9A0C8' } : {}) }));
  d.add(`<g clip-path="${clip}">${s.join('')}`);
  d.add(`<path d="${EGG}" fill="${d.lg([[0, '#fff', 0.0], [0.6, '#000', 0], [1, '#3a1c3c', 0.22]], { x1: 0.2, y1: 0.1, x2: 0.8, y2: 1 })}"/>`);
  d.add(flat('ellipse', { cx: 236, cy: 270, rx: 60, ry: 40, fill: '#3a1c3c', opacity: 0.08, filter: 'url(#blur10)' }), '</g>');
  d.add(...after);
  d.add(gloss(166, 140, 20, 38, 0.6, 25), flat('ellipse', { cx: 160, cy: 132, rx: 6, ry: 12, fill: '#fff', opacity: 0.85, transform: 'rotate(25 160 132)' }));
  d.add(sparkle(242, 128, 9, 0.9));
  return d.svg();
}

// ---------------- foods ----------------
export function food(id) {
  const d = new Doc(), s = [];
  const sh = (tag, a, col, o) => shape(d, tag, a, col, o);
  switch (id) {
    case 'butterfly': { // a flower
      s.push(shadow(200, 330, 70), `<path d="M200,230 C196,280 204,310 200,330" stroke="#6DB244" stroke-width="12" fill="none" stroke-linecap="round"/>`, sh('path', { d: 'M202,290 q40,-34 74,-8 q-38,30 -74,8Z' }, '#7CCB52', { sw: 2.5 }), sh('path', { d: 'M198,300 q-40,-30 -70,-4 q36,26 70,4Z' }, '#7CCB52', { sw: 2.5 }));
      for (let i = 0; i < 6; i++) { const t = (i / 6) * 360; s.push(sh('ellipse', { ...ell(200, 92, 40, 52), transform: `rotate(${t} 200 160)` }, i % 2 ? '#FF9FD0' : '#FFB3DA', { sw: 2.5 })); }
      s.push(sh('circle', { cx: 200, cy: 160, r: 36 }, '#FFD24A'));
      for (let i = 0; i < 9; i++) { const a = i * 40 * Math.PI / 180; s.push(flat('circle', { cx: 200 + Math.cos(a) * 18, cy: 160 + Math.sin(a) * 18, r: 3.5, fill: '#E8A21E' })); }
      s.push(gloss(186, 146, 12, 6, 0.6), sparkle(250, 100, 12));
      break;
    }
    case 'parrot': { // a cracker
      s.push(shadow(200, 300, 110));
      const p = 'M110,120 Q200,100 290,120 Q306,200 290,280 Q200,300 110,280 Q94,200 110,120Z';
      s.push(sh('path', { d: p }, '#F2C46E', { grad: { cx: 0.35, cy: 0.3 } }));
      s.push(`<path d="M126,134 Q200,118 274,134 Q288,200 274,266 Q200,282 126,266 Q112,200 126,134Z" fill="none" stroke="#D9A04A" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round"/>`);
      for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) s.push(flat('circle', { cx: 160 + k * 40, cy: 160 + r * 40, r: 6, fill: '#B87A2E' }));
      s.push(gloss(150, 140, 36, 8, 0.6, -5));
      break;
    }
    case 'flamingo': { // a shrimp
      s.push(shadow(200, 300, 100));
      const segs = [[250, 150, 40], [220, 200, 38], [180, 230, 34], [140, 236, 28], [110, 222, 22]];
      s.push(sh('path', { d: 'M100,220 L60,196 L72,228 L58,256Z' }, '#FF8A6A'));
      for (let i = segs.length - 1; i >= 0; i--) { const [x, y, r] = segs[i]; s.push(sh('circle', { cx: x, cy: y, r }, i % 2 ? '#FF9F7A' : '#FFB08E')); }
      for (const side of [0, 1]) s.push(`<path d="M${270 + side * 10},130 Q${320 + side * 10},80 ${300 + side * 20},50" stroke="#E8684A" stroke-width="4" fill="none" stroke-linecap="round"/>`);
      s.push(flat('circle', { cx: 262, cy: 140, r: 10, fill: '#2A1C30' }), flat('circle', { cx: 265, cy: 136, r: 4, fill: '#fff' }), flat('ellipse', { cx: 246, cy: 168, rx: 9, ry: 5, fill: '#FF6F8F', opacity: 0.6 }));
      for (const [x, y] of [[230, 236], [196, 262], [160, 266]]) s.push(`<path d="M${x},${y} l-6,22" stroke="#E8684A" stroke-width="5" stroke-linecap="round"/>`);
      s.push(gloss(238, 132, 16, 8, 0.6, -30));
      break;
    }
    case 'shark': { // sushi
      s.push(shadow(200, 300, 110));
      s.push(sh('path', { d: 'M100,200 Q100,170 140,168 L260,168 Q300,170 300,200 L300,250 Q300,282 260,284 L140,284 Q100,282 100,250Z' }, '#FFFFFF', { grad: { hl: 0.2, sh: 0.12 } }));
      for (const [x, y] of [[130, 230], [170, 250], [220, 220], [260, 252], [150, 200], [240, 196]]) s.push(flat('ellipse', { cx: x, cy: y, rx: 7, ry: 4, fill: '#EDE6F2' }));
      s.push(sh('path', { d: 'M86,170 Q100,110 160,112 L250,112 Q310,116 316,170 Q300,190 260,186 L140,186 Q96,190 86,170Z' }, '#FF8A6A', { grad: { cx: 0.35, cy: 0.3 } }));
      for (const x of [130, 170, 210, 250, 285]) s.push(`<path d="M${x},118 Q${x - 14},150 ${x - 8},182" stroke="#FFD0BC" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.9"/>`);
      s.push(sh('rect', { x: 180, y: 104, width: 40, height: 184, rx: 4 }, '#3D5A4E', { sw: 2.5 }), gloss(140, 128, 26, 7, 0.6, -5));
      break;
    }
    case 'swan': { // a slice of bread
      s.push(shadow(200, 312, 100));
      const p = 'M120,300 L120,170 C80,160 90,80 160,82 C180,70 220,70 240,82 C310,80 320,160 280,170 L280,300 Q200,310 120,300Z';
      s.push(sh('path', { d: p }, '#D99A4E', { grad: { cx: 0.35, cy: 0.3 } }));
      s.push(sh('path', { d: 'M136,290 L136,160 C104,150 112,100 162,100 C182,90 218,90 238,100 C290,100 296,150 264,160 L264,290 Q200,298 136,290Z' }, '#FFF0D2', { sw: 2.5, grad: { hl: 0.3, sh: 0.08 } }));
      for (const [x, y] of [[170, 150], [220, 180], [180, 230], [232, 250], [160, 270], [210, 130]]) s.push(flat('ellipse', { cx: x, cy: y, rx: 4, ry: 3, fill: '#E9CFA0' }));
      s.push(gloss(160, 120, 20, 8, 0.6, -20));
      break;
    }
    case 'peacock': { // grapes
      s.push(shadow(200, 330, 80));
      const g = [[160, 150], [200, 146], [240, 150], [140, 190], [180, 190], [220, 190], [260, 190], [160, 230], [200, 230], [240, 230], [180, 270], [220, 270], [200, 306]];
      s.push(`<path d="M200,140 Q196,104 212,84" stroke="#7A4A2A" stroke-width="8" fill="none" stroke-linecap="round"/>`, sh('path', { d: 'M206,104 C226,70 270,74 280,90 C258,112 230,114 206,104Z' }, '#7CCB52', { sw: 2.5 }));
      for (const [x, y] of g) s.push(sh('circle', { cx: x, cy: y, r: 24 }, '#A66FE0', { sw: 2.5, grad: { cx: 0.35, cy: 0.3, hl: 0.4 } }), flat('ellipse', { ...ell(x - 8, y - 9, 6, 4, -30), fill: '#fff', opacity: 0.75 }));
      break;
    }
    case 'eagle': { // a salmon fish
      const c = '#FF9A7A';
      s.push(shadow(200, 262, 110));
      s.push(sh('path', { d: 'M265,200 L330,150 Q318,200 330,250Z' }, '#F2806A'), sh('path', { d: 'M180,150 Q200,110 240,148Z' }, '#F2806A'));
      s.push(sh('path', { d: 'M80,200 C100,140 200,130 275,200 C200,270 100,260 80,200Z' }, c, { grad: { cx: 0.35, cy: 0.3 } }));
      s.push(flat('path', { d: 'M88,212 C120,250 200,255 262,210 C200,240 120,238 88,212Z', fill: '#FFF0E6', opacity: 0.9 }));
      for (const [x, y] of [[170, 172], [195, 166], [220, 180], [182, 190], [208, 196]]) s.push(flat('circle', { cx: x, cy: y, r: 3.5, fill: '#C9604A', opacity: 0.8 }));
      s.push(`<path d="M138,170 Q150,200 138,230" stroke="#D9604A" stroke-width="3.5" fill="none" stroke-linecap="round"/>`);
      s.push(flat('circle', { cx: 112, cy: 192, r: 11, fill: '#1E2440' }), flat('circle', { cx: 115, cy: 188, r: 4.5, fill: '#fff' }), `<path d="M86,210 Q94,214 100,208" stroke="#8A3A2A" stroke-width="3" fill="none" stroke-linecap="round"/>`, gloss(150, 165, 40, 8, 0.7, -8));
      break;
    }
    case 'dino': { // a burger
      s.push(shadow(200, 320, 120));
      s.push(sh('path', { d: 'M100,270 Q100,310 140,312 L260,312 Q300,310 300,270Z' }, '#F2B05A'));
      s.push(sh('path', { d: 'M92,240 Q100,226 130,232 Q160,250 190,232 Q220,250 250,232 Q290,226 308,240 Q300,262 200,262 Q100,262 92,240Z' }, '#7CCB52', { sw: 2.5 }));
      s.push(sh('rect', { x: 96, y: 236, width: 208, height: 38, rx: 18 }, '#8A4E2E', { grad: { cx: 0.4, cy: 0.3 } }));
      s.push(sh('path', { d: 'M110,236 L290,236 L270,262 L250,240 L230,258 L210,240 L190,258 L170,240 L150,258 L130,240Z' }, '#FFD24A', { sw: 2.5 }));
      s.push(sh('path', { d: 'M100,226 Q100,120 200,118 Q300,120 300,226Z' }, '#F2B05A', { grad: { cx: 0.35, cy: 0.25 } }));
      for (const [x, y, r] of [[160, 160, -20], [200, 148, 0], [240, 162, 20], [180, 192, -10], [224, 190, 10], [140, 196, -30], [262, 198, 30]]) s.push(flat('ellipse', { ...ell(x, y, 7, 4, r), fill: '#FFF6E0' }));
      s.push(gloss(150, 150, 26, 10, 0.6, -25));
      break;
    }
    case 'sauropod': { // broccoli
      s.push(shadow(200, 330, 70));
      s.push(sh('path', { d: 'M176,330 L184,220 L216,220 L224,330 Q200,338 176,330Z' }, '#B6E08A', { grad: { cx: 0.35, cy: 0.3 } }));
      s.push(`<path d="M190,240 L170,200 M210,240 L232,196" stroke="#9AD06A" stroke-width="16" stroke-linecap="round"/>`);
      for (const [x, y, r] of [[140, 190, 42], [260, 190, 42], [170, 140, 46], [230, 140, 46], [200, 110, 44], [200, 186, 44]]) s.push(sh('circle', { cx: x, cy: y, r }, '#5FB84A', { grad: { cx: 0.35, cy: 0.3 } }));
      for (const [x, y] of [[140, 180], [170, 130], [230, 130], [260, 180], [200, 100], [200, 176], [150, 200], [250, 205]]) for (let i = 0; i < 4; i++) s.push(flat('circle', { cx: x + Math.cos(i * 1.7) * 14, cy: y + Math.sin(i * 1.7) * 12, r: 6, fill: '#7FD06A', opacity: 0.8 }));
      s.push(gloss(160, 110, 18, 8, 0.6, -25));
      break;
    }
    case 'snowman': { // an ice pop
      s.push(shadow(200, 340, 60));
      s.push(sh('rect', { x: 186, y: 250, width: 28, height: 90, rx: 12 }, '#E9C489'));
      const p = 'M130,120 Q130,62 200,62 Q270,62 270,120 L270,250 Q270,268 252,268 L148,268 Q130,268 130,250Z';
      s.push(sh('path', { d: p }, '#FF8FB8', { grad: { cx: 0.35, cy: 0.3 } }));
      const cl = d.clip(`<path d="${p}"/>`);
      s.push(`<g clip-path="${cl}"><rect x="120" y="150" width="160" height="58" fill="#FFE066"/><rect x="120" y="208" width="160" height="70" fill="#7CC8FF"/><path d="${p}" fill="${d.lg([[0, '#fff', 0.3], [0.45, '#fff', 0], [1, '#3a1c3c', 0.25]], { x1: 0, y1: 0, x2: 1, y2: 0 })}"/></g><path d="${p}" fill="none" stroke="#9A4A70" stroke-width="3"/>`);
      s.push(gloss(155, 110, 8, 30, 0.7), sparkle(240, 100, 11));
      break;
    }
    case 'pumpkin': { // a wrapped candy
      s.push(shadow(200, 290, 120));
      for (const side of [-1, 1]) s.push(sh('path', { d: `M${200 + side * 70},200 L${200 + side * 128},152 Q${200 + side * 116},200 ${200 + side * 128},248Z` }, '#FF8FB8'), line(`M${200 + side * 80},200 L${200 + side * 114},176 M${200 + side * 80},200 L${200 + side * 114},224`, '#E0609A', 3));
      s.push(sh('circle', { cx: 200, cy: 200, r: 76 }, '#FF6FA8', { grad: { cx: 0.35, cy: 0.3 } }));
      const cl = d.clip('<circle cx="200" cy="200" r="74"/>');
      s.push(`<g clip-path="${cl}">${[-60, -20, 20, 60].map((x) => `<path d="M${200 + x - 30},120 L${200 + x + 30},280" stroke="#fff" stroke-width="14" opacity="0.85"/>`).join('')}</g>`, ballG(200, 200, 76));
      break;
    }
    case 'robot': { // a battery
      s.push(shadow(200, 330, 80));
      s.push(sh('rect', { x: 178, y: 70, width: 44, height: 28, rx: 6 }, '#C9CEDB'));
      s.push(sh('rect', { x: 130, y: 92, width: 140, height: 236, rx: 26 }, '#3D3A55', { grad: { cx: 0.35, cy: 0.3, hl: 0.25 } }));
      s.push(flat('rect', { x: 146, y: 200, width: 108, height: 112, rx: 14, fill: d.rg('#6FE08C', { hl: 0.4 }) }), flat('rect', { x: 146, y: 106, width: 108, height: 80, rx: 14, fill: '#4A4766' }));
      s.push(`<path d="M206,214 L176,262 L200,262 L192,300 L226,248 L202,248 L212,214Z" fill="#FFE066" stroke="#B8861E" stroke-width="3" stroke-linejoin="round"/>`);
      s.push(line('M184,140 L216,140 M200,124 L200,156', '#fff', 7), gloss(150, 150, 8, 40, 0.5));
      break;
    }
    case 'alien': { // a pizza slice
      s.push(shadow(200, 320, 90));
      const p = 'M200,320 L96,110 Q200,70 304,110Z';
      s.push(sh('path', { d: p }, '#FFD24A', { grad: { cx: 0.5, cy: 0.3 } }));
      s.push(sh('path', { d: 'M88,112 Q200,58 312,112 L304,132 Q200,90 96,132Z' }, '#E8A04A', { grad: { cx: 0.5, cy: 0.2 } }));
      for (const [x, y] of [[170, 160], [232, 170], [200, 220], [160, 120 + 90], [244, 130]]) s.push(sh('circle', { cx: x, cy: y, r: 16 }, '#F2585E', { sw: 2.5 }), flat('circle', { cx: x - 5, cy: y - 5, r: 4, fill: '#fff', opacity: 0.6 }));
      s.push(`<path d="M200,300 Q196,320 204,336" stroke="#FFD24A" stroke-width="10" fill="none" stroke-linecap="round"/>`, gloss(150, 140, 20, 8, 0.6, -20));
      break;
    }
    case 'monster': { // a chocolate-chip cookie
      s.push(shadow(200, 300, 100));
      s.push(sh('path', { d: 'M200,100 Q260,96 290,150 Q310,210 280,260 Q240,300 190,298 Q130,296 106,246 Q90,190 120,140 Q150,104 200,100Z' }, '#E9B66E', { grad: { cx: 0.35, cy: 0.3 } }));
      s.push(sh('path', { d: 'M270,120 Q300,140 296,168 Q276,160 262,138Z' }, '#FFFFFF', { line: false }).replace('fill', 'opacity="0" fill'));
      for (const [x, y, r] of [[160, 150, 13], [230, 140, 11], [200, 200, 14], [140, 220, 11], [250, 220, 13], [190, 260, 10], [260, 175, 8]]) s.push(sh('ellipse', ell(x, y, r, r * 0.85, 20), '#6A3A22', { sw: 2 }));
      for (const [x, y] of [[180, 120], [120, 180], [240, 270], [280, 200]]) s.push(flat('circle', { cx: x, cy: y, r: 3, fill: '#C98A40' }));
      s.push(gloss(150, 130, 24, 8, 0.6, -30));
      break;
    }
    case 'ghost': { // marshmallows
      s.push(shadow(200, 310, 110));
      const mm = (x, y, col, rot) => `<g transform="rotate(${rot} ${x} ${y})">${sh('rect', { x: x - 48, y: y - 40, width: 96, height: 80, rx: 26 }, col, { grad: { cx: 0.35, cy: 0.25, hl: 0.4, sh: 0.12 } })}${sh('ellipse', { cx: x, cy: y - 36, rx: 46, ry: 14 }, L(col, 0.4), { sw: 2.5 })}${gloss(x - 22, y - 10, 8, 18, 0.6)}</g>`;
      s.push(mm(150, 250, '#FFC4DC', -10), mm(256, 250, '#C9E8FF', 12), mm(204, 166, '#FFF8F0', 0));
      break;
    }
  }
  d.add(...s);
  return d.svg();
}

// ---------------- toys ----------------
export function toy(id) {
  const d = new Doc(), s = [];
  const sh = (tag, a, col, o) => shape(d, tag, a, col, o);
  switch (id) {
    case 'butterfly': { // a pinwheel
      s.push(shadow(200, 352, 50), sh('rect', { x: 192, y: 180, width: 16, height: 170, rx: 7 }, '#B98A5A', { sw: 2.5 }));
      const cols = ['#FF8FB8', '#FFD24A', '#7CC8FF', '#8FE3B5'];
      for (let i = 0; i < 4; i++) s.push(`<g transform="rotate(${i * 90} 200 170)">${sh('path', { d: 'M200,170 L200,64 Q252,90 250,140 Q226,150 200,170Z' }, cols[i], { grad: { cx: 0.3, cy: 0.3 } })}${flat('path', { d: 'M200,170 L250,140 Q240,160 200,170Z', fill: D(cols[i], 0.15) })}</g>`);
      s.push(sh('circle', { cx: 200, cy: 170, r: 14 }, '#FFFFFF'), sparkle(272, 96, 12));
      break;
    }
    case 'parrot': { // a microphone
      s.push(shadow(200, 340, 60));
      s.push(sh('path', { d: 'M178,190 L222,190 L210,332 Q200,340 190,332Z' }, '#3D3A55', { grad: { cx: 0.35, cy: 0.3, hl: 0.3 } }), sh('rect', { x: 170, y: 186, width: 60, height: 22, rx: 8 }, '#FF6FA8'));
      s.push(sh('circle', { cx: 200, cy: 130, r: 66 }, '#C9CEDB', { grad: { cx: 0.35, cy: 0.3, hl: 0.5 } }));
      const cl = d.clip('<circle cx="200" cy="130" r="63"/>');
      s.push(`<g clip-path="${cl}">${[-40, -20, 0, 20, 40].map((k) => `<path d="M${130},${130 + k} L${270},${130 + k} M${200 + k},60 L${200 + k},200" stroke="#9AA0B8" stroke-width="2.5"/>`).join('')}</g>`, ballG(200, 130, 66));
      s.push(`<path d="M290,90 l0,-46 l28,-8 l0,44" stroke="#7A4FD0" stroke-width="6" fill="none" stroke-linejoin="round"/><ellipse cx="282" cy="92" rx="12" ry="9" fill="#7A4FD0"/><ellipse cx="310" cy="82" rx="12" ry="9" fill="#7A4FD0"/>`);
      break;
    }
    case 'flamingo': { // a swim ring
      s.push(shadow(200, 300, 120));
      s.push(`<ellipse cx="200" cy="210" rx="120" ry="84" fill="none" stroke="${D('#FF8FB8', 0.45)}" stroke-width="66"/>`);
      const segs = ['#FF8FB8', '#FFFFFF', '#FF8FB8', '#FFFFFF', '#FF8FB8', '#FFFFFF'];
      segs.forEach((col, i) => s.push(`<path d="${(() => { const a0 = (i / 6) * Math.PI * 2, a1 = ((i + 1) / 6) * Math.PI * 2, r = 120, ry = 84; return `M${pt(200 + Math.cos(a0) * r, 210 + Math.sin(a0) * ry)} A${r},${ry} 0 0 1 ${pt(200 + Math.cos(a1) * r, 210 + Math.sin(a1) * ry)}`; })()}" fill="none" stroke="${col}" stroke-width="60"/>`));
      s.push(`<ellipse cx="200" cy="210" rx="150" ry="114" fill="none" stroke="${D('#FF8FB8', 0.5)}" stroke-width="3"/><ellipse cx="200" cy="210" rx="90" ry="54" fill="none" stroke="${D('#FF8FB8', 0.5)}" stroke-width="3"/>`);
      s.push(gloss(130, 150, 30, 10, 0.7, -30), gloss(270, 160, 20, 8, 0.5, 30));
      break;
    }
    case 'shark': { // a surfboard
      s.push(shadow(200, 330, 130));
      const p = 'M200,40 C260,80 268,250 240,330 Q200,352 160,330 C132,250 140,80 200,40Z';
      s.push(`<g transform="rotate(35 200 200)">${sh('path', { d: p }, '#7CC8FF', { grad: { cx: 0.35, cy: 0.3 } })}${flat('path', { d: 'M200,46 C214,120 214,260 200,340', stroke: '#FFFFFF', 'stroke-width': 14, fill: 'none' })}${flat('path', { d: 'M168,200 Q200,190 232,200 L230,220 Q200,210 170,220Z', fill: '#FFD24A' })}${sh('path', { d: 'M190,320 L200,360 L210,320Z' }, '#3D5A8A', { sw: 2.5 })}${gloss(176, 120, 8, 40, 0.6)}</g>`);
      break;
    }
    case 'swan': { // a music box with a little dancer
      s.push(shadow(200, 330, 110));
      s.push(sh('path', { d: 'M100,200 L300,200 L300,312 Q300,326 286,326 L114,326 Q100,326 100,312Z' }, '#C9A6F0', { grad: { cx: 0.35, cy: 0.3 } }), sh('rect', { x: 92, y: 186, width: 216, height: 28, rx: 8 }, '#A98AE0'));
      s.push(sh('circle', { cx: 200, cy: 266, r: 24 }, '#FFE066', { sw: 2.5 }), heart(200, 266, 12, '#FF8FB8', '#B83A6A'));
      s.push(sh('ellipse', { cx: 200, cy: 182, rx: 36, ry: 9 }, '#FFC93C', { sw: 2.5 }));
      s.push(sh('path', { d: 'M176,176 Q200,150 224,176Z' }, '#FFB3DA', { sw: 2.5 }), sh('rect', { x: 193, y: 110, width: 14, height: 50, rx: 7 }, '#FFFFFF', { outline: '#A9A0C8' }), sh('circle', { cx: 200, cy: 100, r: 15 }, '#FFE8D6', { sw: 2.5 }), line('M193,124 L170,104 M207,124 L230,104', '#FFE8D6', 6));
      s.push(`<path d="M300,140 l0,-40 l26,-8 l0,38" stroke="#7A4FD0" stroke-width="6" fill="none" stroke-linejoin="round"/><ellipse cx="292" cy="142" rx="11" ry="8" fill="#7A4FD0"/><ellipse cx="318" cy="132" rx="11" ry="8" fill="#7A4FD0"/>`, sh('rect', { x: 300, y: 236, width: 26, height: 10, rx: 4 }, '#FFC93C', { sw: 2 }), sh('rect', { x: 318, y: 222, width: 10, height: 38, rx: 4 }, '#FFC93C', { sw: 2 }));
      break;
    }
    case 'peacock': { // a hand mirror
      s.push(shadow(200, 340, 70));
      s.push(sh('rect', { x: 186, y: 230, width: 28, height: 110, rx: 12 }, '#FFC93C'));
      s.push(sh('ellipse', { cx: 200, cy: 150, rx: 96, ry: 106 }, '#FFC93C', { grad: { cx: 0.35, cy: 0.3 } }));
      s.push(sh('ellipse', { cx: 200, cy: 150, rx: 78, ry: 88 }, '#BFE6FF', { sw: 2.5, grad: { cx: 0.3, cy: 0.25, hl: 0.6 } }));
      s.push(`<path d="M150,110 L190,72 M150,150 L220,82" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.8"/>`);
      for (const [x, y] of [[200, 48], [106, 150], [294, 150], [200, 252]]) s.push(sh('circle', { cx: x, cy: y, r: 9 }, '#3FB59A', { sw: 2 }));
      s.push(sparkle(250, 200, 14));
      break;
    }
    case 'eagle': { // a kite
      s.push(`<path d="M200,300 C180,330 220,350 196,380" stroke="#9A8AB0" stroke-width="3" fill="none"/>`);
      for (const [x, y] of [[196, 318], [204, 348]]) s.push(sh('path', { d: `M${x},${y} l-14,-8 l0,16Z M${x},${y} l14,-8 l0,16Z` }, '#FF6FA8', { sw: 2 }));
      const k = [[200, 40], [300, 150], [200, 300], [100, 150]];
      const cols = ['#4FA8F0', '#FFD24A', '#F2585E', '#7CD08C'];
      for (let i = 0; i < 4; i++) s.push(sh('path', { d: `M200,150 L${pt(...k[i])} L${pt(...k[(i + 1) % 4])}Z` }, cols[i], { grad: { cx: 0.4, cy: 0.3 } }));
      s.push(line('M200,40 L200,300 M100,150 L300,150', '#8A6A4A', 4), gloss(170, 100, 16, 6, 0.6, -40));
      break;
    }
    case 'dino': { // a football
      s.push(shadow(200, 300, 90), sh('circle', { cx: 200, cy: 200, r: 95 }, '#FFFFFF', { grad: { cx: 0.35, cy: 0.3, hl: 0.3, sh: 0.15 } }));
      const cl = d.clip('<circle cx="200" cy="200" r="93"/>');
      const pent = (x, y, r) => { const p = []; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; p.push(pt(x + Math.cos(a) * r, y + Math.sin(a) * r)); } return `<path d="M${p.join(' L')}Z" fill="#3D3A55"/>`; };
      s.push(`<g clip-path="${cl}">${pent(200, 196, 30)}${[0, 1, 2, 3, 4].map((i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return pent(200 + Math.cos(a) * 92, 196 + Math.sin(a) * 92, 30) + `<path d="M${pt(200 + Math.cos(a) * 30, 196 + Math.sin(a) * 30)} L${pt(200 + Math.cos(a) * 64, 196 + Math.sin(a) * 64)}" stroke="#3D3A55" stroke-width="3"/>`; }).join('')}</g>`, ballG(200, 200, 95));
      break;
    }
    case 'sauropod': { // a bouncy ball
      s.push(shadow(200, 300, 90), sh('circle', { cx: 200, cy: 200, r: 95 }, '#FF8FB8', { grad: { cx: 0.35, cy: 0.3 } }));
      const cl = d.clip('<circle cx="200" cy="200" r="93"/>');
      s.push(`<g clip-path="${cl}"><path d="M100,180 Q200,240 300,180" stroke="#FFE066" stroke-width="22" fill="none"/><path d="M110,230 Q200,290 290,230" stroke="#7CC8FF" stroke-width="16" fill="none"/>${[[150, 130], [230, 120], [260, 170]].map(([x, y]) => star(x, y, 13, '#FFFFFF')).join('')}</g>`, ballG(200, 200, 95));
      break;
    }
    case 'snowman': { // a sled
      s.push(shadow(200, 318, 130));
      s.push(`<path d="M80,300 L300,300 Q340,300 336,262" stroke="${D('#C9CEDB', 0.45)}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M80,300 L300,300 Q340,300 336,262" stroke="#C9CEDB" stroke-width="10" fill="none" stroke-linecap="round"/>`);
      for (const x of [120, 200, 270]) s.push(sh('rect', { x: x - 6, y: 246, width: 12, height: 52, rx: 4 }, '#C9CEDB', { sw: 2.5 }));
      s.push(sh('path', { d: 'M70,226 L300,226 Q330,226 330,250 L330,256 L70,256 Q60,256 60,240 Q60,226 70,226Z' }, '#F2585E', { grad: { cx: 0.35, cy: 0.3 } }));
      for (const x of [110, 160, 210, 260]) s.push(line(`M${x},232 L${x},250`, '#C8283A', 3, 'opacity="0.6"'));
      s.push(`<path d="M330,240 C360,200 340,170 300,180" stroke="#8A6A4A" stroke-width="5" fill="none" stroke-linecap="round"/>`, gloss(140, 232, 50, 4, 0.6));
      break;
    }
    case 'pumpkin': { // a jack-in-the-box
      s.push(shadow(200, 330, 110));
      s.push(`<path d="M200,210 q-30,-10 0,-20 q30,-10 0,-20 q-30,-10 0,-20" stroke="#C9CEDB" stroke-width="10" fill="none" stroke-linecap="round"/>`);
      s.push(sh('circle', { cx: 200, cy: 112, r: 44 }, '#FFE8D6'), sh('path', { d: 'M160,96 L150,52 L184,76 L200,40 L216,76 L250,52 L240,96Z' }, '#7A4FD0', { sw: 2.5 }), ...[150, 200, 250].map((x, i) => sh('circle', { cx: x, cy: [52, 40, 52][i], r: 7 }, '#FFD24A', { sw: 2 })));
      s.push(flat('circle', { cx: 184, cy: 110, r: 6, fill: '#2A1C30' }), flat('circle', { cx: 216, cy: 110, r: 6, fill: '#2A1C30' }), `<path d="M186,128 Q200,140 214,128" stroke="#4A1A2E" stroke-width="4" fill="none" stroke-linecap="round"/>`, flat('circle', { cx: 200, cy: 122, r: 7, fill: '#F2585E' }));
      s.push(sh('path', { d: 'M110,200 L290,200 L290,320 L110,320Z' }, '#FFA544', { grad: { cx: 0.35, cy: 0.3 } }), sh('path', { d: 'M110,200 L60,160 L240,160 L290,200Z' }, '#FFC27A', { sw: 3 }));
      s.push(star(200, 262, 30, '#FFE066', '#B8861E'), sh('rect', { x: 290, y: 250, width: 30, height: 10, rx: 4 }, '#C9CEDB', { sw: 2 }), sh('circle', { cx: 324, cy: 238, r: 10 }, '#F2585E', { sw: 2 }));
      break;
    }
    case 'robot': { // a horseshoe magnet
      s.push(shadow(200, 320, 110));
      const p = 'M110,120 L110,200 A90,90 0 0 0 290,200 L290,120 L230,120 L230,200 A30,30 0 0 1 170,200 L170,120Z';
      s.push(sh('path', { d: p }, '#F2585E', { grad: { cx: 0.35, cy: 0.3 } }));
      s.push(sh('rect', { x: 110, y: 90, width: 60, height: 40, rx: 4 }, '#E8EBF4'), sh('rect', { x: 230, y: 90, width: 60, height: 40, rx: 4 }, '#E8EBF4'));
      s.push(gloss(130, 200, 8, 36, 0.6), `<path d="M140,60 l-10,-24 M200,56 l0,-26 M260,60 l10,-24" stroke="#FFC93C" stroke-width="7" stroke-linecap="round"/>`);
      break;
    }
    case 'alien': { // a flying saucer
      s.push(shadow(200, 330, 90));
      s.push(`<path d="M150,250 L120,320 L280,320 L250,250Z" fill="#FFF3A6" opacity="0.55"/>`);
      s.push(sh('ellipse', { cx: 200, cy: 150, rx: 70, ry: 62 }, '#BFE9FF', { grad: { cx: 0.35, cy: 0.3, hl: 0.6 } }));
      s.push(sh('ellipse', { cx: 200, cy: 210, rx: 150, ry: 44 }, '#B9C8DC', { grad: { cx: 0.4, cy: 0.25, hl: 0.5 } }), sh('ellipse', { cx: 200, cy: 196, rx: 104, ry: 22 }, '#9CE07C', { sw: 2.5 }));
      for (const [x, col] of [[90, '#FFD24A'], [145, '#FF6FA8'], [200, '#FFD24A'], [255, '#FF6FA8'], [310, '#FFD24A']]) s.push(sh('circle', { cx: x, cy: 224 + Math.abs(x - 200) * -0.08, r: 9 }, col, { sw: 2 }));
      s.push(gloss(172, 120, 18, 10, 0.7, -30), sparkle(320, 110, 12), sparkle(80, 120, 9));
      break;
    }
    case 'monster': { // a teddy bear
      const c = '#D9A06A';
      s.push(shadow(200, 330, 100));
      s.push(sh('ellipse', { cx: 200, cy: 262, rx: 74, ry: 66 }, c), sh('ellipse', { cx: 200, cy: 270, rx: 42, ry: 40 }, '#F4D9B4', { line: false }));
      for (const side of [-1, 1]) s.push(sh('circle', { cx: 200 + side * 62, cy: 312, r: 26 }, c), sh('circle', { cx: 200 + side * 80, cy: 232, r: 24 }, c), sh('circle', { cx: 200 + side * 52, cy: 82, r: 26 }, c), flat('circle', { cx: 200 + side * 52, cy: 84, r: 14, fill: '#F4D9B4' }));
      s.push(sh('circle', { cx: 200, cy: 140, r: 70 }, c), sh('ellipse', { cx: 200, cy: 166, rx: 32, ry: 24 }, '#F4D9B4', { sw: 2.5 }));
      s.push(flat('circle', { cx: 176, cy: 130, r: 8, fill: '#2A1C30' }), flat('circle', { cx: 224, cy: 130, r: 8, fill: '#2A1C30' }), flat('circle', { cx: 179, cy: 127, r: 3, fill: '#fff' }), flat('circle', { cx: 227, cy: 127, r: 3, fill: '#fff' }), flat('ellipse', { cx: 200, cy: 156, rx: 9, ry: 6, fill: '#4A2A1E' }), `<path d="M190,170 Q200,178 210,170" stroke="#4A2A1E" stroke-width="3" fill="none" stroke-linecap="round"/>`);
      s.push(heart(200, 260, 16, '#FF6FA8', '#B83A6A'), sh('path', { d: 'M200,204 L170,190 L172,218Z M200,204 L230,190 L228,218Z' }, '#7A4FD0', { sw: 2.5 }), gloss(170, 100, 16, 8, 0.5, -25));
      break;
    }
    case 'ghost': { // a lantern
      s.push(shadow(200, 330, 80));
      s.push(flat('circle', { cx: 200, cy: 210, r: 110, fill: d.rg('#FFF3A6', { hl: 0.5, sh: 0, cx: 0.5, cy: 0.5, r: 0.5 }), opacity: 0.6, filter: 'url(#blur10)' }));
      s.push(`<path d="M160,90 Q200,40 240,90" stroke="${D('#7C6CF0', 0.4)}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M160,90 Q200,40 240,90" stroke="#7C6CF0" stroke-width="7" fill="none" stroke-linecap="round"/>`);
      s.push(sh('rect', { x: 140, y: 88, width: 120, height: 30, rx: 10 }, '#7C6CF0'), sh('rect', { x: 130, y: 296, width: 140, height: 30, rx: 10 }, '#7C6CF0'));
      s.push(sh('path', { d: 'M150,118 L250,118 Q272,200 250,296 L150,296 Q128,200 150,118Z' }, '#FFF3A6', { grad: { cx: 0.5, cy: 0.5, hl: 0.6 } }));
      s.push(sh('path', { d: 'M200,250 C176,230 182,190 200,170 C206,190 222,196 218,222 C216,240 208,248 200,250Z' }, '#FFB84D', { sw: 2.5 }), flat('ellipse', { cx: 202, cy: 230, rx: 8, ry: 14, fill: '#FFE066' }));
      s.push(line('M170,120 L166,294 M230,120 L234,294', '#7C6CF0', 5, 'opacity="0.5"'), gloss(166, 170, 6, 30, 0.6));
      break;
    }
  }
  d.add(...s);
  return d.svg();
}

export const draw = (id, kind) => (kind === 'egg' ? egg(id) : kind === 'food' ? food(id) : kind === 'toy' ? toy(id) : kind === 'baby' ? baby(id) : figure(id, kind));
