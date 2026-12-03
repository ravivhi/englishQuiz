// Batch "c": people and fantasy characters (wizard, fairy, superhero, mermaid, astronaut, prince, princess,
// clown, vampire, genie, ninja). Baby = a chibi kid sitting, young = a cool teen with one cool accessory,
// grown = a strong, friendly hero in a power pose. Same style as evolve.mjs / animals.mjs / things.mjs.
import { Doc, L, D, mix, deepen, shape, flat, ell, gloss, shadow, tube, pt, f1 } from './lib.mjs';
import { CX, eye, mouth } from './animals.mjs';

export const IDS_C = ['wizard', 'fairy', 'superhero', 'mermaid', 'astronaut', 'prince', 'princess', 'clown', 'vampire', 'genie', 'ninja'];

// ---------------------------------------------------------------- helpers
const INK = '#4A1A2E';
const GOLD = '#FFCE3A';
const line = (p, col, w, extra = '') => `<path d="${p}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const starPts = (x, y, r, k = 0.45, rot = 0) => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + rot + (i * Math.PI) / 5, rr = i % 2 ? r * k : r; p.push(pt(x + Math.cos(a) * rr, y + Math.sin(a) * rr)); } return `M${p.join(' L')}Z`; };
const star = (x, y, r, fill, stroke, sw = 2.5, rot = 0) => `<path d="${starPts(x, y, r, 0.45, rot)}" fill="${fill}" ${stroke ? `stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"` : ''}/>`;
const heartP = (x, y, r) => `M${pt(x, y + r * 0.9)} C${pt(x - r * 1.5, y - r * 0.1)} ${pt(x - r * 0.8, y - r * 1.2)} ${pt(x, y - r * 0.4)} C${pt(x + r * 0.8, y - r * 1.2)} ${pt(x + r * 1.5, y - r * 0.1)} ${pt(x, y + r * 0.9)}Z`;
const heart = (x, y, r, fill, stroke) => `<path d="${heartP(x, y, r)}" fill="${fill}" ${stroke ? `stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"` : ''}/>`;
const sparkle = (x, y, r, fill = '#fff', op = 0.95) => `<path d="M${pt(x, y - r)} Q${pt(x + r * 0.18, y - r * 0.18)} ${pt(x + r, y)} Q${pt(x + r * 0.18, y + r * 0.18)} ${pt(x, y + r)} Q${pt(x - r * 0.18, y + r * 0.18)} ${pt(x - r, y)} Q${pt(x - r * 0.18, y - r * 0.18)} ${pt(x, y - r)}Z" fill="${fill}" opacity="${op}"/>`;
const glow = (d, x, y, r, col, op = 0.6) => flat('circle', { cx: x, cy: y, r, fill: d.rg(col, { hl: 0.6, sh: 0, cx: 0.5, cy: 0.5, r: 0.5 }), opacity: op, filter: 'url(#blur10)' });
const bat = (x, y, r, fill) => `<path d="M${pt(x, y - r * 0.15)} Q${pt(x - r * 0.3, y - r * 0.7)} ${pt(x - r * 0.55, y - r * 0.35)} Q${pt(x - r * 0.9, y - r * 0.75)} ${pt(x - r * 1.5, y - r * 0.4)} Q${pt(x - r * 1.2, y)} ${pt(x - r * 1.3, y + r * 0.45)} Q${pt(x - r * 0.95, y + r * 0.15)} ${pt(x - r * 0.7, y + r * 0.45)} Q${pt(x - r * 0.4, y + r * 0.15)} ${pt(x, y + r * 0.55)} Q${pt(x + r * 0.4, y + r * 0.15)} ${pt(x + r * 0.7, y + r * 0.45)} Q${pt(x + r * 0.95, y + r * 0.15)} ${pt(x + r * 1.3, y + r * 0.45)} Q${pt(x + r * 1.2, y)} ${pt(x + r * 1.5, y - r * 0.4)} Q${pt(x + r * 0.9, y - r * 0.75)} ${pt(x + r * 0.55, y - r * 0.35)} Q${pt(x + r * 0.3, y - r * 0.7)} ${pt(x, y - r * 0.15)}Z" fill="${fill}"/>`;

function grin(d, x, y, m, wide, fang) {
  const mw = m * wide;
  const p = `M${pt(x - mw, y)} Q${pt(x, y + m * 0.25)} ${pt(x + mw, y)} Q${pt(x + mw * 0.9, y + m * 1.7)} ${pt(x, y + m * 1.75)} Q${pt(x - mw * 0.9, y + m * 1.7)} ${pt(x - mw, y)}Z`;
  const c = d.clip(`<path d="${p}"/>`);
  const f = (fx) => `<path d="M${pt(fx - m * 0.22, y + m * 0.1)} l${f1(m * 0.22)},${f1(m * 0.6)} l${f1(m * 0.22)},${f1(-m * 0.6)}Z" fill="#fff" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
  return `<path d="${p}" fill="#7A2340"/><g clip-path="${c}"><rect x="${f1(x - mw)}" y="${f1(y - 4)}" width="${f1(mw * 2)}" height="${f1(m * 0.62)}" fill="#fff"/><ellipse cx="${f1(x)}" cy="${f1(y + m * 1.55)}" rx="${f1(mw * 0.55)}" ry="${f1(m * 0.45)}" fill="#FF8FA6"/></g>${fang ? f(x - mw * 0.5) + f(x + mw * 0.5) : ''}<path d="${p}" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>`;
}
const smirk = (x, y, mm, fang) => line(`M${pt(x - mm * 1.05, y + mm * 0.3)} Q${pt(x + mm * 0.15, y + mm * 1.15)} ${pt(x + mm * 1.3, y - mm * 0.3)}`, INK, 3.8) + line(`M${pt(x + mm * 1.15, y - mm * 0.55)} q${f1(mm * 0.35)},${f1(mm * 0.15)} ${f1(mm * 0.3)},${f1(mm * 0.5)}`, INK, 2.6)
  + (fang ? `<path d="M${pt(x + mm * 0.25, y + mm * 0.72)} l${f1(mm * 0.25)},${f1(mm * 0.7)} l${f1(mm * 0.25)},${f1(-mm * 0.75)}Z" fill="#fff" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` : '');

const headPathOf = (hy, hrx, hry, jaw = 0.6) => `M${pt(CX, hy - hry)} C${pt(CX + hrx * 0.62, hy - hry)} ${pt(CX + hrx, hy - hry * 0.55)} ${pt(CX + hrx, hy + hry * 0.02)} C${pt(CX + hrx, hy + hry * 0.6)} ${pt(CX + hrx * jaw, hy + hry)} ${pt(CX, hy + hry)} C${pt(CX - hrx * jaw, hy + hry)} ${pt(CX - hrx, hy + hry * 0.6)} ${pt(CX - hrx, hy + hry * 0.02)} C${pt(CX - hrx, hy - hry * 0.55)} ${pt(CX - hrx * 0.62, hy - hry)} ${pt(CX, hy - hry)}Z`;

const pear = (cx, top, ground, neck, bw) => {
  const h = ground - top;
  return `M${pt(cx, top)} C${pt(cx - neck * 1.1, top)} ${pt(cx - neck, top + h * 0.12)} ${pt(cx - neck * 1.08, top + h * 0.3)} C${pt(cx - bw * 1.12, top + h * 0.55)} ${pt(cx - bw * 1.1, ground + 2)} ${pt(cx - bw * 0.5, ground + 2)} L${pt(cx + bw * 0.5, ground + 2)} C${pt(cx + bw * 1.1, ground + 2)} ${pt(cx + bw * 1.12, top + h * 0.55)} ${pt(cx + neck * 1.08, top + h * 0.3)} C${pt(cx + neck, top + h * 0.12)} ${pt(cx + neck * 1.1, top)} ${pt(cx, top)}Z`;
};

// ---------------------------------------------------------------- hair
function hairBackLong(X, col, len = 1.6, { flare = 1.12 } = {}) {
  const { d, hy, hrx, hry } = X;
  const top = hy - hry * 1.08, w = hrx * flare, yb = hy + hry * len;
  const p = `M${pt(CX, top)} C${pt(CX + w * 0.9, top)} ${pt(CX + w * 1.12, hy - hry * 0.3)} ${pt(CX + w * 1.08, hy + hry * 0.3)} C${pt(CX + w * 1.04, hy + hry * 0.8)} ${pt(CX + w * 1.25, yb - 30)} ${pt(CX + w * 1.0, yb)} Q${pt(CX + w * 0.78, yb + 14)} ${pt(CX + w * 0.6, yb - 6)} Q${pt(CX + w * 0.4, yb + 8)} ${pt(CX + w * 0.2, yb - 10)} L${pt(CX - w * 0.2, yb - 10)} Q${pt(CX - w * 0.4, yb + 8)} ${pt(CX - w * 0.6, yb - 6)} Q${pt(CX - w * 0.78, yb + 14)} ${pt(CX - w * 1.0, yb)} C${pt(CX - w * 1.25, yb - 30)} ${pt(CX - w * 1.04, hy + hry * 0.8)} ${pt(CX - w * 1.08, hy + hry * 0.3)} C${pt(CX - w * 1.12, hy - hry * 0.3)} ${pt(CX - w * 0.9, top)} ${pt(CX, top)}Z`;
  d.add(shape(d, 'path', { d: p }, col, { grad: { cx: 0.4, cy: 0.25, r: 0.9 } }));
  for (const side of [-1, 1]) d.add(line(`M${pt(CX + side * w * 0.95, hy + hry * 0.4)} Q${pt(CX + side * w * 1.1, hy + hry * (len * 0.6 + 0.3))} ${pt(CX + side * w * 0.82, yb - 14)}`, D(col, 0.3), 3, 'opacity="0.55"'));
}

function hairFront(X, style, col) {
  const { d, hy, hrx, hry } = X;
  const o = D(col, 0.5);
  const outer = (sideY, up = 1.12) => `M${pt(CX - hrx * 1.06, hy + hry * sideY)} C${pt(CX - hrx * 1.14, hy - hry * 0.7)} ${pt(CX - hrx * 0.7, hy - hry * up)} ${pt(CX, hy - hry * up)} C${pt(CX + hrx * 0.7, hy - hry * up)} ${pt(CX + hrx * 1.14, hy - hry * 0.7)} ${pt(CX + hrx * 1.06, hy + hry * sideY)}`;
  let p = '';
  if (style === 'bangs' || style === 'bob') {
    const sideY = style === 'bob' ? 0.62 : 0.3;
    p = outer(sideY);
    if (style === 'bob') p += ` Q${pt(CX + hrx * 1.22, hy + hry * 0.75)} ${pt(CX + hrx * 1.24, hy + hry * 0.6)} Q${pt(CX + hrx * 1.02, hy + hry * 0.62)} ${pt(CX + hrx * 0.9, hy + hry * 0.2)}`;
    p += ` Q${pt(CX + hrx * 0.92, hy - hry * 0.1)} ${pt(CX + hrx * 0.82, hy - hry * 0.36)}`;
    const n = 5, yb = hy - hry * 0.4;
    for (let i = 0; i < n; i++) {
      const x0 = CX + hrx * (0.82 - (1.64 * i) / n), x1 = CX + hrx * (0.82 - (1.64 * (i + 1)) / n);
      p += ` Q${pt((x0 + x1) / 2, yb + hry * (i === 2 ? 0.2 : 0.15))} ${pt(x1, yb - hry * 0.02)}`;
    }
    p += ` Q${pt(CX - hrx * 0.92, hy - hry * 0.1)} ${pt(CX - hrx * 0.9, hy + hry * 0.2)}`;
    if (style === 'bob') p += ` Q${pt(CX - hrx * 1.02, hy + hry * 0.62)} ${pt(CX - hrx * 1.24, hy + hry * 0.6)} Q${pt(CX - hrx * 1.22, hy + hry * 0.75)} ${pt(CX - hrx * 1.06, hy + hry * sideY)}`;
    p += 'Z';
  } else if (style === 'swoop') {
    p = outer(0.12) + ` L${pt(CX + hrx * 0.94, hy - hry * 0.22)} Q${pt(CX + hrx * 0.5, hy - hry * 0.72)} ${pt(CX - hrx * 0.02, hy - hry * 0.52)} Q${pt(CX - hrx * 0.34, hy - hry * 0.38)} ${pt(CX - hrx * 0.56, hy - hry * 0.08)} Q${pt(CX - hrx * 0.6, hy - hry * 0.38)} ${pt(CX - hrx * 0.84, hy - hry * 0.42)} Q${pt(CX - hrx * 0.96, hy - hry * 0.12)} ${pt(CX - hrx * 1.0, hy + hry * 0.12)}Z`;
  } else if (style === 'slick') {
    p = outer(0.05, 1.1) + ` Q${pt(CX + hrx * 0.86, hy - hry * 0.55)} ${pt(CX + hrx * 0.4, hy - hry * 0.62)} Q${pt(CX + hrx * 0.12, hy - hry * 0.62)} ${pt(CX, hy - hry * 0.3)} Q${pt(CX - hrx * 0.12, hy - hry * 0.62)} ${pt(CX - hrx * 0.4, hy - hry * 0.62)} Q${pt(CX - hrx * 0.86, hy - hry * 0.55)} ${pt(CX - hrx * 1.06, hy + hry * 0.05)}Z`;
  }
  if (!p) return;
  d.add(`<path d="${p}" fill="${d.rg(col, { cx: 0.38, cy: 0.2, r: 0.9 })}" stroke="${o}" stroke-width="3" stroke-linejoin="round"/>`);
  // strands + shine
  if (style === 'slick') for (const side of [-1, 1]) d.add(line(`M${pt(CX + side * hrx * 0.15, hy - hry * 0.55)} Q${pt(CX + side * hrx * 0.5, hy - hry * 0.95)} ${pt(CX + side * hrx * 0.85, hy - hry * 0.55)}`, L(col, 0.35), 3, 'opacity="0.7"'));
  else d.add(line(`M${pt(CX - hrx * 0.1, hy - hry * 1.0)} Q${pt(CX - hrx * 0.05, hy - hry * 0.75)} ${pt(CX - hrx * 0.25, hy - hry * 0.55)} M${pt(CX + hrx * 0.4, hy - hry * 0.95)} Q${pt(CX + hrx * 0.45, hy - hry * 0.7)} ${pt(CX + hrx * 0.3, hy - hry * 0.5)}`, D(col, 0.3), 2.6, 'opacity="0.55"'));
  d.add(gloss(CX - hrx * 0.45, hy - hry * 0.82, hrx * 0.25, hry * 0.08, 0.55, -20));
}

// ---------------------------------------------------------------- head gear
function shades(X, col, kind = 'plain') {
  const { d, E, hrx } = X;
  const lw = E.erx * 1.75, lh = E.ery * 1.2, y = E.ey;
  const lens = (x) => kind === 'heart' ? heartP(x, y - lh * 0.05, lw * 0.78)
    : kind === 'star' ? starPts(x, y, lw * 1.15, 0.55)
      : kind === 'round' ? `M${pt(x - lw, y)} A${f1(lw)},${f1(lh * 0.95)} 0 1 0 ${pt(x + lw, y)} A${f1(lw)},${f1(lh * 0.95)} 0 1 0 ${pt(x - lw, y)}Z`
        : `M${pt(x - lw, y - lh * 0.7)} Q${pt(x, y - lh * 0.95)} ${pt(x + lw, y - lh * 0.7)} Q${pt(x + lw * 1.05, y + lh * 0.5)} ${pt(x + lw * 0.5, y + lh * 0.8)} Q${pt(x, y + lh * 0.95)} ${pt(x - lw * 0.6, y + lh * 0.7)} Q${pt(x - lw * 1.05, y + lh * 0.3)} ${pt(x - lw, y - lh * 0.7)}Z`;
  const fr = kind === 'star' ? '#E8A21E' : D(col, 0.3);
  const s = [line(`M${pt(CX - E.ex - lw, y - lh * 0.4)} L${pt(CX - hrx * 0.98, y - lh * 0.7)} M${pt(CX + E.ex + lw, y - lh * 0.4)} L${pt(CX + hrx * 0.98, y - lh * 0.7)}`, fr, 5)];
  s.push(line(`M${pt(CX - E.ex + lw * 0.7, y - lh * 0.45)} Q${pt(CX, y - lh * 0.85)} ${pt(CX + E.ex - lw * 0.7, y - lh * 0.45)}`, fr, 5));
  for (const side of [-1, 1]) {
    const x = CX + side * E.ex;
    s.push(`<path d="${lens(x)}" fill="${d.lg([[0, L(col, 0.3)], [1, col]])}" stroke="${kind === 'star' ? '#E8A21E' : D(col, 0.5)}" stroke-width="${kind === 'star' ? 4.5 : 3.5}" stroke-linejoin="round"/>`);
    s.push(`<path d="M${pt(x - lw * 0.5, y - lh * 0.25)} L${pt(x - lw * 0.15, y - lh * 0.6)}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.75"/><path d="M${pt(x - lw * 0.45, y + lh * 0.15)} L${pt(x - lw * 0.28, y - lh * 0.05)}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.6"/>`);
  }
  X.d.add(s.join(''));
}
function phones(X, col, cupCol = '#3A3450', shell = false) {
  const { d, hy, hrx, hry } = X;
  const y = hy + hry * 0.12, top = hy - hry;
  d.add(tube(d, `M${pt(CX - hrx * 0.98, y - hry * 0.2)} C${pt(CX - hrx * 1.08, top - hry * 0.5)} ${pt(CX + hrx * 1.08, top - hry * 0.5)} ${pt(CX + hrx * 0.98, y - hry * 0.2)}`, 11, col));
  for (const side of [-1, 1]) {
    const x = CX + side * hrx * 1.02;
    if (shell) {
      d.add(shape(d, 'path', { d: `M${pt(x, y + hry * 0.36)} L${pt(x - hrx * 0.26, y - hry * 0.18)} Q${pt(x, y - hry * 0.46)} ${pt(x + hrx * 0.26, y - hry * 0.18)}Z` }, col));
      for (const t of [-0.6, -0.2, 0.2, 0.6]) d.add(line(`M${pt(x, y + hry * 0.3)} L${pt(x + t * hrx * 0.22, y - hry * 0.22)}`, D(col, 0.35), 2.2));
    } else d.add(shape(d, 'ellipse', { cx: x, cy: y, rx: hrx * 0.2, ry: hry * 0.32 }, col), shape(d, 'ellipse', { cx: x + side * hrx * 0.06, cy: y, rx: hrx * 0.12, ry: hry * 0.24 }, cupCol, { sw: 2 }), flat('circle', { cx: x + side * hrx * 0.06, cy: y, r: hrx * 0.05, fill: L(col, 0.4) }));
  }
}
function capBack(X, col) {
  const { d, hy, hrx, hry } = X;
  const top = hy - hry, w = hrx * 0.98, y0 = top + hry * 0.55;
  const dome = `M${pt(CX - w, y0)} C${pt(CX - w, top - hry * 0.25)} ${pt(CX + w, top - hry * 0.25)} ${pt(CX + w, y0)} Q${pt(CX, y0 + hry * 0.12)} ${pt(CX - w, y0)}Z`;
  d.add(shape(d, 'path', { d: `M${pt(CX + w * 0.35, top + hry * 0.05)} Q${pt(CX + w * 1.25, top - hry * 0.35)} ${pt(CX + w * 1.45, top - hry * 0.05)} Q${pt(CX + w * 1.1, top + hry * 0.25)} ${pt(CX + w * 0.55, top + hry * 0.25)}Z` }, D(col, 0.15)));
  d.add(shape(d, 'path', { d: dome }, col));
  d.add(`<path d="M${pt(CX - w * 0.32, y0 + 1)} Q${pt(CX, y0 - hry * 0.3)} ${pt(CX + w * 0.32, y0 + 1)}" fill="${L(col, 0.85)}" stroke="${D(col, 0.5)}" stroke-width="2.5"/>`);
  d.add(line(`M${pt(CX - w * 0.32, y0 - hry * 0.08)} L${pt(CX + w * 0.32, y0 - hry * 0.08)}`, D(col, 0.3), 3));
  d.add(shape(d, 'circle', { cx: CX, cy: top - hry * 0.08, r: 6 }, L(col, 0.3), { sw: 2 }));
  d.add(gloss(CX - w * 0.45, top + hry * 0.02, w * 0.22, hry * 0.08, 0.5, -20));
}
function crown(X, { w = 0.62, hh = 0.62, y = 0.18, col = '#FFC93C', gem = '#F2585E', tiara = false } = {}) {
  const { d, hy, hrx, hry } = X;
  const W = hrx * w, yb = hy - hry + hry * y, H = hry * hh;
  const p = tiara
    ? `M${pt(CX - W, yb)} Q${pt(CX - W * 0.8, yb - H * 0.5)} ${pt(CX - W * 0.5, yb - H * 0.45)} L${pt(CX - W * 0.3, yb - H * 0.7)} L${pt(CX, yb - H * 1.15)} L${pt(CX + W * 0.3, yb - H * 0.7)} L${pt(CX + W * 0.5, yb - H * 0.45)} Q${pt(CX + W * 0.8, yb - H * 0.5)} ${pt(CX + W, yb)}Z`
    : `M${pt(CX - W, yb)} L${pt(CX - W * 1.1, yb - H)} L${pt(CX - W * 0.5, yb - H * 0.5)} L${pt(CX, yb - H * 1.15)} L${pt(CX + W * 0.5, yb - H * 0.5)} L${pt(CX + W * 1.1, yb - H)} L${pt(CX + W, yb)}Z`;
  d.add(shape(d, 'path', { d: p }, col));
  d.add(shape(d, 'rect', { x: CX - W * 1.02, y: yb - 11, width: W * 2.04, height: 14, rx: 5 }, D(col, 0.08)));
  if (tiara) d.add(heart(CX, yb - H * 0.55, H * 0.22, gem, D(gem, 0.4)), shape(d, 'circle', { cx: CX, cy: yb - H * 1.15, r: 5 }, '#FFF2A8', { sw: 2 }));
  else for (const [k, j] of [[-1.1, 1], [0, 1.15], [1.1, 1]]) d.add(shape(d, 'circle', { cx: CX + k * W, cy: yb - H * j, r: 6 }, '#FFE27A', { sw: 2 }));
  d.add(shape(d, 'circle', { cx: CX, cy: yb - 4, r: 6 }, gem, { sw: 2 }), shape(d, 'circle', { cx: CX - W * 0.6, cy: yb - 4, r: 4.5 }, '#5AA9F0', { sw: 2 }), shape(d, 'circle', { cx: CX + W * 0.6, cy: yb - 4, r: 4.5 }, '#6FD08C', { sw: 2 }), gloss(CX - W * 0.6, yb - H * 0.45, 4, 9, 0.7));
}
function wizardHat(X, k = 1) {
  const { d, hy, hrx, hry, c } = X;
  const hat = c('#5A49CF'), band = '#FFCE3A';
  const yb = hy - hry * 0.6, w = hrx * 0.8, h = hry * k;
  const cone = `M${pt(CX - w, yb)} C${pt(CX - w * 0.72, yb - h * 1.0)} ${pt(CX - w * 0.25, yb - h * 1.55)} ${pt(CX + w * 0.18, yb - h * 1.75)} Q${pt(CX + w * 0.75, yb - h * 1.92)} ${pt(CX + w * 1.15, yb - h * 1.45)} Q${pt(CX + w * 0.68, yb - h * 1.55)} ${pt(CX + w * 0.42, yb - h * 1.32)} C${pt(CX + w * 0.55, yb - h * 0.9)} ${pt(CX + w * 0.8, yb - h * 0.4)} ${pt(CX + w, yb)}Z`;
  d.add(shape(d, 'path', { d: cone }, hat, { grad: { cx: 0.3, cy: 0.3, r: 0.9 } }));
  const cc = d.clip(`<path d="${cone}"/>`);
  d.add(`<g clip-path="${cc}">${flat('rect', { x: CX - w * 1.2, y: yb - h * 0.34, width: w * 2.4, height: h * 0.22, fill: d.rg(band) })}${line(`M${pt(CX - w * 1.2, yb - h * 0.34)} L${pt(CX + w * 1.2, yb - h * 0.34)} M${pt(CX - w * 1.2, yb - h * 0.12)} L${pt(CX + w * 1.2, yb - h * 0.12)}`, D(band, 0.45), 2.5)}</g>`);
  d.add(star(CX - w * 0.15, yb - h * 0.85, h * 0.17, '#FFE066', '#C9921E', 2.2, 0.2), star(CX + w * 0.35, yb - h * 0.55, h * 0.09, '#FFE066', '#C9921E', 2), sparkle(CX - w * 0.45, yb - h * 0.55, h * 0.08, '#FFF6C8'));
  // moon on the band
  d.add(`<path d="M${pt(CX + w * 0.02, yb - h * 0.3)} a${f1(h * 0.1)},${f1(h * 0.1)} 0 1 0 ${f1(h * 0.08)},${f1(h * 0.17)} a${f1(h * 0.075)},${f1(h * 0.075)} 0 1 1 ${f1(-h * 0.08)},${f1(-h * 0.17)}Z" fill="#7A5BE8"/>`);
  if (k > 1.05) d.add(star(CX + w * 1.15, yb - h * 1.45, h * 0.1, '#FFE066', '#C9921E', 2));
  // brim
  d.add(shape(d, 'ellipse', { cx: CX, cy: yb + 2, rx: hrx * 1.38, ry: hry * 0.2 }, D(hat, 0.05), { grad: { cx: 0.4, cy: 0.2 } }));
  d.add(line(`M${pt(CX - hrx * 1.15, yb - 2)} Q${pt(CX, yb - hry * 0.16)} ${pt(CX + hrx * 1.15, yb - 2)}`, L(hat, 0.3), 3, 'opacity="0.7"'));
  d.add(gloss(CX - w * 0.45, yb - h * 0.75, w * 0.12, h * 0.2, 0.4, 20));
}
function flowerCrown(X, petal = '#FF8CC6', centre = '#FFE066', n = 5) {
  const { d, hy, hrx, hry } = X;
  const fl = (x, y, r, pc) => {
    const s = []; for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; s.push(shape(d, 'circle', { cx: x + Math.cos(a) * r * 0.62, cy: y + Math.sin(a) * r * 0.62, r: r * 0.5 }, pc, { sw: 2 })); }
    s.push(shape(d, 'circle', { cx: x, cy: y, r: r * 0.36 }, centre, { sw: 1.8 })); return s.join('');
  };
  for (let i = 0; i < n; i++) {
    const t = -Math.PI / 2 + (i - (n - 1) / 2) * 0.42;
    const x = CX + Math.cos(t) * hrx * 0.9, y = hy - hry * 0.25 + Math.sin(t) * hry * 0.88;
    if (i > 0) { const tl = t - 0.21; d.add(shape(d, 'ellipse', ell(CX + Math.cos(tl) * hrx * 0.92, hy - hry * 0.25 + Math.sin(tl) * hry * 0.9, hrx * 0.1, hrx * 0.05, (tl * 180) / Math.PI + 90), '#7FD69A', { sw: 1.8 })); }
    d.add(fl(x, y, hrx * (i === (n - 1) / 2 ? 0.2 : 0.16), i % 2 ? '#B9A2FF' : petal));
  }
}
function shellCrown(X, k = 1) {
  const { d, hy, hrx, hry } = X;
  const yb = hy - hry * 0.82, W = hrx * 0.75;
  d.add(shape(d, 'rect', { x: CX - W, y: yb - 6, width: W * 2, height: 12, rx: 6 }, '#FFC93C'));
  const sh = (x, y, r, col) => { const s = [shape(d, 'path', { d: `M${pt(x, y + r * 0.35)} L${pt(x - r, y - r * 0.4)} Q${pt(x, y - r * 1.45)} ${pt(x + r, y - r * 0.4)}Z` }, col, { sw: 2.4 })]; for (const t of [-0.55, -0.18, 0.18, 0.55]) s.push(line(`M${pt(x, y + r * 0.25)} L${pt(x + t * r, y - r * 0.7)}`, D(col, 0.35), 2)); return s.join(''); };
  d.add(sh(CX - W * 0.62, yb - 4, hrx * 0.2 * k, '#FFB3C8'), sh(CX + W * 0.62, yb - 4, hrx * 0.2 * k, '#FFB3C8'), sh(CX, yb - 8, hrx * 0.3 * k, '#FFD6E2'));
  for (const x of [-0.32, 0.32]) d.add(shape(d, 'circle', { cx: CX + x * W, cy: yb - 2, r: 5 }, '#FFFFFF', { sw: 1.8 }));
}
function starfishClip(d, x, y, r) { return `<path d="${starPts(x, y, r, 0.5, 0.25)}" fill="${d.rg('#FFC94A')}" stroke="${D('#FFC94A', 0.45)}" stroke-width="2.4" stroke-linejoin="round"/>` + [0, 1, 2, 3, 4].map((i) => { const a = -Math.PI / 2 + 0.25 + (i * 2 * Math.PI) / 5; return flat('circle', { cx: x + Math.cos(a) * r * 0.5, cy: y + Math.sin(a) * r * 0.5, r: 1.8, fill: '#FFF2B8' }); }).join(''); }

// ---------------------------------------------------------------- props
function wand(d, x, y, ang, len, tip = 'star', tipCol = '#FFE066', r = 13) {
  const a = (ang * Math.PI) / 180, tx = x + Math.cos(a) * len, ty = y + Math.sin(a) * len;
  const s = [tube(d, `M${pt(x - Math.cos(a) * 14, y - Math.sin(a) * 14)} L${pt(tx, ty)}`, 6, '#8A5BD6')];
  s.push(glow(d, tx, ty, r * 1.9, '#FFF3B0', 0.75));
  if (tip === 'star') s.push(star(tx, ty, r, d.rg(tipCol), D(tipCol, 0.45), 2.6, a + Math.PI / 2));
  else if (tip === 'heart') s.push(heart(tx, ty, r * 0.85, d.rg(tipCol), D(tipCol, 0.45)));
  s.push(sparkle(tx + r * 1.5, ty - r * 1.1, r * 0.45), sparkle(tx - r * 1.3, ty - r * 0.9, r * 0.35), sparkle(tx + r * 0.6, ty + r * 1.5, r * 0.3));
  return s.join('');
}
function staff(d, x, y, top, bottom, orb = '#7FE3FF') {
  return [tube(d, `M${pt(x, bottom)} L${pt(x, top + 10)}`, 9, '#A0663A'),
    shape(d, 'path', { d: `M${pt(x - 16, top + 18)} Q${pt(x - 22, top - 8)} ${pt(x - 6, top - 20)} M${pt(x + 16, top + 18)} Q${pt(x + 22, top - 8)} ${pt(x + 6, top - 20)}` }, '#A0663A', { sw: 3 }).replace(/fill="[^"]*"/, 'fill="none"'),
    glow(d, x, top - 6, 40, '#BFF3FF', 0.8), shape(d, 'circle', { cx: x, cy: top - 6, r: 17 }, orb, { grad: { hl: 0.6, sh: 0.15 } }), gloss(x - 6, top - 13, 5, 3, 0.9), sparkle(x + 30, top - 30, 8), sparkle(x - 28, top - 26, 6)].join('');
}
function trident(d, x, y, top, bottom) {
  const g = '#FFC93C';
  return [glow(d, x, top + 20, 38, '#BFFAF0', 0.6), tube(d, `M${pt(x, bottom)} L${pt(x, top + 34)}`, 8, g),
    shape(d, 'path', { d: `M${pt(x - 26, top + 34)} Q${pt(x - 28, top + 14)} ${pt(x - 24, top + 4)} L${pt(x - 18, top + 22)} L${pt(x - 5, top + 24)} L${pt(x, top - 6)} L${pt(x + 5, top + 24)} L${pt(x + 18, top + 22)} L${pt(x + 24, top + 4)} Q${pt(x + 28, top + 14)} ${pt(x + 26, top + 34)} Q${pt(x, top + 44)} ${pt(x - 26, top + 34)}Z` }, g),
    shape(d, 'circle', { cx: x, cy: top + 34, r: 5 }, '#5FD6C8', { sw: 2 }), sparkle(x + 26, top - 14, 7)].join('');
}
function sword(d, x, y, len = 110) {
  const s = '#DDE3F0';
  return [glow(d, x, y - len * 0.6, 40, '#E8F4FF', 0.6), shape(d, 'path', { d: `M${pt(x - 8, y - 16)} L${pt(x - 8, y - len)} L${pt(x, y - len - 18)} L${pt(x + 8, y - len)} L${pt(x + 8, y - 16)}Z` }, s, { grad: { hl: 0.6, sh: 0.25 } }),
    line(`M${pt(x, y - 20)} L${pt(x, y - len - 6)}`, '#fff', 2.5, 'opacity="0.8"'),
    shape(d, 'rect', { x: x - 26, y: y - 22, width: 52, height: 11, rx: 5 }, GOLD), shape(d, 'circle', { cx: x, cy: y - 16, r: 5 }, '#F2585E', { sw: 2 }),
    shape(d, 'rect', { x: x - 6, y: y - 12, width: 12, height: 30, rx: 4 }, '#7A4A2E'), shape(d, 'circle', { cx: x, cy: y + 22, r: 7 }, GOLD, { sw: 2 }), sparkle(x + 18, y - len - 6, 8)].join('');
}
function scepter(d, x, y, top, bottom) {
  return [tube(d, `M${pt(x, bottom)} L${pt(x, top + 16)}`, 8, GOLD), glow(d, x, top, 36, '#FFD6EA', 0.8),
    shape(d, 'path', { d: heartP(x, top, 17) }, '#FF6FA8', { grad: { hl: 0.5 } }), gloss(x - 7, top - 6, 4, 3, 0.9),
    shape(d, 'circle', { cx: x, cy: top + 20, r: 6 }, GOLD, { sw: 2 }), sparkle(x + 26, top - 20, 8), sparkle(x - 24, top - 16, 6)].join('');
}
function lamp(d, x, y, k = 1) { // magic lamp, centre of the body at x,y, spout to the left
  const g = '#FFC93C', r = (n) => f1(n * k);
  const body = `M${pt(x - 44 * k, y - 4 * k)} Q${pt(x - 30 * k, y - 26 * k)} ${pt(x, y - 24 * k)} Q${pt(x + 32 * k, y - 24 * k)} ${pt(x + 40 * k, y - 4 * k)} Q${pt(x + 30 * k, y + 16 * k)} ${pt(x, y + 16 * k)} Q${pt(x - 30 * k, y + 16 * k)} ${pt(x - 44 * k, y - 4 * k)}Z`;
  return [shape(d, 'path', { d: `M${pt(x + 36 * k, y - 10 * k)} C${pt(x + 70 * k, y - 22 * k)} ${pt(x + 74 * k, y + 14 * k)} ${pt(x + 34 * k, y + 8 * k)}` }, g, { sw: 3 }).replace(/fill="[^"]*"/, 'fill="none"'),
    `<path d="M${pt(x + 36 * k, y - 10 * k)} C${pt(x + 70 * k, y - 22 * k)} ${pt(x + 74 * k, y + 14 * k)} ${pt(x + 34 * k, y + 8 * k)}" fill="none" stroke="${D(g, 0.45)}" stroke-width="${r(11)}" stroke-linecap="round"/><path d="M${pt(x + 36 * k, y - 10 * k)} C${pt(x + 70 * k, y - 22 * k)} ${pt(x + 74 * k, y + 14 * k)} ${pt(x + 34 * k, y + 8 * k)}" fill="none" stroke="${g}" stroke-width="${r(6)}" stroke-linecap="round"/>`,
    shape(d, 'path', { d: `M${pt(x - 36 * k, y - 6 * k)} Q${pt(x - 60 * k, y - 8 * k)} ${pt(x - 74 * k, y - 26 * k)} Q${pt(x - 62 * k, y - 12 * k)} ${pt(x - 34 * k, y + 6 * k)}Z` }, g),
    shape(d, 'ellipse', { cx: x, cy: y + 20 * k, rx: 22 * k, ry: 7 * k }, D(g, 0.1)),
    shape(d, 'path', { d: body }, g, { grad: { hl: 0.55, sh: 0.25 } }),
    shape(d, 'ellipse', { cx: x, cy: y - 24 * k, rx: 18 * k, ry: 6 * k }, D(g, 0.05)), shape(d, 'circle', { cx: x, cy: y - 34 * k, r: 7 * k }, g, { sw: 2.4 }),
    shape(d, 'circle', { cx: x, cy: y - 3 * k, r: 6 * k }, '#B583F0', { sw: 2 }),
    gloss(x - 18 * k, y - 12 * k, 12 * k, 5 * k, 0.75, -10)].join('');
}
function shuriken(d, x, y, r, rot = 0) {
  const p = []; for (let i = 0; i < 8; i++) { const a = rot + (i * Math.PI) / 4, rr = i % 2 ? r * 0.32 : r; p.push(pt(x + Math.cos(a) * rr, y + Math.sin(a) * rr)); }
  return shape(d, 'path', { d: `M${p.join(' L')}Z` }, '#C9D0E0', { grad: { hl: 0.6, sh: 0.3 } }) + shape(d, 'circle', { cx: x, cy: y, r: r * 0.18 }, '#4A4F6A', { sw: 2 });
}
function helmetBubble(X, x, y, R, { under = false } = {}) { // the astronaut's glass helmet
  const { d } = X;
  const s = [];
  if (!under) s.push(flat('circle', { cx: x, cy: y, r: R, fill: d.rg('#D6F0FF', { hl: 0.5, sh: 0.1, cx: 0.4, cy: 0.3 }), opacity: 0.32 }));
  s.push(`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(R)}" fill="none" stroke="#9AA6C4" stroke-width="7"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(R)}" fill="none" stroke="#EEF2FA" stroke-width="3.5"/>`);
  s.push(`<path d="M${pt(x - R * 0.72, y - R * 0.3)} A${f1(R * 0.8)},${f1(R * 0.8)} 0 0 1 ${pt(x - R * 0.2, y - R * 0.78)}" fill="none" stroke="#fff" stroke-width="${f1(R * 0.09)}" stroke-linecap="round" opacity="0.85"/>`);
  s.push(flat('circle', { cx: x + R * 0.55, cy: y - R * 0.55, r: R * 0.06, fill: '#fff', opacity: 0.9 }));
  return s.join('');
}

// ---------------------------------------------------------------- body pieces
function cape(X, col, { lining, spread = 70, top, sw, yb, tilt = 0, collar = false } = {}) {
  const { d } = X;
  const mk = (hx0, extra = 0) => {
    const hx = hx0 + extra, t = tilt;
    return `M${pt(CX - sw * 0.85, top + 4)} C${pt(CX - sw * 1.2, top + 60)} ${pt(CX - hx + t * 0.3, yb - 80)} ${pt(CX - hx - 8 + t, yb)} Q${pt(CX - hx * 0.66 + t, yb - 18)} ${pt(CX - hx * 0.5 + t, yb + 6)} Q${pt(CX - hx * 0.18 + t, yb - 16)} ${pt(CX + t, yb + 8)} Q${pt(CX + hx * 0.18 + t, yb - 16)} ${pt(CX + hx * 0.5 + t, yb + 6)} Q${pt(CX + hx * 0.66 + t, yb - 18)} ${pt(CX + hx + 8 + t, yb)} C${pt(CX + hx + t * 0.3, yb - 80)} ${pt(CX + sw * 1.2, top + 60)} ${pt(CX + sw * 0.85, top + 4)}Z`;
  };
  if (lining) d.add(shape(d, 'path', { d: mk(sw + spread, 12) }, lining, { grad: { cx: 0.3, cy: 0.2, r: 1 } }));
  d.add(shape(d, 'path', { d: mk(sw + spread) }, col, { grad: { cx: 0.3, cy: 0.2, r: 1 } }));
  const hx = sw + spread;
  d.add(line(`M${pt(CX - hx * 0.62 + tilt * 0.4, top + 110)} Q${pt(CX - hx * 0.7 + tilt * 0.8, yb - 60)} ${pt(CX - hx * 0.7 + tilt, yb - 12)} M${pt(CX + hx * 0.62 + tilt * 0.4, top + 110)} Q${pt(CX + hx * 0.7 + tilt * 0.8, yb - 60)} ${pt(CX + hx * 0.7 + tilt, yb - 12)}`, D(col, 0.3), 4, 'opacity="0.45"'));
  void collar;
}
function vampCollar(X, k = 1) { // tall pointy cape collar behind the head
  const { d, c } = X;
  const y = X.y0 ?? X.top + 6, w = (X.sw ?? X.neck) * 1.0;
  for (const side of [-1, 1]) {
    d.add(shape(d, 'path', { d: `M${pt(CX + side * 8, y + 8)} L${pt(CX + side * w * 1.25, y - 52 * k)} Q${pt(CX + side * w * 1.05, y - 20 * k)} ${pt(CX + side * w * 1.25, y + 4)} Z` }, c('#E23D5A'), { sw: 3 }));
    d.add(shape(d, 'path', { d: `M${pt(CX + side * 8, y + 8)} L${pt(CX + side * w * 1.12, y - 48 * k)} Q${pt(CX + side * w * 0.92, y - 18 * k)} ${pt(CX + side * w * 1.12, y + 2)} Z` }, c('#3A3152'), { sw: 2.5 }));
  }
}
function wings(X, k, top) {
  const { d } = X;
  const cy = top;
  for (const side of [-1, 1]) {
    const up = `M${pt(CX + side * 6, cy)} C${pt(CX + side * 40 * k, cy - 110 * k)} ${pt(CX + side * 150 * k, cy - 120 * k)} ${pt(CX + side * 140 * k, cy - 40 * k)} C${pt(CX + side * 132 * k, cy + 6 * k)} ${pt(CX + side * 70 * k, cy + 18 * k)} ${pt(CX + side * 6, cy + 10)}Z`;
    const lo = `M${pt(CX + side * 6, cy + 8)} C${pt(CX + side * 70 * k, cy + 10 * k)} ${pt(CX + side * 116 * k, cy + 50 * k)} ${pt(CX + side * 90 * k, cy + 92 * k)} C${pt(CX + side * 62 * k, cy + 118 * k)} ${pt(CX + side * 24 * k, cy + 70 * k)} ${pt(CX + side * 6, cy + 20)}Z`;
    for (const [p, a] of [[lo, 0.62], [up, 0.68]]) {
      d.add(`<path d="${p}" fill="${d.lg([[0, '#FFFFFF', 0.95], [0.5, '#BDEFFF', 0.85], [1, '#FFC4E6', 0.85]], { x1: side === 1 ? 0 : 1, y1: 0, x2: side === 1 ? 1 : 0, y2: 1 })}" stroke="#8FBFE8" stroke-width="3" stroke-linejoin="round" opacity="${a + 0.3}"/>`);
    }
    d.add(line(`M${pt(CX + side * 10, cy + 2)} Q${pt(CX + side * 70 * k, cy - 50 * k)} ${pt(CX + side * 128 * k, cy - 70 * k)} M${pt(CX + side * 10, cy + 6)} Q${pt(CX + side * 80 * k, cy - 10 * k)} ${pt(CX + side * 130 * k, cy - 20 * k)} M${pt(CX + side * 10, cy + 14)} Q${pt(CX + side * 60 * k, cy + 40 * k)} ${pt(CX + side * 84 * k, cy + 80 * k)}`, '#fff', 2.5, 'opacity="0.85"'));
    d.add(sparkle(CX + side * 112 * k, cy - 70 * k, 9 * k), flat('circle', { cx: CX + side * 72 * k, cy: cy + 60 * k, r: 4 * k, fill: '#fff', opacity: 0.9 }));
  }
}
function scales(d, x0, y0, x1, y1, col, r = 9) {
  const s = [];
  for (let y = y0, row = 0; y < y1; y += r * 1.1, row++) for (let x = x0 + (row % 2) * r; x < x1; x += r * 2) s.push(`<path d="M${pt(x - r, y)} Q${pt(x, y + r * 1.3)} ${pt(x + r, y)}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linecap="round" opacity="0.6"/>`);
  return s.join('');
}
function finShape(d, x, y, w, col, k = 1) { // a fan fin spreading left and right from x,y (tail end)
  const p = `M${pt(x, y)} C${pt(x - w * 0.4, y - 10 * k)} ${pt(x - w, y - 38 * k)} ${pt(x - w * 1.05, y + 6 * k)} Q${pt(x - w * 0.7, y + 4 * k)} ${pt(x - w * 0.55, y + 20 * k)} Q${pt(x - w * 0.3, y + 6 * k)} ${pt(x, y + 14 * k)} Q${pt(x + w * 0.3, y + 6 * k)} ${pt(x + w * 0.55, y + 20 * k)} Q${pt(x + w * 0.7, y + 4 * k)} ${pt(x + w * 1.05, y + 6 * k)} C${pt(x + w, y - 38 * k)} ${pt(x + w * 0.4, y - 10 * k)} ${pt(x, y)}Z`;
  return shape(d, 'path', { d: p }, col, { grad: { cx: 0.5, cy: 0.2 } }) + [-0.7, -0.35, 0.35, 0.7].map((t) => line(`M${pt(x + t * w * 0.15, y + 2)} L${pt(x + t * w * 0.95, y + 2 * k)}`, D(col, 0.3), 2.2, 'opacity="0.6"')).join('');
}
function puffs(d, x, y, r, col, n = 5, spread = 1) {
  const s = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; s.push(shape(d, 'circle', { cx: x + Math.cos(a) * r * 0.62 * spread, cy: y + Math.sin(a) * r * 0.55 * spread, r: r * 0.55 }, col, { sw: 2.5 })); }
  s.push(flat('circle', { cx: x, cy: y, r: r * 0.7, fill: d.rg(col) })); return s.join('');
}

// hands
function hand(d, x, y, r, col, kind, side) {
  const s = [shape(d, 'circle', { cx: x, cy: y, r }, col)];
  if (kind === 'thumbs') {
    s.push(shape(d, 'rect', { x: x - r * 0.32, y: y - r * 1.75, width: r * 0.64, height: r * 1.2, rx: r * 0.32 }, col));
    for (const k of [0.15, 0.55]) s.push(line(`M${pt(x - side * r * 0.75, y - r * 0.2 + k * r)} L${pt(x + side * r * 0.4, y - r * 0.2 + k * r)}`, D(col, 0.4), 2.2));
  } else if (kind === 'open') {
    for (const t of [-1, -0.33, 0.33, 1]) s.push(shape(d, 'ellipse', ell(x + t * r * 0.55, y - r * 0.85, r * 0.26, r * 0.42, t * 12), col, { sw: 2.2 }));
    s.push(shape(d, 'ellipse', ell(x - side * r * 1.0, y - r * 0.1, r * 0.26, r * 0.42, -side * 50), col, { sw: 2.2 }));
  } else if (kind === 'fist') {
    for (const k of [-0.35, 0.05, 0.45]) s.push(line(`M${pt(x - r * 0.6, y + k * r)} q${f1(r * 0.25)},${f1(-r * 0.12)} ${f1(r * 0.5)},0`, D(col, 0.42), 2.2));
  } else if (kind === 'hold') {
    s.push(line(`M${pt(x - r * 0.65, y - r * 0.1)} q${f1(r * 0.65)},${f1(-r * 0.2)} ${f1(r * 1.3)},0 M${pt(x - r * 0.6, y + r * 0.35)} q${f1(r * 0.6)},${f1(-r * 0.15)} ${f1(r * 1.2)},0`, D(col, 0.42), 2.2));
  }
  return s.join('');
}
function band(d, from, to, w, col) {
  const dx = to[0] - from[0], dy = to[1] - from[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
  const cx = to[0] - ux * w * 0.95, cy = to[1] - uy * w * 0.95;
  return tube(d, `M${pt(cx - ux * 7, cy - uy * 7)} L${pt(cx + ux * 7, cy + uy * 7)}`, w + 7, col, { cap: 'butt' });
}

// ---------------------------------------------------------------- the head
function drawHead(X) {
  const { d, ch, hy, hrx, hry, H, skin, stage, face } = X;
  const adult = stage === 'adult', baby = stage === 'baby';
  const hairC = X.c(ch.hair);
  ch.headBack?.(X);
  // ears
  if (!ch.hood) for (const side of [-1, 1]) {
    const x = CX + side * hrx * 0.96, y = hy + hry * 0.16;
    if (ch.pointyEars) d.add(shape(d, 'path', { d: `M${pt(x - side * 8, y - hry * 0.22)} Q${pt(x + side * hrx * 0.42, y - hry * 0.42)} ${pt(x + side * hrx * 0.46, y - hry * 0.5)} Q${pt(x + side * hrx * 0.3, y + hry * 0.12)} ${pt(x - side * 6, y + hry * 0.2)}Z` }, skin), flat('path', { d: `M${pt(x, y - hry * 0.1)} Q${pt(x + side * hrx * 0.25, y - hry * 0.28)} ${pt(x + side * hrx * 0.32, y - hry * 0.36)} Q${pt(x + side * hrx * 0.18, y + hry * 0.02)} ${pt(x, y + hry * 0.08)}Z`, fill: D(skin, 0.12), opacity: 0.7 }));
    else d.add(shape(d, 'ellipse', { cx: x, cy: y, rx: hrx * 0.15, ry: hry * 0.2 }, skin), flat('ellipse', { cx: x + side * 2, cy: y, rx: hrx * 0.07, ry: hry * 0.11, fill: D(skin, 0.15), opacity: 0.7 }));
    if (ch.earring) d.add(`<circle cx="${f1(x + side * 2)}" cy="${f1(y + hry * 0.26)}" r="${f1(hrx * 0.09)}" fill="none" stroke="${D(GOLD, 0.35)}" stroke-width="6"/><circle cx="${f1(x + side * 2)}" cy="${f1(y + hry * 0.26)}" r="${f1(hrx * 0.09)}" fill="none" stroke="${GOLD}" stroke-width="3.2"/>`);
  }
  const hp = headPathOf(hy, hrx, hry, adult ? 0.66 : 0.6);
  X.headPath = hp;
  d.add(shape(d, 'path', { d: hp }, skin, { grad: { cx: 0.36, cy: 0.26, r: 0.85, hl: 0.3, sh: 0.14 } }));
  const hc = d.clip(`<path d="${hp}"/>`);
  X.inHead = (s) => d.add(`<g clip-path="${hc}">${s}</g>`);
  // eyes
  const es = baby ? 1.12 : adult ? 0.92 : 1.0;
  const E = { ey: hy + hry * 0.14, ex: hrx * 0.4, erx: H * 0.16 * es, ery: H * 0.2 * es };
  X.E = E;
  ch.faceUnder?.(X);
  const { ey, ex, erx, ery } = E;
  const browCol = ch.brow || D(hairC, 0.15);
  for (const side of [-1, 1]) {
    const x = CX + side * ex;
    const mode = face.eyes === 'wink' ? (side === 1 ? 'closed' : 'normal') : face.eyes;
    if (mode === 'shades' || mode === 'hidden') continue;
    if (mode === 'closed') { d.add(line(`M${pt(x - erx * 1.05, ey + ery * 0.15)} Q${pt(x, ey - ery * 0.95)} ${pt(x + erx * 1.05, ey + ery * 0.15)}`, '#2A1C30', 5.5)); continue; }
    d.add(eye(d, x, ey, erx, ery, X.iris || ch.iris));
    if (mode === 'half' || mode === 'brave') {
      const cl = d.clip(`<ellipse cx="${f1(x)}" cy="${f1(ey)}" rx="${f1(erx + 1)}" ry="${f1(ery + 1)}"/>`);
      const yo = mode === 'half' ? ey - ery * 0.12 : ey - ery * 0.5, yi = mode === 'half' ? ey - ery * 0.12 : ey - ery * 0.2;
      const xo = x + side * erx * 1.1, xi = x - side * erx * 1.1;
      d.add(`<g clip-path="${cl}"><path d="M${pt(xo, ey - ery * 1.3)} L${pt(xo, yo)} Q${pt(x, (yo + yi) / 2 - ery * 0.1)} ${pt(xi, yi)} L${pt(xi, ey - ery * 1.3)}Z" fill="${d.rg(X.lid || skin, { hl: 0.1, sh: 0.18 })}"/></g>`);
      d.add(line(`M${pt(xo + side * 2, yo)} Q${pt(x, (yo + yi) / 2 - ery * 0.1)} ${pt(xi - side * 1, yi)}`, '#2A1C30', 3.6));
    }
    if (ch.lashes && (mode === 'normal' || mode === 'half' || mode === 'brave')) d.add(line(`M${pt(x + side * erx * 0.75, ey - ery * 0.75)} l${f1(side * 7)},${f1(-6)} M${pt(x + side * erx * 0.98, ey - ery * 0.4)} l${f1(side * 8)},${f1(-3)}`, '#2A1C30', 3));
    if (mode === 'half' && side === -1 && !face.brows) d.add(line(`M${pt(x - erx * 1.0, ey - ery * 1.2)} Q${pt(x, ey - ery * 1.8)} ${pt(x + erx * 1.0, ey - ery * 1.35)}`, browCol, 4.5));
    if (face.brows) {
      const bx0 = x + side * erx * 1.15, bx1 = x - side * erx * 0.95, by0 = ey - ery * 1.5, by1 = ey - ery * 1.12;
      d.add(`<path d="M${pt(bx0, by0 + 2)} Q${pt((bx0 + bx1) / 2, by0 - 5)} ${pt(bx1, by1)} Q${pt((bx0 + bx1) / 2, by0 + 4)} ${pt(bx0, by0 + 2)}Z" fill="${browCol}" stroke="${browCol}" stroke-width="5" stroke-linejoin="round"/>`);
    }
  }
  if (!ch.hideMouth) {
    // blush
    for (const side of [-1, 1]) d.add(flat('ellipse', { cx: CX + side * hrx * 0.62, cy: hy + hry * 0.44, rx: hrx * 0.16, ry: hry * 0.09, fill: '#FF7FA0', opacity: adult ? 0.32 : 0.45, filter: 'url(#blur3)' }));
    // nose
    const ny = hy + hry * 0.4;
    if (ch.nose === 'clown') d.add(shape(d, 'circle', { cx: CX, cy: ny, r: hrx * 0.13 }, '#F2384A', { grad: { hl: 0.5 } }), gloss(CX - hrx * 0.04, ny - hrx * 0.05, hrx * 0.04, hrx * 0.03, 0.9));
    else d.add(flat('ellipse', { cx: CX, cy: ny, rx: hrx * 0.055, ry: hry * 0.035, fill: D(skin, 0.2), opacity: 0.8 }), flat('circle', { cx: CX - hrx * 0.02, cy: ny - 1.5, r: 1.6, fill: '#fff', opacity: 0.7 }));
    const my = hy + hry * 0.56, m = hrx * 0.12;
    if (face.mouth === 'smirk') d.add(smirk(CX, my, m * 0.95, face.fang));
    else if (face.mouth === 'grin') d.add(grin(d, CX, my, m * 1.0, 1.3, face.fang));
    else if (face.mouth === 'smile') d.add(line(`M${pt(CX - m, my)} Q${pt(CX, my + m * 1.0)} ${pt(CX + m, my)}`, INK, 3.5));
    else {
      d.add(mouth(d, CX, my - 2, m * 0.95, { wide: 1.25 }));
      if (face.fang) d.add(`<path d="M${pt(CX + m * 0.35, my - 1)} l${f1(m * 0.22)},${f1(m * 0.6)} l${f1(m * 0.22)},${f1(-m * 0.6)}Z" fill="#fff" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`);
    }
  }
  // hair
  if (ch.hairStyle && !ch.hood) hairFront(X, ch.hairStyle, hairC);
  ch.headFront?.(X);
  // head gloss
  if (!ch.hood) d.add(gloss(CX - hrx * 0.5, hy - hry * 0.2, hrx * 0.12, hry * 0.06, 0.35, -25));
}

// ---------------------------------------------------------------- stage contexts
function ctx(id, stage) {
  const ch = CH[id];
  const d = new Doc();
  const k = stage === 'adult' ? 0.5 : stage === 'pet' ? 0.18 : 0;
  const c = (col) => (k ? deepen(col, k) : col);
  const skin = stage === 'adult' ? deepen(ch.skin, 0.1) : ch.skin;
  return { id, ch, d, stage, c, skin, adult: stage === 'adult', baby: stage === 'baby', young: stage === 'pet', S: ch[stage] || {} };
}

// sitting chibi kid
function drawBaby(id) {
  const X = ctx(id, 'baby'); const { d, ch, c } = X;
  const H = 100;
  Object.assign(X, { H, hy: 158, top: 222, ground: 368, bw: 70, neck: 50, hrx: H * 1.04, hry: H * 0.96 });
  X.face = { eyes: 'normal', mouth: 'open', ...(X.S.face || {}) };
  const { top, ground, bw, neck } = X;
  const h = ground - top;
  d.add(shadow(CX, ground + 4, bw * 1.5));
  ch.back?.(X);
  const body = pear(CX, top, ground, neck, bw);
  X.bodyPath = body;
  if (ch.babyLowerBack) ch.babyLowerBack(X);
  d.add(shape(d, 'path', { d: body }, c(ch.top), { grad: { cx: 0.38, cy: 0.35 } }));
  const bc = d.clip(`<path d="${body}"/>`);
  X.inBody = (s) => d.add(`<g clip-path="${bc}">${s}</g>`);
  ch.torso?.(X);
  // legs
  if (ch.babyLower) ch.babyLower(X);
  else {
    if (!ch.robe) for (const side of [-1, 1]) d.add(shape(d, 'ellipse', ell(CX + side * bw * 0.62, ground - h * 0.17, bw * 0.42, h * 0.19, side * -12), c(ch.pants || ch.top), { grad: { cx: 0.4, cy: 0.3 } }));
    for (const side of [-1, 1]) {
      const fx = CX + side * bw * (ch.robe ? 0.42 : 0.5), fy = ground - 4;
      d.add(shape(d, 'ellipse', ell(fx, fy, bw * 0.3, 15, 0), c(ch.shoes)), gloss(fx - 6, fy - 6, 8, 3, 0.6));
      if (ch.shoeCurl) d.add(tube(d, `M${pt(fx + side * bw * 0.22, fy - 4)} q${f1(side * 16)},-4 ${f1(side * 10)},-20`, 7, c(ch.shoes)), shape(d, 'circle', { cx: fx + side * bw * 0.22 + side * 10, cy: fy - 26, r: 5 }, GOLD, { sw: 2 }));
    }
  }
  // arms
  for (const side of [-1, 1]) {
    const ax = CX + side * neck * 0.7, ay = top + h * 0.4;
    const sl = c(ch.sleeve || ch.top);
    d.add(shape(d, 'ellipse', ell(ax, ay, neck * 0.3, h * 0.17, side * -18), sl));
    if (ch.cuff) d.add(shape(d, 'ellipse', ell(ax - side * 4, ay + h * 0.1, neck * 0.3, 7, side * -10), c(ch.cuff)));
    const hx = ax - side * 4, hyy = ay + h * 0.14;
    X.S.prop?.(X, side, [hx, hyy]);
    d.add(shape(d, 'circle', { cx: hx, cy: hyy, r: neck * 0.25 }, X.handCol ? c(X.handCol) : X.skin));
  }
  ch.preHead?.(X);
  drawHead(X);
  ch.front?.(X);
  d.add(gloss(CX - bw * 0.55, top + h * 0.45, bw * 0.12, h * 0.12, 0.3, 10));
  return d.svg();
}

// standing teen / hero
function drawStanding(id, stage) {
  const X = ctx(id, stage); const { d, ch, c, adult, S } = X;
  const P = adult
    ? { H: 57, hy: 84, y0: 138, sw: 74, yw: 236, ww: 48, yh: 262, hw: 54, ybot: 286, arm: 29, leg: 38, footX: 50, hipX: 28 }
    : { H: 62, hy: 98, y0: 160, sw: 42, yw: 228, ww: 33, yh: 266, hw: 40, ybot: 286, arm: 21, leg: 27, footX: 26, hipX: 19 };
  const ground = 380;
  Object.assign(X, P, { ground, hrx: P.H * 1.02, hry: P.H * 0.98 });
  X.face = adult ? { eyes: 'brave', brows: true, mouth: 'grin', ...(S.face || {}) } : { eyes: 'normal', mouth: 'grin', ...(S.face || {}) };
  const { y0, sw, yw, ww, yh, hw, ybot } = P;
  d.add(shadow(CX, ground + 2, adult ? 118 : 74, adult ? 14 : 10));
  ch.back?.(X);
  // ---- lower body
  if (ch.lower) ch.lower(X);
  else {
    const footY = ground - 10;
    for (const side of [-1, 1]) {
      const hip = [CX + side * P.hipX, yh - 14], foot = [CX + side * P.footX, footY - 8];
      const knee = [(hip[0] + foot[0]) / 2 + side * (adult ? 10 : 3), (hip[1] + foot[1]) / 2];
      d.add(tube(d, `M${pt(...hip)} L${pt(...knee)} L${pt(...foot)}`, P.leg, c(ch.pants)));
      if (adult) d.add(shape(d, 'ellipse', ell(hip[0] + side * 7, hip[1] + 24, P.leg * 0.6, P.leg * 0.92, side * -12), c(ch.pants), { grad: { cx: 0.4, cy: 0.3 } }));
      if (ch.boots) {
        d.add(tube(d, `M${pt(knee[0] + (foot[0] - knee[0]) * 0.2, knee[1] + (foot[1] - knee[1]) * 0.2)} L${pt(...foot)}`, P.leg + 4, c(ch.boots)));
        d.add(tube(d, `M${pt(knee[0] - P.leg * 0.55, knee[1] + 8)} L${pt(knee[0] + P.leg * 0.55, knee[1] + 8)}`, 9, L(c(ch.boots), 0.15)));
      }
      const fx = foot[0] + side * 7, frx = adult ? 32 : 21, fry = adult ? 16 : 12;
      const sc = c(ch.boots || ch.shoes);
      d.add(shape(d, 'ellipse', ell(fx, footY, frx, fry), sc), gloss(fx - frx * 0.3, footY - fry * 0.45, frx * 0.3, fry * 0.18, 0.6));
      if (ch.shoeCurl) d.add(tube(d, `M${pt(fx + side * frx * 0.8, footY - 4)} q${f1(side * 14)},-4 ${f1(side * 8)},-20`, 7, sc), shape(d, 'circle', { cx: fx + side * frx * 0.8 + side * 8, cy: footY - 26, r: 5 }, GOLD, { sw: 2 }));
    }
  }
  // ---- torso
  const torso = `M${pt(CX - sw * 0.55, y0 - 8)} Q${pt(CX - sw, y0 - 6)} ${pt(CX - sw, y0 + 16)} C${pt(CX - sw, yw - 30)} ${pt(CX - ww, yw - 16)} ${pt(CX - ww, yw)} C${pt(CX - ww, yh - 16)} ${pt(CX - hw, yh - 10)} ${pt(CX - hw, yh)} Q${pt(CX - hw, ybot)} ${pt(CX, ybot)} Q${pt(CX + hw, ybot)} ${pt(CX + hw, yh)} C${pt(CX + hw, yh - 10)} ${pt(CX + ww, yh - 16)} ${pt(CX + ww, yw)} C${pt(CX + ww, yw - 16)} ${pt(CX + sw, yw - 30)} ${pt(CX + sw, y0 + 16)} Q${pt(CX + sw, y0 - 6)} ${pt(CX + sw * 0.55, y0 - 8)}Z`;
  X.torsoPath = torso;
  if (!ch.noTorso) d.add(shape(d, 'path', { d: torso }, c(S.top || ch.top), { grad: { cx: 0.38, cy: 0.3, r: 0.9 } }));
  const tc = d.clip(`<path d="${torso}"/>`);
  X.inT = (s) => d.add(`<g clip-path="${tc}">${s}</g>`);
  if (adult && ch.pecs !== false) {
    const pc = c(S.top || ch.top);
    for (const side of [-1, 1]) X.inT(line(`M${pt(CX + side * 6, y0 + 58)} Q${pt(CX + side * sw * 0.5, y0 + 70)} ${pt(CX + side * sw * 0.78, y0 + 34)}`, D(pc, 0.3), 3));
    for (const y of [y0 + 84, y0 + 100]) X.inT(line(`M${pt(CX - ww * 0.5, y)} Q${pt(CX - ww * 0.25, y + 3)} ${pt(CX - 5, y)} M${pt(CX + 5, y)} Q${pt(CX + ww * 0.25, y + 3)} ${pt(CX + ww * 0.5, y)}`, D(pc, 0.25), 2.6, 'opacity="0.7"'));
  }
  ch.torso?.(X);
  // ---- arms
  const A = P.arm, hr = adult ? 17 : 12;
  const shoulder = (side) => [CX + side * (sw - A * 0.35), y0 + (adult ? 18 : 14)];
  const POSE = (kind, side) => {
    const s = side;
    if (adult) switch (kind) {
      case 'flex': return { e: [CX + s * (sw + 50), y0 + 30], h: [CX + s * (sw + 42), y0 - 34], k: 'fist' };
      case 'hip': return { e: [CX + s * (sw + 34), yw - 30], h: [CX + s * (ww + 6), yw + 4], k: 'fist' };
      case 'raise': return { e: [CX + s * (sw + 36), y0 - 6], h: [CX + s * (sw + 40), y0 - 64], k: 'hold' };
      case 'staff': return { e: [CX + s * (sw + 30), y0 + 74], h: [CX + s * (sw + 50), y0 + 36], k: 'hold' };
      case 'down': return { e: [CX + s * (sw + 12), y0 + 60], h: [CX + s * (sw + 14), y0 + 112], k: 'fist' };
    }
    switch (kind) {
      case 'wave': return { e: [CX + s * (sw + 40), y0 + 6], h: [CX + s * (sw + 64), y0 - 36], k: 'open' };
      case 'thumbs': return { e: [CX + s * (sw + 26), y0 + 50], h: [CX + s * (sw + 40), y0 + 12], k: 'thumbs' };
      case 'hip': return { e: [CX + s * (sw + 30), y0 + 44], h: [CX + s * (ww + 4), yw + 6], k: 'fist' };
      case 'hold': return { e: [CX + s * (sw + 34), y0 + 10], h: [CX + s * (sw + 54), y0 - 30], k: 'hold' };
      case 'carry': return { e: [CX + s * (sw + 16), y0 + 50], h: [CX + s * (sw + 20), y0 + 84], k: 'hold' };
      default: return { e: [CX + s * (sw + 8), y0 + 50], h: [CX + s * (sw + 10), y0 + 92], k: 'fist' };
    }
  };
  ch.preArms?.(X);
  for (const side of [-1, 1]) {
    const s0 = shoulder(side);
    const { e, h, k } = POSE(side === 1 ? S.R : S.L, side);
    const sk = (v) => (v === 'skin' ? X.skin : c(v)); const up = sk(S.sleeve || ch.sleeve || S.top || ch.top), low = sk(S.forearm || S.sleeve || ch.sleeve || S.top || ch.top);
    d.add(tube(d, `M${pt(...s0)} L${pt(...e)}`, A, up));
    d.add(tube(d, `M${pt(...e)} L${pt(...h)}`, A * 0.92, low));
    if (adult) {
      d.add(shape(d, 'circle', { cx: s0[0] + side * 4, cy: s0[1] - 2, r: A * 0.82 }, up, { grad: { cx: 0.4, cy: 0.3 } }));
      const mx = (s0[0] + e[0]) / 2, my = (s0[1] + e[1]) / 2, ang = (Math.atan2(e[1] - s0[1], e[0] - s0[0]) * 180) / Math.PI;
      d.add(shape(d, 'ellipse', ell(mx + side * 4, my + (h[1] < e[1] ? -A * 0.28 : 0), A * 0.95, A * 0.64, ang), up, { grad: { cx: 0.4, cy: 0.25 } }));
      d.add(gloss(mx - 4, my - A * 0.45, A * 0.32, A * 0.13, 0.5, ang));
    }
    if (S.cuff || ch.cuff) d.add(band(d, e, h, A * 0.86, c(S.cuff || ch.cuff)));
    if (S.band && (S.bandSide ? S.bandSide === side : true)) d.add(band(d, e, h, A * 0.86, c(S.band)));
    S.prop?.(X, side, h, e);
    d.add(hand(d, h[0], h[1], hr, S.glove ? c(S.glove) : ch.glove ? c(ch.glove) : X.skin, k, side));
    S.propFront?.(X, side, h, e);
  }
  ch.preHead?.(X);
  drawHead(X);
  ch.front?.(X);
  return d.svg();
}

// ---------------------------------------------------------------- the characters
const st = (X, b, p, a) => (X.baby ? b : X.adult ? a : p);
const CH = {
  // ---------------- wizard: purple star robe + pointy hat, silver hair (and a beard when grown), wand / staff
  wizard: {
    skin: '#FFDCC4', hair: '#D7D0F0', iris: '#5B7FE0', top: '#7466EA', pants: '#7466EA', shoes: '#FFB648', shoeCurl: true, hairStyle: 'bangs', robe: true,
    torso(X) {
      const { d, c } = X; const gold = '#FFCE3A';
      if (X.baby) {
        X.inBody([[-40, 270, 9], [42, 300, 7], [-20, 335, 6], [30, 248, 6]].map(([x, y, r]) => star(CX + x, y, r, '#FFE066', '#C9921E', 2)).join('') + flat('rect', { x: CX - 120, y: X.ground - 16, width: 240, height: 20, fill: d.rg(gold) }));
        d.add(shape(d, 'path', { d: `M${pt(CX - 26, X.top + 6)} L${pt(CX, X.top + 40)} L${pt(CX + 26, X.top + 6)}` }, gold, { sw: 3 }).replace(/fill="[^"]*"/, 'fill="none"'));
        return;
      }
      const { y0, yw, sw } = X;
      d.add(shape(d, 'path', { d: `M${pt(CX - sw * 0.5, y0 - 6)} L${pt(CX, y0 + (X.adult ? 70 : 46))} L${pt(CX + sw * 0.5, y0 - 6)}` }, gold, { sw: 3 }).replace(/fill="[^"]*"/, 'fill="none"'));
      X.inT([[-0.55, 0.35, 8], [0.6, 0.55, 6], [-0.3, 0.75, 5]].map(([x, y, r]) => star(CX + x * sw, y0 + (yw - y0) * y, r * (X.adult ? 1.3 : 1), '#FFE066', '#C9921E', 2)).join(''));
      // rope belt
      const by = yw - 4;
      X.inT(flat('rect', { x: CX - 120, y: by - 6, width: 240, height: 12, fill: d.rg(gold) }));
      d.add(shape(d, 'circle', { cx: CX, cy: by, r: X.adult ? 14 : 9 }, gold), star(CX, by, X.adult ? 9 : 6, '#FFF3A8', '#C9921E', 1.8));
      d.add(tube(d, `M${pt(CX + 6, by + 6)} q6,26 -2,44`, 5, gold), tube(d, `M${pt(CX - 4, by + 6)} q-8,22 2,40`, 5, gold));
      void c;
    },
    lower(X) { // long robe to the floor, curly shoes peeking out
      const { d, c, ground, ww, hw, yw, adult } = X;
      for (const side of [-1, 1]) {
        const fx = CX + side * (adult ? 34 : 22), fy = ground - 10, frx = adult ? 30 : 20, fry = adult ? 15 : 12;
        d.add(shape(d, 'ellipse', ell(fx + side * 6, fy, frx, fry), c('#FFB648')), tube(d, `M${pt(fx + side * frx * 1.1, fy - 4)} q${side * 14},-4 ${side * 8},-20`, 7, c('#FFB648')), shape(d, 'circle', { cx: fx + side * frx * 1.1 + side * 8, cy: fy - 26, r: 5 }, GOLD, { sw: 2 }));
      }
      const W = adult ? 96 : 62, yb = ground - 22;
      const robe = `M${pt(CX - ww, yw - 20)} C${pt(CX - hw * 1.1, yw + 30)} ${pt(CX - W * 0.95, yb - 40)} ${pt(CX - W, yb)} Q${pt(CX - W * 0.5, yb + 12)} ${pt(CX, yb + 6)} Q${pt(CX + W * 0.5, yb + 12)} ${pt(CX + W, yb)} C${pt(CX + W * 0.95, yb - 40)} ${pt(CX + hw * 1.1, yw + 30)} ${pt(CX + ww, yw - 20)}Z`;
      const rc = c('#7466EA');
      d.add(shape(d, 'path', { d: robe }, rc, { grad: { cx: 0.38, cy: 0.2, r: 0.9 } }));
      const cl = d.clip(`<path d="${robe}"/>`);
      d.add(`<g clip-path="${cl}">${flat('rect', { x: CX - 140, y: yb - 6, width: 280, height: 30, fill: d.rg(GOLD) })}${line(`M${pt(CX - 140, yb - 6)} Q${pt(CX, yb)} ${pt(CX + 140, yb - 6)}`, D(GOLD, 0.45), 2.5)}${[[-0.55, 0.45], [0.5, 0.3], [0.1, 0.7], [-0.15, 0.25]].map(([x, y]) => star(CX + x * W, yw + (yb - yw) * y, adult ? 9 : 7, '#FFE066', '#C9921E', 2)).join('')}${line(`M${pt(CX - W * 0.35, yw + 10)} Q${pt(CX - W * 0.45, yb - 40)} ${pt(CX - W * 0.5, yb - 6)} M${pt(CX + W * 0.3, yw + 10)} Q${pt(CX + W * 0.4, yb - 40)} ${pt(CX + W * 0.45, yb - 6)}`, D(rc, 0.3), 3, 'opacity="0.5"')}</g>`);
    },
    back(X) { if (X.adult) cape(X, '#3E3496', { lining: '#FFCE3A', spread: 70, top: X.y0, sw: X.sw, yb: X.ground - 20 }); },
    headBack(X) { if (X.adult) { // beard behind the chin is drawn in headFront
    } },
    headFront(X) {
      const { d, hy, hrx, hry } = X;
      if (X.adult) { // short heroic beard + moustache
        const bc = X.c('#E4DEF6');
        d.add(shape(d, 'path', { d: `M${pt(CX - hrx * 0.95, hy + hry * 0.2)} Q${pt(CX - hrx * 0.9, hy + hry * 1.05)} ${pt(CX - hrx * 0.3, hy + hry * 1.25)} Q${pt(CX, hy + hry * 1.5)} ${pt(CX + hrx * 0.3, hy + hry * 1.25)} Q${pt(CX + hrx * 0.9, hy + hry * 1.05)} ${pt(CX + hrx * 0.95, hy + hry * 0.2)} Q${pt(CX + hrx * 0.7, hy + hry * 0.75)} ${pt(CX + hrx * 0.3, hy + hry * 0.85)} L${pt(CX - hrx * 0.3, hy + hry * 0.85)} Q${pt(CX - hrx * 0.7, hy + hry * 0.75)} ${pt(CX - hrx * 0.95, hy + hry * 0.2)}Z` }, bc, { grad: { hl: 0.4, sh: 0.1 } }));
        d.add(line(`M${pt(CX - hrx * 0.3, hy + hry * 1.05)} q${f1(hrx * 0.1)},${f1(hry * 0.15)} 0,${f1(hry * 0.25)} M${pt(CX + hrx * 0.3, hy + hry * 1.05)} q${f1(-hrx * 0.1)},${f1(hry * 0.15)} 0,${f1(hry * 0.25)}`, D(bc, 0.3), 2.5, 'opacity="0.7"'));
        const my = hy + hry * 0.5;
        d.add(shape(d, 'path', { d: `M${pt(CX, my)} Q${pt(CX - hrx * 0.2, my - 8)} ${pt(CX - hrx * 0.42, my + 4)} Q${pt(CX - hrx * 0.22, my + 8)} ${pt(CX, my + 4)} Q${pt(CX + hrx * 0.22, my + 8)} ${pt(CX + hrx * 0.42, my + 4)} Q${pt(CX + hrx * 0.2, my - 8)} ${pt(CX, my)}Z` }, bc, { sw: 2.4 }));
      }
      if (X.young) shades(X, '#7A4FE0', 'star');
      wizardHat(X, st(X, 1.0, 1.0, 1.15));
    },
    baby: { prop: (X, side, [x, y]) => side === 1 && X.d.add(wand(X.d, x, y, -60, 58, 'star', '#FFE066', 11)) },
    pet: { R: 'hold', L: 'down', face: { eyes: 'shades', mouth: 'grin' }, sleeve: '#7466EA', cuff: '#FFCE3A', prop: (X, side, h) => side === 1 && X.d.add(wand(X.d, h[0], h[1], -70, 66, 'star', '#FFE066', 14)) },
    adult: { R: 'staff', L: 'hip', sleeve: '#7466EA', cuff: '#FFCE3A', prop: (X, side, h) => side === 1 && X.d.add(staff(X.d, h[0], h[1], h[1] - 120, X.ground - 8)) },
  },

  // ---------------- fairy: lilac bob, flower crown, pink petal dress, see-through wings, star wand
  fairy: {
    skin: '#FFE2D0', hair: '#B892F5', iris: '#2FA6C9', top: '#FF8CC6', pants: '#A8EBD0', shoes: '#FF6FAE', hairStyle: 'bob', pointyEars: true, lashes: true,
    back(X) {
      if (X.baby) wings(X, 0.62, X.top + 22);
      else wings(X, X.adult ? 1.0 : 0.72, X.y0 + (X.adult ? 30 : 20));
    },
    headBack(X) { // a little bun on top
      const { d, hy, hrx, hry } = X;
      d.add(shape(d, 'circle', { cx: CX + hrx * 0.1, cy: hy - hry * 1.12, r: hrx * 0.3 }, X.c('#B892F5')));
    },
    torso(X) {
      const { d, c } = X;
      const petals = (y, w, n, col) => { const s = []; for (let i = 0; i < n; i++) { const x = CX - w + (2 * w * (i + 0.5)) / n; s.push(shape(d, 'path', { d: `M${pt(x - w / n - 2, y)} Q${pt(x, y + 34)} ${pt(x + w / n + 2, y)}Z` }, i % 2 ? L(col, 0.25) : col, { sw: 2.4 })); } return s.join(''); };
      if (X.baby) { X.inBody(flat('ellipse', { cx: CX, cy: X.top + 70, rx: 40, ry: 20, fill: L(c('#FF8CC6'), 0.3), opacity: 0.6 })); d.add(heart(CX, X.top + 48, 10, '#FFF0F7', D('#FF8CC6', 0.3))); return; }
      const { y0, yw, sw, adult } = X;
      if (adult) { // a pink armoured bodice with a flower emblem
        const w = sw * 0.8, y1 = y0 + 4, y2 = y0 + 80;
        d.add(shape(d, 'path', { d: `M${pt(CX - w, y1 + 6)} Q${pt(CX, y1 - 10)} ${pt(CX + w, y1 + 6)} L${pt(CX + w * 0.86, y2 - 30)} Q${pt(CX + w * 0.5, y2)} ${pt(CX, y2 + 6)} Q${pt(CX - w * 0.5, y2)} ${pt(CX - w * 0.86, y2 - 30)}Z` }, '#FFD1EA', { grad: { hl: 0.55, sh: 0.3 }, sw: 3.5 }));
        d.add(shape(d, 'circle', { cx: CX, cy: y0 + 40, r: 24 }, '#FFB0D8', { sw: 2.5 }));
        for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; d.add(shape(d, 'circle', { cx: CX + Math.cos(a) * 9, cy: y0 + 40 + Math.sin(a) * 9, r: 8 }, '#FFFFFF', { sw: 2 })); }
        d.add(shape(d, 'circle', { cx: CX, cy: y0 + 40, r: 6 }, '#FFE066', { sw: 2 }));
      }
      // petal tutu
      d.add(petals(yw + 8, X.hw * 1.5, adult ? 7 : 6, c('#FF8CC6')), petals(yw - 4, X.hw * 1.25, adult ? 6 : 5, c('#FFB3D9')));
      d.add(tube(d, `M${pt(CX - X.ww - 4, yw - 4)} Q${pt(CX, yw + 4)} ${pt(CX + X.ww + 4, yw - 4)}`, 9, c('#C69BFF')));
    },
    headFront(X) {
      flowerCrown(X);
      if (X.adult) crown(X, { w: 0.38, hh: 0.5, y: 0.06, tiara: true, gem: '#FF6FA8' });
      if (X.young) phones(X, '#9EE6C8', '#FF8CC6');
    },
    baby: { prop: (X, side, [x, y]) => side === 1 && X.d.add(wand(X.d, x, y, -60, 56, 'star', '#FFE066', 11)) },
    pet: { R: 'hold', L: 'hip', face: { eyes: 'wink', mouth: 'grin' }, sleeve: '#FFB3D9', forearm: 'skin', prop: (X, side, h) => side === 1 && X.d.add(wand(X.d, h[0], h[1], -70, 64, 'star', '#FFE066', 14)) },
    adult: { R: 'raise', L: 'hip', sleeve: '#FFB3D9', forearm: 'skin', cuff: '#FFCE3A', prop: (X, side, h) => side === 1 && X.d.add(wand(X.d, h[0], h[1], -88, 84, 'star', '#FFE066', 24)) },
  },

  // ---------------- superhero: blue suit, red cape + mask, gold star
  superhero: {
    skin: '#FFD8BC', hair: '#4A3428', iris: '#3E7BE0', top: '#3D7BE6', pants: '#3D7BE6', shoes: '#F0414F', boots: '#F0414F', hairStyle: 'swoop',
    back(X) {
      if (X.baby) cape(X, '#F0414F', { top: X.top + 8, sw: X.neck, spread: 50, yb: X.ground - 4 });
      else if (X.young) cape(X, '#F0414F', { top: X.y0, sw: X.sw, spread: 52, yb: X.ground - 30, tilt: 26 });
      else cape(X, '#F0414F', { top: X.y0, sw: X.sw, spread: 78, yb: X.ground - 18 });
    },
    torso(X) {
      const { d } = X;
      const emb = (x, y, r) => shape(d, 'path', { d: `M${pt(x - r, y - r * 0.7)} L${pt(x + r, y - r * 0.7)} L${pt(x + r * 0.8, y + r * 0.2)} Q${pt(x + r * 0.4, y + r * 0.8)} ${pt(x, y + r * 1.05)} Q${pt(x - r * 0.4, y + r * 0.8)} ${pt(x - r * 0.8, y + r * 0.2)}Z` }, '#FFCE3A', { sw: 3 }) + star(x, y - r * 0.02, r * 0.62, '#F0414F', D('#F0414F', 0.4), 2);
      if (X.baby) { d.add(emb(CX, X.top + 58, 24)); X.inBody(flat('rect', { x: CX - 100, y: X.top + 92, width: 200, height: 14, fill: d.rg('#FFCE3A') })); return; }
      const { y0, yw, adult } = X;
      d.add(emb(CX, y0 + (adult ? 44 : 34), adult ? 34 : 22));
      const by = yw - 6, bh = adult ? 20 : 14;
      X.inT(flat('rect', { x: CX - 140, y: by, width: 280, height: bh, fill: d.lg([[0, '#FFE27A'], [1, '#E8A923']]) }));
      d.add(shape(d, 'rect', { x: CX - (adult ? 18 : 12), y: by - 3, width: adult ? 36 : 24, height: bh + 6, rx: 5 }, '#FFCE3A', { sw: 2.5 }));
      for (const side of [-1, 1]) d.add(shape(d, 'circle', { cx: CX + side * X.ww * 0.6, cy: by + bh / 2, r: adult ? 6 : 4 }, '#F0414F', { sw: 2 }));
    },
    preHead(X) { if (!X.baby) for (const side of [-1, 1]) X.d.add(shape(X.d, 'circle', { cx: CX + side * X.sw * 0.6, cy: X.y0 + 2, r: X.adult ? 9 : 6 }, '#FFCE3A', { sw: 2.5 })); },
    faceUnder(X) { // red domino mask under the eyes
      const { d, E, hrx } = X; const { ey, ex, erx, ery } = E;
      const p = `M${pt(CX - hrx * 0.92, ey - ery * 0.6)} Q${pt(CX - ex, ey - ery * 1.7)} ${pt(CX - 4, ey - ery * 0.8)} Q${pt(CX, ey - ery * 0.65)} ${pt(CX + 4, ey - ery * 0.8)} Q${pt(CX + ex, ey - ery * 1.7)} ${pt(CX + hrx * 0.92, ey - ery * 0.6)} Q${pt(CX + ex + erx * 1.7, ey + ery * 1.4)} ${pt(CX + ex, ey + ery * 1.35)} Q${pt(CX + 10, ey + ery * 1.3)} ${pt(CX, ey + ery * 0.6)} Q${pt(CX - 10, ey + ery * 1.3)} ${pt(CX - ex, ey + ery * 1.35)} Q${pt(CX - ex - erx * 1.7, ey + ery * 1.4)} ${pt(CX - hrx * 0.92, ey - ery * 0.6)}Z`;
      d.add(shape(d, 'path', { d: p }, X.c('#F0414F'), { sw: 2.6 }));
      d.add(gloss(CX - ex - erx * 0.3, ey - ery * 1.15, erx * 0.5, ery * 0.15, 0.6, -15));
      X.lid = X.c('#F0414F');
    },
    baby: {},
    pet: { R: 'thumbs', L: 'hip', face: { eyes: 'wink', mouth: 'grin' }, band: '#F0414F', glove: '#F0414F' },
    adult: { R: 'hip', L: 'hip', glove: '#F0414F', band: '#FFCE3A' },
  },

  // ---------------- mermaid: coral hair, teal tail, lilac shell top, starfish clip, trident
  mermaid: {
    skin: '#FFDDC6', hair: '#FF7657', iris: '#1FA39A', top: '#B98AF2', hairStyle: 'bangs', lashes: true, sleeve: null,
    back(X) {
      if (X.baby) hairBackLong(X, X.c('#FF7657'), 1.35);
      else hairBackLong(X, X.c('#FF7657'), X.adult ? 2.5 : 2.4);
    },
    babyLowerBack(X) { // tail curling out to the right
      const { d, ground, bw } = X; const tc = '#33C2AE';
      const p = `M${pt(CX + bw * 0.2, ground - 6)} C${pt(CX + bw * 1.2, ground + 4)} ${pt(CX + bw * 1.7, ground - 20)} ${pt(CX + bw * 1.6, ground - 64)}`;
      d.add(tube(d, p, 34, tc));
      d.add(`<g transform="rotate(-62 ${f1(CX + bw * 1.6)} ${f1(ground - 64)})">${finShape(d, CX + bw * 1.6, ground - 64, 40, '#8CE8DA', 0.9)}</g>`);
    },
    babyLower(X) {
      const { d, ground, bw, top } = X; const h = ground - top;
      X.inBody(flat('rect', { x: CX - 120, y: top + h * 0.46, width: 240, height: h, fill: d.rg('#33C2AE') }) + scales(d, CX - 90, top + h * 0.56, CX + 90, ground, D('#33C2AE', 0.35), 9));
      d.add(line(`M${pt(CX - bw * 1.0, top + h * 0.48)} Q${pt(CX, top + h * 0.56)} ${pt(CX + bw * 1.0, top + h * 0.48)}`, D('#33C2AE', 0.4), 3));
    },
    torso(X) {
      const { d } = X;
      const shell = (x, y, r) => shape(d, 'path', { d: `M${pt(x, y + r * 0.45)} L${pt(x - r, y - r * 0.35)} Q${pt(x, y - r * 1.4)} ${pt(x + r, y - r * 0.35)}Z` }, '#D6B8FF', { sw: 2.4 }) + [-0.55, -0.18, 0.18, 0.55].map((t) => line(`M${pt(x, y + r * 0.3)} L${pt(x + t * r, y - r * 0.7)}`, D('#D6B8FF', 0.35), 2)).join('');
      if (X.baby) { d.add(shell(CX - 20, X.top + 52, 16), shell(CX + 20, X.top + 52, 16)); return; }
      const { y0, sw, adult } = X;
      d.add(shell(CX - sw * 0.38, y0 + (adult ? 46 : 32), adult ? 24 : 15), shell(CX + sw * 0.38, y0 + (adult ? 46 : 32), adult ? 24 : 15));
      if (adult) d.add(shape(d, 'circle', { cx: CX, cy: y0 + 40, r: 8 }, '#FFFFFF', { sw: 2 }), gloss(CX - 3, y0 + 37, 3, 2, 0.9));
    },
    lower(X) { // a curling tail with a big fin, standing on it
      const { d, c, ground, ww, hw, yw, yh, adult } = X;
      const tc = c('#33C2AE'), k = adult ? 1.35 : 1;
      const end = [CX + 18 * k, ground - 34];
      const p = `M${pt(CX - ww - 2, yw - 14)} C${pt(CX - hw * 1.15, yh + 10)} ${pt(CX - hw * 0.9, ground - 80)} ${pt(end[0] - 16 * k, end[1] + 4)} L${pt(end[0] + 12 * k, end[1] - 6)} C${pt(CX + hw * 0.6, ground - 90)} ${pt(CX + hw * 1.15, yh + 10)} ${pt(CX + ww + 2, yw - 14)}Z`;
      d.add(finShape(d, end[0], end[1] - 2, 64 * k, c('#8CE8DA'), k));
      d.add(shape(d, 'path', { d: p }, tc, { grad: { cx: 0.38, cy: 0.2, r: 0.9 } }));
      const cl = d.clip(`<path d="${p}"/>`);
      d.add(`<g clip-path="${cl}">${scales(d, CX - 80, yw + 10, CX + 80, ground, D(tc, 0.35), adult ? 11 : 9)}</g>`);
      d.add(line(`M${pt(CX - ww - 2, yw - 12)} Q${pt(CX, yw + 2)} ${pt(CX + ww + 2, yw - 12)}`, D(tc, 0.4), 3.5));
      if (adult) d.add(tube(d, `M${pt(CX - ww - 2, yw - 12)} Q${pt(CX, yw + 2)} ${pt(CX + ww + 2, yw - 12)}`, 9, '#FFCE3A'));
    },
    headFront(X) {
      const { d, hy, hrx, hry } = X;
      if (X.adult) shellCrown(X, 1.15);
      d.add(starfishClip(d, CX + hrx * 0.72, hy - hry * 0.62, hrx * (X.baby ? 0.2 : 0.22)));
      if (X.young) phones(X, '#FFB3C8', '#fff', true);
    },
    baby: {},
    pet: { R: 'wave', L: 'hip', sleeve: 'skin', face: { eyes: 'normal', mouth: 'grin' } },
    adult: { R: 'raise', L: 'hip', band: '#FFCE3A', prop: (X, side, h) => side === 1 && X.d.add(trident(X.d, h[0], h[1], h[1] - 120, h[1] + 120)) },
  },

  // ---------------- astronaut: white suit with orange + blue, glass bubble helmet, jetpack
  astronaut: {
    skin: '#C98D62', hair: '#2E2230', iris: '#4A2E22', top: '#F3F5FA', pants: '#F3F5FA', shoes: '#9AA6C4', boots: '#B9C2D8', hairStyle: 'swoop', glove: '#4A8FE8', cuff: '#FF8A3D',
    back(X) {
      const { d } = X;
      if (X.baby) { d.add(flat('circle', { cx: CX, cy: X.hy + 6, r: X.hrx * 1.32, fill: d.rg('#D6F0FF', { hl: 0.5 }), opacity: 0.35 })); return; }
      if (X.adult) { // jetpack
        for (const side of [-1, 1]) {
          const x = CX + side * X.sw * 0.62;
          d.add(flat('path', { d: `M${pt(x - 12, X.yw + 30)} Q${pt(x, X.yw + 90)} ${pt(x + 12, X.yw + 30)}Z`, fill: '#FFB648', opacity: 0.95 }), flat('path', { d: `M${pt(x - 6, X.yw + 30)} Q${pt(x, X.yw + 64)} ${pt(x + 6, X.yw + 30)}Z`, fill: '#FFF3A8' }));
          d.add(shape(d, 'rect', { x: x - 22, y: X.y0 - 20, width: 44, height: X.yw - X.y0 + 40, rx: 20 }, '#D4DAE8'));
          d.add(shape(d, 'rect', { x: x - 22, y: X.y0 - 20, width: 44, height: 26, rx: 13 }, '#FF8A3D'));
        }
        d.add(flat('circle', { cx: CX, cy: X.hy + 6, r: X.hrx * 1.34, fill: d.rg('#D6F0FF', { hl: 0.5 }), opacity: 0.35 }));
      }
    },
    torso(X) {
      const { d } = X;
      const panel = (x, y, w, h) => shape(d, 'rect', { x: x - w / 2, y, width: w, height: h, rx: 6 }, '#DDE3F0', { sw: 2.5 }) + flat('circle', { cx: x - w * 0.25, cy: y + h * 0.35, r: w * 0.09, fill: '#F2585E' }) + flat('circle', { cx: x + w * 0.02, cy: y + h * 0.35, r: w * 0.09, fill: '#FFCE3A' }) + flat('circle', { cx: x + w * 0.28, cy: y + h * 0.35, r: w * 0.09, fill: '#4A8FE8' }) + flat('rect', { x: x - w * 0.36, y: y + h * 0.62, width: w * 0.72, height: h * 0.16, rx: 3, fill: '#7FD69A' });
      const patch = (x, y, r) => shape(d, 'circle', { cx: x, cy: y, r }, '#4A8FE8', { sw: 2.2 }) + star(x, y, r * 0.55, '#fff') + line(`M${pt(x - r * 0.9, y + r * 0.3)} Q${pt(x, y - r * 0.5)} ${pt(x + r * 0.9, y - r * 0.2)}`, '#FF8A3D', 2.6);
      if (X.baby) { d.add(panel(CX, X.top + 52, 46, 34), patch(CX - 44, X.top + 40, 9)); X.inBody(line(`M${pt(CX - 100, X.top + 104)} L${pt(CX + 100, X.top + 104)}`, '#FF8A3D', 8)); return; }
      const { y0, yw, sw, adult } = X;
      // collar ring
      d.add(tube(d, `M${pt(CX - sw * 0.62, y0 - 2)} Q${pt(CX, y0 + 14)} ${pt(CX + sw * 0.62, y0 - 2)}`, adult ? 13 : 9, '#9AA6C4'));
      d.add(panel(CX, y0 + (adult ? 40 : 28), adult ? 64 : 40, adult ? 44 : 30), patch(CX - sw * 0.62, y0 + (adult ? 30 : 24), adult ? 13 : 8));
      X.inT(flat('rect', { x: CX - 140, y: yw - 6, width: 280, height: adult ? 16 : 11, fill: d.rg('#FF8A3D') }));
      X.inT(line(`M${pt(CX - sw * 1.1, y0 + 20)} L${pt(CX - sw * 1.1, yw)} M${pt(CX + sw * 1.1, y0 + 20)} L${pt(CX + sw * 1.1, yw)}`, '#DDE3F0', 8));
    },
    headFront(X) {
      const { d, hy, hrx } = X;
      if (X.young) { capBack(X, '#4A8FE8'); return; }
      d.add(helmetBubble(X, CX, hy + 6, hrx * (X.baby ? 1.32 : 1.34)));
      d.add(shape(d, 'path', { d: `M${pt(CX - hrx * 0.5, hy - hrx * 1.28)} L${pt(CX - hrx * 0.4, hy - hrx * 1.55)} M${pt(CX + 0, hy - hrx * 1.3)}` }, '#9AA6C4', { sw: 3 }).replace(/fill="[^"]*"/, 'fill="none"'));
      d.add(shape(d, 'circle', { cx: CX - hrx * 0.38, cy: hy - hrx * 1.6, r: 6 }, '#F2585E', { sw: 2 }));
    },
    baby: { face: { eyes: 'normal', mouth: 'open' } },
    pet: { R: 'thumbs', L: 'carry', face: { eyes: 'wink', mouth: 'grin' }, propFront: (X, side, h) => { if (side !== -1) return; const R = 34; X.d.add(flat('circle', { cx: h[0] - 6, cy: h[1] + 8, r: R, fill: X.d.rg('#D6F0FF', { hl: 0.5 }), opacity: 0.6 }), helmetBubble(X, h[0] - 6, h[1] + 8, R, { under: true }), X.d.add ? '' : ''); X.d.add(shape(X.d, 'rect', { x: h[0] - 36, y: h[1] + 30, width: 60, height: 14, rx: 6 }, '#9AA6C4')); } },
    adult: { R: 'flex', L: 'hip' },
  },

  // ---------------- prince: royal blue + gold, red cape with white trim, crown, sword
  prince: {
    skin: '#FFDCC4', hair: '#7A4E2E', iris: '#3E6FC0', top: '#3C6EDB', pants: '#F2EEF8', shoes: '#8A5632', boots: '#8A5632', hairStyle: 'swoop',
    back(X) {
      const { d } = X;
      if (X.baby) cape(X, '#D9324A', { top: X.top + 8, sw: X.neck, spread: 48, yb: X.ground - 4 });
      else if (X.young) { // royal hoodie: hood behind the head
        d.add(shape(d, 'path', { d: `M${pt(CX - X.hrx * 1.15, X.y0 + 10)} C${pt(CX - X.hrx * 1.3, X.hy - X.hry * 0.3)} ${pt(CX - X.hrx * 0.9, X.hy - X.hry * 1.15)} ${pt(CX, X.hy - X.hry * 1.12)} C${pt(CX + X.hrx * 0.9, X.hy - X.hry * 1.15)} ${pt(CX + X.hrx * 1.3, X.hy - X.hry * 0.3)} ${pt(CX + X.hrx * 1.15, X.y0 + 10)}Z` }, X.c('#3C6EDB')));
      } else cape(X, '#D9324A', { top: X.y0, sw: X.sw, spread: 74, yb: X.ground - 18 });
    },
    torso(X) {
      const { d } = X;
      if (X.baby) {
        X.inBody(line(`M${pt(CX - 70, X.top + 10)} L${pt(CX + 60, X.top + 120)}`, '#FFCE3A', 12));
        for (const y of [X.top + 40, X.top + 70]) d.add(shape(d, 'circle', { cx: CX - 22, cy: y, r: 5 }, '#FFCE3A', { sw: 2 }));
        d.add(ermine(d, CX, X.top + 6, X.neck * 1.1, 14));
        return;
      }
      const { y0, yw, sw, adult } = X;
      if (X.young) { // hoodie with a crown print + strings
        X.inT(shape(d, 'path', { d: `M${pt(CX - X.ww * 0.8, X.yh - 34)} L${pt(CX + X.ww * 0.8, X.yh - 34)} L${pt(CX + X.ww * 0.95, X.ybot - 4)} L${pt(CX - X.ww * 0.95, X.ybot - 4)}Z` }, D(X.c('#3C6EDB'), 0.12), { sw: 2.5 }) + flat('rect', { x: CX - X.hw - 4, y: X.ybot - 14, width: X.hw * 2 + 8, height: 14, fill: D(X.c('#3C6EDB'), 0.2) }));
        d.add(line(`M${pt(CX - 9, y0 - 4)} L${pt(CX - 11, y0 + 34)} M${pt(CX + 9, y0 - 4)} L${pt(CX + 11, y0 + 34)}`, '#fff', 3), flat('circle', { cx: CX - 11, cy: y0 + 36, r: 3.5, fill: '#fff' }), flat('circle', { cx: CX + 11, cy: y0 + 36, r: 3.5, fill: '#fff' }));
        const cy = y0 + 54;
        d.add(`<path d="M${pt(CX - 16, cy + 8)} L${pt(CX - 18, cy - 8)} L${pt(CX - 8, cy)} L${pt(CX, cy - 12)} L${pt(CX + 8, cy)} L${pt(CX + 18, cy - 8)} L${pt(CX + 16, cy + 8)}Z" fill="#FFCE3A" stroke="${D('#FFCE3A', 0.4)}" stroke-width="2" stroke-linejoin="round"/>`);
        return;
      }
      // grown: silver chest plate with a crown, gold belt
      const w = sw * 0.82, y1 = y0 + 4, y2 = y0 + 84;
      d.add(shape(d, 'path', { d: `M${pt(CX - w, y1 + 6)} Q${pt(CX, y1 - 10)} ${pt(CX + w, y1 + 6)} L${pt(CX + w * 0.86, y2 - 30)} Q${pt(CX + w * 0.5, y2)} ${pt(CX, y2 + 6)} Q${pt(CX - w * 0.5, y2)} ${pt(CX - w * 0.86, y2 - 30)}Z` }, '#D5DBEA', { grad: { hl: 0.55, sh: 0.3 }, sw: 3.5 }));
      d.add(line(`M${pt(CX - w * 0.8, y1 + 12)} Q${pt(CX, y1)} ${pt(CX + w * 0.8, y1 + 12)}`, '#fff', 3, 'opacity="0.8"'));
      const cy = y0 + 44;
      d.add(shape(d, 'circle', { cx: CX, cy, r: 25 }, '#3C6EDB', { sw: 2.5 }), `<path d="M${pt(CX - 15, cy + 9)} L${pt(CX - 17, cy - 9)} L${pt(CX - 7, cy - 1)} L${pt(CX, cy - 13)} L${pt(CX + 7, cy - 1)} L${pt(CX + 17, cy - 9)} L${pt(CX + 15, cy + 9)}Z" fill="#FFCE3A" stroke="${D('#FFCE3A', 0.4)}" stroke-width="2" stroke-linejoin="round"/>`);
      const by = yw - 8;
      X.inT(flat('rect', { x: CX - 140, y: by, width: 280, height: 20, fill: d.lg([[0, '#FFE27A'], [1, '#E8A923']]) }));
      d.add(shape(d, 'rect', { x: CX - 16, y: by - 3, width: 32, height: 26, rx: 5 }, '#FFCE3A', { sw: 2.5 }), shape(d, 'circle', { cx: CX, cy: by + 10, r: 6 }, '#F2585E', { sw: 2 }));
      void adult;
    },
    preHead(X) { if (X.adult) X.d.add(ermine(X.d, CX, X.y0 - 2, X.sw * 0.95, 20)); },
    headFront(X) { crown(X, X.adult ? { w: 0.6, hh: 0.62 } : { w: 0.5, hh: 0.5, y: X.baby ? 0.2 : 0.16 }); },
    baby: {},
    pet: { R: 'thumbs', L: 'hip', face: { eyes: 'half', mouth: 'smirk' }, cuff: '#2E58B8' },
    adult: { R: 'raise', L: 'hip', band: '#FFCE3A', prop: (X, side, h) => side === 1 && X.d.add(sword(X.d, h[0], h[1], 112)) },
  },

  // ---------------- princess: golden long hair, pink gown, crown, heart scepter
  princess: {
    skin: '#FFE0CC', hair: '#FFCB57', iris: '#4E8FD6', top: '#FF8CB8', pants: '#FF8CB8', shoes: '#FF5E9E', hairStyle: 'bangs', lashes: true, robe: true,
    back(X) { hairBackLong(X, X.c('#FFCB57'), X.baby ? 1.4 : 2.3); },
    torso(X) {
      const { d, c } = X;
      if (X.baby) {
        X.inBody(flat('ellipse', { cx: CX, cy: X.ground, rx: 110, ry: 44, fill: d.rg(L(c('#FF8CB8'), 0.3)) }) + [-60, -20, 20, 60].map((x) => flat('circle', { cx: CX + x, cy: X.ground - 30, r: 4, fill: '#fff', opacity: 0.8 })).join(''));
        d.add(heart(CX, X.top + 52, 11, '#FFE066', D('#FFCE3A', 0.4)));
        d.add(line(`M${pt(CX - 30, X.top + 18)} Q${pt(CX, X.top + 36)} ${pt(CX + 30, X.top + 18)}`, '#FFFFFF', 4));
        return;
      }
      const { y0, sw, adult } = X;
      if (adult) {
        const w = sw * 0.8, y1 = y0 + 4, y2 = y0 + 84;
        d.add(shape(d, 'path', { d: `M${pt(CX - w, y1 + 6)} Q${pt(CX, y1 - 10)} ${pt(CX + w, y1 + 6)} L${pt(CX + w * 0.86, y2 - 30)} Q${pt(CX + w * 0.5, y2)} ${pt(CX, y2 + 6)} Q${pt(CX - w * 0.5, y2)} ${pt(CX - w * 0.86, y2 - 30)}Z` }, '#FFD86B', { grad: { hl: 0.55, sh: 0.3 }, sw: 3.5 }));
        d.add(shape(d, 'path', { d: heartP(CX, y0 + 44, 20) }, '#FF5E9E', { grad: { hl: 0.5 } }), gloss(CX - 8, y0 + 34, 5, 3, 0.9));
      } else {
        d.add(line(`M${pt(CX - sw * 0.6, y0 + 2)} Q${pt(CX, y0 + 24)} ${pt(CX + sw * 0.6, y0 + 2)}`, '#FFFFFF', 4), heart(CX, y0 + 28, 7, '#FFE066', D('#FFCE3A', 0.4)));
        X.inT(flat('rect', { x: CX - 100, y: X.yw - 14, width: 200, height: 10, fill: '#FFD0E2' }));
      }
    },
    lower(X) { // a big ball gown
      const { d, c, ground, ww, yw, adult } = X;
      for (const side of [-1, 1]) d.add(shape(d, 'ellipse', ell(CX + side * (adult ? 30 : 20), ground - 10, adult ? 26 : 18, adult ? 13 : 10), c('#FF5E9E')));
      const W = adult ? 118 : 74, yb = ground - 18;
      const gown = `M${pt(CX - ww, yw - 14)} C${pt(CX - ww * 1.6, yw + 30)} ${pt(CX - W * 0.95, yb - 60)} ${pt(CX - W, yb)} Q${pt(CX - W * 0.75, yb + 12)} ${pt(CX - W * 0.5, yb + 4)} Q${pt(CX - W * 0.25, yb + 14)} ${pt(CX, yb + 6)} Q${pt(CX + W * 0.25, yb + 14)} ${pt(CX + W * 0.5, yb + 4)} Q${pt(CX + W * 0.75, yb + 12)} ${pt(CX + W, yb)} C${pt(CX + W * 0.95, yb - 60)} ${pt(CX + ww * 1.6, yw + 30)} ${pt(CX + ww, yw - 14)}Z`;
      const gc = c('#FF8CB8');
      d.add(shape(d, 'path', { d: gown }, gc, { grad: { cx: 0.38, cy: 0.15, r: 0.95 } }));
      const cl = d.clip(`<path d="${gown}"/>`);
      d.add(`<g clip-path="${cl}">${shape(d, 'path', { d: `M${pt(CX - W * 1.1, yb - 30)} Q${pt(CX - W * 0.5, yb - 12)} ${pt(CX, yb - 30)} Q${pt(CX + W * 0.5, yb - 12)} ${pt(CX + W * 1.1, yb - 30)} L${pt(CX + W * 1.1, yb + 20)} L${pt(CX - W * 1.1, yb + 20)}Z` }, L(gc, 0.35), { sw: 2.5 })}${[-0.6, -0.2, 0.2, 0.6].map((x) => line(`M${pt(CX + x * W * 0.4, yw)} Q${pt(CX + x * W * 0.8, yb - 60)} ${pt(CX + x * W, yb - 30)}`, D(gc, 0.25), 3, 'opacity="0.5"')).join('')}</g>`);
      for (const x of [-0.75, 0, 0.75]) d.add(heart(CX + x * W * 0.62, yb - 30 + Math.abs(x) * 6, adult ? 9 : 6, '#FFE066', D('#FFCE3A', 0.4)));
    },
    preArms(X) { // puffy sleeves
      if (X.baby) return;
      for (const side of [-1, 1]) X.d.add(shape(X.d, 'circle', { cx: CX + side * (X.sw - 2), cy: X.y0 + 10, r: X.adult ? 24 : 15 }, X.c('#FFB0D0')));
    },
    headFront(X) { crown(X, X.adult ? { w: 0.58, hh: 0.66, gem: '#FF5E9E' } : { w: 0.46, hh: 0.5, y: 0.14, gem: '#FF5E9E' }); if (X.young) shades(X, '#FF6FA8', 'heart'); },
    baby: { face: { eyes: 'normal', mouth: 'open' } },
    pet: { R: 'wave', L: 'hip', face: { eyes: 'shades', mouth: 'grin' }, sleeve: '#FFB0D0', forearm: 'skin' },
    adult: { R: 'raise', L: 'hip', sleeve: '#FFB0D0', forearm: 'skin', cuff: '#FFCE3A', prop: (X, side, h) => side === 1 && X.d.add(scepter(X.d, h[0], h[1], h[1] - 96, h[1] + 30)) },
  },

  // ---------------- clown: orange puffs, red nose, ruffle collar, yellow polka dots, big shoes
  clown: {
    skin: '#FFE0C8', hair: '#FF8A3D', iris: '#4A6FD6', top: '#FFD23F', pants: '#4FA8F0', shoes: '#F0414F', nose: 'clown',
    headBack(X) {
      const { d, hy, hrx, hry } = X; const col = X.c('#FF8A3D');
      for (const side of [-1, 1]) for (const [dx, dy, r] of [[1.0, -0.35, 0.34], [1.12, 0.05, 0.36], [0.95, 0.4, 0.3], [0.7, -0.7, 0.3]]) d.add(shape(d, 'circle', { cx: CX + side * hrx * dx, cy: hy + hry * dy, r: hrx * r }, col, { grad: { cx: 0.4, cy: 0.3 } }));
    },
    torso(X) {
      const { d } = X;
      const dots = (x0, y0, x1, y1, r) => { const s = []; const cols = ['#F0414F', '#4FA8F0', '#5BD08A']; let i = 0; for (let y = y0; y < y1; y += r * 4) for (let x = x0 + ((y / (r * 4)) % 2) * r * 2; x < x1; x += r * 4) s.push(flat('circle', { cx: x, cy: y, r, fill: cols[i++ % 3] })); return s.join(''); };
      const ruffle = (y, w, n, r) => { const s = []; for (let i = 0; i < n; i++) { const x = CX - w + (2 * w * i) / (n - 1); s.push(shape(d, 'circle', { cx: x, cy: y + Math.sin((i / (n - 1)) * Math.PI) * r * 0.8, r }, i % 2 ? '#FFFFFF' : '#C9E8FF', { sw: 2.2 })); } return s.join(''); };
      const bow = (x, y, r) => shape(d, 'path', { d: `M${pt(x, y)} L${pt(x - r * 1.5, y - r * 0.8)} Q${pt(x - r * 1.8, y)} ${pt(x - r * 1.5, y + r * 0.8)}Z` }, '#F0414F') + shape(d, 'path', { d: `M${pt(x, y)} L${pt(x + r * 1.5, y - r * 0.8)} Q${pt(x + r * 1.8, y)} ${pt(x + r * 1.5, y + r * 0.8)}Z` }, '#F0414F') + shape(d, 'circle', { cx: x, cy: y, r: r * 0.45 }, '#D92E3E') + flat('circle', { cx: x - r * 0.9, cy: y - r * 0.1, r: r * 0.18, fill: '#fff' }) + flat('circle', { cx: x + r * 0.9, cy: y + r * 0.1, r: r * 0.18, fill: '#fff' });
      if (X.baby) {
        X.inBody(dots(CX - 90, X.top + 30, CX + 90, X.ground, 6));
        for (const y of [X.top + 60, X.top + 92]) d.add(shape(d, 'circle', { cx: CX, cy: y, r: 9 }, '#4FA8F0', { sw: 2.2 }), gloss(CX - 3, y - 3, 3, 2, 0.9));
        d.add(ruffle(X.top + 8, X.neck * 1.1, 7, 11), bow(CX, X.top + 22, 13));
        return;
      }
      const { y0, yw, sw, adult } = X;
      X.inT(dots(CX - 120, y0, CX + 120, X.ybot, adult ? 7 : 5));
      // suspenders
      for (const side of [-1, 1]) X.inT(line(`M${pt(CX + side * sw * 0.55, y0 - 10)} L${pt(CX + side * X.ww * 0.5, yw + 10)}`, '#4FA8F0', adult ? 12 : 8));
      X.inT(flat('rect', { x: CX - 140, y: yw, width: 280, height: 120, fill: X.d.rg(X.c('#4FA8F0')) }) + line(`M${pt(CX - 140, yw)} L${pt(CX + 140, yw)}`, D('#4FA8F0', 0.4), 3));
      for (const side of [-1, 1]) d.add(shape(d, 'circle', { cx: CX + side * X.ww * 0.5, cy: yw + 6, r: adult ? 6 : 4.5 }, '#FFCE3A', { sw: 2 }));
      d.add(ruffle(y0 + 2, sw * 0.82, 7, adult ? 15 : 10), bow(CX, y0 + (adult ? 22 : 16), adult ? 17 : 12));
    },
    headFront(X) {
      const { d, hy, hrx, hry } = X;
      if (X.young) { capBack(X, '#7C6CF0'); return; }
      // a tiny party hat with a pompom
      const top = hy - hry, h = hry * (X.adult ? 0.75 : 0.7), w = hrx * 0.32;
      const x0 = CX + hrx * 0.12;
      d.add(shape(d, 'path', { d: `M${pt(x0 - w, top + 10)} L${pt(x0 + w * 0.3, top - h)} L${pt(x0 + w, top + 10)} Q${pt(x0, top + 18)} ${pt(x0 - w, top + 10)}Z` }, '#4FA8F0'));
      const cl = d.clip(`<path d="M${pt(x0 - w, top + 10)} L${pt(x0 + w * 0.3, top - h)} L${pt(x0 + w, top + 10)}Z"/>`);
      d.add(`<g clip-path="${cl}">${line(`M${pt(x0 - w, top - h * 0.1)} L${pt(x0 + w, top - h * 0.4)} M${pt(x0 - w, top - h * 0.55)} L${pt(x0 + w, top - h * 0.85)}`, '#FFE066', 7)}</g>`);
      d.add(shape(d, 'circle', { cx: x0 + w * 0.3, cy: top - h, r: 9 }, '#F0414F'));
      // star under the eye
      d.add(star(CX + hrx * 0.42, hy + hry * 0.5, 6, '#7FC8FF', null, 0, 0.2));
    },
    baby: { face: { eyes: 'normal', mouth: 'open' } },
    pet: { R: 'wave', L: 'hip', face: { eyes: 'wink', mouth: 'grin' }, sleeve: '#FFD23F', forearm: 'skin', cuff: '#C9E8FF' },
    adult: { R: 'flex', L: 'flex', top: '#FFD23F', sleeve: 'skin', forearm: 'skin', band: '#F0414F' },
  },

  // ---------------- vampire: slick black hair, cape with red lining + tall collar, purple vest, tiny fangs
  vampire: {
    skin: '#F1E6F8', hair: '#2D2640', iris: '#9B4FD6', top: '#FFFFFF', pants: '#2D2640', shoes: '#1E1A2C', hairStyle: 'slick', pointyEars: true, brow: '#2D2640',
    back(X) {
      if (X.baby) cape(X, '#2D2640', { lining: '#E23D5A', top: X.top + 8, sw: X.neck, spread: 50, yb: X.ground - 4 });
      else if (X.young) cape(X, '#2D2640', { lining: '#E23D5A', top: X.y0, sw: X.sw, spread: 50, yb: X.ground - 26, tilt: -20 });
      else cape(X, '#2D2640', { lining: '#E23D5A', top: X.y0, sw: X.sw, spread: 92, yb: X.ground - 16 });
    },
    torso(X) {
      const { d, c } = X;
      const vest = c('#7B4FC9');
      const bow = (x, y, r) => shape(d, 'path', { d: `M${pt(x, y)} L${pt(x - r * 1.4, y - r * 0.75)} L${pt(x - r * 1.4, y + r * 0.75)}Z` }, '#E23D5A', { sw: 2.2 }) + shape(d, 'path', { d: `M${pt(x, y)} L${pt(x + r * 1.4, y - r * 0.75)} L${pt(x + r * 1.4, y + r * 0.75)}Z` }, '#E23D5A', { sw: 2.2 }) + shape(d, 'circle', { cx: x, cy: y, r: r * 0.42 }, '#C22A45', { sw: 2 });
      if (X.baby) {
        for (const side of [-1, 1]) X.inBody(shape(d, 'path', { d: `M${pt(CX + side * 14, X.top)} L${pt(CX + side * 30, X.top + 80)} L${pt(CX + side * 120, X.top + 80)} L${pt(CX + side * 120, X.top)}Z` }, vest, { sw: 2.5 }));
        X.inBody(flat('rect', { x: CX - 120, y: X.top + 78, width: 240, height: 80, fill: d.rg(c('#2D2640')) }));
        d.add(bow(CX, X.top + 16, 12), bat(CX + 38, X.top + 52, 11, '#2D2640'));
        return;
      }
      const { y0, yw, sw, ww, adult } = X;
      for (const side of [-1, 1]) X.inT(shape(d, 'path', { d: `M${pt(CX + side * 10, y0 - 10)} L${pt(CX + side * 18, yw + 10)} L${pt(CX + side * 140, yw + 10)} L${pt(CX + side * 140, y0 - 10)}Z` }, vest, { sw: 2.5 }));
      X.inT(flat('rect', { x: CX - 140, y: yw + 4, width: 280, height: 100, fill: d.rg(c('#2D2640')) }));
      for (const y of [y0 + 50, y0 + 74]) d.add(shape(d, 'circle', { cx: CX - (adult ? 26 : 16), cy: y, r: 4 }, GOLD, { sw: 1.8 }));
      if (adult) d.add(shape(d, 'circle', { cx: CX + sw * 0.5, cy: y0 + 48, r: 18 }, '#E23D5A', { sw: 2.5 }), bat(CX + sw * 0.5, y0 + 49, 12, '#2D2640'));
      else d.add(bat(CX + sw * 0.5, y0 + 46, 9, '#2D2640'));
      d.add(bow(CX, y0 + (adult ? 12 : 8), adult ? 14 : 10));
      void ww;
    },
    preHead(X) { vampCollar(X, X.adult ? 1.15 : X.baby ? 0.75 : 0.85); },
    headFront(X) { if (X.young) shades(X, '#9B4FD6', 'round'); },
    baby: { face: { eyes: 'normal', mouth: 'open', fang: true } },
    pet: { R: 'thumbs', L: 'hip', face: { eyes: 'shades', mouth: 'smirk', fang: true }, sleeve: '#2D2640' },
    adult: { R: 'flex', L: 'flex', face: { fang: true }, sleeve: '#7B4FC9', band: '#E23D5A' },
  },

  // ---------------- genie: blue skin, black topknot, gold earring, purple vest, smoke tail into the magic lamp
  genie: {
    skin: '#72B6F2', hair: '#2A2448', iris: '#6A2FC0', top: '#72B6F2', sleeve: '#72B6F2', earring: true, brow: '#2A2448',
    headBack(X) { // topknot ponytail
      const { d, hy, hrx, hry } = X; const col = X.c('#2A2448'), k = X.adult ? 1.25 : 1;
      d.add(tube(d, `M${pt(CX, hy - hry * 1.05)} C${pt(CX + hrx * 0.4, hy - hry * 1.7 * k)} ${pt(CX + hrx * 1.3 * k, hy - hry * 1.3)} ${pt(CX + hrx * 1.15 * k, hy - hry * 0.4)}`, hrx * 0.32, col));
    },
    headFront(X) {
      const { d, hy, hrx, hry } = X;
      d.add(shape(d, 'ellipse', { cx: CX, cy: hy - hry * 1.02, rx: hrx * 0.3, ry: hry * 0.2 }, X.c('#2A2448')));
      d.add(shape(d, 'rect', { x: CX - hrx * 0.17, y: hy - hry * 1.18, width: hrx * 0.34, height: hry * 0.14, rx: 4 }, GOLD, { sw: 2.2 }));
      d.add(gloss(CX - hrx * 0.1, hy - hry * 1.08, hrx * 0.1, hry * 0.04, 0.6));
      if (X.young) phones(X, '#B583F0', '#FFCE3A');
    },
    torso(X) {
      const { d, c } = X;
      const vest = c('#9B5BDB');
      if (X.baby) {
        for (const side of [-1, 1]) X.inBody(shape(d, 'path', { d: `M${pt(CX + side * 20, X.top)} Q${pt(CX + side * 26, X.top + 50)} ${pt(CX + side * 18, X.top + 96)} L${pt(CX + side * 120, X.top + 96)} L${pt(CX + side * 120, X.top)}Z` }, vest, { sw: 2.5 }) + line(`M${pt(CX + side * 20, X.top)} Q${pt(CX + side * 26, X.top + 50)} ${pt(CX + side * 18, X.top + 96)}`, GOLD, 4));
        X.inBody(flat('rect', { x: CX - 120, y: X.top + 92, width: 240, height: 18, fill: d.rg('#F05A6A') }));
        return;
      }
      const { y0, yw, sw, ww, adult } = X;
      for (const side of [-1, 1]) {
        const p = `M${pt(CX + side * sw * (adult ? 0.4 : 0.32), y0 - 10)} Q${pt(CX + side * sw * (adult ? 0.5 : 0.36), y0 + 60)} ${pt(CX + side * ww * 0.55, yw)} L${pt(CX + side * 140, yw)} L${pt(CX + side * 140, y0 - 10)}Z`;
        X.inT(shape(d, 'path', { d: p }, vest, { sw: 2.5 }) + line(`M${pt(CX + side * sw * (adult ? 0.4 : 0.32), y0 - 10)} Q${pt(CX + side * sw * (adult ? 0.5 : 0.36), y0 + 60)} ${pt(CX + side * ww * 0.55, yw)}`, GOLD, adult ? 6 : 4));
      }
      const by = yw - 8, bh = adult ? 22 : 16;
      X.inT(flat('rect', { x: CX - 140, y: by, width: 280, height: bh, fill: d.lg([[0, '#FF8A96'], [1, '#D93A50']]) }));
      d.add(shape(d, 'path', { d: `M${pt(CX + ww * 0.4, by + bh)} Q${pt(CX + ww * 0.5, by + bh + 30)} ${pt(CX + ww * 0.2, by + bh + 46)} L${pt(CX + ww * 0.05, by + bh + 40)} Q${pt(CX + ww * 0.25, by + bh + 22)} ${pt(CX + ww * 0.15, by + bh)}Z` }, '#F05A6A', { sw: 2.4 }));
      d.add(shape(d, 'circle', { cx: CX, cy: by + bh / 2, r: adult ? 10 : 7 }, GOLD, { sw: 2 }));
    },
    babyLower(X) { // a smoke cloud seat + the lamp beside
      const { d, ground, bw } = X;
      for (const [x, r] of [[-0.95, 0.42], [-0.45, 0.5], [0.1, 0.52], [0.62, 0.46], [1.05, 0.36]]) d.add(shape(d, 'circle', { cx: CX + x * bw, cy: ground - 18, r: bw * r }, '#B9E2FF', { grad: { hl: 0.5, sh: 0.1 } }));
      d.add(flat('rect', { x: CX - bw * 1.2, y: ground - 18, width: bw * 2.4, height: 22, fill: d.rg('#B9E2FF', { hl: 0.5, sh: 0.1 }) }));
      d.add(lamp(d, CX + bw * 1.55, ground - 18, 0.62));
    },
    lower(X) { // smoke tail pouring out of the lamp
      const { d, c, ground, ww, hw, yw, yh, adult } = X; const sc = c('#A8D8FA'), k = adult ? 1.3 : 1;
      const lx = CX + 26 * k, ly = ground - 22 * k;
      const tip = [lx - 74 * k, ly - 26 * k];
      const p = `M${pt(CX - ww - 4, yw - 14)} C${pt(CX - hw * 1.5, yh + 10)} ${pt(CX - hw * 1.3, ground - 70 * k)} ${pt(tip[0] - 4, tip[1] - 6)} L${pt(tip[0] + 8, tip[1] + 4)} C${pt(CX - 10, ground - 70 * k)} ${pt(CX + hw * 1.3, yh + 30)} ${pt(CX + ww + 4, yw - 14)}Z`;
      d.add(shape(d, 'path', { d: p }, sc, { grad: { cx: 0.38, cy: 0.2, r: 0.9, hl: 0.45 } }));
      const cl = d.clip(`<path d="${p}"/>`);
      d.add(`<g clip-path="${cl}">${line(`M${pt(CX - hw * 0.8, yw + 20)} Q${pt(CX + hw * 0.6, yh + 10)} ${pt(CX - hw * 0.4, yh + 50)} M${pt(CX + hw * 0.6, yw + 30)} Q${pt(CX - hw * 0.2, yh + 40)} ${pt(CX - hw * 0.9, ground - 70 * k)}`, '#fff', 4, 'opacity="0.6"')}</g>`);
      for (const [x, y, r] of [[-1.25, 0.2, 14], [1.2, 0.4, 12], [-1.0, 0.75, 10]]) d.add(shape(d, 'circle', { cx: CX + x * hw, cy: yw + (ground - yw) * y, r: r * k }, sc, { grad: { hl: 0.5 } }));
      d.add(lamp(d, lx, ly, 0.95 * k));
      d.add(sparkle(lx + 66 * k, ly - 40 * k, 9 * k), sparkle(lx + 50 * k, ly + 8, 6 * k));
    },
    baby: { face: { eyes: 'normal', mouth: 'open' } },
    pet: { R: 'thumbs', L: 'hip', face: { eyes: 'wink', mouth: 'grin' }, cuff: '#FFCE3A' },
    adult: { R: 'flex', L: 'flex', top: '#72B6F2', band: '#FFCE3A', cuff: '#FFCE3A' },
  },

  // ---------------- ninja: navy suit + hood, red headband with tails, red belt, shuriken / katana
  ninja: {
    skin: '#FFDCC4', hair: '#33395A', iris: '#5A3A2A', top: '#3A4166', pants: '#3A4166', shoes: '#2A2F48', hood: true, hideMouth: true, glove: '#2A2F48', brow: '#2A2F48',
    back(X) {
      const { d } = X;
      if (X.adult) { // katana on the back, handle over the left shoulder
        const a = [CX + X.sw * 0.6, X.yw - 10], b = [CX - X.sw * 1.0, X.y0 - 64];
        d.add(tube(d, `M${pt(...a)} L${pt(b[0] + 40, b[1] + 40)}`, 15, '#8A2E3E'));
        d.add(tube(d, `M${pt(b[0] + 42, b[1] + 42)} L${pt(...b)}`, 12, '#2A2F48'));
        for (let i = 1; i < 4; i++) d.add(line(`M${pt(b[0] + 10 * i + 4, b[1] + 10 * i - 4)} l-8,8`, '#F0414F', 3));
        d.add(shape(d, 'ellipse', ell(b[0] + 44, b[1] + 44, 14, 6, 45), '#FFCE3A', { sw: 2 }));
      }
    },
    headBack(X) { // headband tails behind
      const { d, hy, hrx, hry } = X; const col = X.c('#F0414F'), k = X.adult ? 1.2 : X.baby ? 0.85 : 1;
      const x = CX + hrx * 0.95, y = hy - hry * 0.45;
      d.add(shape(d, 'path', { d: `M${pt(x, y)} Q${pt(x + 34 * k, y + 2)} ${pt(x + 52 * k, y + 30 * k)} Q${pt(x + 32 * k, y + 20 * k)} ${pt(x + 12 * k, y + 22 * k)}Z` }, col), shape(d, 'path', { d: `M${pt(x, y)} Q${pt(x + 40 * k, y - 16 * k)} ${pt(x + 64 * k, y - 2)} Q${pt(x + 40 * k, y + 2)} ${pt(x + 18 * k, y + 12 * k)}Z` }, D(col, 0.08)));
    },
    faceUnder(X) { // the hood: covers the head, leaves a band for the eyes
      const { d, hy, hrx, hry, E } = X; const hc = X.c('#3A4166');
      const y1 = E.ey - E.ery * 1.55, y2 = E.ey + E.ery * 1.35;
      X.inHead(flat('rect', { x: CX - hrx - 10, y: hy - hry - 10, width: hrx * 2 + 20, height: y1 - (hy - hry - 10), fill: d.rg(hc, { cx: 0.36, cy: 0.2 }) }) + flat('path', { d: `M${pt(CX - hrx - 10, y2)} Q${pt(CX, y2 - 8)} ${pt(CX + hrx + 10, y2)} L${pt(CX + hrx + 10, hy + hry + 10)} L${pt(CX - hrx - 10, hy + hry + 10)}Z`, fill: d.rg(hc, { cx: 0.4, cy: 0.1 }) }));
      d.add(line(`M${pt(CX - hrx * 0.98, y1)} Q${pt(CX, y1 - 6)} ${pt(CX + hrx * 0.98, y1)}`, D(hc, 0.5), 3), line(`M${pt(CX - hrx * 0.97, y2)} Q${pt(CX, y2 - 8)} ${pt(CX + hrx * 0.97, y2)}`, D(hc, 0.5), 3));
      // red headband over the hood
      const b1 = hy - hry * 0.62, b2 = y1 - 2;
      const cl = d.clip(`<rect x="${f1(CX - hrx - 10)}" y="${f1(b1)}" width="${f1(hrx * 2 + 20)}" height="${f1(b2 - b1)}"/>`);
      d.add(`<g clip-path="${cl}"><path d="${X.headPath}" fill="${d.rg(X.c('#F0414F'), { cx: 0.4, cy: 0.3 })}" stroke="${D('#F0414F', 0.5)}" stroke-width="3"/></g>`);
      d.add(shape(d, 'rect', { x: CX - 12, y: b1 + 1, width: 24, height: b2 - b1 - 2, rx: 4 }, '#DDE3F0', { sw: 2 }), star(CX, (b1 + b2) / 2, 6, '#8A93AE'));
      // mask fold showing a smile
      if (X.face.mouth === 'grin' || X.face.mouth === 'open' || X.face.mouth === 'smirk') d.add(line(`M${pt(CX - hrx * 0.18, hy + hry * 0.58)} Q${pt(CX, hy + hry * 0.7)} ${pt(CX + hrx * 0.18, hy + hry * 0.58)}`, D(hc, 0.5), 3));
      for (const side of [-1, 1]) d.add(flat('ellipse', { cx: CX + side * hrx * 0.62, cy: E.ey + E.ery * 1.05, rx: hrx * 0.13, ry: hry * 0.06, fill: '#FF7FA0', opacity: 0.45, filter: 'url(#blur3)' }));
    },
    torso(X) {
      const { d } = X;
      const red = X.c('#F0414F');
      if (X.baby) {
        X.inBody(flat('rect', { x: CX - 120, y: X.top + 84, width: 240, height: 18, fill: d.rg(red) }) + line(`M${pt(CX - 40, X.top)} L${pt(CX + 10, X.top + 84)} M${pt(CX + 40, X.top)} L${pt(CX - 10, X.top + 84)}`, D('#3A4166', 0.3), 3));
        d.add(shape(d, 'path', { d: `M${pt(CX + 20, X.top + 100)} q14,20 4,40 l-10,-4 q8,-16 -6,-34Z` }, red, { sw: 2.2 }));
        return;
      }
      const { y0, yw, sw, ww, adult } = X;
      X.inT(line(`M${pt(CX - sw * 0.7, y0 - 6)} L${pt(CX + ww * 0.3, yw - 4)} M${pt(CX + sw * 0.7, y0 - 6)} L${pt(CX - ww * 0.3, yw - 4)}`, D('#3A4166', 0.3), 3));
      const by = yw - 8, bh = adult ? 20 : 14;
      X.inT(flat('rect', { x: CX - 140, y: by, width: 280, height: bh, fill: d.lg([[0, L(red, 0.2)], [1, D(red, 0.2)]]) }));
      d.add(shape(d, 'path', { d: `M${pt(CX + ww * 0.3, by + bh / 2)} q${adult ? 18 : 12},${adult ? 26 : 18} ${adult ? 6 : 4},${adult ? 50 : 36} l-12,-4 q8,-22 -6,-40Z` }, red, { sw: 2.2 }), shape(d, 'circle', { cx: CX + ww * 0.3, cy: by + bh / 2, r: adult ? 9 : 6 }, red, { sw: 2.2 }));
      if (X.young) { // long red scarf
        const nc = red;
        d.add(shape(d, 'path', { d: `M${pt(CX - sw * 0.8, y0 - 8)} Q${pt(CX, y0 + 14)} ${pt(CX + sw * 0.8, y0 - 8)} L${pt(CX + sw * 0.82, y0 + 6)} Q${pt(CX, y0 + 28)} ${pt(CX - sw * 0.82, y0 + 6)}Z` }, nc));
        d.add(shape(d, 'path', { d: `M${pt(CX - sw * 0.5, y0 + 8)} Q${pt(CX - sw * 1.6, y0 + 10)} ${pt(CX - sw * 2.4, y0 + 40)} L${pt(CX - sw * 2.1, y0 + 56)} Q${pt(CX - sw * 1.4, y0 + 30)} ${pt(CX - sw * 0.4, y0 + 24)}Z` }, nc), line(`M${pt(CX - sw * 2.3, y0 + 44)} l8,8`, L(nc, 0.5), 3));
      }
    },
    baby: { face: { eyes: 'normal', mouth: 'open' } },
    pet: { R: 'hold', L: 'hip', face: { eyes: 'half', mouth: 'smirk' }, prop: (X, side, h) => side === 1 && X.d.add(shuriken(X.d, h[0] + 6, h[1] - 26, 18, 0.3)) },
    adult: { R: 'flex', L: 'hip', band: '#F0414F' },
  },
};
function ermine(d, x, y, w, h) { // white fur trim with little black tails
  const s = [shape(d, 'path', { d: `M${pt(x - w, y - h * 0.3)} Q${pt(x, y + h * 1.2)} ${pt(x + w, y - h * 0.3)} L${pt(x + w * 1.02, y + h * 0.6)} Q${pt(x, y + h * 2.1)} ${pt(x - w * 1.02, y + h * 0.6)}Z` }, '#FFFFFF', { grad: { hl: 0.2, sh: 0.1 } })];
  for (const t of [-0.6, -0.2, 0.2, 0.6]) s.push(flat('path', { d: `M${pt(x + t * w, y + h * 0.75 - Math.abs(t) * h * 0.6)} l-2.5,7 l2.5,-2 l2.5,2Z`, fill: '#2A2436' }));
  return s.join('');
}

// ---------------------------------------------------------------- eggs
const EGG = 'M200,92 C258,92 286,186 286,226 C286,280 248,312 200,312 C152,312 114,280 114,226 C114,186 142,92 200,92Z';
function egg(id) {
  const d = new Doc(); const s = [];
  const face = (y, sep, col, { mouthY = y + 26, blush = true } = {}) => {
    const f = [];
    for (const side of [-1, 1]) f.push(`<path d="M${200 + side * sep - 10},${y + 3} Q${200 + side * sep},${y - 8} ${200 + side * sep + 10},${y + 3}" stroke="${col}" stroke-width="5" fill="none" stroke-linecap="round"/>`);
    if (blush) for (const side of [-1, 1]) f.push(flat('ellipse', { cx: 200 + side * (sep + 16), cy: y + 16, rx: 11, ry: 6, fill: '#FF7FA0', opacity: 0.5, filter: 'url(#blur3)' }));
    f.push(`<path d="M190,${mouthY} Q195,${mouthY + 6} 200,${mouthY} Q205,${mouthY + 6} 210,${mouthY}" stroke="${col}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`);
    return f.join('');
  };
  const stars = (col, list) => list.map(([x, y, r]) => star(x, y, r, col, D(col, 0.4), 2)).join('');
  const X = { d, hy: 200, hrx: 52, hry: 50, c: (x) => x }; // a fake head box for reusing head gear
  let base = '#B9AEF5';
  const top = [];
  switch (id) {
    case 'wizard': base = '#8E80F0';
      s.push(stars('#FFE066', [[150, 150, 12], [248, 140, 9], [262, 250, 11], [140, 260, 8], [200, 290, 7]]), `<path d="M226,118 a22,22 0 1 0 18,34 a17,17 0 1 1 -18,-34Z" fill="#FFF3A8"/>`);
      s.push(flat('ellipse', { cx: 200, cy: 230, rx: 56, ry: 44, fill: '#FFDCC4' }), face(226, 22, '#5A3A50', { mouthY: 252 }));
      top.push(() => { X.hy = 236; X.hrx = 60; X.hry = 52; wizardHat(X, 1.05); });
      break;
    case 'fairy': base = '#FFB8DC';
      for (const side of [-1, 1]) s.push(`<path d="M200,230 C${200 + side * 60},150 ${200 + side * 110},170 ${200 + side * 90},228 C${200 + side * 80},262 ${200 + side * 40},250 200,236Z" fill="${d.lg([[0, '#FFFFFF', 0.9], [1, '#A6ECFF', 0.9]])}" stroke="#8FBFE8" stroke-width="3"/>`);
      s.push(stars('#FFF3A8', [[150, 130, 8], [250, 135, 10], [200, 292, 9]]), sparkle(170, 280, 8), sparkle(238, 286, 6));
      top.push(() => { X.hy = 236; X.hrx = 62; X.hry = 64; flowerCrown(X, '#FF8CC6', '#FFE066', 5); });
      break;
    case 'superhero': base = '#5A92F0';
      s.push(`<path d="M114,230 Q200,200 286,230 L286,320 L114,320Z" fill="${d.rg('#F0414F')}"/>`);
      s.push(`<path d="M150,190 Q175,168 200,186 Q225,168 250,190 Q246,214 222,212 Q206,210 200,200 Q194,210 178,212 Q154,214 150,190Z" fill="#F0414F" stroke="${D('#F0414F', 0.45)}" stroke-width="3"/>`, face(198, 26, '#FFFFFF', { mouthY: 236, blush: false }));
      s.push(shape(d, 'path', { d: 'M176,262 L224,262 L220,280 Q212,294 200,300 Q188,294 180,280Z' }, '#FFCE3A', { sw: 2.5 }), star(200, 276, 10, '#F0414F'));
      break;
    case 'mermaid': base = '#6FD8C8';
      s.push(`<g opacity="0.9">${scales(d, 110, 120, 300, 320, '#2E9C8E', 14)}</g>`);
      s.push(`<path d="M114,150 Q200,110 286,150 L286,96 L114,96Z" fill="${d.rg('#FF7657')}"/>`, `<path d="M114,150 Q140,170 160,150 Q180,172 200,150 Q220,172 240,150 Q260,170 286,150" fill="${d.rg('#FF7657')}" stroke="${D('#FF7657', 0.4)}" stroke-width="3"/>`);
      s.push(starfishClip(d, 200, 228, 30), flat('circle', { cx: 160, cy: 280, r: 8, fill: '#fff', opacity: 0.8 }), flat('circle', { cx: 246, cy: 262, r: 6, fill: '#fff', opacity: 0.8 }), flat('circle', { cx: 236, cy: 290, r: 4, fill: '#fff', opacity: 0.8 }));
      break;
    case 'astronaut': base = '#E8ECF6';
      s.push(`<path d="M114,250 L286,250 L286,270 L114,270Z" fill="#FF8A3D"/>`, flat('rect', { x: 110, y: 286, width: 190, height: 40, fill: '#9AA6C4' }));
      s.push(flat('circle', { cx: 200, cy: 196, r: 52, fill: '#C98D62' }), face(194, 22, '#3A2418', { mouthY: 220 }));
      s.push(stars('#FFCE3A', [[148, 130, 7], [258, 150, 9]]));
      top.push(() => d.add(helmetBubble(X, 200, 198, 60)));
      break;
    case 'prince': base = '#5E8AF0';
      s.push(`<path d="M114,250 Q200,226 286,250 L286,320 L114,320Z" fill="${d.rg('#D9324A')}"/>`, ermine(d, 200, 238, 96, 12));
      s.push(stars('#FFE066', [[150, 140, 7], [250, 150, 8]]), face(196, 30, '#FFFFFF', { mouthY: 222, blush: false }));
      top.push(() => { X.hy = 190; X.hrx = 62; X.hry = 60; crown(X, { w: 0.62, hh: 0.62, y: 0.2 }); });
      break;
    case 'princess': base = '#FFA8CB';
      for (const [x, y] of [[150, 170], [250, 200], [170, 280], [236, 268], [200, 230]]) s.push(heart(x, y, 9, '#FFE7F0'));
      s.push(sparkle(140, 220, 7), sparkle(262, 140, 6));
      top.push(() => { X.hy = 160; X.hrx = 64; X.hry = 62; crown(X, { w: 0.62, hh: 0.66, y: 0.2, gem: '#FF5E9E' }); });
      break;
    case 'clown': base = '#FFDF6B';
      { const cols = ['#F0414F', '#4FA8F0', '#5BD08A']; let i = 0; for (let y = 110; y < 320; y += 34) for (let x = 120 + ((y / 34) % 2) * 17; x < 290; x += 34) s.push(flat('circle', { cx: x, cy: y, r: 7, fill: cols[i++ % 3] })); }
      s.push(face(200, 26, '#5A3A50', { mouthY: 246 }), shape(d, 'circle', { cx: 200, cy: 224, r: 13 }, '#F2384A'), gloss(196, 219, 4, 3, 0.9));
      for (const side of [-1, 1]) for (const [dx, dy] of [[86, 180], [92, 210], [80, 150]]) s.push(flat('circle', { cx: 200 + side * dx, cy: dy, r: 22, fill: d.rg('#FF8A3D') }));
      top.push(() => { const yb = 290; for (let i = 0; i < 7; i++) d.add(shape(d, 'circle', { cx: 140 + i * 20, cy: yb + Math.sin((i / 6) * Math.PI) * 8, r: 13 }, i % 2 ? '#FFFFFF' : '#C9E8FF', { sw: 2.2 })); });
      break;
    case 'vampire': base = '#9B7BD8';
      s.push(`<path d="M114,240 L150,250 L200,300 L250,250 L286,240 L286,320 L114,320Z" fill="${d.rg('#2D2640')}"/>`, `<path d="M150,250 L200,300 L250,250" fill="none" stroke="#E23D5A" stroke-width="6"/>`);
      s.push(bat(160, 140, 18, '#3A3152'), bat(244, 172, 13, '#3A3152'), `<path d="M240,112 a16,16 0 1 0 14,24 a12,12 0 1 1 -14,-24Z" fill="#FFF3A8"/>`);
      s.push(face(206, 24, '#FFFFFF', { mouthY: 232 }), `<path d="M204,234 l3,7 l3,-7Z" fill="#fff"/>`);
      break;
    case 'genie': base = '#78BDF5';
      s.push(`<path d="M114,170 Q160,150 200,170 Q240,190 286,170 L286,96 L114,96Z" fill="${d.rg('#2A2448')}"/>`, flat('rect', { x: 186, y: 150, width: 28, height: 14, rx: 4, fill: GOLD }));
      s.push(face(210, 26, '#2A2448', { mouthY: 236 }), sparkle(150, 270, 8), sparkle(250, 140, 7));
      top.push(() => d.add(lamp(d, 196, 284, 0.8)));
      break;
    case 'ninja': base = '#4A5280';
      s.push(flat('rect', { x: 110, y: 178, width: 190, height: 56, fill: '#FFDCC4' }), `<path d="M110,150 L300,150 L300,178 L110,178Z" fill="${d.rg('#F0414F')}"/>`);
      s.push(`<path d="M112,206 Q150,196 168,206 M232,206 Q250,196 288,206" fill="none"/>`, face(206, 30, '#3A2418', { mouthY: 400, blush: true }));
      s.push(shuriken(d, 200, 278, 26, 0.3), flat('rect', { x: 186, y: 154, width: 28, height: 20, rx: 4, fill: '#DDE3F0' }));
      top.push(() => { d.add(shape(d, 'path', { d: 'M282,162 Q320,150 336,178 Q312,170 294,178Z' }, '#F0414F'), shape(d, 'path', { d: 'M284,166 Q322,180 326,208 Q306,190 292,186Z' }, '#D9324A')); });
      break;
  }
  const clip = d.clip(`<path d="${EGG}"/>`);
  d.add(shadow(200, 312, 80, 12));
  d.add(glow(d, 200, 210, 120, L(base, 0.3), 0.45));
  d.add(shape(d, 'path', { d: EGG }, base, { sw: 3.5, grad: { cx: 0.36, cy: 0.3, r: 0.8, hl: 0.45 } }));
  d.add(`<g clip-path="${clip}">${s.join('')}`);
  d.add(`<path d="${EGG}" fill="${d.lg([[0, '#fff', 0.0], [0.6, '#000', 0], [1, '#3a1c3c', 0.22]], { x1: 0.2, y1: 0.1, x2: 0.8, y2: 1 })}"/>`);
  d.add(flat('ellipse', { cx: 236, cy: 270, rx: 60, ry: 40, fill: '#3a1c3c', opacity: 0.08, filter: 'url(#blur10)' }), '</g>');
  d.add(`<path d="${EGG}" fill="none" stroke="${D(base, 0.5)}" stroke-width="3.5"/>`);
  d.add(gloss(166, 140, 20, 38, 0.6, 25), flat('ellipse', { cx: 160, cy: 132, rx: 6, ry: 12, fill: '#fff', opacity: 0.85, transform: 'rotate(25 160 132)' }));
  for (const f of top) f();
  d.add(sparkle(270, 110, 10, '#FFF6C8'), sparkle(124, 300, 7, '#FFF6C8'), sparkle(292, 220, 6));
  return d.svg();
}

// ---------------------------------------------------------------- foods
function food(id) {
  const d = new Doc(); const s = [];
  const sh = (tag, a, col, o) => shape(d, tag, a, col, o);
  switch (id) {
    case 'wizard': { // potion
      s.push(shadow(200, 318, 80));
      const fl = 'M180,150 L180,190 C120,205 105,300 200,312 C295,300 280,205 220,190 L220,150Z';
      s.push(`<path d="${fl}" fill="${d.lg([[0, '#E8F4FF', 0.75], [1, '#BFD9F5', 0.75]])}" stroke="#7A8FB8" stroke-width="3.5" stroke-linejoin="round"/>`);
      const liq = d.clip(`<path d="${fl}"/>`);
      s.push(`<g clip-path="${liq}">${flat('path', { d: 'M100,232 Q150,220 200,232 Q250,244 300,232 L300,330 L100,330Z', fill: d.rg('#A66CF5', { hl: 0.45 }) })}${[[175, 270, 9], [215, 252, 6], [196, 290, 5], [232, 284, 8]].map(([x, y, r]) => flat('circle', { cx: x, cy: y, r, fill: '#fff', opacity: 0.6 })).join('')}${star(220, 292, 9, '#FFE066')}</g>`);
      s.push(sh('rect', { x: 172, y: 120, width: 56, height: 38, rx: 10 }, '#C08A5A'), sh('rect', { x: 166, y: 150, width: 68, height: 14, rx: 6 }, '#FFCE3A'));
      s.push(gloss(150, 240, 10, 30, 0.6, 20), sparkle(256, 140, 12, '#FFF3A8'), sparkle(140, 166, 8, '#FFF3A8'));
      break;
    }
    case 'fairy': { // cupcake
      s.push(shadow(200, 312, 86));
      s.push(sh('path', { d: 'M128,220 L272,220 L252,308 L148,308Z' }, '#FFB3D9'));
      for (const x of [150, 175, 200, 225, 250]) s.push(line(`M${x},224 L${x + (x - 200) * 0.1},304`, D('#FFB3D9', 0.3), 3));
      s.push(sh('path', { d: 'M118,222 C100,190 140,170 150,178 C150,140 190,140 200,150 C210,120 256,130 250,165 C276,160 300,200 282,222 Q200,240 118,222Z' }, '#FFF0F7', { grad: { hl: 0.5 } }));
      s.push(sh('path', { d: 'M150,190 C150,160 190,160 200,168 C215,150 250,160 246,190 Q200,206 150,190Z' }, '#FF8CC6'));
      for (const [x, y, c, r] of [[160, 210, '#7FD69A', 0], [190, 196, '#7FC8FF', 40], [236, 206, '#FFE066', -30], [214, 184, '#B9A2FF', 20], [140, 196, '#FFE066', 60]]) s.push(`<rect x="${x - 7}" y="${y - 2.5}" width="14" height="5" rx="2.5" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`);
      s.push(sh('circle', { cx: 204, cy: 142, r: 16 }, '#F2384A'), line('M204,128 Q210,110 222,106', '#5BA84A', 3.5), gloss(198, 136, 5, 3, 0.9), sparkle(262, 130, 9));
      break;
    }
    case 'superhero': { // pancakes
      s.push(shadow(200, 300, 110), sh('ellipse', { cx: 200, cy: 290, rx: 118, ry: 22 }, '#EEF2FA'));
      for (let i = 0; i < 4; i++) { const y = 272 - i * 24; s.push(sh('ellipse', { cx: 200, cy: y, rx: 90, ry: 22 }, '#E8A85A'), flat('ellipse', { cx: 200, cy: y - 6, rx: 84, ry: 15, fill: d.rg('#F6CB82', { hl: 0.4 }) })); }
      s.push(sh('path', { d: 'M126,196 Q200,176 274,196 Q272,214 252,210 Q248,236 236,232 Q232,214 214,214 Q206,226 196,214 Q170,218 150,210 Q140,226 130,214 Q126,206 126,196Z' }, '#C9741E', { grad: { hl: 0.5 } }));
      s.push(sh('rect', { x: 180, y: 170, width: 40, height: 26, rx: 6 }, '#FFF0A8'), gloss(190, 176, 8, 3, 0.9), star(236, 160, 10, '#FFE066', '#C9921E'));
      break;
    }
    case 'mermaid': { // seaweed snack bunch
      s.push(shadow(200, 310, 80));
      for (const [x, b, c] of [[160, -30, '#4FBF7A'], [240, 30, '#3FAE6A'], [200, 0, '#6FD69A']]) s.push(sh('path', { d: `M${200},300 C${x - 30},250 ${x + b - 20},200 ${x + b},120 C${x + b + 20},170 ${x + 10},240 ${210},300Z` }, c));
      for (const [x, y] of [[176, 220], [222, 200], [200, 160], [236, 250]]) s.push(flat('circle', { cx: x, cy: y, r: 5, fill: '#fff', opacity: 0.5 }));
      s.push(sh('rect', { x: 170, y: 284, width: 60, height: 22, rx: 8 }, '#FFB3C8'), flat('circle', { cx: 270, cy: 150, r: 9, fill: '#fff', opacity: 0.6 }), flat('circle', { cx: 285, cy: 120, r: 6, fill: '#fff', opacity: 0.6 }));
      break;
    }
    case 'astronaut': { // space food pouch
      s.push(shadow(200, 312, 70));
      s.push(sh('path', { d: 'M150,140 L250,140 L262,300 Q200,316 138,300Z' }, '#EEF2FA', { grad: { hl: 0.5 } }));
      s.push(sh('rect', { x: 182, y: 104, width: 36, height: 40, rx: 6 }, '#FF8A3D'), sh('rect', { x: 176, y: 96, width: 48, height: 16, rx: 6 }, '#F06A1E'));
      s.push(sh('rect', { x: 160, y: 180, width: 80, height: 70, rx: 10 }, '#4A8FE8'), star(200, 206, 14, '#fff'), sh('circle', { cx: 176, cy: 236, r: 7 }, '#FFE066', { sw: 2 }), sh('circle', { cx: 224, cy: 238, r: 5 }, '#FF8A3D', { sw: 2 }));
      s.push(line('M150,160 L250,160', '#C9D0E0', 4), gloss(160, 200, 6, 30, 0.6));
      break;
    }
    case 'prince': { // grapes
      s.push(shadow(200, 316, 70));
      const rows = [[3, 160], [4, 190], [3, 220], [2, 250], [1, 278]];
      for (const [n, y] of rows) for (let i = 0; i < n; i++) { const x = 200 + (i - (n - 1) / 2) * 34; s.push(sh('circle', { cx: x, cy: y, r: 20 }, '#9B6BE0', { grad: { hl: 0.5 } }), gloss(x - 6, y - 7, 5, 3, 0.85)); }
      s.push(tube(d, 'M200,140 Q198,118 212,104', 8, '#8A5A32'), sh('path', { d: 'M206,124 Q240,96 268,118 Q246,132 222,130 Q240,146 214,142Z' }, '#6FCB7A'));
      break;
    }
    case 'princess': { // strawberry cake slice
      s.push(shadow(200, 300, 110));
      s.push(sh('path', { d: 'M100,230 L300,200 L300,280 L100,300Z' }, '#FFF0F5'));
      s.push(sh('path', { d: 'M100,230 L300,200 L300,226 L100,258Z' }, '#FFB3C8'), flat('path', { d: 'M100,270 L300,244 L300,254 L100,282Z', fill: '#FF8CB8' }));
      s.push(sh('path', { d: 'M100,230 L210,150 L300,200Z' }, '#FFFFFF', { grad: { hl: 0.3 } }));
      for (const [x, y] of [[150, 205], [200, 190], [250, 200]]) s.push(sh('path', { d: `M${x - 9},${y} Q${x},${y - 30} ${x + 9},${y} Q${x + 9},${y + 6} ${x},${y + 4} Q${x - 9},${y + 6} ${x - 9},${y}Z` }, '#FFFFFF', { sw: 2 }));
      s.push(sh('path', { d: 'M196,138 C172,140 176,176 200,186 C224,176 228,140 204,138Z' }, '#F2384A'), sh('path', { d: 'M186,140 L200,128 L214,140 L200,146Z' }, '#5BBF6A', { sw: 2 }));
      for (const [x, y] of [[194, 156], [206, 160], [198, 172]]) s.push(flat('ellipse', { cx: x, cy: y, rx: 1.5, ry: 2.5, fill: '#FFE066' }));
      s.push(gloss(190, 150, 3, 8, 0.7));
      break;
    }
    case 'clown': { // cotton candy
      s.push(shadow(200, 330, 50));
      s.push(sh('path', { d: 'M192,210 L208,210 L204,330 L196,330Z' }, '#F4E4C8'));
      for (const [x, y, r, c] of [[160, 170, 44, '#FF9CCB'], [240, 166, 44, '#A9D8FF'], [200, 140, 50, '#FFB8DA'], [180, 200, 40, '#FFC4E0'], [226, 200, 40, '#C4E4FF']]) s.push(sh('circle', { cx: x, cy: y, r }, c, { line: false, grad: { hl: 0.5, sh: 0.1 } }));
      s.push(`<path d="M120,170 C110,110 170,80 200,92 C240,80 300,110 282,180 C290,220 240,236 200,228 C160,236 110,220 120,170Z" fill="none" stroke="${D('#FF9CCB', 0.45)}" stroke-width="3"/>`);
      s.push(gloss(170, 120, 18, 8, 0.6, -20), sparkle(276, 110, 9));
      break;
    }
    case 'vampire': { // tomato juice
      s.push(shadow(200, 316, 70));
      const gl = 'M146,140 L254,140 L240,306 Q200,316 160,306Z';
      s.push(`<path d="${gl}" fill="${d.lg([[0, '#F2F6FF', 0.7], [1, '#D6E2F5', 0.7]])}" stroke="#8A9AC0" stroke-width="3.5" stroke-linejoin="round"/>`);
      const cl = d.clip(`<path d="${gl}"/>`);
      s.push(`<g clip-path="${cl}">${flat('rect', { x: 140, y: 172, width: 120, height: 150, fill: d.rg('#F2384A', { hl: 0.35 }) })}${flat('ellipse', { cx: 200, cy: 172, rx: 60, ry: 6, fill: '#FF6B6B' })}</g>`);
      s.push(tube(d, 'M222,250 L236,110 L262,92', 9, '#7FC8FF'));
      s.push(sh('circle', { cx: 150, cy: 150, r: 24 }, '#F2384A'), sh('path', { d: 'M140,130 L150,122 L160,130 L150,136Z' }, '#5BBF6A', { sw: 2 }), gloss(143, 144, 5, 3, 0.85));
      s.push(gloss(164, 230, 5, 34, 0.6), bat(232, 250, 10, '#2D2640'));
      break;
    }
    case 'genie': { // dates on a gold plate
      s.push(shadow(200, 300, 110), sh('ellipse', { cx: 200, cy: 274, rx: 120, ry: 34 }, '#FFCE3A', { grad: { hl: 0.5 } }), flat('ellipse', { cx: 200, cy: 268, rx: 94, ry: 22, fill: d.rg('#FFE27A') }));
      for (const [x, y, r] of [[160, 250, -20], [214, 246, 15], [186, 226, 5], [244, 232, -10]]) s.push(sh('ellipse', ell(x, y, 32, 17, r), '#8A4A2A', { grad: { hl: 0.4 } }), gloss(x - 8, y - 6, 9, 3, 0.6, r));
      s.push(sparkle(286, 220, 9), sparkle(110, 236, 6));
      break;
    }
    case 'ninja': { // onigiri
      s.push(shadow(200, 312, 90));
      s.push(sh('path', { d: 'M200,110 C220,110 300,240 292,280 C286,306 114,306 108,280 C100,240 180,110 200,110Z' }, '#FFFFFF', { grad: { hl: 0.2, sh: 0.12 } }));
      s.push(sh('path', { d: 'M150,240 L250,240 L254,306 Q200,312 146,306Z' }, '#2E4A3A'));
      for (const [x, y] of [[180, 160], [214, 180], [170, 210], [236, 220], [200, 140]]) s.push(flat('ellipse', { cx: x, cy: y, rx: 5, ry: 3, fill: '#E8E8F0' }));
      s.push(line('M180,200 Q186,194 192,200 M208,200 Q214,194 220,200', '#3A2418', 3.5), line('M194,214 Q200,220 206,214', '#3A2418', 3), flat('ellipse', { cx: 172, cy: 212, rx: 8, ry: 4, fill: '#FF9FB2', opacity: 0.7 }), flat('ellipse', { cx: 228, cy: 212, rx: 8, ry: 4, fill: '#FF9FB2', opacity: 0.7 }));
      break;
    }
  }
  d.add(...s);
  return d.svg();
}

// ---------------------------------------------------------------- toys
function toy(id) {
  const d = new Doc(); const s = [];
  const sh = (tag, a, col, o) => shape(d, tag, a, col, o);
  switch (id) {
    case 'wizard': { // crystal ball
      s.push(shadow(200, 320, 90));
      s.push(sh('path', { d: 'M140,300 L260,300 L240,262 L160,262Z' }, '#C08A5A'), sh('rect', { x: 128, y: 296, width: 144, height: 20, rx: 8 }, '#FFCE3A'));
      s.push(glow(d, 200, 196, 110, '#C9B8FF', 0.6));
      s.push(sh('circle', { cx: 200, cy: 196, r: 82 }, '#B39CFF', { grad: { hl: 0.55, sh: 0.2 } }));
      s.push(line('M150,210 Q180,160 230,190 Q260,210 240,240', '#fff', 5, 'opacity="0.55"'), star(200, 200, 18, '#FFF3A8', '#C9921E'), sparkle(166, 236, 9), sparkle(240, 160, 8));
      s.push(gloss(166, 150, 24, 12, 0.7, -30));
      break;
    }
    case 'fairy': { // bubble wand + bubbles
      s.push(shadow(200, 320, 60));
      s.push(tube(d, 'M160,320 L196,200', 10, '#FF8CC6'));
      s.push(`<circle cx="210" cy="160" r="44" fill="none" stroke="${D('#B9A2FF', 0.4)}" stroke-width="14"/><circle cx="210" cy="160" r="44" fill="none" stroke="#B9A2FF" stroke-width="8"/>`);
      s.push(flat('circle', { cx: 210, cy: 160, r: 38, fill: d.lg([[0, '#FFFFFF', 0.6], [1, '#A6ECFF', 0.4]]) }));
      for (const [x, y, r] of [[290, 110, 26], [300, 190, 16], [130, 110, 18], [260, 60, 12]]) s.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${d.lg([[0, '#FFFFFF', 0.5], [0.5, '#BDEFFF', 0.35], [1, '#FFC4E6', 0.5]])}" stroke="#9AC8F0" stroke-width="2.5"/>`, gloss(x - r * 0.35, y - r * 0.4, r * 0.25, r * 0.13, 0.9, -30));
      s.push(star(210, 98, 10, '#FFE066', '#C9921E'));
      break;
    }
    case 'superhero': { // a blue heater shield with a gold rim, a red lightning bolt and a gold star
      s.push(shadow(200, 318, 90));
      const sp = (k) => `M${200 - 100 * k},${200 - 96 * k} Q200,${200 - 120 * k} ${200 + 100 * k},${200 - 96 * k} C${200 + 104 * k},${200 + 10 * k} ${200 + 70 * k},${200 + 80 * k} 200,${200 + 116 * k} C${200 - 70 * k},${200 + 80 * k} ${200 - 104 * k},${200 + 10 * k} ${200 - 100 * k},${200 - 96 * k}Z`;
      s.push(sh('path', { d: sp(1) }, '#FFCE3A', { grad: { hl: 0.55, sh: 0.25 } }));
      s.push(sh('path', { d: sp(0.84) }, '#3D7BE6', { grad: { hl: 0.45, sh: 0.2 } }));
      s.push(sh('path', { d: 'M214,116 L162,206 L196,206 L178,292 L244,184 L208,184 L234,116Z' }, '#F0414F', { grad: { hl: 0.5 }, sw: 3 }));
      s.push(star(150, 132, 13, '#FFE066', '#C9921E'), star(252, 246, 9, '#FFE066', '#C9921E'));
      s.push(gloss(150, 160, 14, 34, 0.55, 15), sparkle(300, 100, 11), sparkle(108, 270, 7));
      break;
    }
    case 'mermaid': { // shell with a pearl
      s.push(shadow(200, 300, 110));
      s.push(sh('path', { d: 'M90,250 Q200,310 310,250 Q300,280 200,296 Q100,280 90,250Z' }, '#FFB3C8'));
      s.push(sh('circle', { cx: 200, cy: 244, r: 30 }, '#FFFFFF', { grad: { hl: 0.6, sh: 0.15 } }), gloss(190, 232, 9, 5, 0.9));
      const top = 'M90,240 Q100,110 200,100 Q300,110 310,240 Q200,212 90,240Z';
      s.push(sh('path', { d: top }, '#FFC4D6', { grad: { hl: 0.5 } }));
      for (const t of [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75]) s.push(line(`M${200 + t * 100},${226 - Math.abs(t) * 4} Q${200 + t * 70},150 ${200 + t * 20},108`, D('#FFC4D6', 0.3), 3));
      s.push(sparkle(300, 110, 10), sparkle(250, 214, 6));
      break;
    }
    case 'astronaut': { // rocket
      s.push(shadow(200, 330, 60));
      s.push(flat('path', { d: 'M178,290 Q200,350 222,290Z', fill: '#FFB648' }), flat('path', { d: 'M188,290 Q200,326 212,290Z', fill: '#FFF3A8' }));
      for (const side of [-1, 1]) s.push(sh('path', { d: `M${200 + side * 30},230 Q${200 + side * 70},250 ${200 + side * 66},300 L${200 + side * 30},280Z` }, '#F0414F'));
      s.push(sh('path', { d: 'M200,80 C250,120 250,220 234,290 L166,290 C150,220 150,120 200,80Z' }, '#EEF2FA', { grad: { hl: 0.5 } }));
      s.push(sh('path', { d: 'M200,80 C222,98 232,118 236,134 L164,134 C168,118 178,98 200,80Z' }, '#F0414F'));
      s.push(sh('circle', { cx: 200, cy: 184, r: 24 }, '#4A8FE8', { grad: { hl: 0.6 } }), `<circle cx="200" cy="184" r="24" fill="none" stroke="#9AA6C4" stroke-width="6"/>`, gloss(192, 176, 7, 4, 0.9));
      s.push(sh('rect', { x: 162, y: 270, width: 76, height: 22, rx: 6 }, '#9AA6C4'), star(270, 120, 9, '#FFE066'), sparkle(130, 150, 8));
      break;
    }
    case 'prince': { // trumpet with a banner
      s.push(shadow(200, 300, 110));
      s.push(`<g transform="rotate(-18 200 200)">`);
      s.push(sh('path', { d: 'M130,240 L240,240 L240,290 Q186,300 130,270Z' }, '#3C6EDB'), sh('path', { d: 'M150,250 L172,262 L196,250 L196,280 Q172,288 150,276Z' }, '#FFCE3A', { sw: 2 }));
      s.push(sh('rect', { x: 100, y: 192, width: 170, height: 22, rx: 10 }, '#FFCE3A'), sh('path', { d: 'M262,196 Q290,170 330,150 L330,260 Q290,240 262,212Z' }, '#FFCE3A', { grad: { hl: 0.55 } }), sh('ellipse', { cx: 330, cy: 205, rx: 14, ry: 55 }, '#E8A923'));
      s.push(sh('rect', { x: 86, y: 194, width: 22, height: 18, rx: 5 }, '#E8A923'));
      for (const x of [170, 196, 222]) s.push(sh('rect', { x: x - 5, y: 172, width: 10, height: 24, rx: 4 }, '#E8A923', { sw: 2 }));
      s.push(gloss(180, 198, 60, 4, 0.8), '</g>');
      s.push(`<path d="M300,80 q10,-14 20,0 l0,40" fill="none" stroke="#7A4FD0" stroke-width="5" stroke-linecap="round"/><ellipse cx="312" cy="122" rx="10" ry="8" fill="#7A4FD0"/>`);
      break;
    }
    case 'princess': { // golden ball
      s.push(shadow(200, 300, 90));
      s.push(sh('circle', { cx: 200, cy: 200, r: 90 }, '#FFCE3A', { grad: { hl: 0.6, sh: 0.25 } }));
      s.push(line('M118,170 Q200,210 282,170 M120,236 Q200,270 280,236', '#E8A923', 5), heart(200, 200, 18, '#FF5E9E', D('#FF5E9E', 0.4)));
      s.push(gloss(160, 140, 26, 12, 0.75, -30), sparkle(286, 120, 12), sparkle(120, 260, 8));
      break;
    }
    case 'clown': { // a striped circus ball
      s.push(shadow(200, 300, 90));
      const cl = d.clip('<circle cx="200" cy="200" r="90"/>');
      s.push(sh('circle', { cx: 200, cy: 200, r: 90 }, '#FFFFFF'));
      const cols = ['#F0414F', '#FFD23F', '#4FA8F0', '#5BD08A'];
      s.push(`<g clip-path="${cl}">${cols.map((c, i) => `<path d="M200,110 C${120 + i * 0},150 ${120 + i * 0},250 200,290 C${150 + i * 0},250 ${150},150 200,110Z" fill="${c}" transform="rotate(${i * 45 - 60} 200 200)"/>`).join('')}${flat('circle', { cx: 200, cy: 200, r: 90, fill: d.rg('#ffffff', { hl: 0, sh: 0.25 }), opacity: 0.35 })}</g>`);
      s.push(`<circle cx="200" cy="200" r="90" fill="none" stroke="${D('#F0414F', 0.5)}" stroke-width="3.5"/>`, sh('circle', { cx: 200, cy: 200, r: 14 }, '#FFD23F', { sw: 2.5 }), gloss(160, 150, 24, 10, 0.75, -30));
      break;
    }
    case 'vampire': { // plush bat
      s.push(shadow(200, 300, 90));
      s.push(`<g transform="translate(200 196)">${bat(0, 0, 90, D('#4A3F6A', 0.1))}</g>`);
      s.push(`<path d="M0,0" fill="none"/>`);
      s.push(sh('ellipse', { cx: 200, cy: 210, rx: 44, ry: 46 }, '#5A4C80', { grad: { hl: 0.4 } }));
      for (const side of [-1, 1]) s.push(sh('path', { d: `M${200 + side * 18},172 L${200 + side * 34},140 L${200 + side * 40},180Z` }, '#5A4C80', { sw: 2.5 }));
      s.push(flat('ellipse', { cx: 200, cy: 230, rx: 24, ry: 20, fill: '#8A7CB8' }));
      for (const side of [-1, 1]) s.push(eye(d, 200 + side * 16, 200, 9, 11, '#9B4FD6'));
      s.push(line('M192,224 Q200,232 208,224', INK, 3), '<path d="M195,226 l3,7 l3,-6Z" fill="#fff"/>', flat('ellipse', { cx: 176, cy: 218, rx: 7, ry: 4, fill: '#FF7FA0', opacity: 0.6 }), flat('ellipse', { cx: 224, cy: 218, rx: 7, ry: 4, fill: '#FF7FA0', opacity: 0.6 }));
      break;
    }
    case 'genie': { // flying carpet
      s.push(shadow(200, 300, 130));
      s.push(`<g transform="skewX(-12) translate(40 0)">`);
      const cp = 'M70,200 Q130,180 200,200 Q270,220 330,200 L330,262 Q270,282 200,262 Q130,242 70,262Z';
      s.push(sh('path', { d: cp }, '#9B5BDB', { grad: { hl: 0.4 } }));
      s.push(`<path d="M86,212 Q140,196 200,214 Q264,232 314,214 L314,250 Q264,268 200,250 Q140,232 86,250Z" fill="none" stroke="#FFCE3A" stroke-width="5"/>`);
      s.push(sh('path', { d: 'M200,214 L222,232 L200,250 L178,232Z' }, '#F05A6A', { sw: 2.5 }), star(140, 226, 8, '#FFE066'), star(262, 238, 8, '#FFE066'));
      for (const x of [76, 92, 108]) s.push(line(`M${70},${200 + (x - 76) * 1.5} l-14,4`, '#FFCE3A', 4));
      for (const t of [0, 1, 2]) s.push(line(`M330,${206 + t * 22} l14,4`, '#FFCE3A', 4));
      s.push('</g>', sparkle(120, 160, 10), sparkle(300, 160, 8));
      break;
    }
    case 'ninja': { // shuriken
      s.push(shadow(200, 300, 90));
      s.push(shuriken(d, 200, 200, 96, 0.3), gloss(170, 150, 18, 6, 0.6, -30), sparkle(292, 110, 10));
      break;
    }
  }
  d.add(...s);
  return d.svg();
}

// ---------------------------------------------------------------- entry
export function drawC(id, kind) {
  if (kind === 'egg') return egg(id);
  if (kind === 'food') return food(id);
  if (kind === 'toy') return toy(id);
  if (kind === 'baby') return drawBaby(id);
  return drawStanding(id, kind); // pet | adult
}

export const META_C = {
  wizard: { food: 'שיקוי קסם', toy: 'כדור בדולח', color: '#ECE6FF', spark: '🪄✨', taps: ['spin', 'float', 'jump'], toyMove: 'stars' },
  fairy: { food: 'קאפקייק', toy: 'בועות', color: '#FFE8F4', spark: '🧚✨', taps: ['float', 'spin', 'dance'], toyMove: 'bubbles' },
  superhero: { food: 'פנקייקים', toy: 'מגן', color: '#E3EEFF', spark: '⚡⭐', taps: ['jump', 'flip', 'float'], toyMove: 'toss' },
  mermaid: { food: 'אצות', toy: 'צדף', color: '#DFF7F3', spark: '🐚🫧', taps: ['wiggle', 'spin', 'float'], toyMove: 'open' },
  astronaut: { food: 'אוכל חלל', toy: 'רקטה', color: '#E6ECF8', spark: '🚀⭐', taps: ['float', 'flip', 'jump'], toyMove: 'fly' },
  prince: { food: 'ענבים', toy: 'חצוצרה', color: '#E4ECFF', spark: '👑⭐', taps: ['jump', 'dance', 'spin'], toyMove: 'notes' },
  princess: { food: 'עוגת תות', toy: 'כדור זהב', color: '#FFE6F0', spark: '👑💖', taps: ['dance', 'spin', 'jump'], toyMove: 'roll' },
  clown: { food: 'צמר גפן מתוק', toy: 'כדור צבעוני', color: '#FFF6D6', spark: '🎈🎉', taps: ['tumble', 'squish', 'wiggle'], toyMove: 'bounce' },
  vampire: { food: 'מיץ עגבניות', toy: 'עטלף', color: '#EFE6F5', spark: '🦇🌙', taps: ['flip', 'float', 'wiggle'], toyMove: 'fly' },
  genie: { food: 'תמרים', toy: 'שטיח מעופף', color: '#E2F1FF', spark: '✨🪔', taps: ['float', 'spin', 'wiggle'], toyMove: 'ride' },
  ninja: { food: 'אוניגירי', toy: 'כוכב נינג׳ה', color: '#E9EAF2', spark: '⭐💨', taps: ['flip', 'jump', 'tumble'], toyMove: 'toss' },
};
