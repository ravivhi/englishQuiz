// Batch "a" pets (15 new animals): baby, young, grown, egg, food, toy.
// The drawing code is a copy of animals.mjs (baby) and evolve.mjs (young/grown) with hooks for new body parts,
// so the shared files stay untouched. Species/gear tables + hooks + eggs/foods/toys are at the bottom.
import { Doc, L, D, mix, deepen, shape, flat, ell, gloss, shadow, tube, pt, f1 } from './lib.mjs';
import { CX, eye, mouth, ears, earPointy } from './animals.mjs';

// ======================= baby (copy of animals.mjs + hooks) =======================
const STAGES = {
  baby: { H: 100, hy: 165, top: 225, ground: 368, bw: 74, neck: 52, es: 1.16, arm: 0.9 },
  pet: { H: 86, hy: 140, top: 198, ground: 370, bw: 80, neck: 50, es: 1.08, arm: 1 },
  adult: { H: 74, hy: 104, top: 150, ground: 372, bw: 80, neck: 48, es: 1.0, arm: 1.05 },
};
const pear = (cx, top, ground, neck, bw) => {
  const h = ground - top;
  return `M${pt(cx, top)} C${pt(cx - neck * 1.1, top)} ${pt(cx - neck, top + h * 0.12)} ${pt(cx - neck * 1.08, top + h * 0.3)}
  C${pt(cx - bw * 1.12, top + h * 0.55)} ${pt(cx - bw * 1.1, ground + 2)} ${pt(cx - bw * 0.5, ground + 2)}
  L${pt(cx + bw * 0.5, ground + 2)} C${pt(cx + bw * 1.1, ground + 2)} ${pt(cx + bw * 1.12, top + h * 0.55)} ${pt(cx + neck * 1.08, top + h * 0.3)}
  C${pt(cx + neck, top + h * 0.12)} ${pt(cx + neck * 1.1, top)} ${pt(cx, top)}Z`;
};
function babyTail(d, G, sp) {
  const { ground, bw, top } = G; const h = ground - top; const s = [];
  const col = G.c(sp.main); const k = G.stage === 'baby' ? 0.8 : G.stage === 'adult' ? 1.1 : 1;
  const x0 = CX + bw * 0.75, y0 = ground - h * 0.12;
  switch (sp.tail) {
    case 'dog': s.push(tube(d, `M${pt(x0, y0)} C${pt(x0 + 50 * k, y0 - 5)} ${pt(x0 + 62 * k, y0 - 45 * k)} ${pt(x0 + 52 * k, y0 - 75 * k)}`, 20 * k, col)); break;
    case 'cat': s.push(tube(d, `M${pt(x0, y0)} C${pt(x0 + 70 * k, y0)} ${pt(x0 + 40 * k, y0 - 80 * k)} ${pt(x0 + 75 * k, y0 - 120 * k)}`, 18 * k, col)); break;
    case 'tiger': {
      const p = `M${pt(x0, y0)} C${pt(x0 + 70 * k, y0)} ${pt(x0 + 40 * k, y0 - 80 * k)} ${pt(x0 + 75 * k, y0 - 120 * k)}`;
      s.push(tube(d, p, 20 * k, col), `<path d="${p}" fill="none" stroke="${G.c(sp.dark)}" stroke-width="${f1(20 * k)}" stroke-dasharray="7 16" stroke-dashoffset="-14" opacity="0.9"/>`);
      break;
    }
    case 'lion': case 'cow': {
      const end = [x0 + 72 * k, y0 - 70 * k];
      s.push(tube(d, `M${pt(x0, y0)} C${pt(x0 + 60 * k, y0 + 5)} ${pt(x0 + 70 * k, y0 - 30 * k)} ${pt(...end)}`, 10 * k, col));
      const tc = sp.tail === 'lion' ? G.c(sp.mane) : G.c(sp.dark);
      s.push(shape(d, 'path', { d: `M${pt(end[0] - 12 * k, end[1] + 6 * k)} Q${pt(end[0] - 16 * k, end[1] - 22 * k)} ${pt(end[0] + 4 * k, end[1] - 26 * k)} Q${pt(end[0] + 20 * k, end[1] - 12 * k)} ${pt(end[0] + 10 * k, end[1] + 8 * k)} Q${pt(end[0], end[1] + 14 * k)} ${pt(end[0] - 12 * k, end[1] + 6 * k)}Z` }, tc));
      break;
    }
    case 'pig': s.push(tube(d, `M${pt(x0, y0)} c${pt(25 * k, -2)} ${pt(30 * k, -28 * k)} ${pt(12 * k, -28 * k)} c${pt(-14 * k, 0)} ${pt(-10 * k, 18 * k)} ${pt(6 * k, 14 * k)} c${pt(14 * k, -4 * k)} ${pt(16 * k, -14 * k)} ${pt(22 * k, -16 * k)}`, 8 * k, col)); break;
    case 'monkey': s.push(tube(d, `M${pt(x0, y0)} C${pt(x0 + 80 * k, y0 + 10)} ${pt(x0 + 95 * k, y0 - 90 * k)} ${pt(x0 + 60 * k, y0 - 110 * k)} C${pt(x0 + 35 * k, y0 - 122 * k)} ${pt(x0 + 25 * k, y0 - 90 * k)} ${pt(x0 + 48 * k, y0 - 88 * k)}`, 13 * k, col)); break;
    case 'elephant': {
      const end = [x0 + 40 * k, y0 - 30 * k];
      s.push(tube(d, `M${pt(x0, y0)} Q${pt(x0 + 35 * k, y0 + 2)} ${pt(...end)}`, 8 * k, col), shape(d, 'ellipse', ell(end[0] + 2, end[1] - 6 * k, 7 * k, 11 * k, 20), D(col, 0.25)));
      break;
    }
  }
  return s.join('');
}
export function baby(id, stage = 'baby') {
  const sp = SPECIES[id]; const st = STAGES[stage];
  const d = new Doc();
  const deep = stage === 'adult';
  const c = (col) => (deep ? deepen(col, col === sp.belly ? 0.4 : 1) : col);
  let { H, hy, top, ground, bw, neck, es } = st;
  let hrx = H * 1.1, hry = H * 0.94;
  if (sp.head === 'frog') { hrx = H * 1.28; hry = H * 0.8; hy += H * 0.1; }
  if (sp.head === 'chick') { hrx = H * 1.0; hry = H * 0.95; }
  if (sp.head === 'hamster') { hrx = H * 1.18; hry = H * 0.96; }
  if (sp.body === 'frog') { bw *= 1.12; }
  if (sp.body === 'chick' || sp.body === 'hamster') { bw *= 1.18; neck *= 1.3; }
  if (sp.headK) { hrx *= sp.headK[0]; hry *= sp.headK[1]; }
  if (sp.bodyK) bw *= sp.bodyK;
  if (sp.headUp) hy -= sp.headUp * 0.75;
  const G = { stage, H, hy, hrx, hry, top, ground, bw, neck, c };
  const h = ground - top;
  const main = c(sp.main), belly = c(sp.belly), limbs = c(sp.limbs || sp.main);
  const X = { d, id, sp, G, c, stage, baby: true, adult: false, top, ground, bw, neck, h, hy, hrx, hry, H, main, belly, limbs };
  const hk = (layer, more = {}) => { const fn = HOOKS[id] && HOOKS[id][layer]; if (fn) fn({ ...X, ...more }); };

  d.add(shadow(CX, ground + 4, bw * 1.5));
  hk('back');
  d.add(babyTail(d, G, sp));
  hk('tail');

  if (sp.body === 'octopus') hk('body'); else {
  // body
  const bodyPath = pear(CX, top, ground, neck, bw);
  d.add(shape(d, 'path', { d: bodyPath }, main, { grad: { cx: 0.38, cy: 0.35 } }));
  const bodyClip = d.clip(`<path d="${bodyPath}"/>`);
  // belly
  if (sp.body === 'chick') d.add(flat('ellipse', { cx: CX, cy: top + h * 0.62, rx: bw * 0.6, ry: h * 0.32, fill: d.rg(belly, { hl: 0.4 }), opacity: 0.9 }));
  else d.add(shape(d, 'ellipse', { cx: CX, cy: top + h * 0.6, rx: bw * (sp.body === 'hamster' ? 0.78 : 0.6), ry: h * 0.38 }, belly, { line: false, grad: { hl: 0.4, sh: 0.1 } }));
  // body markings
  if (sp.marks === 'tiger') {
    const mk = [];
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
      const y = top + h * (0.32 + i * 0.18), x = CX + side * bw * 1.15;
      mk.push(`<path d="M${pt(x, y - 9)} Q${pt(x - side * bw * 0.32, y)} ${pt(x - side * bw * 0.5, y + 2)} Q${pt(x - side * bw * 0.3, y + 6)} ${pt(x, y + 9)}Z" fill="${c(sp.dark)}"/>`);
    }
    d.add(`<g clip-path="${bodyClip}">${mk.join('')}</g>`);
  }
  if (sp.marks === 'cow') d.add(`<g clip-path="${bodyClip}">${flat('ellipse', { ...ell(CX - bw * 0.8, top + h * 0.45, bw * 0.38, h * 0.2, 20), fill: d.rg(c(sp.dark)) })}${flat('ellipse', { ...ell(CX + bw * 0.95, top + h * 0.7, bw * 0.35, h * 0.16, -15), fill: d.rg(c(sp.dark)) })}</g>`);
  if (sp.marks === 'frogspots') d.add(`<g clip-path="${bodyClip}">${[[-0.95, 0.4, 0.16], [0.9, 0.5, 0.13], [-0.85, 0.75, 0.1]].map(([x, y, r]) => flat('circle', { cx: CX + x * bw, cy: top + y * h, r: r * bw * 1.4, fill: c(sp.dark), opacity: 0.8 })).join('')}</g>`);
  if (sp.marks === 'panda') d.add(`<g clip-path="${bodyClip}">${flat('ellipse', { cx: CX, cy: top + h * 0.1, rx: bw * 1.3, ry: h * 0.22, fill: d.rg(c(sp.dark)) })}</g>`);
  hk('bodyMarks', { clip: bodyClip, inBody: (x) => d.add(`<g clip-path="${bodyClip}">${x}</g>`) });
  if (deep && ['dog', 'cat', 'tiger', 'lion', 'monkey', 'koala', 'hamster'].includes(id)) {
    // chest fluff for the grown-up
    const y = top + h * 0.22, w = neck * 0.75;
    d.add(`<path d="M${pt(CX - w, y)} L${pt(CX - w * 0.6, y + 18)} L${pt(CX - w * 0.25, y + 8)} L${pt(CX, y + 24)} L${pt(CX + w * 0.25, y + 8)} L${pt(CX + w * 0.6, y + 18)} L${pt(CX + w, y)} Q${pt(CX, y + 4)} ${pt(CX - w, y)}Z" fill="${L(belly, 0.2)}" opacity="0.95"/>`);
  }

  // haunches + feet + arms
  const paw = (fx, fy, frx, fry) => {
    if (sp.body === 'frog') { for (const t of [-1, 0, 1]) d.add(shape(d, 'ellipse', ell(fx + t * frx * 0.55, fy + 1, frx * 0.4, fry * 0.75, t * 30), limbs)); return; }
    if (sp.hoof) { d.add(shape(d, 'ellipse', ell(fx, fy, frx, fry), c(sp.hoof))); d.add(`<path d="M${pt(fx, fy - fry * 0.2)} L${pt(fx, fy + fry * 0.9)}" stroke="${D(c(sp.hoof), 0.45)}" stroke-width="2.2" stroke-linecap="round"/>`); return; }
    d.add(shape(d, 'ellipse', ell(fx, fy, frx, fry), limbs));
    if (sp.nails) for (const t of [-1, 0, 1]) d.add(flat('ellipse', { cx: fx + t * frx * 0.5, cy: fy + fry * 0.4, rx: frx * 0.18, ry: fry * 0.4, fill: sp.nails }));
    else for (const t of [-0.33, 0.33]) d.add(`<path d="M${pt(fx + t * frx, fy + fry * 0.15)} L${pt(fx + t * frx, fy + fry * 0.85)}" stroke="${D(limbs, 0.45)}" stroke-width="2.2" stroke-linecap="round"/>`);
  };
  if (sp.body === 'chick') {
    for (const side of [-1, 1]) {
      const fx = CX + side * bw * 0.4, fy = ground - 2; const bc = c(sp.beak);
      for (const t of [-1, 0, 1]) d.add(shape(d, 'ellipse', ell(fx + t * 9 + side * 2, fy + (t === 0 ? 2 : 0), 6, 12, t * 30 + 90), bc, { sw: 2 }));
    }
    for (const side of [-1, 1]) {
      const x = CX + side * bw * 0.98, y = top + h * 0.48;
      d.add(shape(d, 'path', { d: `M${pt(x - side * 10, y - 26)} Q${pt(x + side * 34, y - 30)} ${pt(x + side * 40, y + 18)} Q${pt(x + side * 22, y + 10)} ${pt(x + side * 22, y + 26)} Q${pt(x + side * 8, y + 14)} ${pt(x - side * 4, y + 24)} Q${pt(x - side * 18, y)} ${pt(x - side * 10, y - 26)}Z` }, main));
    }
  } else if (stage === 'baby' || sp.body === 'hamster' || sp.body === 'frog') {
    const fr = sp.body === 'frog';
    for (const side of [-1, 1]) d.add(shape(d, 'ellipse', ell(CX + side * bw * (fr ? 0.78 : 0.66), ground - h * (fr ? 0.2 : 0.17), bw * (fr ? 0.5 : 0.42), h * (fr ? 0.22 : 0.19), side * -12), limbs, { grad: { cx: 0.4, cy: 0.3 } }));
    for (const side of [-1, 1]) paw(CX + side * bw * (fr ? 0.6 : 0.44) * (sp.footK || 1), ground - 4, bw * (fr ? 0.3 : 0.27) * (sp.footK || 1), 13 * (sp.footK ? 1.1 : 1));
    for (const side of [-1, 1]) {
      const ax = CX + side * neck * 0.66, ay = top + h * 0.4;
      d.add(shape(d, 'ellipse', ell(ax, ay, neck * 0.3, h * 0.16, side * -18), limbs));
      d.add(shape(d, 'ellipse', ell(ax - side * 4, ay + h * 0.12, neck * 0.27, neck * 0.22), sp.hoof ? c(sp.hoof) : sp.paws ? c(sp.paws) : limbs));
    }
  } else {
    const adult = stage === 'adult';
    for (const side of [-1, 1]) d.add(shape(d, 'ellipse', ell(CX + side * bw * 0.72, ground - h * 0.2, bw * 0.42, h * 0.21, side * -10), limbs, { grad: { cx: 0.4, cy: 0.3 } }));
    for (const side of [-1, 1]) paw(CX + side * bw * 0.9, ground - 5, bw * 0.26, adult ? 13 : 12);
    for (const side of [-1, 1]) {
      const y1 = ground - 8, xo = CX + side * bw * 0.6, xi = CX + side * bw * 0.15;
      const o0 = [CX + side * neck * 1.02, top + h * 0.3], i0 = [CX + side * neck * 0.3, top + h * 0.44];
      const edges = `M${pt(...o0)} C${pt(CX + side * bw * 0.66, top + h * 0.48)} ${pt(xo, y1 - h * 0.25)} ${pt(xo, y1)} Q${pt((xo + xi) / 2, y1 + 8)} ${pt(xi, y1)} C${pt(xi - side * 2, y1 - h * 0.25)} ${pt(xi, top + h * 0.55)} ${pt(...i0)}`;
      d.add(`<path d="${edges}Z" fill="${d.rg(limbs, { cx: 0.4, cy: 0.35, r: 0.9 })}"/>`, `<path d="${edges}" fill="none" stroke="${D(limbs, 0.5)}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`);
      paw((xo + xi) / 2, ground - 6, (xo - xi) * side * 0.56, adult ? 13 : 12);
    }
  }


  hk('body');
  }
  hk('neck');
  // lion mane behind the head
  if (sp.marks === 'mane' && stage !== 'baby') {
    const n = stage === 'adult' ? 14 : 12, R = stage === 'adult' ? 1.18 : 1.04, r = hrx * (stage === 'adult' ? 0.4 : 0.32);
    const mc = c(sp.mane); const parts = [];
    for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; parts.push(shape(d, 'circle', { cx: CX + Math.cos(t) * hrx * R, cy: hy + hry * 0.08 + Math.sin(t) * hry * R, r }, mc, { grad: { cx: 0.5, cy: 0.4 } })); }
    d.add(...parts, flat('ellipse', { cx: CX, cy: hy + hry * 0.08, rx: hrx * R, ry: hry * R, fill: d.rg(mc) }));
  }
  hk('headBack');
  d.add(ears(d, G, sp, false));

  // head
  let headPath;
  if (sp.head === 'hamster') headPath = `M${pt(CX, hy - hry)} C${pt(CX + hrx * 0.7, hy - hry)} ${pt(CX + hrx, hy - hry * 0.4)} ${pt(CX + hrx, hy + hry * 0.15)} C${pt(CX + hrx, hy + hry * 0.75)} ${pt(CX + hrx * 0.6, hy + hry)} ${pt(CX, hy + hry)} C${pt(CX - hrx * 0.6, hy + hry)} ${pt(CX - hrx, hy + hry * 0.75)} ${pt(CX - hrx, hy + hry * 0.15)} C${pt(CX - hrx, hy - hry * 0.4)} ${pt(CX - hrx * 0.7, hy - hry)} ${pt(CX, hy - hry)}Z`;
  else headPath = `M${pt(CX, hy - hry)} C${pt(CX + hrx * 0.62, hy - hry)} ${pt(CX + hrx, hy - hry * 0.55)} ${pt(CX + hrx, hy + hry * 0.02)} C${pt(CX + hrx, hy + hry * 0.62)} ${pt(CX + hrx * 0.58, hy + hry)} ${pt(CX, hy + hry)} C${pt(CX - hrx * 0.58, hy + hry)} ${pt(CX - hrx, hy + hry * 0.62)} ${pt(CX - hrx, hy + hry * 0.02)} C${pt(CX - hrx, hy - hry * 0.55)} ${pt(CX - hrx * 0.62, hy - hry)} ${pt(CX, hy - hry)}Z`;
  if (sp.head === 'octopus') headPath = octoHead(hy, hrx, hry);
  d.add(shape(d, 'path', { d: headPath }, main, { grad: { cx: 0.36, cy: 0.26, r: 0.85 } }));
  const headClip = d.clip(`<path d="${headPath}"/>`);
  if (sp.marks === 'mane' && stage === 'baby') {
    // a little tuft for the cub
    d.add(shape(d, 'path', { d: `M${pt(CX - 22, hy - hry + 6)} Q${pt(CX - 26, hy - hry - 22)} ${pt(CX - 4, hy - hry - 30)} Q${pt(CX - 8, hy - hry - 12)} ${pt(CX + 4, hy - hry - 8)} Q${pt(CX + 12, hy - hry - 30)} ${pt(CX + 30, hy - hry - 22)} Q${pt(CX + 20, hy - hry - 6)} ${pt(CX + 22, hy - hry + 6)}Z` }, c(sp.mane)));
  }
  if (sp.body === 'hamster') d.add(`<g clip-path="${headClip}">${flat('ellipse', { cx: CX, cy: hy + hry * 0.62, rx: hrx * 0.95, ry: hry * 0.62, fill: d.rg(belly, { hl: 0.4, sh: 0.08 }) })}${flat('path', { d: `M${pt(CX - hrx * 0.12, hy - hry)} Q${pt(CX, hy - hry * 0.2)} ${pt(CX + hrx * 0.12, hy - hry)}Z`, fill: belly, opacity: 0.9 })}</g>`);

  // head markings
  if (sp.marks === 'tiger' || sp.marks === 'tabby') {
    const col = c(sp.dark); const op = sp.marks === 'tabby' ? 0.75 : 1; const m = [];
    for (const dx of [-0.22, 0, 0.22]) {
      const x = CX + dx * hrx, y0 = hy - hry, len = hry * (dx === 0 ? 0.42 : 0.3);
      m.push(`<path d="M${pt(x - 7, y0)} Q${pt(x - 3, y0 + len * 0.7)} ${pt(x, y0 + len)} Q${pt(x + 3, y0 + len * 0.7)} ${pt(x + 7, y0)}Z" fill="${col}" opacity="${op}"/>`);
    }
    for (const side of [-1, 1]) for (const dy of [0.05, 0.3]) {
      const x = CX + side * hrx, y = hy + dy * hry;
      m.push(`<path d="M${pt(x, y - 7)} Q${pt(x - side * hrx * 0.2, y - 1)} ${pt(x - side * hrx * 0.3, y + 1)} Q${pt(x - side * hrx * 0.2, y + 4)} ${pt(x, y + 7)}Z" fill="${col}" opacity="${op}"/>`);
    }
    d.add(`<g clip-path="${headClip}">${m.join('')}</g>`);
  }
  if (sp.marks === 'cow') d.add(`<g clip-path="${headClip}">${flat('ellipse', { ...ell(CX + hrx * 0.72, hy - hry * 0.62, hrx * 0.42, hry * 0.36, 25), fill: d.rg(c(sp.dark)) })}${shape(d, 'path', { d: `M${pt(CX - 14, hy - hry + 2)} Q${pt(CX - 16, hy - hry - 4)} ${pt(CX - 4, hy - hry - 2)} Q${pt(CX + 2, hy - hry - 10)} ${pt(CX + 10, hy - hry + 2)}Z` }, c(sp.dark), { line: false })}</g>`);
  if (sp.marks === 'frogspots') d.add(`<g clip-path="${headClip}">${flat('circle', { cx: CX + hrx * 0.6, cy: hy - hry * 0.15, r: hrx * 0.1, fill: c(sp.dark), opacity: 0.8 })}${flat('circle', { cx: CX - hrx * 0.75, cy: hy + hry * 0.05, r: hrx * 0.07, fill: c(sp.dark), opacity: 0.8 })}</g>`, flat('ellipse', { cx: CX, cy: hy + hry * 0.5, rx: hrx * 0.7, ry: hry * 0.38, fill: belly, opacity: 0.55, filter: 'url(#blur6)' }));
  hk('headMarks', { clip: headClip, inHead: (x) => d.add(`<g clip-path="${headClip}">${x}</g>`) });
  if (id === 'dog') d.add(`<g clip-path="${headClip}">${flat('ellipse', { ...ell(CX + hrx * 0.42, hy - hry * 0.05, hrx * 0.32, hry * 0.36, -15), fill: d.rg(c(sp.ear)), opacity: 0.85 })}</g>`);

  // muzzles under the eyes
  const muz = sp.muzzle;
  if (muz === 'monkey') {
    const fc = c(sp.belly);
    d.add(flat('circle', { cx: CX - hrx * 0.3, cy: hy - hry * 0.02, r: hrx * 0.34, fill: d.rg(fc, { hl: 0.3, sh: 0.06 }) }), flat('circle', { cx: CX + hrx * 0.3, cy: hy - hry * 0.02, r: hrx * 0.34, fill: d.rg(fc, { hl: 0.3, sh: 0.06 }) }), flat('ellipse', { cx: CX, cy: hy + hry * 0.4, rx: hrx * 0.55, ry: hry * 0.42, fill: d.rg(fc, { hl: 0.3, sh: 0.06 }) }));
  }
  if (sp.marks === 'panda') for (const side of [-1, 1]) d.add(flat('ellipse', { ...ell(CX + side * hrx * 0.38, hy + hry * 0.1, hrx * 0.24, hry * 0.3, side * -32), fill: d.rg(c(sp.dark)) }));
  if (sp.marks === 'cow') {} // spots done

  // eyes
  let ey = hy + hry * 0.06, ex = hrx * 0.4, erx = H * 0.17 * es, ery = H * 0.2 * es;
  if (sp.head === 'frog') { ey = hy - hry * 0.62; ex = hrx * 0.48; erx *= 1.05; ery *= 1.05; }
  if (sp.muzzle === 'trunk') { ey = hy - hry * 0.02; ex = hrx * 0.42; }
  if (sp.marks === 'panda') { ey = hy + hry * 0.08; ex = hrx * 0.38; erx *= 0.9; ery *= 0.9; }
  if (sp.eyeDY) ey += hry * sp.eyeDY;
  if (sp.eyeX) ex = hrx * sp.eyeX;
  for (const side of [-1, 1]) d.add(eye(d, CX + side * ex, ey, erx, ery, sp.iris));
  if (sp.head === 'frog') for (const side of [-1, 1]) d.add(gloss(CX + side * hrx * 0.48 - 8, hy - hry * 0.88, 10, 5, 0.5));

  // blush
  const by = sp.head === 'frog' ? hy + hry * 0.15 : hy + hry * 0.36, bx = sp.head === 'frog' ? hrx * 0.7 : hrx * 0.64;
  for (const side of [-1, 1]) d.add(flat('ellipse', { cx: CX + side * bx, cy: by, rx: hrx * 0.17, ry: hry * 0.1, fill: '#FF7FA0', opacity: 0.45, filter: 'url(#blur3)' }));

  // snout / nose / mouth
  const m = hrx * 0.13;
  if (muz === 'snout' || muz === 'cat' || muz === 'panda' || muz === 'hamster') {
    const mc = muz === 'panda' || muz === 'cat' ? c(sp.belly) : L(c(sp.belly), 0.2);
    const k = muz === 'cat' ? 0.8 : muz === 'hamster' ? 1.25 : 1;
    if (muz !== 'hamster') for (const side of [-1, 1]) d.add(flat('ellipse', { cx: CX + side * hrx * 0.16 * k, cy: hy + hry * 0.44, rx: hrx * 0.22 * k, ry: hry * 0.19 * k, fill: d.rg(mc, { hl: 0.4, sh: 0.06 }) }));
    const ny = hy + hry * (muz === 'hamster' ? 0.28 : 0.3), nw = hrx * (muz === 'cat' || muz === 'hamster' ? 0.07 : 0.11);
    const nc = c(sp.nose);
    d.add(shape(d, 'path', { d: `M${pt(CX - nw, ny - nw * 0.55)} Q${pt(CX, ny - nw * 0.85)} ${pt(CX + nw, ny - nw * 0.55)} Q${pt(CX + nw * 0.9, ny + nw * 0.35)} ${pt(CX, ny + nw * 0.75)} Q${pt(CX - nw * 0.9, ny + nw * 0.35)} ${pt(CX - nw, ny - nw * 0.55)}Z` }, nc, { sw: 2 }), gloss(CX - nw * 0.3, ny - nw * 0.3, nw * 0.35, nw * 0.2, 0.8));
    d.add(mouth(d, CX, ny + nw * 0.95 + 2, m * (muz === 'cat' ? 0.85 : 1), { tongue: true, teeth: muz === 'hamster' }));
    if (sp.whiskers) for (const side of [-1, 1]) for (const dy of [-5, 4]) d.add(`<path d="M${pt(CX + side * hrx * 0.42, hy + hry * 0.42 + dy)} Q${pt(CX + side * hrx * 0.62, hy + hry * 0.38 + dy * 1.3)} ${pt(CX + side * hrx * 0.78, hy + hry * 0.4 + dy * 2)}" fill="none" stroke="${D(c(sp.main), 0.45)}" stroke-width="2" stroke-linecap="round" opacity="0.7"/>`);
  }
  if (muz === 'monkey') {
    const ny = hy + hry * 0.3;
    for (const side of [-1, 1]) d.add(flat('ellipse', { cx: CX + side * 5, cy: ny, rx: 3.2, ry: 2.4, fill: c(sp.nose) }));
    d.add(mouth(d, CX, ny + 8, m * 1.15, { wide: 1.3 }));
  }
  if (muz === 'pig' || muz === 'cow') {
    const big = muz === 'cow';
    const sy = hy + hry * (big ? 0.5 : 0.36), srx = hrx * (big ? 0.52 : 0.3), sry = hry * (big ? 0.32 : 0.2);
    d.add(shape(d, 'ellipse', { cx: CX, cy: sy, rx: srx, ry: sry }, c(sp.nose), { sw: 2.5, grad: { hl: 0.35 } }), gloss(CX - srx * 0.35, sy - sry * 0.45, srx * 0.35, sry * 0.2, 0.6));
    for (const side of [-1, 1]) d.add(flat('ellipse', { cx: CX + side * srx * 0.38, cy: sy - (big ? sry * 0.28 : 0), rx: srx * 0.13, ry: sry * 0.24, fill: D(c(sp.nose), 0.5) }));
    if (big) d.add(mouth(d, CX, sy + sry * 0.25, m * 0.9, { wide: 1.4 }));
    else d.add(mouth(d, CX, sy + sry + 5, m * 0.9));
  }
  if (muz === 'koala') {
    const ny = hy + hry * 0.3;
    d.add(shape(d, 'ellipse', { cx: CX, cy: ny, rx: hrx * 0.17, ry: hry * 0.25 }, c(sp.nose), { sw: 2 }), gloss(CX - hrx * 0.06, ny - hry * 0.12, hrx * 0.06, hry * 0.07, 0.6));
    d.add(mouth(d, CX, ny + hry * 0.27, m * 0.75));
  }
  if (muz === 'none') d.add(mouth(d, CX, hy + hry * (sp.mouthY || 0.28), m * 1.2, { wide: 1.9 }));
  hk('muzzle', { m, M: (x, y, mm, o) => mouth(d, x, y, mm, o) });
  if (muz === 'beak') {
    const by2 = hy + hry * 0.34, bw2 = hrx * 0.2, bc = c(sp.beak);
    d.add(shape(d, 'path', { d: `M${pt(CX - bw2, by2 + 4)} Q${pt(CX, by2 + bw2 * 1.3)} ${pt(CX + bw2, by2 + 4)}Z` }, '#E2503A', { sw: 2.2 }));
    d.add(shape(d, 'path', { d: `M${pt(CX - bw2 * 0.85, by2 + 6)} Q${pt(CX, by2 + bw2 * 1.4)} ${pt(CX + bw2 * 0.85, by2 + 6)} Q${pt(CX, by2 + bw2 * 0.6)} ${pt(CX - bw2 * 0.85, by2 + 6)}Z` }, bc, { sw: 2.2 }));
    d.add(shape(d, 'path', { d: `M${pt(CX - bw2 * 1.1, by2 + 4)} Q${pt(CX, by2 - bw2 * 0.9)} ${pt(CX + bw2 * 1.1, by2 + 4)} Q${pt(CX, by2 + bw2 * 0.35)} ${pt(CX - bw2 * 1.1, by2 + 4)}Z` }, bc, { sw: 2.2 }));
    // head feathers (a red comb for the grown hen)
    if (stage === 'adult') d.add(shape(d, 'path', { d: `M${pt(CX - 18, hy - hry + 8)} Q${pt(CX - 26, hy - hry - 14)} ${pt(CX - 12, hy - hry - 16)} Q${pt(CX - 8, hy - hry - 34)} ${pt(CX + 4, hy - hry - 26)} Q${pt(CX + 14, hy - hry - 36)} ${pt(CX + 20, hy - hry - 18)} Q${pt(CX + 30, hy - hry - 10)} ${pt(CX + 18, hy - hry + 8)}Z` }, '#FF6B6B'));
    else d.add(shape(d, 'path', { d: `M${pt(CX - 6, hy - hry + 6)} Q${pt(CX - 22, hy - hry - 22)} ${pt(CX - 4, hy - hry - 26)} Q${pt(CX - 2, hy - hry - 12)} ${pt(CX + 2, hy - hry - 8)} Q${pt(CX + 10, hy - hry - 30)} ${pt(CX + 26, hy - hry - 18)} Q${pt(CX + 12, hy - hry - 4)} ${pt(CX + 8, hy - hry + 6)}Z` }, main));
  }
  if (muz === 'trunk') {
    const ty = hy + hry * 0.22, tw = hrx * 0.26;
    d.add(mouth(d, CX - hrx * 0.26, hy + hry * 0.58, m * 0.8));
    const p = `M${pt(CX, ty)} C${pt(CX - 2, ty + hry * 0.45)} ${pt(CX + 2, ty + hry * 0.75)} ${pt(CX + hrx * 0.22, ty + hry * 0.8)} C${pt(CX + hrx * 0.4, ty + hry * 0.82)} ${pt(CX + hrx * 0.5, ty + hry * 0.65)} ${pt(CX + hrx * 0.5, ty + hry * 0.5)}`;
    d.add(tube(d, p, tw, main));
    for (const t of [0.3, 0.48]) d.add(`<path d="M${pt(CX - tw * 0.4, ty + hry * t)} q${f1(tw * 0.4)},5 ${f1(tw * 0.8)},0" stroke="${D(main, 0.4)}" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.6"/>`);
    d.add(flat('ellipse', { ...ell(CX + hrx * 0.5, ty + hry * 0.5, tw * 0.48, tw * 0.3, 0), fill: D(main, 0.18) }), flat('ellipse', { cx: CX + hrx * 0.5 - tw * 0.18, cy: ty + hry * 0.5, rx: 2.5, ry: 2, fill: D(main, 0.5) }), flat('ellipse', { cx: CX + hrx * 0.5 + tw * 0.18, cy: ty + hry * 0.5, rx: 2.5, ry: 2, fill: D(main, 0.5) }));
  }
  if (muz === 'hamster') {
    // big puffy white cheeks
    for (const side of [-1, 1]) d.add(gloss(CX + side * hrx * 0.62, hy + hry * 0.28, hrx * 0.12, hry * 0.06, 0.6));
  }
  // tuft
  if (sp.tuft) d.add(shape(d, 'path', { d: `M${pt(CX - 14, hy - hry + 4)} Q${pt(CX - 16, hy - hry - 20)} ${pt(CX + 2, hy - hry - 24)} Q${pt(CX - 2, hy - hry - 10)} ${pt(CX + 18, hy - hry - 12)} Q${pt(CX + 12, hy - hry)} ${pt(CX + 14, hy - hry + 4)}Z` }, main));

  hk('headFront');
  d.add(ears(d, G, sp, true));
  // head gloss
  d.add(gloss(CX - hrx * 0.42, hy - hry * 0.55, hrx * 0.28, hry * 0.13, 0.45, -25));
  if (sp.body !== 'octopus') d.add(gloss(CX - bw * 0.55, top + h * 0.45, bw * 0.12, h * 0.12, 0.3, 10));
  hk('front');
  return d.svg();
}

// ======================= young + grown (copy of evolve.mjs + hooks) =======================
const DARK = '#3A1A30';
const line = (p, col, w, extra = '') => `<path d="${p}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const star = (x, y, r, fill, stroke) => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; p.push(pt(x + Math.cos(a) * rr, y + Math.sin(a) * rr)); } return `<path d="M${p.join(' L')}Z" fill="${fill}" ${stroke ? `stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"` : ''}/>`; };
const heart = (x, y, r, fill, stroke) => `<path d="M${pt(x, y + r * 0.9)} C${pt(x - r * 1.5, y - r * 0.1)} ${pt(x - r * 0.8, y - r * 1.2)} ${pt(x, y - r * 0.4)} C${pt(x + r * 0.8, y - r * 1.2)} ${pt(x + r * 1.5, y - r * 0.1)} ${pt(x, y + r * 0.9)}Z" fill="${fill}" ${stroke ? `stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"` : ''}/>`;

// ---------------- head ----------------
function head(d, id, sp, G, face) {
  const { hy, hrx, hry, H, es, c, stage } = G;
  const main = c(sp.main), belly = c(sp.belly);
  const adult = stage === 'adult';
  const hk = (layer, more = {}) => { const fn = HOOKS[id] && HOOKS[id][layer]; if (fn) fn({ d, id, sp, G, c, stage, adult, baby: false, hy, hrx, hry, H, main, belly, face, ...more }); };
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

  hk('headBack');
  // --- head shape ---
  let hp;
  if (sp.head === 'hamster') hp = `M${pt(CX, hy - hry)} C${pt(CX + hrx * 0.7, hy - hry)} ${pt(CX + hrx, hy - hry * 0.4)} ${pt(CX + hrx, hy + hry * 0.15)} C${pt(CX + hrx, hy + hry * 0.75)} ${pt(CX + hrx * 0.6, hy + hry)} ${pt(CX, hy + hry)} C${pt(CX - hrx * 0.6, hy + hry)} ${pt(CX - hrx, hy + hry * 0.75)} ${pt(CX - hrx, hy + hry * 0.15)} C${pt(CX - hrx, hy - hry * 0.4)} ${pt(CX - hrx * 0.7, hy - hry)} ${pt(CX, hy - hry)}Z`;
  else {
    const jaw = adult && !['frog', 'whale', 'chick', 'penguin', 'owl'].includes(id) && sp.head !== 'frog' ? 0.66 : 0.58; // a stronger jaw for the hero
    hp = `M${pt(CX, hy - hry)} C${pt(CX + hrx * 0.62, hy - hry)} ${pt(CX + hrx, hy - hry * 0.55)} ${pt(CX + hrx, hy + hry * 0.02)} C${pt(CX + hrx, hy + hry * 0.62)} ${pt(CX + hrx * jaw, hy + hry)} ${pt(CX, hy + hry)} C${pt(CX - hrx * jaw, hy + hry)} ${pt(CX - hrx, hy + hry * 0.62)} ${pt(CX - hrx, hy + hry * 0.02)} C${pt(CX - hrx, hy - hry * 0.55)} ${pt(CX - hrx * 0.62, hy - hry)} ${pt(CX, hy - hry)}Z`;
  }
  if (sp.head === 'octopus') hp = octoHead(hy, hrx, hry);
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

  hk('headMarks', { inHead });
  // --- eyes ---
  let { ey, ex, erx, ery } = out;
  if (sp.eyeDY) ey += hry * sp.eyeDY;
  if (sp.eyeX) ex = hrx * sp.eyeX;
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
    const hp = id === 'hippo' ? 1.25 : id === 'capybara' ? 1.38 : 1, sy = hy + hry * (big ? (lm ? 0.5 : 0.52) : 0.36), srx = hrx * (big ? (lm ? 0.36 : 0.5) : 0.3) * hp, sry = hry * (big ? (lm ? 0.28 : 0.3) : 0.2) * hp;
    const sc = id === 'hippo' ? '#F2DDF4' : lm ? L(c(sp.belly), 0.3) : muz === 'horse' ? L(c(sp.nose), 0.45) : c(sp.nose);
    d.add(shape(d, 'ellipse', { cx: CX, cy: sy, rx: srx, ry: sry }, sc, { sw: 2.5, grad: { hl: 0.35 } }), gloss(CX - srx * 0.35, sy - sry * 0.45, srx * 0.35, sry * 0.2, 0.6));
    for (const side of [-1, 1]) d.add(flat('ellipse', { cx: CX + side * srx * 0.38, cy: sy - (big ? sry * 0.28 : 0), rx: srx * 0.12, ry: sry * 0.2, fill: D(sc, 0.5) }));
    if (big) d.add(M(CX, sy + sry * 0.22, m * 0.85, { wide: 1.3 }));
    else d.add(M(CX, sy + sry + 5, m * 0.9));
  }
  if (muz === 'koala') { const ny = hy + hry * 0.3; d.add(shape(d, 'ellipse', { cx: CX, cy: ny, rx: hrx * 0.17, ry: hry * 0.25 }, c(sp.nose), { sw: 2 }), gloss(CX - hrx * 0.06, ny - hry * 0.12, hrx * 0.06, hry * 0.07, 0.6)); d.add(M(CX, ny + hry * 0.27, m * 0.75)); }
  if (muz === 'none') d.add(M(CX, hy + hry * (sp.head === 'frog' ? 0.28 : sp.mouthY || 0.4), m * 1.15, { wide: 1.7 }));
  hk('muzzle', { m, M, E: out });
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
  hk('headFront', { E: out });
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
  const hand = sp.hand && HANDS[sp.hand];
  if (hand) { const o = hand(d, sp, x, y, r, col, kind, side, G); if (o !== null) return o; }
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
  if (sp.headK) { hrx *= sp.headK[0]; hry *= sp.headK[1]; }
  if (sp.headUp) hy -= sp.headUp * (adult ? 1.1 : 1);
  if (sp.P) Object.assign(P, adult ? sp.P.adult || {} : sp.P.young || {});
  const G = { stage, H: P.H, hy, hrx, hry, c, es: adult ? 0.95 : 1.02 };
  const { y0, sw, yw, ww, yh, hw, ybot } = P;
  const X = { d, id, sp, G, c, stage, adult, baby: false, Y, Gx, P, ground, hy, hrx, hry, main, belly, limbs, ...P, hy };
  const hk = (layer, more = {}) => { const fn = HOOKS[id] && HOOKS[id][layer]; if (fn) fn({ ...X, ...more }); };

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
  hk('back');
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
    default: hk('tail', { tx, ty, k });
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
  if (sp.body === 'octopus') hk('legs', { footY });
  else if (whale) {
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
      const fx = foot[0] + side * 6 * (sp.footK || 1), frx = (adult ? 34 : 22) * (sp.footK || 1), fry = (adult ? 17 : 13) * (sp.footK ? 1.12 : 1);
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
  hk('torso', { inT, tc, torso });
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
  hk('neck');
  // ---- head ----
  const face = adult
    ? { eyes: 'brave', brows: true, mouth: 'grin', fang: !!sp.fang }
    : { eyes: Y.eyes, mouth: Y.mouth, hood: Y.acc === 'hoodie' ? c(Y.col) : null };
  // keep the head path for clipped bands
  G.headPath = sp.head === 'hamster'
    ? `M${pt(CX, hy - hry)} C${pt(CX + hrx * 0.7, hy - hry)} ${pt(CX + hrx, hy - hry * 0.4)} ${pt(CX + hrx, hy + hry * 0.15)} C${pt(CX + hrx, hy + hry * 0.75)} ${pt(CX + hrx * 0.6, hy + hry)} ${pt(CX, hy + hry)} C${pt(CX - hrx * 0.6, hy + hry)} ${pt(CX - hrx, hy + hry * 0.75)} ${pt(CX - hrx, hy + hry * 0.15)} C${pt(CX - hrx, hy - hry * 0.4)} ${pt(CX - hrx * 0.7, hy - hry)} ${pt(CX, hy - hry)}Z`
    : `M${pt(CX, hy - hry)} C${pt(CX + hrx * 0.62, hy - hry)} ${pt(CX + hrx, hy - hry * 0.55)} ${pt(CX + hrx, hy + hry * 0.02)} C${pt(CX + hrx, hy + hry * 0.62)} ${pt(CX + hrx * 0.62, hy + hry)} ${pt(CX, hy + hry)} C${pt(CX - hrx * 0.62, hy + hry)} ${pt(CX - hrx, hy + hry * 0.62)} ${pt(CX - hrx, hy + hry * 0.02)} C${pt(CX - hrx, hy - hry * 0.55)} ${pt(CX - hrx * 0.62, hy - hry)} ${pt(CX, hy - hry)}Z`;
  if (sp.head === 'octopus') G.headPath = octoHead(hy, hrx, hry);
  if (whale && !sp.noSpout) { // spout
    const s = adult ? 1.5 : 1;
    d.add(shape(d, 'path', { d: `M${pt(CX - 6, hy - hry + 6)} Q${pt(CX - 4, hy - hry - 30 * s)} ${pt(CX - 30 * s, hy - hry - 40 * s)} Q${pt(CX - 8, hy - hry - 48 * s)} ${pt(CX, hy - hry - 36 * s)} Q${pt(CX + 8, hy - hry - 48 * s)} ${pt(CX + 30 * s, hy - hry - 40 * s)} Q${pt(CX + 4, hy - hry - 30 * s)} ${pt(CX + 6, hy - hry + 6)}Z` }, '#8FD6FF'));
  }
  const E = head(d, id, sp, G, face);
  if (!adult && ['shades', 'cap', 'phones', 'bandana', 'sweatband'].includes(Y.acc)) d.add(headGear(d, Y.acc, G, E, c(Y.col), { heart: Y.heartShades }));
  if (adult && Gx.gear && Gx.gear !== 'bell') d.add(headGear(d, Gx.gear, G, E, Gx.gear === 'headband' ? c(Gx.hb) : Gx.helm || '#C9CEDB', { emblem: true }));
  hk('top', { E });
  if (adult && sp.marks === 'cow') { // bigger horns for the grown bull... drawn over the head edge
    for (const side of [-1, 1]) { const hx = CX + side * hrx * 0.5, hyy = hy - hry * 0.8; d.add(shape(d, 'path', { d: `M${pt(hx - side * 10, hyy + 8)} Q${pt(hx + side * 10, hyy - hry * 0.55)} ${pt(hx + side * hrx * 0.5, hyy - hry * 0.6)} Q${pt(hx + side * hrx * 0.3, hyy - hry * 0.25)} ${pt(hx + side * 14, hyy + 10)}Z` }, '#F6E7C4')); }
  }
  return d.svg();
}

// ======================= batch "a": species, looks, hooks =======================
export const IDS_A = ['ladybug', 'crab', 'horse', 'hedgehog', 'sloth', 'otter', 'kangaroo', 'hippo', 'raccoon', 'wolf', 'bee', 'giraffe', 'zebra', 'dolphin', 'octopus'];

export const SPECIES = {
  ladybug: { main: '#F2564E', belly: '#FFE6D8', iris: '#3A2030', ears: 'none', muzzle: 'none', tail: 'none', limbs: '#4A4060', dark: '#3A3450', mouthY: 0.4 },
  crab: { main: '#F37A5C', belly: '#FFD8C6', iris: '#3A1E1E', ears: 'none', muzzle: 'none', tail: 'none', headK: [1.14, 0.9], bodyK: 1.08, hand: 'claw', mouthY: 0.36 },
  horse: { main: '#C98B5B', belly: '#F4DCC2', ear: '#C98B5B', inner: '#F2B8A8', iris: '#3A2418', nose: '#8A5A44', ears: 'horse', muzzle: 'horse', tail: 'rainbow', rainbow: ['#5E3624', '#74462F', '#5E3624'], hoof: '#5A3A2A', blaze: '#FFF4E8' },
  hedgehog: { main: '#F2D3AE', belly: '#FFF3E2', ear: '#E9BE92', inner: '#FFC4C4', iris: '#2E1E18', nose: '#3A2420', ears: 'none', earR: 0.2, earA: 0.95, muzzle: 'snout', tail: 'none', spikes: '#8E6248' },
  sloth: { main: '#B39C84', belly: '#E9DCC6', iris: '#2A1E18', nose: '#3A2A22', ears: 'none', muzzle: 'sloth', tail: 'none', face: '#F3E8D6', patch: '#6E5644', hand: 'sloth', tuft: true, paws: '#8E7A66' },
  otter: { main: '#9C6A45', belly: '#F1DDC4', ear: '#9C6A45', inner: '#E8C6A6', iris: '#2A1A12', nose: '#3A2420', ears: 'round', earR: 0.17, earA: 1.1, muzzle: 'snout', cheeks: true, whiskers: true, tail: 'otter', paws: '#7A4E32' },
  kangaroo: { main: '#D79A5C', belly: '#F8E3C6', ear: '#D79A5C', inner: '#F5C2B0', iris: '#2E1A10', nose: '#4A2C2A', ears: 'kangaroo', muzzle: 'snout', tail: 'kangaroo', footK: 1.4, hand: 'glove', pouch: true },
  hippo: { main: '#B9A4D4', belly: '#E4D8F0', ear: '#B9A4D4', inner: '#F4B6C8', iris: '#2E2440', nose: '#E2CBEB', ears: 'round', earR: 0.17, earA: 0.62, muzzle: 'cow', headK: [1.08, 0.96], bodyK: 1.1 },
  raccoon: { main: '#A9AABB', belly: '#F4F4F8', ear: '#A9AABB', inner: '#F4F4F8', iris: '#241C2C', nose: '#2E2A3A', ears: 'pointy', muzzle: 'snout', tail: 'raccoon', bandit: '#55516A', paws: '#55516A', fang: true },
  wolf: { main: '#8E9BBB', belly: '#F3F5FA', ear: '#8E9BBB', inner: '#F2D2DE', iris: '#C98A2A', nose: '#2E2A3A', ears: 'pointy', muzzle: 'snout', cheeks: true, tail: 'fox', fang: true },
  bee: { main: '#FFD24A', belly: '#FFE79A', iris: '#2E1A10', ears: 'none', muzzle: 'none', tail: 'none', limbs: '#3A3450', stripe: '#3A3450' },
  giraffe: { main: '#F6CB6A', belly: '#FFF0CC', ear: '#F6CB6A', inner: '#F7B79A', iris: '#2E1E14', nose: '#C08850', ears: 'giraffe', muzzle: 'horse', tail: 'lion', mane: '#A0602E', hoof: '#8A5A3A', spot: '#D08A44', headUp: 52 },
  zebra: { main: '#FBFBFD', belly: '#FFFFFF', ear: '#FBFBFD', inner: '#F7C0CC', iris: '#241C2C', nose: '#4A4660', ears: 'horse', muzzle: 'horse', tail: 'lion', mane: '#2E2A3A', hoof: '#3A3450', stripe: '#3A3450' },
  dolphin: { main: '#7DB3E0', belly: '#F2F8FF', iris: '#1E2A44', ears: 'none', muzzle: 'dolphin', tail: 'none', body: 'whale', noSpout: true, lid: '#7DB3E0', fin: '#6AA0D0', mouthY: 0.5 },
  octopus: { main: '#F28DB9', belly: '#FFD6E8', iris: '#3A1A30', ears: 'none', muzzle: 'none', tail: 'none', head: 'octopus', body: 'octopus', spot: '#E06A9E', hand: 'tentacle', mouthY: 0.42 },
};

const YOUNG = {
  ladybug: { eyes: 'shades', mouth: 'grin', acc: 'shades', col: '#E0457B', pose: 'wave', heartShades: true },
  crab: { eyes: 'wink', mouth: 'grin', acc: 'cap', col: '#FFB43D', pose: 'thumbs' },
  horse: { eyes: 'half', mouth: 'smirk', acc: 'bandana', col: '#4FA8F0', pose: 'thumbs' },
  hedgehog: { eyes: 'wink', mouth: 'grin', acc: 'phones', col: '#3FB5A8', pose: 'hip' },
  sloth: { eyes: 'shades', mouth: 'smirk', acc: 'shades', col: '#2A2440', pose: 'wave' },
  otter: { eyes: 'wink', mouth: 'grin', acc: 'neckband', col: '#4FA8F0', pose: 'thumbs' },
  kangaroo: { eyes: 'half', mouth: 'grin', acc: 'sweatband', col: '#F2585E', pose: 'thumbs' },
  hippo: { eyes: 'wink', mouth: 'grin', acc: 'cap', col: '#FF7B8C', pose: 'wave' },
  raccoon: { eyes: 'half', mouth: 'smirk', acc: 'hoodie', col: '#E8434B', pose: 'hip' },
  wolf: { eyes: 'half', mouth: 'smirk', acc: 'scarf', col: '#F2585E', pose: 'hip' },
  bee: { eyes: 'wink', mouth: 'grin', acc: 'bandana', col: '#FF7B8C', pose: 'wave' },
  giraffe: { eyes: 'wink', mouth: 'grin', acc: 'neckband', col: '#7C6CF0', pose: 'wave' },
  zebra: { eyes: 'half', mouth: 'smirk', acc: 'cap', col: '#F2585E', pose: 'thumbs' },
  dolphin: { eyes: 'wink', mouth: 'grin', acc: 'phones', col: '#FFB43D', pose: 'wave' },
  octopus: { eyes: 'shades', mouth: 'grin', acc: 'shades', col: '#7C6CF0', pose: 'wave' },
};
const GROWN = {
  ladybug: { pose: 'flex', belt: '#3A3450', bands: '#3A3450', emblem: 'heart' },
  crab: { pose: 'flex', belt: '#2E86DE', bands: '#FFC93C', emblem: 'star', gear: 'headband', hb: '#2E86DE' },
  horse: { pose: 'hips', cape: '#2E3A6E', plate: '#C9CEDB', emblem: 'star', bands: '#2E3A6E' },
  hedgehog: { pose: 'flex', cape: '#E8434B', belt: '#2E3A6E', bands: '#E8434B', emblem: 'bolt' },
  sloth: { pose: 'one', cape: '#2FA36B', belt: '#7A4A1E', bands: '#2FA36B', emblem: 'leaf', gear: 'headband', hb: '#E8434B' },
  otter: { pose: 'flex', cape: '#2E86DE', belt: '#F5B52A', bands: '#2E86DE', emblem: 'wave', gear: 'goggles' },
  kangaroo: { pose: 'flex', cape: '#7A4FD0', belt: '#E8434B', emblem: 'star' },
  hippo: { pose: 'hips', cape: '#3FB5A8', plate: '#E9B640', emblem: 'heart', bands: '#3FB5A8' },
  raccoon: { pose: 'hips', cape: '#3A3450', plate: '#C9CEDB', emblem: 'bolt', bands: '#E8434B' },
  wolf: { pose: 'flex', cape: '#4A3A8A', belt: '#2E3A6E', bands: '#4A3A8A', emblem: 'moon' },
  bee: { pose: 'hips', belt: '#3A3450', bands: '#FFC93C', gear: 'crown', emblem: 'star' },
  giraffe: { pose: 'one', cape: '#E8434B', plate: '#C9D2E6', emblem: 'star', bands: '#E8434B' },
  zebra: { pose: 'flex', belt: '#E8434B', bands: '#E8434B', emblem: 'bolt', gear: 'headband', hb: '#E8434B' },
  dolphin: { pose: 'flex', cape: '#7A4FD0', belt: '#F5B52A', bands: '#F5B52A', emblem: 'wave' },
  octopus: { pose: 'flex', cape: '#2E86DE', plate: '#E9B640', emblem: 'star', bands: '#FFC93C' },
};
export const describeA = (id) => ({ young: YOUNG[id], grown: GROWN[id] });

// ---------- shared bits ----------
function octoHead(hy, hrx, hry) {
  return `M${pt(CX - hrx, hy + hry * 0.15)} C${pt(CX - hrx * 1.06, hy - hry * 0.9)} ${pt(CX - hrx * 0.78, hy - hry * 1.78)} ${pt(CX, hy - hry * 1.78)} C${pt(CX + hrx * 0.78, hy - hry * 1.78)} ${pt(CX + hrx * 1.06, hy - hry * 0.9)} ${pt(CX + hrx, hy + hry * 0.15)} C${pt(CX + hrx, hy + hry * 0.75)} ${pt(CX + hrx * 0.6, hy + hry)} ${pt(CX, hy + hry)} C${pt(CX - hrx * 0.6, hy + hry)} ${pt(CX - hrx, hy + hry * 0.75)} ${pt(CX - hrx, hy + hry * 0.15)}Z`;
}
const dots = (d, list, col) => list.map(([x, y, r]) => flat('circle', { cx: x, cy: y, r, fill: d.rg(col, { hl: 0.2, sh: 0.15 }) })).join('');
/** a rounded giraffe patch */
function patch(d, x, y, r, col, seed = 0) {
  const P = [];
  for (let i = 0; i < 6; i++) { const t = (i / 6) * Math.PI * 2 + seed; const k = 0.8 + 0.25 * Math.abs(Math.sin(seed * 3 + i * 1.7)); P.push([x + Math.cos(t) * r * k, y + Math.sin(t) * r * k * 0.85]); }
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let p = `M${pt(...mid(P[5], P[0]))}`;
  for (let i = 0; i < 6; i++) p += ` Q${pt(...P[i])} ${pt(...mid(P[i], P[(i + 1) % 6]))}`;
  return flat('path', { d: p + 'Z', fill: d.rg(col, { hl: 0.18, sh: 0.15 }) });
}
/** a ring of spikes (hedgehog): a zig-zag fan around (cx,cy) from angle a0 to a1 */
function spikeFan(d, cx, cy, rx, ry, a0, a1, n, len, col) {
  const P = [];
  for (let i = 0; i <= n * 2; i++) { const t = a0 + ((a1 - a0) * i) / (n * 2); const k = i % 2 ? 1 + len : 1; P.push([cx + Math.cos(t) * rx * k, cy + Math.sin(t) * ry * k]); }
  return shape(d, 'path', { d: `M${pt(cx, cy)} L${P.map((q) => pt(...q)).join(' L')}Z` }, col, { grad: { cx: 0.5, cy: 0.35 } });
}
function antennae(X, col, ball) {
  const { d, hy, hrx, hry } = X;
  for (const side of [-1, 1]) {
    const b = [CX + side * hrx * 0.26, hy - hry * 0.9], t = [CX + side * hrx * 0.66, hy - hry * 1.62];
    d.add(line(`M${pt(...b)} Q${pt(CX + side * hrx * 0.16, hy - hry * 1.45)} ${pt(...t)}`, D(col, 0.2), X.baby ? 7 : 5.5), shape(d, 'circle', { cx: t[0], cy: t[1], r: hrx * (X.baby ? 0.1 : 0.12) }, ball, { sw: 2.5 }), gloss(t[0] - 3, t[1] - 3, 3, 2, 0.8));
  }
}
const horseEars = (X, a = 0.7, len = 1.35, w = 0.24) => { for (const side of [-1, 1]) X.d.add(earPointy(X.d, X.G, X.sp, side, { a, len, w, col: X.main, inner: X.c(X.sp.inner) })); };
function horseMuzzleBaby(X) { // the evolve head() draws its own
  const { d, hy, hrx, hry, c, sp, m } = X;
  const sy = hy + hry * 0.58, srx = hrx * 0.46, sry = hry * 0.27, sc = L(c(sp.nose), 0.45);
  d.add(shape(d, 'ellipse', { cx: CX, cy: sy, rx: srx, ry: sry }, sc, { sw: 2.5, grad: { hl: 0.35 } }), gloss(CX - srx * 0.35, sy - sry * 0.45, srx * 0.35, sry * 0.2, 0.6));
  for (const side of [-1, 1]) d.add(flat('ellipse', { cx: CX + side * srx * 0.38, cy: sy - sry * 0.28, rx: srx * 0.12, ry: sry * 0.2, fill: D(sc, 0.5) }));
  d.add(mouth(d, CX, sy + sry * 0.2, m * 0.85, { wide: 1.3 }));
}
function maneFlow(X) { // horse: flowing mane behind the head (baby; evolve's head() draws its own)
  const { d, hy, hrx, hry, c, sp } = X;
  sp.rainbow.forEach((col, i) => d.add(tube(d, `M${pt(CX + hrx * 0.3, hy - hry * 0.9)} C${pt(CX + hrx * (1.0 + i * 0.06), hy - hry * (0.7 - i * 0.12))} ${pt(CX + hrx * (1.25 + i * 0.05), hy + hry * (0.2 + i * 0.15))} ${pt(CX + hrx * (0.95 + i * 0.08), hy + hry * (0.9 + i * 0.12))}`, hrx * 0.2, c(col), { line: i === 0 })));
}
function forelock(X) {
  const { d, hy, hrx, hry, c, sp } = X;
  sp.rainbow.slice(0, 3).forEach((col, i) => d.add(shape(d, 'path', { d: `M${pt(CX - hrx * (0.2 - i * 0.25), hy - hry * 1.02)} q${f1(-hrx * 0.35)},${f1(hry * 0.1)} ${f1(-hrx * 0.42)},${f1(hry * 0.48)} q${f1(hrx * 0.28)},${f1(-hry * 0.12)} ${f1(hrx * 0.5)},${f1(-hry * 0.46)}Z` }, c(col), { sw: 2.5 })));
}
const cheeksBaby = (X) => X.inHead(flat('ellipse', { cx: CX, cy: X.hy + X.hry * 0.8, rx: X.hrx * 0.9, ry: X.hry * 0.55, fill: X.d.rg(X.belly, { hl: 0.4, sh: 0.08 }) }));
/** tapered thick tail (otter, kangaroo) from (x,y): length, half-width, tip rise */
function fatTail(d, x, y, len, w, rise, col) {
  const p = `M${pt(x - 8, y - w)} C${pt(x + len * 0.45, y - w * 1.1)} ${pt(x + len * 0.85, y - rise - w * 0.4)} ${pt(x + len, y - rise)} C${pt(x + len * 0.85, y - rise + w * 0.55)} ${pt(x + len * 0.45, y + w)} ${pt(x - 8, y + w)}Z`;
  return shape(d, 'path', { d: p }, col, { grad: { cx: 0.4, cy: 0.3 } });
}
function bushyTail(d, tx, ty, k, col, { tip, rings } = {}) {
  const p = `M${pt(tx - 10, ty)} C${pt(tx + 60 * k, ty + 20)} ${pt(tx + 95 * k, ty - 30 * k)} ${pt(tx + 70 * k, ty - 100 * k)} C${pt(tx + 50 * k, ty - 60 * k)} ${pt(tx + 30 * k, ty - 30 * k)} ${pt(tx - 10, ty - 24)}Z`;
  d.add(shape(d, 'path', { d: p }, col));
  const cl = d.clip(`<path d="${p}"/>`);
  if (tip) d.add(`<g clip-path="${cl}">${flat('circle', { cx: tx + 72 * k, cy: ty - 100 * k, r: 32 * k, fill: d.rg(tip) })}</g>`);
  if (rings) d.add(`<g clip-path="${cl}">${[0, 1, 2, 3].map((i) => line(`M${pt(tx - 20, ty - (14 + i * 26) * k + 18)} L${pt(tx + 120 * k, ty - (30 + i * 26) * k)}`, rings, 13 * k)).join('')}</g>`, `<path d="${p}" fill="none" stroke="${D(col, 0.5)}" stroke-width="3" stroke-linejoin="round"/>`);
}
function tentacle(d, x0, y0, x1, y1, curl, w, col) {
  const p = `M${pt(x0, y0)} C${pt(x0, (y0 + y1) / 2 + 10)} ${pt(x1 - curl * w * 1.2, y1)} ${pt(x1, y1)}`;
  const q = `M${pt(x1 - curl * 2, y1)} q${f1(curl * w * 0.9)},${f1(w * 0.05)} ${f1(curl * w * 0.8)},${f1(-w * 0.75)} q${f1(-curl * w * 0.1)},${f1(-w * 0.45)} ${f1(-curl * w * 0.55)},${f1(-w * 0.2)}`;
  return tube(d, p, w, col) + tube(d, q, w * 0.55, col) + [0.3, 0.5, 0.7].map((t) => { const xx = x0 + (x1 - x0) * t * t, yy = y0 + (y1 - y0) * t; return flat('circle', { cx: xx - curl * w * 0.18, cy: yy + w * 0.1, r: w * 0.13, fill: L(col, 0.45), opacity: 0.9 }); }).join('');
}
function shellHalves(d, cx, cy, rx, ry, spread, col, spot, n = 3) { // ladybug wing-shell behind the body
  for (const side of [-1, 1]) {
    const x = cx + side * rx * 0.55, rot = side * spread;
    const e = ell(x, cy, rx * 0.62, ry, rot);
    d.add(shape(d, 'ellipse', e, col, { grad: { cx: 0.4, cy: 0.3 } }));
    const cl = d.clip(`<ellipse ${Object.entries(e).filter(([, v]) => v !== undefined).map(([k2, v]) => `${k2}="${typeof v === 'number' ? f1(v) : v}"`).join(' ')}/>`);
    const sp2 = [[0.35, -0.45, 0.2], [0.45, 0.15, 0.24], [0.1, 0.55, 0.18], [0.0, -0.05, 0.14]].slice(0, n + 1);
    d.add(`<g clip-path="${cl}">${sp2.map(([a, b, r]) => flat('circle', { cx: x + side * a * rx * 0.62, cy: cy + b * ry, r: r * rx, fill: spot })).join('')}</g>`);
  }
}

// ---------- hands ----------
const HANDS = {
  claw: (d, sp, x, y, r, col, kind, side) => {
    const R = r * 1.3;
    return [
      shape(d, 'ellipse', ell(x + side * R * 0.42, y - R * 0.98, R * 0.36, R * 0.8, side * 22), col),
      shape(d, 'ellipse', ell(x - side * R * 0.4, y - R * 0.82, R * 0.3, R * 0.62, -side * 20), col),
      shape(d, 'ellipse', ell(x, y, R, R * 0.82), col),
      gloss(x - R * 0.35, y - R * 0.35, R * 0.3, R * 0.15, 0.6, -20),
    ].join('');
  },
  sloth: (d, sp, x, y, r, col, kind, side, G) => {
    const base = handShape(d, { ...sp, hand: null }, x, y, r, col, kind, side, G);
    const cc = '#F6ECD8', s = [];
    if (kind === 'open') for (const t of [-1, 0, 1]) s.push(line(`M${pt(x + t * r * 0.55, y - r * 1.1)} q${f1(t * 2)},${f1(-r * 0.45)} ${f1(side * r * 0.25)},${f1(-r * 0.6)}`, cc, 4.5));
    else for (const t of [-1, 0, 1]) s.push(line(`M${pt(x + t * r * 0.5, y + r * 0.7)} q${f1(t * 2)},${f1(r * 0.5)} ${f1(-side * r * 0.3)},${f1(r * 0.75)}`, cc, 4.5));
    return s.map((q) => q.replace('stroke=', `stroke-opacity="1" stroke=`)).join('') + base;
  },
  glove: (d, sp, x, y, r, col, kind, side, G) => {
    if (G.stage !== 'adult') return null;
    const R = r * 1.35, gc = '#E8434B';
    return [
      shape(d, 'ellipse', ell(x, y + R * 0.78, R * 0.66, R * 0.36), '#FFFFFF', { sw: 2.5 }),
      shape(d, 'ellipse', ell(x, y - R * 0.08, R, R * 1.02), gc, { grad: { hl: 0.45 } }),
      shape(d, 'ellipse', ell(x - side * R * 0.72, y + R * 0.12, R * 0.34, R * 0.5, side * 18), gc),
      line(`M${pt(x - R * 0.45, y - R * 0.55)} Q${pt(x, y - R * 0.75)} ${pt(x + R * 0.45, y - R * 0.55)}`, D(gc, 0.35), 2.5, 'opacity="0.6"'),
      gloss(x - R * 0.35, y - R * 0.45, R * 0.28, R * 0.16, 0.75, -25),
    ].join('');
  },
  tentacle: (d, sp, x, y, r, col) => shape(d, 'circle', { cx: x, cy: y, r: r * 0.95 }, col) + [[-0.35, 0.2], [0.3, 0.25], [0, -0.25]].map(([a, b]) => flat('circle', { cx: x + a * r, cy: y + b * r, r: r * 0.2, fill: L(col, 0.45) })).join(''),
};

// ---------- hooks ----------
const HOOKS = {
  ladybug: {
    back: (X) => {
      if (X.baby) shellHalves(X.d, CX, X.top + X.h * 0.52, X.bw * 1.15, X.h * 0.56, 10, X.main, X.c(X.sp.dark));
      else if (X.adult) shellHalves(X.d, CX, X.y0 + 80, X.sw * 1.7, 120, 26, X.main, X.c(X.sp.dark));
      else shellHalves(X.d, CX, X.y0 + 62, X.sw * 1.55, 82, 14, X.main, X.c(X.sp.dark));
    },
    bodyMarks: (X) => X.inBody(dots(X.d, [[CX - X.bw * 0.85, X.top + X.h * 0.38, 13], [CX + X.bw * 0.9, X.top + X.h * 0.5, 11], [CX - X.bw * 0.95, X.top + X.h * 0.72, 9]], X.c(X.sp.dark))),
    torso: (X) => { const r = X.adult ? 12 : 8; X.inT(dots(X.d, [[CX - X.sw * 0.82, X.y0 + 36, r], [CX + X.sw * 0.85, X.y0 + 58, r * 0.9], [CX - X.ww * 0.95, X.yw + 14, r * 0.8], [CX + X.hw * 0.9, X.yh - 4, r * 0.8]], X.c(X.sp.dark))); },
    headMarks: (X) => X.inHead(flat('ellipse', { cx: CX, cy: X.hy - X.hry * 0.98, rx: X.hrx * 1.2, ry: X.hry * 0.46, fill: X.d.rg(X.c(X.sp.dark), { hl: 0.2 }) }) + gloss(CX - X.hrx * 0.4, X.hy - X.hry * 0.78, X.hrx * 0.18, X.hry * 0.05, 0.5, -15)),
    headFront: (X) => { if (X.baby) antennae(X, X.sp.dark, X.sp.dark); },
    top: (X) => antennae(X, X.c(X.sp.dark), X.c(X.sp.dark)),
  },
  crab: {
    back: (X) => {
      const { d, main } = X;
      for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
        let b, k, t, w;
        if (X.baby) { b = [CX + side * X.bw * 0.8, X.top + X.h * (0.45 + i * 0.15)]; k = [CX + side * (X.bw + 34), X.top + X.h * (0.33 + i * 0.16)]; t = [CX + side * (X.bw + 44), X.top + X.h * (0.52 + i * 0.17)]; w = 11; }
        else { const a = X.adult ? 1.35 : 1; b = [CX + side * X.ww * 0.8, X.yw - 24 + i * 20 * a]; k = [CX + side * (X.ww + 40 * a), X.yw - 40 + i * 22 * a]; t = [CX + side * (X.ww + 54 * a), X.yw - 8 + i * 26 * a]; w = 10 * a; }
        d.add(limb(d, b, k, t, w, D(main, 0.08)));
      }
    },
    headBack: (X) => { const { d, hy, hrx, hry, main } = X; for (const side of [-1, 1]) { const t = [CX + side * hrx * 0.5, hy - hry * 1.28]; d.add(tube(d, `M${pt(CX + side * hrx * 0.36, hy - hry * 0.8)} L${pt(...t)}`, X.baby ? 12 : 9, main), shape(d, 'circle', { cx: t[0], cy: t[1], r: X.baby ? 13 : 10 }, main), gloss(t[0] - 3, t[1] - 4, 4, 2.5, 0.8)); } },
    front: (X) => { for (const side of [-1, 1]) X.d.add(HANDS.claw(X.d, X.sp, CX + side * (X.neck * 0.66 + 8), X.top + X.h * 0.5, X.neck * 0.3, X.limbs, 'fist', side)); },
  },
  horse: {
    headBack: (X) => { horseEars(X); if (X.baby) maneFlow(X); },
    headMarks: (X) => { X.inHead(flat('path', { d: `M${pt(CX - X.hrx * 0.1, X.hy - X.hry)} Q${pt(CX, X.hy - X.hry * 0.2)} ${pt(CX - X.hrx * 0.06, X.hy + X.hry * 0.3)} L${pt(CX + X.hrx * 0.06, X.hy + X.hry * 0.3)} Q${pt(CX + X.hrx * 0.02, X.hy - X.hry * 0.2)} ${pt(CX + X.hrx * 0.1, X.hy - X.hry)}Z`, fill: X.sp.blaze, opacity: 0.9 })); if (X.baby) forelock(X); },
    muzzle: (X) => { if (X.baby) horseMuzzleBaby(X); },
    tail: (X) => { if (X.baby) { const x0 = CX + X.bw * 0.75, y0 = X.ground - X.h * 0.12; X.sp.rainbow.forEach((col, i) => X.d.add(tube(X.d, `M${pt(x0, y0 - 4)} C${pt(x0 + 40 + i * 6, y0 - 26 + i * 8)} ${pt(x0 + 64, y0 + 4 + i * 6)} ${pt(x0 + 52 + i * 8, y0 + 34 + i * 4)}`, 12, col, { line: i === 0 }))); } },
  },
  hedgehog: {
    back: (X) => {
      const { d, c, sp } = X, col = c(sp.spikes);
      if (X.baby) { const cy = X.top + X.h * 0.55, rx = X.bw * 1.0, ry = X.h * 0.52; d.add(spikeFan(d, CX, cy, rx, ry, Math.PI * 0.5, Math.PI * 1.5, 7, 0.32, col), spikeFan(d, CX, cy, rx, ry, -Math.PI * 0.5, Math.PI * 0.5, 7, 0.32, col)); }
      else { const cy = (X.y0 + X.yh) / 2, rx = X.sw * (X.adult ? 1.0 : 1.15), ry = (X.yh - X.y0) * 0.55, n = X.adult ? 8 : 7; d.add(spikeFan(d, CX, cy, rx, ry, Math.PI * 0.45, Math.PI * 1.55, n, X.adult ? 0.4 : 0.36, col), spikeFan(d, CX, cy, rx, ry, -Math.PI * 0.55, Math.PI * 0.55, n, X.adult ? 0.4 : 0.36, col)); }
    },
    headBack: (X) => {
      const { d, hy, hrx, hry, c, sp } = X, col = c(sp.spikes);
      d.add(spikeFan(d, CX, hy + hry * 0.1, hrx * 1.0, hry * 1.0, Math.PI * 0.92, Math.PI * 2.08, X.adult ? 11 : 10, X.adult ? 0.5 : 0.4, col));
      d.add(spikeFan(d, CX, hy + hry * 0.1, hrx * 0.95, hry * 0.95, Math.PI * 1.0, Math.PI * 2.0, X.adult ? 10 : 9, X.adult ? 0.36 : 0.3, L(col, 0.12)));
      d.add(ears(d, X.G, { ...sp, ears: 'round' }, false));
    },
    headMarks: (X) => {
      const { hy, hrx, hry, c, sp } = X; const P = [];
      for (let i = 0; i <= 8; i++) P.push(pt(CX - hrx * 1.05 + i * hrx * 0.2625, hy - hry * (i % 2 ? 0.5 : 0.28)));
      X.inHead(flat('path', { d: `M${pt(CX - hrx * 1.1, hy - hry * 1.2)} L${pt(CX - hrx * 1.1, hy - hry * 0.4)} L${P.join(' L')} L${pt(CX + hrx * 1.1, hy - hry * 0.4)} L${pt(CX + hrx * 1.1, hy - hry * 1.2)}Z`, fill: X.d.rg(c(sp.spikes), { hl: 0.25 }) }));
    },
  },
  sloth: {
    headMarks: (X) => {
      const { d, hy, hrx, hry, c, sp } = X;
      X.inHead(flat('ellipse', { cx: CX, cy: hy + hry * 0.18, rx: hrx * 0.8, ry: hry * 0.7, fill: d.rg(c(sp.face), { hl: 0.3, sh: 0.06 }) }));
      for (const side of [-1, 1]) d.add(flat('ellipse', { ...ell(CX + side * hrx * 0.42, hy + hry * 0.14, hrx * 0.3, hry * 0.17, side * 24), fill: d.rg(c(sp.patch), { hl: 0.15 }) }));
    },
    muzzle: (X) => { const { d, hy, hrx, hry, c, sp, m } = X; const ny = hy + hry * 0.34; d.add(shape(d, 'ellipse', { cx: CX, cy: ny, rx: hrx * 0.12, ry: hry * 0.08 }, c(sp.nose), { sw: 2 }), gloss(CX - 3, ny - 2, 3, 1.5, 0.8), X.M(CX, ny + hry * 0.12, m * 0.9)); },
    front: (X) => { for (const side of [-1, 1]) { const x = CX + side * X.neck * 0.66 - side * 4, y = X.top + X.h * 0.52, r = X.neck * 0.25; for (const t of [-1, 0, 1]) X.d.add(line(`M${pt(x + t * r * 0.5, y + r * 0.6)} q${f1(t * 2)},${f1(r * 0.55)} ${f1(-side * r * 0.3)},${f1(r * 0.8)}`, '#F6ECD8', 5)); } },
  },
  otter: {
    headMarks: (X) => { if (X.baby) cheeksBaby(X); },
    tail: (X) => { if (X.baby) X.d.add(fatTail(X.d, CX + X.bw * 0.6, X.ground - 22, 92, 17, 34, X.main)); else X.d.add(fatTail(X.d, X.tx - 6, X.ty + 6, 84 * X.k, 15 * X.k, 34 * X.k, X.main)); },
  },
  kangaroo: {
    headBack: (X) => { for (const side of [-1, 1]) X.d.add(earPointy(X.d, X.G, X.sp, side, { a: 0.45, len: 1.8, w: 0.22, col: X.main, inner: X.c(X.sp.inner) })); },
    tail: (X) => { if (X.baby) X.d.add(fatTail(X.d, CX + X.bw * 0.55, X.ground - 24, 112, 22, -14, X.main)); else X.d.add(fatTail(X.d, X.tx - 6, X.ty + 4, 108 * X.k, 21 * X.k, -(X.ground - 14 - X.ty - 4), X.main)); },
    bodyMarks: (X) => X.d.add(line(`M${pt(CX - X.bw * 0.42, X.top + X.h * 0.64)} Q${pt(CX, X.top + X.h * 0.9)} ${pt(CX + X.bw * 0.42, X.top + X.h * 0.64)}`, D(X.belly, 0.3), 3.5)),
    torso: (X) => { if (!X.adult) X.d.add(line(`M${pt(CX - X.ww * 0.55, X.yh - 34)} Q${pt(CX, X.yh - 8)} ${pt(CX + X.ww * 0.55, X.yh - 34)}`, D(X.belly, 0.3), 3)); },
  },
  hippo: {
    muzzle: (X) => { if (X.baby) for (const side of [-1, 1]) X.d.add(shape(X.d, 'rect', { x: CX + side * X.hrx * 0.22 - 5, y: X.hy + X.hry * 0.76, width: 10, height: 11, rx: 3 }, '#FFFFFF', { sw: 2 })); },
  },
  raccoon: {
    headMarks: (X) => {
      const { d, hy, hrx, hry, c, sp } = X, mc = c(sp.bandit);
      const p = `M${pt(CX - hrx * 1.02, hy - hry * 0.02)} Q${pt(CX - hrx * 0.72, hy - hry * 0.34)} ${pt(CX - hrx * 0.2, hy - hry * 0.14)} Q${pt(CX, hy - hry * 0.04)} ${pt(CX + hrx * 0.2, hy - hry * 0.14)} Q${pt(CX + hrx * 0.72, hy - hry * 0.34)} ${pt(CX + hrx * 1.02, hy - hry * 0.02)} Q${pt(CX + hrx * 0.78, hy + hry * 0.4)} ${pt(CX + hrx * 0.2, hy + hry * 0.26)} Q${pt(CX, hy + hry * 0.34)} ${pt(CX - hrx * 0.2, hy + hry * 0.26)} Q${pt(CX - hrx * 0.78, hy + hry * 0.4)} ${pt(CX - hrx * 1.02, hy - hry * 0.02)}Z`;
      X.inHead(flat('path', { d: p, fill: d.rg(mc, { hl: 0.2 }) }) + flat('ellipse', { cx: CX, cy: hy - hry * 0.62, rx: hrx * 0.08, ry: hry * 0.36, fill: mc }));
      for (const side of [-1, 1]) X.inHead(flat('ellipse', { ...ell(CX + side * hrx * 0.42, hy - hry * 0.36, hrx * 0.2, hry * 0.08, side * 12), fill: c(sp.belly), opacity: 0.95 }));
      if (X.baby) X.inHead(flat('ellipse', { cx: CX, cy: hy + hry * 0.62, rx: hrx * 0.5, ry: hry * 0.32, fill: d.rg(c(sp.belly), { hl: 0.4, sh: 0.06 }) }));
    },
    tail: (X) => { if (X.baby) bushyTail(X.d, CX + X.bw * 0.75, X.ground - X.h * 0.12, 0.8, X.main, { rings: X.c(X.sp.bandit) }); else bushyTail(X.d, X.tx, X.ty, X.k, X.main, { rings: X.c(X.sp.bandit) }); },
  },
  wolf: {
    headMarks: (X) => { if (X.baby) cheeksBaby(X); },
    tail: (X) => { if (X.baby) bushyTail(X.d, CX + X.bw * 0.75, X.ground - X.h * 0.12, 0.8, X.main, { tip: '#FFFFFF' }); },
  },
  bee: {
    back: (X) => {
      const { d } = X; const wing = (x, y, rx, ry, rot) => flat('ellipse', { ...ell(x, y, rx, ry, rot), fill: d.rg('#EAF7FF', { hl: 0.6, sh: 0.05 }), opacity: 0.88, stroke: '#8CC4E8', 'stroke-width': 3 }) + gloss(x - rx * 0.2, y - ry * 0.3, rx * 0.4, ry * 0.15, 0.8, rot);
      for (const side of [-1, 1]) {
        if (X.baby) d.add(wing(CX + side * X.bw * 1.0, X.top + X.h * 0.05, 46, 30, side * -32), wing(CX + side * X.bw * 0.95, X.top + X.h * 0.36, 32, 20, side * 18));
        else { const a = X.adult ? 1.6 : 1; d.add(wing(CX + side * (X.sw + 30 * a), X.y0 + 4 - 10 * a, 50 * a, 30 * a, side * -30), wing(CX + side * (X.sw + 18 * a), X.y0 + 50, 34 * a, 20 * a, side * 20)); }
      }
    },
    bodyMarks: (X) => X.inBody(flat('rect', { x: CX - X.bw * 1.3, y: X.top + X.h * 0.42, width: X.bw * 2.6, height: X.h * 0.12, fill: X.sp.stripe }) + flat('rect', { x: CX - X.bw * 1.3, y: X.top + X.h * 0.68, width: X.bw * 2.6, height: X.h * 0.12, fill: X.sp.stripe })),
    torso: (X) => { const sc = X.c(X.sp.stripe), hh = X.adult ? 18 : 14; X.inT([X.adult ? X.y0 + 70 : X.y0 + 44, X.adult ? X.y0 + 106 : X.y0 + 80].map((y) => flat('rect', { x: CX - X.sw * 1.5, y, width: X.sw * 3, height: hh, fill: sc, opacity: 0.95 })).join('')); },
    headFront: (X) => { if (X.baby) antennae(X, X.sp.stripe, X.sp.stripe); },
    top: (X) => antennae(X, X.c(X.sp.stripe), X.c(X.sp.stripe)),
  },
  giraffe: {
    headBack: (X) => {
      const { d, hy, hrx, hry, c, sp, main } = X;
      for (const side of [-1, 1]) {
        d.add(earPointy(d, X.G, sp, side, { a: 1.25, len: 1.42, w: 0.25, col: main, inner: c(sp.inner) }));
        const t = [CX + side * hrx * 0.4, hy - hry * 1.4];
        d.add(tube(d, `M${pt(CX + side * hrx * 0.3, hy - hry * 0.7)} L${pt(...t)}`, X.baby ? 14 : 11, main), shape(d, 'circle', { cx: t[0], cy: t[1], r: X.baby ? 12 : X.adult ? 11 : 9 }, c(sp.mane)), gloss(t[0] - 3, t[1] - 3, 3, 2, 0.7));
      }
    },
    headMarks: (X) => { X.inHead(patch(X.d, CX - X.hrx * 0.78, X.hy - X.hry * 0.45, X.hrx * 0.16, X.c(X.sp.spot), 1) + patch(X.d, CX + X.hrx * 0.8, X.hy - X.hry * 0.2, X.hrx * 0.13, X.c(X.sp.spot), 2) + patch(X.d, CX + X.hrx * 0.1, X.hy - X.hry * 0.82, X.hrx * 0.12, X.c(X.sp.spot), 3)); },
    muzzle: (X) => { if (X.baby) horseMuzzleBaby(X); },
    back: (X) => { if (!X.baby) HOOKS.giraffe.longNeck(X); },
    neck: (X) => { if (X.baby) HOOKS.giraffe.longNeck(X); },
    longNeck: (X) => {
      const { d, main, c, sp } = X;
      const yA = X.baby ? X.top + 34 : X.y0 + 40, yB = X.hy + X.hry * 0.4, w = X.baby ? 54 : X.adult ? 62 : 44;
      const p = `M${pt(CX - w / 2, yA)} C${pt(CX - w * 0.45, (yA + yB) / 2)} ${pt(CX - w * 0.4, yB + 10)} ${pt(CX - w * 0.4, yB)} L${pt(CX + w * 0.4, yB)} C${pt(CX + w * 0.4, yB + 10)} ${pt(CX + w * 0.45, (yA + yB) / 2)} ${pt(CX + w / 2, yA)}Z`;
      d.add(shape(d, 'path', { d: p }, main, { grad: { cx: 0.35, cy: 0.5, r: 0.8 } }));
      const cl = d.clip(`<path d="${p}"/>`); const n = Math.max(2, Math.round((yA - yB) / 30));
      d.add(`<g clip-path="${cl}">${Array.from({ length: n }, (_, i) => patch(d, CX + (i % 2 ? w * 0.42 : -w * 0.4), yB + 16 + i * ((yA - yB - 10) / n), w * 0.3, c(sp.spot), i + 4)).join('')}</g>`);
    },
    bodyMarks: (X) => X.inBody([[-0.85, 0.32, 0.2], [0.8, 0.42, 0.22], [-0.7, 0.7, 0.16], [0.95, 0.75, 0.15], [0.0, 0.2, 0.14]].map(([a, b, r], i) => patch(X.d, CX + a * X.bw, X.top + b * X.h, r * X.bw, X.c(X.sp.spot), i)).join('')),
    torso: (X) => X.inT([[-0.85, 0.3, 0.32], [0.82, 0.45, 0.3], [-0.75, 0.78, 0.26], [0.9, 0.9, 0.24]].map(([a, b, r], i) => patch(X.d, CX + a * X.sw, X.y0 + b * (X.yh - X.y0), r * X.sw * (X.adult ? 0.8 : 1), X.c(X.sp.spot), i)).join('')),
  },
  zebra: {
    headBack: (X) => {
      const { d, hy, hrx, hry, c, sp } = X; horseEars(X);
      const p = `M${pt(CX - hrx * 0.2, hy - hry * 0.7)} C${pt(CX - hrx * 0.3, hy - hry * 1.3)} ${pt(CX - hrx * 0.05, hy - hry * 1.45)} ${pt(CX + hrx * 0.12, hy - hry * 1.42)} C${pt(CX + hrx * 0.35, hy - hry * 1.35)} ${pt(CX + hrx * 0.3, hy - hry * 1.0)} ${pt(CX + hrx * 0.22, hy - hry * 0.7)}Z`;
      d.add(shape(d, 'path', { d: p }, c(sp.mane)));
      const cl = d.clip(`<path d="${p}"/>`);
      d.add(`<g clip-path="${cl}">${[1.3, 1.12, 0.94].map((k) => line(`M${pt(CX - hrx * 0.4, hy - hry * k)} L${pt(CX + hrx * 0.4, hy - hry * (k + 0.06))}`, '#FFFFFF', 4.5)).join('')}</g>`);
    },
    headMarks: (X) => {
      const { hy, hrx, hry, c, sp } = X, col = c(sp.stripe), m = [];
      for (const dx of [-0.3, -0.1, 0.1, 0.3]) { const x = CX + dx * hrx, y0 = hy - hry, len = hry * (Math.abs(dx) < 0.2 ? 0.5 : 0.4); m.push(`<path d="M${pt(x - 8, y0)} Q${pt(x - 3, y0 + len * 0.7)} ${pt(x, y0 + len)} Q${pt(x + 3, y0 + len * 0.7)} ${pt(x + 8, y0)}Z" fill="${col}"/>`); }
      for (const side of [-1, 1]) for (const dy of [-0.2, 0.08, 0.36]) { const x = CX + side * hrx, y = hy + dy * hry; m.push(`<path d="M${pt(x, y - 9)} Q${pt(x - side * hrx * 0.25, y - 1)} ${pt(x - side * hrx * 0.4, y + 1)} Q${pt(x - side * hrx * 0.25, y + 5)} ${pt(x, y + 9)}Z" fill="${col}"/>`); }
      X.inHead(m.join(''));
      if (X.baby) forelockZ(X);
    },
    muzzle: (X) => { if (X.baby) horseMuzzleBaby(X); },
    bodyMarks: (X) => { const col = X.sp.stripe, m = []; for (const side of [-1, 1]) for (let i = 0; i < 4; i++) { const y = X.top + X.h * (0.26 + i * 0.18), x = CX + side * X.bw * 1.2; m.push(`<path d="M${pt(x, y - 10)} Q${pt(x - side * X.bw * 0.45, y)} ${pt(x - side * X.bw * 0.72, y + 3)} Q${pt(x - side * X.bw * 0.42, y + 8)} ${pt(x, y + 10)}Z" fill="${col}"/>`); } X.inBody(m.join('')); },
    torso: (X) => { const col = X.c(X.sp.stripe), m = [], n = X.adult ? 4 : 4, g = X.adult ? 34 : 28; for (const side of [-1, 1]) for (let i = 0; i < n; i++) { const y = X.y0 + 28 + i * g, x = CX + side * (X.sw + 6), L2 = X.adult ? X.sw * 0.55 : X.sw * 0.75; m.push(`<path d="M${pt(x, y - 10)} Q${pt(x - side * L2 * 0.7, y)} ${pt(x - side * L2, y + 3)} Q${pt(x - side * L2 * 0.65, y + 8)} ${pt(x, y + 10)}Z" fill="${col}"/>`); } X.inT(m.join('')); },
  },
  dolphin: {
    headBack: (X) => { const { d, hy, hrx, hry, c, sp } = X; d.add(shape(d, 'path', { d: `M${pt(CX - hrx * 0.25, hy - hry * 0.75)} Q${pt(CX - hrx * 0.05, hy - hry * 1.5)} ${pt(CX + hrx * 0.5, hy - hry * 1.62)} Q${pt(CX + hrx * 0.28, hy - hry * 1.2)} ${pt(CX + hrx * 0.4, hy - hry * 0.68)}Z` }, c(sp.fin))); },
    headMarks: (X) => X.inHead(flat('ellipse', { cx: CX, cy: X.hy + X.hry * 0.88, rx: X.hrx * 0.85, ry: X.hry * 0.45, fill: X.d.rg(X.belly, { hl: 0.3, sh: 0.06 }) })),
    muzzle: (X) => { const { d, hy, hrx, hry, main, m } = X; const sy = hy + hry * 0.5; d.add(shape(d, 'ellipse', { cx: CX, cy: sy, rx: hrx * 0.36, ry: hry * 0.2 }, main, { sw: 2.5, grad: { cx: 0.4, cy: 0.25, hl: 0.4 } }), gloss(CX - hrx * 0.12, sy - hry * 0.1, hrx * 0.1, hry * 0.04, 0.7), X.M(CX, sy + hry * 0.08, m * 0.9, { wide: 1.4 })); },
    tail: (X) => { if (X.baby) { const { d, main } = X, x0 = CX + X.bw * 0.7, y0 = X.ground - 30; d.add(tube(d, `M${pt(x0 - 10, y0)} C${pt(x0 + 30, y0 + 4)} ${pt(x0 + 46, y0 - 14)} ${pt(x0 + 54, y0 - 40)}`, 24, main)); d.add(shape(d, 'path', { d: `M${pt(x0 + 54, y0 - 36)} C${pt(x0 + 30, y0 - 50)} ${pt(x0 + 24, y0 - 76)} ${pt(x0 + 36, y0 - 82)} C${pt(x0 + 46, y0 - 70)} ${pt(x0 + 54, y0 - 62)} ${pt(x0 + 58, y0 - 52)} C${pt(x0 + 64, y0 - 70)} ${pt(x0 + 78, y0 - 78)} ${pt(x0 + 94, y0 - 74)} C${pt(x0 + 90, y0 - 56)} ${pt(x0 + 76, y0 - 40)} ${pt(x0 + 54, y0 - 36)}Z` }, main)); } },
  },
  octopus: {
    body: (X) => {
      const { d, main, hy, hry, ground } = X;
      d.add(shape(d, 'ellipse', { cx: CX, cy: hy + hry * 0.95, rx: X.hrx * 0.85, ry: 32 }, main, { line: false }));
      for (const i of [-2.5, 2.5, -1.5, 1.5, -0.5, 0.5]) d.add(tentacle(d, CX + i * 26, hy + hry * 0.6, CX + i * 60, ground - 16, Math.sign(i), 30, main));
    },
    legs: (X) => { const { d, main, adult } = X; for (const i of [-1.5, 1.5, -0.5, 0.5]) d.add(tentacle(d, CX + i * (adult ? 22 : 16), X.ybot - 26, CX + i * (adult ? 62 : 44), X.footY - 6, Math.sign(i), adult ? 34 : 25, main)); },
    headMarks: (X) => X.inHead(dots(X.d, [[CX - X.hrx * 0.45, X.hy - X.hry * 1.25, X.hrx * 0.1], [CX + X.hrx * 0.3, X.hy - X.hry * 1.45, X.hrx * 0.07], [CX + X.hrx * 0.62, X.hy - X.hry * 0.95, X.hrx * 0.09], [CX - X.hrx * 0.75, X.hy - X.hry * 0.6, X.hrx * 0.06], [CX + X.hrx * 0.05, X.hy - X.hry * 1.05, X.hrx * 0.05]], X.c(X.sp.spot))),
  },
};
function forelockZ(X) { // zebra baby: dark tuft over the forehead
  const { d, hy, hrx, hry, c, sp } = X;
  d.add(shape(d, 'path', { d: `M${pt(CX - hrx * 0.18, hy - hry * 1.02)} q${f1(-hrx * 0.2)},${f1(hry * 0.12)} ${f1(-hrx * 0.22)},${f1(hry * 0.4)} q${f1(hrx * 0.2)},${f1(-hry * 0.08)} ${f1(hrx * 0.42)},${f1(-hry * 0.38)}Z` }, c(sp.mane), { sw: 2.5 }));
}

// ======================= eggs, foods, toys =======================
export const META_A = {
  ladybug: { food: 'עלה', toy: 'עפיפון', color: '#FFE6E4', spark: '🍀', taps: ['float', 'spin', 'wiggle'], toyMove: 'fly' },
  crab: { food: 'אצות', toy: 'דלי חול', color: '#FFE9DF', spark: '🐚🌊', taps: ['wiggle', 'dance', 'jump'], toyMove: 'toss' },
  horse: { food: 'גזר', toy: 'כדורגל', color: '#F7EBDD', spark: '🌾', taps: ['jump', 'dance', 'flip'], toyMove: 'roll' },
  hedgehog: { food: 'תות', toy: 'מכונית', color: '#F6ECDF', spark: '🍂🍄', taps: ['tumble', 'squish', 'spin'], toyMove: 'ride' },
  sloth: { food: 'היביסקוס', toy: 'כרית', color: '#ECE6DA', spark: '🌿💤', taps: ['float', 'wiggle', 'squish'], toyMove: 'toss' },
  otter: { food: 'צדפה', toy: 'גלגל ים', color: '#E2F1F8', spark: '💧🐚', taps: ['flip', 'spin', 'float'], toyMove: 'ride' },
  kangaroo: { food: 'עשב', toy: 'כפפות אגרוף', color: '#FBEBD9', spark: '⭐', taps: ['jump', 'flip', 'dance'], toyMove: 'toss' },
  hippo: { food: 'אבטיח', toy: 'מזלף', color: '#EFE7F7', spark: '💦', taps: ['squish', 'wiggle', 'dance'], toyMove: 'bubbles' },
  raccoon: { food: 'עוגייה', toy: 'תיבת אוצר', color: '#E9E9F2', spark: '💎', taps: ['tumble', 'spin', 'jump'], toyMove: 'open' },
  wolf: { food: 'נקניקייה', toy: 'גיטרה', color: '#E3E8F5', spark: '🌙⭐', taps: ['jump', 'spin', 'dance'], toyMove: 'notes' },
  bee: { food: 'דבש', toy: 'שרביט קסמים', color: '#FFF5D2', spark: '🌼', taps: ['float', 'wiggle', 'spin'], toyMove: 'stars' },
  giraffe: { food: 'ענף עלים', toy: 'בלון', color: '#FFF2D4', spark: '🌳☀️', taps: ['dance', 'wiggle', 'jump'], toyMove: 'fly' },
  zebra: { food: 'חציר', toy: 'סקייטבורד', color: '#EEEEF5', spark: '⚡', taps: ['jump', 'flip', 'dance'], toyMove: 'ride' },
  dolphin: { food: 'דגיג', toy: 'כדור צבעוני', color: '#E0F0FB', spark: '🌊💧', taps: ['flip', 'jump', 'spin'], toyMove: 'bounce' },
  octopus: { food: 'שרימפס', toy: 'כדורי ג׳אגלינג', color: '#FCE4F0', spark: '🫧', taps: ['wiggle', 'float', 'dance'], toyMove: 'toss' },
};

const sparkle = (x, y, r, op = 0.95) => `<path d="M${pt(x, y - r)} Q${pt(x + r * 0.18, y - r * 0.18)} ${pt(x + r, y)} Q${pt(x + r * 0.18, y + r * 0.18)} ${pt(x, y + r)} Q${pt(x - r * 0.18, y + r * 0.18)} ${pt(x - r, y)} Q${pt(x - r * 0.18, y - r * 0.18)} ${pt(x, y - r)}Z" fill="#fff" opacity="${op}"/>`;
const EGG = 'M200,92 C258,92 286,186 286,226 C286,280 248,312 200,312 C152,312 114,280 114,226 C114,186 142,92 200,92Z';
const eggBase = { messi: '#FFFFFF', capybara: '#B5845A', ladybug: '#F4675E', crab: '#F58C70', horse: '#CF956A', hedgehog: '#F4D9B6', sloth: '#BDA891', otter: '#A8774F', kangaroo: '#DDA36A', hippo: '#C1ADDA', raccoon: '#B2B3C4', wolf: '#99A5C3', bee: '#FFD657', giraffe: '#F7D07A', zebra: '#F8F8FB', dolphin: '#88BEE6', octopus: '#F49BC2' };

export function eggA(id) {
  const sp = SPECIES[id]; const d = new Doc(); const base = eggBase[id]; const s = [];
  const blob = (x, y, rx, ry, col, rot = 0, op = 1) => flat('ellipse', { ...ell(x, y, rx, ry, rot), fill: d.rg(col, { hl: 0.25, sh: 0.15 }), opacity: op });
  const face = (y, sep, col, { mouthY = y + 26, nose, blush = true, mouth: mo = true } = {}) => {
    const f = [];
    for (const side of [-1, 1]) f.push(`<path d="M${200 + side * sep - 10},${y + 3} Q${200 + side * sep},${y - 8} ${200 + side * sep + 10},${y + 3}" stroke="${col}" stroke-width="5" fill="none" stroke-linecap="round"/>`);
    if (blush) for (const side of [-1, 1]) f.push(flat('ellipse', { cx: 200 + side * (sep + 16), cy: y + 16, rx: 11, ry: 6, fill: '#FF7FA0', opacity: 0.5, filter: 'url(#blur3)' }));
    if (nose) f.push(flat('ellipse', { cx: 200, cy: mouthY - 9, rx: 7, ry: 5, fill: nose }));
    if (mo) f.push(`<path d="M190,${mouthY} Q195,${mouthY + 6} 200,${mouthY} Q205,${mouthY + 6} 210,${mouthY}" stroke="${col}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`);
    return f.join('');
  };
  const tri = (x, y, w, hgt, col, rot = 0) => `<path d="M${pt(x - w, y)} Q${pt(x - w * 0.3, y - hgt * 0.7)} ${pt(x, y - hgt)} Q${pt(x + w * 0.3, y - hgt * 0.7)} ${pt(x + w, y)}Z" fill="${d.rg(col, { hl: 0.2 })}" transform="rotate(${rot} ${x} ${y})"/>`;
  const out = []; // things drawn outside the shell clip (on top)
  switch (id) {
    case 'messi': {
      for (const x of [118, 166, 214, 262]) s.push(flat('rect', { x, y: 80, width: 26, height: 240, fill: '#74B9EC' }));
      s.push(`<text x="200" y="250" font-size="64" font-family="Arial Black, Arial, sans-serif" font-weight="900" text-anchor="middle" fill="#1E3A8A" stroke="#FFFFFF" stroke-width="6" paint-order="stroke">10</text>`);
      s.push(face(176, 30, '#1E3A8A', { mouth: false, blush: true }));
      const bx = 262, by = 290, br = 34, pent = (px, py, pr, rot = 0) => { const P = []; for (let i = 0; i < 5; i++) { const t = rot + (i / 5) * Math.PI * 2 - Math.PI / 2; P.push(pt(px + Math.cos(t) * pr, py + Math.sin(t) * pr)); } return `<path d="M${P.join(' L')}Z" fill="#3A3450"/>`; };
      const bcl = d.clip(`<circle cx="${bx}" cy="${by}" r="${br}"/>`);
      out.push(shape(d, 'circle', { cx: bx, cy: by, r: br }, '#FFFFFF', { grad: { hl: 0.2, sh: 0.18 } }), `<g clip-path="${bcl}">${pent(bx, by, br * 0.32)}${[0, 1, 2, 3, 4].map((i) => { const t = (i / 5) * Math.PI * 2 - Math.PI / 2; return pent(bx + Math.cos(t) * br * 0.93, by + Math.sin(t) * br * 0.93, br * 0.27, Math.PI / 5); }).join('')}</g>`, gloss(bx - 12, by - 14, 10, 6, 0.75, -35));
      break;
    }
    case 'capybara':
      s.push(flat('ellipse', { cx: 200, cy: 262, rx: 66, ry: 42, fill: d.rg('#C89A70', { hl: 0.2 }) }), flat('ellipse', { cx: 186, cy: 248, rx: 6, ry: 9, fill: '#5A3A28' }), flat('ellipse', { cx: 214, cy: 248, rx: 6, ry: 9, fill: '#5A3A28' }));
      s.push(face(200, 36, '#4A2E20', { mouth: false }), `<path d="M190,272 Q200,280 210,272" stroke="#4A2E20" stroke-width="3.5" fill="none" stroke-linecap="round"/>`, blob(140, 112, 13, 11, '#8A5E3E'), blob(260, 112, 13, 11, '#8A5E3E'));
      out.push(orangeFruit(d, 214, 84, 22));
      break;
    case 'ladybug':
      s.push(flat('rect', { x: 100, y: 80, width: 200, height: 62, fill: d.rg('#3A3450', { hl: 0.2 }) }), `<path d="M200,142 L200,320" stroke="#3A3450" stroke-width="6"/>`);
      for (const [x, y, r] of [[160, 180, 17], [244, 186, 15], [150, 248, 13], [236, 258, 18], [190, 292, 10], [266, 222, 9]]) s.push(blob(x, y, r, r, '#3A3450'));
      for (const side of [-1, 1]) out.push(`<path d="M${200 + side * 14},96 Q${200 + side * 10},64 ${200 + side * 34},52" stroke="#3A3450" stroke-width="6" fill="none" stroke-linecap="round"/>`, shape(d, 'circle', { cx: 200 + side * 36, cy: 50, r: 9 }, '#3A3450', { sw: 2.5 }));
      break;
    case 'crab':
      for (const side of [-1, 1]) s.push(blob(200 + side * 86, 200, 28, 34, '#E9654A', side * 15), blob(200 + side * 78, 168, 10, 22, '#E9654A', side * 25));
      s.push(face(206, 30, '#7A2A1E'), flat('ellipse', { cx: 200, cy: 292, rx: 70, ry: 26, fill: d.rg('#FFD8C6'), opacity: 0.9 }));
      break;
    case 'horse':
      s.push(`<path d="M150,92 C180,70 240,80 236,128 C226,110 214,104 200,118 C190,104 168,104 160,128 C150,118 146,104 150,92Z" fill="${d.rg('#5E3624')}"/>`, flat('path', { d: 'M196,128 Q200,180 192,214 L208,214 Q200,180 206,128Z', fill: '#FFF4E8', opacity: 0.9 }));
      s.push(face(196, 34, '#4A2A1E', { mouth: false }), shape(d, 'ellipse', { cx: 200, cy: 250, rx: 44, ry: 28 }, '#E2B896', { sw: 2.5 }), flat('ellipse', { cx: 186, cy: 244, rx: 5, ry: 7, fill: '#8A5A44' }), flat('ellipse', { cx: 214, cy: 244, rx: 5, ry: 7, fill: '#8A5A44' }), `<path d="M190,262 Q200,270 210,262" stroke="#4A2A1E" stroke-width="3.5" fill="none" stroke-linecap="round"/>`);
      break;
    case 'hedgehog': {
      const P = []; for (let i = 0; i <= 12; i++) P.push(`${100 + i * 16.7},${i % 2 ? 196 : 176}`);
      s.push(`<path d="M100,80 L300,80 L300,176 L${P.reverse().join(' L')}Z" fill="${d.rg('#8E6248', { hl: 0.25 })}"/>`);
      for (let i = 0; i < 9; i++) s.push(`<path d="M${120 + i * 20},${100 + (i % 2) * 14} l8,40" stroke="#B07C5C" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`);
      s.push(face(222, 32, '#4A2A1E', { mouthY: 254, nose: '#3A2420' }));
      break;
    }
    case 'sloth':
      s.push(flat('ellipse', { cx: 200, cy: 222, rx: 70, ry: 62, fill: d.rg('#F3E8D6', { hl: 0.2 }) }));
      for (const side of [-1, 1]) s.push(blob(200 + side * 30, 214, 24, 13, '#6E5644', side * 24));
      s.push(face(210, 30, '#F3E8D6', { mouth: false, blush: false }), flat('ellipse', { cx: 200, cy: 240, rx: 8, ry: 5.5, fill: '#3A2A22' }), `<path d="M190,252 Q200,260 210,252" stroke="#4A3A30" stroke-width="3.5" fill="none" stroke-linecap="round"/>`, `<path d="M190,96 Q186,70 202,66 Q198,80 212,84 Q206,92 210,98Z" fill="#9E876F"/>`);
      break;
    case 'otter':
      s.push(flat('ellipse', { cx: 200, cy: 278, rx: 86, ry: 62, fill: d.rg('#F1DDC4', { hl: 0.2 }) }), blob(130, 130, 18, 18, '#8A5A38'), blob(270, 130, 18, 18, '#8A5A38'));
      s.push(face(210, 34, '#3A2420', { mouthY: 252, nose: '#3A2420' }));
      for (const side of [-1, 1]) for (const dy of [-4, 6]) s.push(`<path d="M${200 + side * 22},${246 + dy} q${side * 20},-4 ${side * 36},${dy}" stroke="#6A4A30" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.7"/>`);
      break;
    case 'kangaroo':
      s.push(flat('ellipse', { cx: 200, cy: 280, rx: 70, ry: 50, fill: d.rg('#F8E3C6', { hl: 0.2 }) }), `<path d="M150,282 Q200,322 250,282" stroke="#D9A878" stroke-width="5" fill="none" stroke-linecap="round"/>`);
      s.push(face(200, 30, '#4A2C2A', { mouthY: 234, nose: '#4A2C2A' }));
      for (const side of [-1, 1]) out.push(tri(200 + side * 34, 104, 16, 52, '#D79A5C', side * 12), tri(200 + side * 34, 100, 8, 34, '#F5C2B0', side * 12));
      break;
    case 'hippo':
      s.push(flat('ellipse', { cx: 200, cy: 250, rx: 62, ry: 40, fill: d.rg('#E2CBEB', { hl: 0.2 }) }), flat('ellipse', { cx: 180, cy: 238, rx: 7, ry: 10, fill: '#9A7AAE' }), flat('ellipse', { cx: 220, cy: 238, rx: 7, ry: 10, fill: '#9A7AAE' }));
      s.push(face(190, 36, '#3A2A50', { mouthY: 268 }), blob(150, 108, 14, 12, '#A893C4'), blob(250, 108, 14, 12, '#A893C4'));
      break;
    case 'raccoon':
      s.push(`<path d="M110,190 Q150,160 190,184 Q200,190 210,184 Q250,160 290,190 Q270,232 210,222 Q200,226 190,222 Q130,232 110,190Z" fill="${d.rg('#55516A', { hl: 0.2 })}"/>`, flat('ellipse', { cx: 200, cy: 150, rx: 7, ry: 36, fill: '#55516A' }), flat('ellipse', { cx: 200, cy: 262, rx: 44, ry: 30, fill: d.rg('#F4F4F8') }));
      s.push(face(200, 34, '#F4F4F8', { mouth: false, blush: false }), flat('ellipse', { cx: 200, cy: 250, rx: 8, ry: 6, fill: '#2E2A3A' }), `<path d="M190,264 Q200,272 210,264" stroke="#2E2A3A" stroke-width="3.5" fill="none" stroke-linecap="round"/>`);
      break;
    case 'wolf':
      s.push(flat('ellipse', { cx: 200, cy: 290, rx: 82, ry: 66, fill: d.rg('#F3F5FA', { hl: 0.2 }) }), tri(150, 140, 26, 46, '#7C88A8', -16), tri(250, 140, 26, 46, '#7C88A8', 16), tri(150, 136, 13, 26, '#F2D2DE', -16), tri(250, 136, 13, 26, '#F2D2DE', 16));
      s.push(face(212, 32, '#2E2A3A', { mouthY: 252, nose: '#2E2A3A' }));
      break;
    case 'bee':
      for (const y of [150, 214, 278]) s.push(flat('rect', { x: 100, y, width: 200, height: 30, fill: '#3A3450' }));
      for (const side of [-1, 1]) out.push(flat('ellipse', { ...ell(200 + side * 92, 166, 34, 22, side * -30), fill: '#EAF7FF', opacity: 0.9, stroke: '#8CC4E8', 'stroke-width': 3 }));
      break;
    case 'giraffe':
      [[150, 140, 20], [230, 130, 16], [196, 190, 22], [140, 220, 17], [258, 206, 20], [180, 268, 20], [240, 278, 16], [272, 150, 12]].forEach(([x, y, r], i) => s.push(patch(d, x, y, r, '#D08A44', i)));
      for (const side of [-1, 1]) out.push(tube(d, `M${200 + side * 20},104 L${200 + side * 26},68`, 11, '#F6CB6A'), shape(d, 'circle', { cx: 200 + side * 26, cy: 64, r: 10 }, '#A0602E', { sw: 2.5 }));
      break;
    case 'zebra':
      for (const side of [-1, 1]) for (const y of [130, 175, 220, 265, 305]) s.push(`<path d="M${200 + side * 95},${y - 13} Q${200 + side * 45},${y - 2} ${200 + side * 18},${y + 4} Q${200 + side * 48},${y + 10} ${200 + side * 95},${y + 13}Z" fill="#3A3450"/>`);
      out.push(`<path d="M186,98 C182,70 200,58 214,64 C218,76 214,90 214,98Z" fill="#3A3450"/>`);
      break;
    case 'dolphin':
      s.push(flat('ellipse', { cx: 200, cy: 296, rx: 90, ry: 56, fill: d.rg('#F2F8FF', { hl: 0.2 }) }));
      s.push(face(206, 34, '#1E2A44', { mouthY: 242 }));
      out.push(`<path d="M188,96 Q196,58 236,52 Q218,74 222,100Z" fill="${d.rg('#6AA0D0')}" stroke="${D('#6AA0D0', 0.5)}" stroke-width="3" stroke-linejoin="round"/>`);
      break;
    case 'octopus':
      for (const [x, y, r] of [[160, 150, 14], [236, 140, 10], [256, 196, 13], [146, 206, 9], [206, 120, 7]]) s.push(blob(x, y, r, r, '#E06A9E'));
      s.push(face(226, 32, '#7A2350', { mouthY: 256 }));
      for (const x of [140, 180, 220, 260]) s.push(`<path d="M${x},320 q-4,-24 14,-26 q14,0 8,14" stroke="#E87AAC" stroke-width="12" fill="none" stroke-linecap="round"/>`);
      break;
  }
  const clip = d.clip(`<path d="${EGG}"/>`);
  d.add(shadow(200, 312, 80, 12));
  d.add(shape(d, 'path', { d: EGG }, base, { sw: 3.5, grad: { cx: 0.36, cy: 0.3, r: 0.8, hl: 0.4 } }));
  d.add(`<g clip-path="${clip}">${s.join('')}`);
  d.add(`<path d="${EGG}" fill="${d.lg([[0, '#fff', 0.0], [0.6, '#000', 0], [1, '#3a1c3c', 0.22]], { x1: 0.2, y1: 0.1, x2: 0.8, y2: 1 })}"/>`);
  d.add(flat('ellipse', { cx: 236, cy: 270, rx: 60, ry: 40, fill: '#3a1c3c', opacity: 0.08, filter: 'url(#blur10)' }), '</g>');
  d.add(...out);
  d.add(gloss(166, 140, 20, 38, 0.6, 25), flat('ellipse', { cx: 160, cy: 132, rx: 6, ry: 12, fill: '#fff', opacity: 0.85, transform: 'rotate(25 160 132)' }));
  d.add(sparkle(242, 128, 9, 0.9));
  return d.svg();
}

export function foodA(id) {
  const d = new Doc(); const s = [];
  const sh = (tag, a, col, o) => shape(d, tag, a, col, o);
  switch (id) {
    case 'messi': { // alfajor: two cookies, dulce de leche, powdered sugar
      s.push(shadow(200, 300, 110));
      s.push(sh('ellipse', { cx: 200, cy: 248, rx: 112, ry: 40 }, '#C98A4E', { grad: { cx: 0.4, cy: 0.3 } }));
      s.push(sh('ellipse', { cx: 200, cy: 222, rx: 106, ry: 34 }, '#A8622A', { grad: { cx: 0.4, cy: 0.3, hl: 0.4 } }));
      for (const [x, y] of [[110, 226], [140, 238], [180, 244], [220, 244], [262, 238], [292, 226]]) s.push(sh('ellipse', { cx: x, cy: y, rx: 15, ry: 11 }, '#A8622A', { sw: 2 }));
      s.push(sh('ellipse', { cx: 200, cy: 196, rx: 112, ry: 40 }, '#D9A066', { grad: { cx: 0.4, cy: 0.3 } }), sh('path', { d: 'M88,196 C88,170 312,170 312,196 C312,180 88,180 88,196Z' }, '#E2AE74', { line: false }));
      s.push(sh('ellipse', { cx: 200, cy: 180, rx: 108, ry: 34 }, '#E6B27A', { grad: { cx: 0.4, cy: 0.3, hl: 0.45 } }));
      for (let i = 0; i < 46; i++) { const a = (i * 2.39996) % (Math.PI * 2), r = Math.sqrt(i / 46) * 0.92; s.push(flat('circle', { cx: 200 + Math.cos(a) * r * 104, cy: 180 + Math.sin(a) * r * 30, r: 3 + (i % 3), fill: '#FFFFFF', opacity: 0.92 })); }
      s.push(gloss(150, 166, 30, 6, 0.6, -6));
      break;
    }
    case 'capybara': { // corn on the cob
      s.push(shadow(200, 330, 90));
      s.push(sh('path', { d: 'M200,320 C140,300 120,220 150,190 C160,240 180,280 200,300Z' }, '#7CCB52'), sh('path', { d: 'M200,320 C260,300 280,220 250,190 C240,240 220,280 200,300Z' }, '#6AB844'));
      s.push(sh('path', { d: 'M200,60 C250,60 262,140 256,210 C252,260 230,300 200,300 C170,300 148,260 144,210 C138,140 150,60 200,60Z' }, '#FFD24A', { grad: { cx: 0.38, cy: 0.3 } }));
      { const cl = d.clip('<path d="M200,60 C250,60 262,140 256,210 C252,260 230,300 200,300 C170,300 148,260 144,210 C138,140 150,60 200,60Z"/>'); const k = []; for (let r = 0; r < 11; r++) for (let q = -3; q <= 3; q++) k.push(flat('ellipse', { cx: 200 + q * 17 + (r % 2) * 8, cy: 78 + r * 21, rx: 7.5, ry: 9, fill: d.rg('#FFE27A', { hl: 0.5, sh: 0.25 }), stroke: '#E0A92A', 'stroke-width': 1.5 })); s.push(`<g clip-path="${cl}">${k.join('')}</g>`); }
      s.push(sh('path', { d: 'M200,330 C150,320 112,250 128,200 C150,250 172,290 200,300Z' }, '#8FD668'), sh('path', { d: 'M200,330 C250,320 288,250 272,200 C250,250 228,290 200,300Z' }, '#7CCB52'), gloss(172, 120, 8, 34, 0.6, 8));
      break;
    }
    case 'ladybug': // leaf
      s.push(shadow(200, 300, 100), `<path d="M110,300 Q130,280 150,262" stroke="#5A9A3A" stroke-width="9" fill="none" stroke-linecap="round"/>`);
      s.push(sh('path', { d: 'M140,270 C100,190 160,90 300,80 C310,200 240,290 140,270Z' }, '#8FD06A', { grad: { cx: 0.4, cy: 0.35 } }), `<path d="M145,265 Q210,190 290,90" stroke="#5FA840" stroke-width="5" fill="none" stroke-linecap="round"/>`);
      for (const [a, b, c2, e] of [[180, 220, 160, 170], [210, 185, 200, 130], [240, 150, 250, 112], [205, 195, 250, 200], [235, 160, 280, 160]]) s.push(`<path d="M${a},${b} Q${(a + c2) / 2 - 6},${(b + e) / 2} ${c2},${e}" stroke="#6FB84E" stroke-width="3.5" fill="none" stroke-linecap="round"/>`);
      s.push(flat('circle', { cx: 252, cy: 210, r: 10, fill: d.rg('#DDF3FF', { hl: 0.6 }), opacity: 0.9 }), gloss(200, 140, 30, 8, 0.6, -40));
      break;
    case 'crab': // seaweed
      s.push(shadow(200, 330, 90));
      for (const [x, col, h, k] of [[160, '#5FB86A', 230, -1], [210, '#4FA45C', 270, 1], [250, '#6FCC7A', 200, -1]]) {
        const p = `M${x},330 C${x + k * 30},${330 - h * 0.3} ${x - k * 30},${330 - h * 0.6} ${x + k * 10},${330 - h}`;
        s.push(`<path d="${p}" stroke="${D(col, 0.45)}" stroke-width="34" fill="none" stroke-linecap="round"/><path d="${p}" stroke="${col}" stroke-width="27" fill="none" stroke-linecap="round"/><path d="${p}" stroke="${L(col, 0.35)}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.7"/>`);
      }
      for (const [x, y, r] of [[120, 200, 9], [292, 150, 7], [280, 240, 11]]) s.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="#DDF3FF" stroke="#8CC4E8" stroke-width="2.5" opacity="0.9"/>`);
      break;
    case 'horse': // carrot
      s.push(shadow(200, 320, 90));
      for (const [rot, col] of [[-28, '#6FC04A'], [0, '#7CCB52'], [26, '#5FB040']]) s.push(sh('path', { d: 'M200,120 C186,90 190,60 200,40 C210,60 214,90 200,120Z', transform: `rotate(${rot} 200 120)` }, col, { sw: 2.5 }));
      s.push(sh('path', { d: 'M150,130 C170,108 230,108 250,130 C256,180 222,280 204,318 C200,326 196,326 192,316 C176,276 142,180 150,130Z' }, '#FF9A3C', { grad: { cx: 0.35, cy: 0.3 } }));
      for (const [y, side] of [[160, 1], [200, -1], [240, 1], [276, -1]]) s.push(`<path d="M${200 + side * 36},${y} q${-side * 14},4 ${-side * 26},2" stroke="#D96E1E" stroke-width="4" fill="none" stroke-linecap="round"/>`);
      s.push(gloss(175, 150, 9, 30, 0.6, 10));
      break;
    case 'hedgehog': // strawberry
      s.push(shadow(200, 316, 90));
      s.push(sh('path', { d: 'M200,316 C140,290 100,200 120,160 C140,120 180,130 200,140 C220,130 260,120 280,160 C300,200 260,290 200,316Z' }, '#F2525E', { grad: { cx: 0.35, cy: 0.3 } }));
      for (let r = 0; r < 5; r++) for (let c2 = -2; c2 <= 2; c2++) { const x = 200 + c2 * 28 + (r % 2) * 14, y = 172 + r * 26; if (Math.abs(x - 200) < 90 - r * 12) s.push(flat('ellipse', { cx: x, cy: y, rx: 3.5, ry: 5.5, fill: '#FFE27A' })); }
      for (const rot of [-60, -25, 10, 45, 80]) s.push(sh('path', { d: 'M200,140 C188,120 190,104 200,96 C210,104 212,120 200,140Z', transform: `rotate(${rot} 200 140)` }, '#6FC04A', { sw: 2.5 }));
      s.push(sh('rect', { x: 196, y: 96, width: 8, height: 28, rx: 4 }, '#5FA840', { sw: 2 }), gloss(150, 180, 12, 22, 0.6, 20));
      break;
    case 'sloth': { // hibiscus
      s.push(shadow(200, 320, 90), sh('path', { d: 'M196,240 q40,40 90,40 q-30,-50 -90,-40Z' }, '#6FC04A', { sw: 2.5 }), sh('path', { d: 'M204,240 q-40,40 -90,44 q24,-56 90,-44Z' }, '#5FB040', { sw: 2.5 }));
      for (let i = 0; i < 5; i++) { const t = i * 72 - 90; s.push(sh('path', { d: 'M200,190 C170,160 160,100 200,90 C240,100 230,160 200,190Z', transform: `rotate(${t + 90} 200 190)` }, '#FF6F91', { grad: { cx: 0.5, cy: 0.3 } })); }
      s.push(flat('circle', { cx: 200, cy: 190, r: 30, fill: d.rg('#C8365E', { hl: 0.1 }), opacity: 0.85 }));
      s.push(`<path d="M200,190 Q214,150 236,128" stroke="#FFD24A" stroke-width="6" fill="none" stroke-linecap="round"/>`, ...[[236, 128], [244, 138], [228, 122]].map(([x, y]) => flat('circle', { cx: x, cy: y, r: 5, fill: '#FFE066' })), gloss(170, 140, 12, 22, 0.5, -30));
      break;
    }
    case 'otter': // clam with a pearl
      s.push(shadow(200, 300, 110));
      s.push(sh('path', { d: 'M90,230 C90,150 310,150 310,230 C270,250 130,250 90,230Z' }, '#F7C9D6', { grad: { cx: 0.4, cy: 0.3 } }));
      for (const x of [130, 165, 200, 235, 270]) s.push(`<path d="M200,238 L${x},${x === 200 ? 160 : 170 + Math.abs(x - 200) * 0.3}" stroke="#E5A2B6" stroke-width="3" opacity="0.8"/>`);
      s.push(sh('circle', { cx: 200, cy: 236, r: 26 }, '#FFFFFF', { grad: { hl: 0.3, sh: 0.12 }, outline: '#B8A8C8' }), gloss(192, 228, 7, 5, 0.9));
      s.push(sh('path', { d: 'M90,232 C130,252 270,252 310,232 C300,290 100,290 90,232Z' }, '#F3B4C6', { grad: { cx: 0.4, cy: 0.3 } }));
      for (const x of [140, 170, 200, 230, 260]) s.push(`<path d="M200,280 L${x},246" stroke="#DB93A9" stroke-width="3" opacity="0.7"/>`);
      break;
    case 'kangaroo': { // grass tuft with clover flowers
      s.push(shadow(200, 320, 100));
      for (let i = 0; i < 11; i++) { const x = 120 + i * 16, h = 110 + ((i * 37) % 60), k = i % 2 ? 1 : -1; s.push(sh('path', { d: `M${x - 10},320 Q${x + k * 10},${320 - h * 0.6} ${x + k * 20},${320 - h} Q${x + k * 6},${320 - h * 0.5} ${x + 10},320Z` }, i % 2 ? '#7CCB52' : '#6AB844', { sw: 2.5 })); }
      for (const [x, y] of [[150, 200], [250, 186]]) { s.push(`<path d="M${x},${y} L${x + 6},320" stroke="#5FA840" stroke-width="5"/>`); for (let i = 0; i < 8; i++) { const t = (i / 8) * Math.PI * 2; s.push(flat('circle', { cx: x + Math.cos(t) * 10, cy: y + Math.sin(t) * 10, r: 8, fill: d.rg('#FFB8D0') })); } s.push(flat('circle', { cx: x, cy: y, r: 7, fill: '#FFE066' })); }
      break;
    }
    case 'hippo': // watermelon slice
      s.push(shadow(200, 300, 120));
      s.push(sh('path', { d: 'M70,180 L330,180 C330,260 260,300 200,300 C140,300 70,260 70,180Z' }, '#5FB84E', { grad: { cx: 0.4, cy: 0.3 } }));
      s.push(flat('path', { d: 'M84,180 L316,180 C316,250 252,284 200,284 C148,284 84,250 84,180Z', fill: '#F4FBEA' }));
      s.push(sh('path', { d: 'M94,180 L306,180 C306,244 248,274 200,274 C152,274 94,244 94,180Z' }, '#FF5A6E', { line: false, grad: { cx: 0.4, cy: 0.3 } }));
      for (const [x, y] of [[140, 205], [175, 225], [210, 240], [245, 220], [270, 198], [200, 205], [160, 195]]) s.push(flat('ellipse', { ...ell(x, y, 4.5, 7.5, x > 200 ? 20 : -20), fill: '#3A2A30' }));
      s.push(flat('rect', { x: 70, y: 174, width: 260, height: 10, rx: 5, fill: '#FF8A98' }), gloss(140, 186, 30, 4, 0.6));
      break;
    case 'raccoon': // cookie
      s.push(shadow(200, 300, 100));
      s.push(sh('circle', { cx: 200, cy: 200, r: 96 }, '#E6A85E', { grad: { cx: 0.38, cy: 0.32 } }));
      for (const [x, y, r] of [[160, 160, 13], [230, 150, 11], [250, 215, 14], [175, 235, 12], [205, 192, 9], [140, 205, 9], [220, 262, 9]]) s.push(sh('path', { d: `M${x - r},${y} Q${x - r},${y - r} ${x},${y - r} Q${x + r * 1.1},${y - r * 0.9} ${x + r},${y + 2} Q${x + r * 0.6},${y + r} ${x - 2},${y + r * 0.9} Q${x - r * 1.1},${y + r * 0.6} ${x - r},${y}Z` }, '#6A3E24', { sw: 2 }));
      s.push(gloss(160, 140, 30, 10, 0.5, -30));
      break;
    case 'wolf': // sausage on a fork
      s.push(shadow(200, 300, 110));
      s.push(sh('rect', { x: 230, y: 160, width: 120, height: 14, rx: 7, transform: 'rotate(-30 230 167)' }, '#C9CEDB'));
      s.push(sh('path', { d: 'M80,230 C80,190 110,180 140,190 L270,170 C310,165 330,200 310,226 C300,240 280,244 260,240 L130,262 C100,268 80,258 80,230Z' }, '#E4785A', { grad: { cx: 0.4, cy: 0.3 } }));
      for (const x of [140, 190, 240]) s.push(`<path d="M${x},${196 - (x - 140) * 0.12} q10,20 0,44" stroke="#C25A3E" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"/>`);
      s.push(`<path d="M110,214 Q190,200 290,190" stroke="#FFD24A" stroke-width="8" fill="none" stroke-linecap="round"/>`, gloss(160, 196, 40, 7, 0.6, -8));
      break;
    case 'bee': // honey jar
      s.push(shadow(200, 330, 90));
      s.push(sh('path', { d: 'M130,150 L270,150 C300,180 300,300 270,320 L130,320 C100,300 100,180 130,150Z' }, '#FFB52E', { grad: { cx: 0.35, cy: 0.35 } }));
      s.push(sh('rect', { x: 140, y: 210, width: 120, height: 66, rx: 12 }, '#FFF6DA', { sw: 2.5 }), `<path d="M200,262 C182,248 176,236 184,230 C192,224 198,230 200,236 C202,230 208,224 216,230 C224,236 218,248 200,262Z" fill="#FF8FB0"/>`);
      s.push(sh('rect', { x: 120, y: 120, width: 160, height: 40, rx: 12 }, '#F2585E'), `<path d="M140,160 C150,182 160,180 166,162 C176,190 188,186 196,162 C206,186 220,190 230,162 C238,178 250,180 260,160Z" fill="#FFB52E" stroke="${D('#FFB52E', 0.5)}" stroke-width="2.5"/>`);
      s.push(tube(d, 'M240,110 L300,60', 8, '#D9A06A'), shape(d, 'ellipse', ell(306, 54, 16, 20, 40), '#D9A06A'), gloss(150, 230, 8, 40, 0.6));
      break;
    case 'giraffe': // acacia branch
      s.push(shadow(200, 320, 90), `<path d="M110,320 C150,250 200,200 300,110" stroke="#8A6248" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M190,220 C210,200 230,190 250,200" stroke="#8A6248" stroke-width="7" fill="none" stroke-linecap="round"/>`);
      for (const [x, y, n] of [[300, 110, 7], [250, 200, 5], [200, 160, 6], [150, 250, 5]]) for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; s.push(sh('ellipse', ell(x + Math.cos(t) * 26, y + Math.sin(t) * 22, 22, 11, (t * 180) / Math.PI), i % 2 ? '#7CCB52' : '#8FD668', { sw: 2.2 })); }
      break;
    case 'zebra': // hay bale
      s.push(shadow(200, 316, 120));
      s.push(sh('rect', { x: 90, y: 150, width: 220, height: 160, rx: 30 }, '#F2CF6A', { grad: { cx: 0.38, cy: 0.3 } }));
      { const cl = d.clip('<rect x="90" y="150" width="220" height="160" rx="30"/>'); const st = []; for (let i = 0; i < 22; i++) { const x = 98 + (i * 41) % 210, y = 160 + ((i * 53) % 140); st.push(`<path d="M${x},${y} l${(i % 3) * 8 + 14},${(i % 2 ? -1 : 1) * 6}" stroke="#D9A83E" stroke-width="3.5" stroke-linecap="round"/>`); } s.push(`<g clip-path="${cl}">${st.join('')}</g>`); }
      for (const x of [150, 250]) s.push(sh('rect', { x: x - 8, y: 146, width: 16, height: 168, rx: 6 }, '#E2463E', { sw: 2.5 }));
      for (const [x, y, r] of [[96, 140, -30], [300, 146, 30], [200, 140, 0]]) s.push(`<path d="M${x},${y + 14} l${r * 0.5},-28 M${x + 6},${y + 14} l${r * 0.2},-34" stroke="#E8BE4E" stroke-width="5" stroke-linecap="round"/>`);
      s.push(gloss(140, 172, 30, 8, 0.5));
      break;
    case 'dolphin': // a little orange fish
      s.push(shadow(200, 270, 100));
      s.push(sh('path', { d: 'M270,200 L326,160 Q314,200 326,240Z' }, '#FF8A3D'), sh('path', { d: 'M190,156 Q210,124 240,156Z' }, '#FF8A3D'));
      s.push(sh('path', { d: 'M90,200 C110,140 210,136 276,200 C210,264 110,260 90,200Z' }, '#FFB03D', { grad: { cx: 0.35, cy: 0.3 } }));
      s.push(flat('path', { d: 'M170,148 Q186,200 170,252 L196,252 Q212,200 196,148Z', fill: '#FFFFFF', opacity: 0.9 }), flat('path', { d: 'M232,166 Q244,200 232,234 L246,232 Q256,200 246,170Z', fill: '#FFFFFF', opacity: 0.9 }));
      s.push(flat('circle', { cx: 124, cy: 192, r: 11, fill: '#1E2440' }), flat('circle', { cx: 127, cy: 188, r: 4.5, fill: '#fff' }), `<path d="M98,210 Q106,216 114,210" stroke="#A8501E" stroke-width="3" fill="none" stroke-linecap="round"/>`, gloss(150, 168, 30, 7, 0.7, -10));
      break;
    case 'octopus': { // shrimp
      s.push(shadow(200, 300, 100));
      const segs = [[250, 150, 40], [270, 200, 38], [252, 248, 34], [212, 270, 30], [172, 262, 26]];
      s.push(sh('path', { d: 'M150,262 L110,250 L118,290 Z' }, '#FF9A7A'));
      for (const [x, y, r] of segs.slice().reverse()) s.push(sh('circle', { cx: x, cy: y, r }, '#FF8A6E', { grad: { cx: 0.4, cy: 0.3 } }));
      for (const [x, y, r] of segs.slice(1)) s.push(`<path d="M${x - r * 0.7},${y - r * 0.5} Q${x},${y + r * 0.2} ${x + r * 0.7},${y - r * 0.5}" stroke="#FFD0C2" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"/>`);
      s.push(flat('circle', { cx: 236, cy: 140, r: 9, fill: '#1E2440' }), flat('circle', { cx: 238, cy: 137, r: 3.5, fill: '#fff' }), `<path d="M222,130 C180,90 150,90 120,110 M226,124 C200,70 160,60 130,70" stroke="#E8664E" stroke-width="3.5" fill="none" stroke-linecap="round"/>`);
      for (let i = 0; i < 4; i++) s.push(`<path d="M${230 - i * 14},${214 + i * 10} l-14,22" stroke="#E8664E" stroke-width="4" stroke-linecap="round"/>`);
      break;
    }
  }
  d.add(...s);
  return d.svg();
}

export function toyA(id) {
  const d = new Doc(); const s = [];
  const sh = (tag, a, col, o) => shape(d, tag, a, col, o);
  const ballGloss = (x, y, r) => [gloss(x - r * 0.35, y - r * 0.4, r * 0.3, r * 0.18, 0.75, -35), sparkle(x - r * 0.42, y - r * 0.45, r * 0.12)].join('');
  switch (id) {
    case 'capybara': // rubber duck
      s.push(shadow(200, 316, 120));
      s.push(sh('path', { d: 'M90,230 C80,180 120,170 160,190 C200,200 250,190 290,170 C320,160 330,200 312,240 C296,290 250,310 200,310 C140,310 96,280 90,230Z' }, '#FFD43A', { grad: { cx: 0.35, cy: 0.3 } }));
      s.push(sh('path', { d: 'M180,230 C190,200 230,196 260,214 C240,250 200,256 180,230Z' }, '#F5BE22', { sw: 2.5 }));
      s.push(sh('circle', { cx: 140, cy: 140, r: 64 }, '#FFD43A', { grad: { cx: 0.36, cy: 0.28 } }));
      s.push(sh('path', { d: 'M84,146 C60,140 46,156 56,168 C70,180 96,172 104,162Z' }, '#FF8A2A'), flat('circle', { cx: 132, cy: 124, r: 11, fill: '#2E1E14' }), flat('circle', { cx: 135, cy: 120, r: 4.5, fill: '#fff' }), flat('ellipse', { cx: 156, cy: 152, rx: 12, ry: 7, fill: '#FF8FA0', opacity: 0.6 }));
      s.push(gloss(116, 104, 18, 10, 0.7, -30), gloss(150, 210, 40, 8, 0.5, -10));
      for (const [x, y, r] of [[300, 120, 12], [330, 90, 8], [276, 84, 6]]) s.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="#DDF3FF" stroke="#8CC4E8" stroke-width="2.5" opacity="0.9"/>`);
      break;
    case 'ladybug': // kite
      s.push(`<path d="M200,300 C180,320 220,340 196,370" stroke="#9A8AB0" stroke-width="3" fill="none"/>`);
      for (const [x, y] of [[196, 318], [206, 344]]) s.push(sh('path', { d: `M${x},${y} l-14,-8 l0,16Z` }, '#FF7B8C', { sw: 2 }), sh('path', { d: `M${x},${y} l14,-8 l0,16Z` }, '#FFD24A', { sw: 2 }));
      s.push(sh('path', { d: 'M200,60 L290,170 L200,300 L110,170Z' }, '#FF6B6B', { grad: { cx: 0.4, cy: 0.3 } }));
      s.push(flat('path', { d: 'M200,60 L290,170 L200,170Z', fill: '#FFD24A', opacity: 0.95 }), flat('path', { d: 'M110,170 L200,170 L200,300Z', fill: '#4FA8F0', opacity: 0.95 }));
      s.push(`<path d="M200,60 L200,300 M110,170 L290,170" stroke="#8A4A5A" stroke-width="4"/>`, `<path d="M200,60 L290,170 L200,300 L110,170Z" fill="none" stroke="${D('#FF6B6B', 0.5)}" stroke-width="3.5" stroke-linejoin="round"/>`, gloss(170, 130, 14, 26, 0.5, 40));
      break;
    case 'crab': // sand bucket + spade
      s.push(shadow(200, 320, 110));
      s.push(tube(d, 'M260,250 L320,110', 9, '#FFD24A'), sh('path', { d: 'M312,120 C300,90 320,60 344,70 C356,92 342,118 312,120Z' }, '#FFD24A'));
      s.push(`<path d="M120,170 C120,90 280,90 280,170" fill="none" stroke="${D('#5AA9F0', 0.4)}" stroke-width="12"/><path d="M120,170 C120,90 280,90 280,170" fill="none" stroke="#5AA9F0" stroke-width="7"/>`);
      s.push(sh('path', { d: 'M110,170 L290,170 L270,310 C270,318 130,318 130,310Z' }, '#FF7B8C', { grad: { cx: 0.35, cy: 0.35 } }), sh('ellipse', { cx: 200, cy: 170, rx: 92, ry: 20 }, '#FF9AAA'), flat('ellipse', { cx: 200, cy: 172, rx: 80, ry: 13, fill: d.rg('#F2CF8A') }));
      s.push(`<path d="M200,262 l8,-16 l8,16 l-8,16Z" fill="#FFE066" stroke="#C9A030" stroke-width="2"/>`, sh('path', { d: 'M160,240 c-10,-14 6,-24 12,-12 c6,-12 22,-2 12,12 l-12,12Z' }, '#FFFFFF', { sw: 2 }), gloss(140, 210, 8, 30, 0.6));
      break;
    case 'messi':
    case 'horse': { // football (soccer ball)
      s.push(shadow(200, 300, 90), sh('circle', { cx: 200, cy: 200, r: 95 }, '#FFFFFF', { grad: { hl: 0.2, sh: 0.15 } }));
      const pent = (x, y, r, rot = 0) => { const P = []; for (let i = 0; i < 5; i++) { const t = rot + (i / 5) * Math.PI * 2 - Math.PI / 2; P.push(pt(x + Math.cos(t) * r, y + Math.sin(t) * r)); } return `<path d="M${P.join(' L')}Z" fill="#3A3450"/>`; };
      const cl = d.clip('<circle cx="200" cy="200" r="95"/>');
      s.push(`<g clip-path="${cl}">${pent(200, 200, 30)}${[0, 1, 2, 3, 4].map((i) => { const t = (i / 5) * Math.PI * 2 - Math.PI / 2; return pent(200 + Math.cos(t) * 88, 200 + Math.sin(t) * 88, 26, Math.PI / 5); }).join('')}${[0, 1, 2, 3, 4].map((i) => { const t = (i / 5) * Math.PI * 2 - Math.PI / 2; return `<path d="M${pt(200 + Math.cos(t) * 30, 200 + Math.sin(t) * 30)} L${pt(200 + Math.cos(t) * 64, 200 + Math.sin(t) * 64)}" stroke="#3A3450" stroke-width="3"/>`; }).join('')}</g>`, ballGloss(200, 200, 95));
      break;
    }
    case 'hedgehog': // toy car
      s.push(shadow(200, 300, 120));
      s.push(sh('path', { d: 'M80,250 L80,210 C80,190 100,184 120,182 L150,140 C160,126 240,126 254,140 L284,182 C310,186 324,196 324,214 L324,250Z' }, '#4FA8F0', { grad: { cx: 0.35, cy: 0.3 } }));
      s.push(sh('path', { d: 'M162,150 L196,150 L196,182 L140,182Z' }, '#DDF3FF', { sw: 2.5 }), sh('path', { d: 'M208,150 L244,150 L266,182 L208,182Z' }, '#DDF3FF', { sw: 2.5 }));
      s.push(sh('circle', { cx: 304, cy: 214, r: 9 }, '#FFE066', { sw: 2 }), sh('rect', { x: 74, y: 206, width: 14, height: 12, rx: 4 }, '#FF6B6B', { sw: 2 }));
      for (const x of [130, 270]) s.push(sh('circle', { cx: x, cy: 254, r: 32 }, '#3A3450'), sh('circle', { cx: x, cy: 254, r: 14 }, '#C9CEDB', { sw: 2 }));
      s.push(star(200, 214, 14, '#FFE066', '#C9A030'), gloss(150, 160, 20, 6, 0.7, -20));
      break;
    case 'sloth': // pillow
      s.push(shadow(200, 300, 120));
      s.push(sh('path', { d: 'M90,120 Q200,140 310,120 Q290,200 310,280 Q200,260 90,280 Q110,200 90,120Z' }, '#B9A8F0', { grad: { cx: 0.38, cy: 0.3, hl: 0.4 } }));
      for (const [x, y] of [[90, 120], [310, 120], [90, 280], [310, 280]]) s.push(sh('circle', { cx: x, cy: y, r: 10 }, '#9A86E0', { sw: 2 }));
      s.push(`<path d="M168,200 q8,-10 16,0 M216,200 q8,-10 16,0" stroke="#5A4A8A" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M190,224 q10,8 20,0" stroke="#5A4A8A" stroke-width="3.5" fill="none" stroke-linecap="round"/>`);
      s.push(flat('ellipse', { cx: 156, cy: 220, rx: 12, ry: 7, fill: '#FF8FB0', opacity: 0.6 }), flat('ellipse', { cx: 244, cy: 220, rx: 12, ry: 7, fill: '#FF8FB0', opacity: 0.6 }), `<path d="M250,150 l6,-14 M262,156 l12,-8" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`, gloss(140, 150, 30, 10, 0.5, -10));
      break;
    case 'otter': { // swim ring
      s.push(shadow(200, 300, 120));
      const cl = d.clip('<path d="M200,90 a110,110 0 1,1 -0.1,0Z M200,150 a50,50 0 1,0 0.1,0Z" clip-rule="evenodd"/>');
      s.push(`<path d="M200,90 a110,110 0 1,1 -0.1,0Z M200,150 a50,50 0 1,0 0.1,0Z" fill="${d.rg('#FF6B6B', { cx: 0.35, cy: 0.3 })}" fill-rule="evenodd" stroke="${D('#FF6B6B', 0.5)}" stroke-width="3"/>`);
      s.push(`<g clip-path="${cl}">${[0, 1, 2, 3].map((i) => { const a = (i / 4) * Math.PI * 2 + 0.4; return `<path d="M200,200 L${pt(200 + Math.cos(a) * 130, 200 + Math.sin(a) * 130)} L${pt(200 + Math.cos(a + 0.55) * 130, 200 + Math.sin(a + 0.55) * 130)}Z" fill="#FFFFFF"/>`; }).join('')}</g>`);
      s.push(`<path d="M200,90 a110,110 0 1,1 -0.1,0Z M200,150 a50,50 0 1,0 0.1,0Z" fill="none" stroke="${D('#FF6B6B', 0.5)}" stroke-width="3"/>`, gloss(140, 130, 26, 10, 0.7, -40));
      break;
    }
    case 'kangaroo': // boxing gloves
      s.push(shadow(200, 320, 120));
      for (const [x, rot, col] of [[150, -12, '#E8434B'], [250, 12, '#F2585E']]) {
        s.push(`<g transform="rotate(${rot} ${x} 200)">`, sh('rect', { x: x - 40, y: 240, width: 80, height: 50, rx: 14 }, '#FFFFFF', { sw: 3 }), sh('path', { d: `M${x - 56},180 C${x - 60},110 ${x + 60},100 ${x + 56},170 C${x + 54},220 ${x + 40},248 ${x},248 C${x - 40},248 ${x - 54},220 ${x - 56},180Z` }, col, { grad: { cx: 0.38, cy: 0.3, hl: 0.4 } }), sh('ellipse', ell(x - 50, 196, 18, 30, -10), col), gloss(x - 20, 140, 16, 9, 0.7, -25), '</g>');
      }
      s.push(`<path d="M150,290 C160,320 240,320 250,290" stroke="#FFE066" stroke-width="5" fill="none" stroke-linecap="round"/>`);
      break;
    case 'hippo': // watering can
      s.push(shadow(200, 316, 120));
      s.push(tube(d, 'M260,230 L330,150', 18, '#5AC8B8'), sh('ellipse', ell(334, 146, 18, 10, -48), '#5AC8B8'));
      s.push(`<path d="M120,180 C110,110 200,90 220,150" fill="none" stroke="${D('#5AC8B8', 0.45)}" stroke-width="16"/><path d="M120,180 C110,110 200,90 220,150" fill="none" stroke="#5AC8B8" stroke-width="10"/>`);
      s.push(sh('path', { d: 'M100,170 L270,170 L262,300 C262,312 108,312 108,300Z' }, '#7EDCCB', { grad: { cx: 0.35, cy: 0.35 } }));
      s.push(sh('ellipse', { cx: 185, cy: 170, rx: 86, ry: 16 }, '#9AE8DA'), `<path d="M150,240 C140,226 150,214 160,224 C170,214 180,226 170,240 L160,250Z" fill="#FF8FB0"/>`);
      for (const [x, y] of [[344, 170], [356, 196], [340, 206]]) s.push(`<path d="M${x},${y - 10} Q${x + 7},${y} ${x},${y + 6} Q${x - 7},${y} ${x},${y - 10}Z" fill="#7FC4F0"/>`);
      s.push(gloss(130, 210, 8, 30, 0.6));
      break;
    case 'raccoon': // treasure chest
      s.push(shadow(200, 316, 120));
      s.push(sh('rect', { x: 90, y: 190, width: 220, height: 120, rx: 12 }, '#B8743E', { grad: { cx: 0.35, cy: 0.3 } }));
      s.push(sh('path', { d: 'M90,190 C90,120 310,120 310,190Z' }, '#C98450', { grad: { cx: 0.35, cy: 0.3 } }));
      for (const x of [120, 280]) s.push(sh('rect', { x: x - 10, y: 140, width: 20, height: 170, rx: 4 }, '#FFC93C', { sw: 2.5 }));
      s.push(sh('rect', { x: 86, y: 184, width: 228, height: 16, rx: 6 }, '#FFC93C', { sw: 2.5 }), sh('rect', { x: 182, y: 192, width: 36, height: 40, rx: 8 }, '#FFD54A', { sw: 2.5 }), flat('circle', { cx: 200, cy: 208, r: 5, fill: '#6A3E24' }), flat('rect', { x: 198, y: 208, width: 4, height: 12, fill: '#6A3E24' }));
      for (const [x, y, c2] of [[150, 128, '#5AC8F0'], [250, 124, '#FF6B9A'], [200, 112, '#7CD08C']]) s.push(sh('path', { d: `M${x},${y - 16} l14,12 l-14,18 l-14,-18Z` }, c2, { sw: 2.5 }), sparkle(x + 16, y - 16, 7));
      s.push(gloss(130, 230, 8, 30, 0.5));
      break;
    case 'wolf': // guitar
      s.push(shadow(200, 330, 100));
      s.push(`<g transform="rotate(28 200 200)">`, sh('rect', { x: 186, y: 30, width: 28, height: 150, rx: 6 }, '#8A5A34'), sh('rect', { x: 178, y: 14, width: 44, height: 36, rx: 10 }, '#6A3E24'));
      for (const y of [22, 34, 44]) s.push(flat('circle', { cx: 176, cy: y, r: 4, fill: '#FFD54A' }), flat('circle', { cx: 224, cy: y, r: 4, fill: '#FFD54A' }));
      s.push(sh('path', { d: 'M200,150 C250,150 262,190 246,214 C280,236 282,320 200,320 C118,320 120,236 154,214 C138,190 150,150 200,150Z' }, '#5AA9F0', { grad: { cx: 0.38, cy: 0.3 } }));
      s.push(sh('circle', { cx: 200, cy: 236, r: 22 }, '#2E3A6E', { sw: 2.5 }), sh('rect', { x: 176, y: 276, width: 48, height: 12, rx: 4 }, '#2E3A6E', { sw: 2 }));
      for (const x of [192, 200, 208]) s.push(`<path d="M${x},40 L${x},282" stroke="#F4F4F8" stroke-width="1.8"/>`);
      s.push(star(240, 286, 11, '#FFE066', '#C9A030'), gloss(170, 190, 10, 24, 0.5), '</g>');
      break;
    case 'bee': // magic wand
      s.push(shadow(170, 330, 70));
      s.push(tube(d, 'M120,330 L230,150', 14, '#C78BF5'));
      for (const t of [0.25, 0.5, 0.75]) s.push(flat('circle', { cx: 120 + 110 * t, cy: 330 - 180 * t, r: 5, fill: '#FFF', opacity: 0.8 }));
      s.push(star(244, 128, 70, d.rg('#FFE066', { hl: 0.45 }), '#C9A030'), star(244, 128, 30, '#FFF6C0'));
      s.push(sparkle(320, 70, 14), sparkle(310, 200, 10), sparkle(170, 70, 11), flat('circle', { cx: 222, cy: 112, r: 6, fill: '#fff', opacity: 0.85 }));
      break;
    case 'giraffe': // balloon (yellow with a heart)
      s.push(`<path d="M200,262 C190,290 214,310 200,340 C192,356 206,366 200,380" stroke="#9A8AB0" stroke-width="3" fill="none" stroke-linecap="round"/>`);
      s.push(sh('path', { d: 'M200,60 C265,60 290,115 290,160 C290,215 240,258 200,262 C160,258 110,215 110,160 C110,115 135,60 200,60Z' }, '#5AC8F0', { grad: { cx: 0.36, cy: 0.3 } }));
      s.push(sh('path', { d: 'M190,262 L210,262 L216,276 L184,276Z' }, '#3AA8D8', { sw: 2.5 }), heart(205, 165, 26, '#FFFFFF'), gloss(160, 110, 18, 30, 0.75, 25), flat('ellipse', { cx: 152, cy: 104, rx: 6, ry: 14, fill: '#fff', opacity: 0.9, transform: 'rotate(25 152 104)' }));
      break;
    case 'zebra': // skateboard
      s.push(shadow(200, 290, 140));
      s.push(sh('path', { d: 'M60,210 C50,186 64,176 90,180 L310,180 C336,176 350,186 340,210 C334,226 320,230 300,228 L100,228 C80,230 66,226 60,210Z' }, '#FF7B8C', { grad: { cx: 0.38, cy: 0.3 } }));
      { const cl = d.clip('<path d="M60,210 C50,186 64,176 90,180 L310,180 C336,176 350,186 340,210 C334,226 320,230 300,228 L100,228 C80,230 66,226 60,210Z"/>'); s.push(`<g clip-path="${cl}">${[130, 175, 220, 265].map((x) => `<path d="M${x},176 l-22,56 l14,0 l22,-56Z" fill="#3A3450" opacity="0.9"/>`).join('')}</g>`); }
      for (const x of [110, 290]) s.push(sh('rect', { x: x - 26, y: 226, width: 52, height: 12, rx: 4 }, '#C9CEDB', { sw: 2.5 }), sh('circle', { cx: x - 18, cy: 254, r: 18 }, '#FFE066'), sh('circle', { cx: x + 18, cy: 254, r: 18 }, '#FFE066'));
      s.push(gloss(150, 190, 60, 5, 0.6), star(200, 204, 12, '#FFE066', '#C9A030'));
      break;
    case 'dolphin': { // colourful ball with stars
      s.push(shadow(200, 300, 90));
      const cols = ['#FF6B6B', '#FFD24A', '#6FD08C', '#5AA9F0', '#C78BF5'];
      const cl = d.clip('<circle cx="200" cy="200" r="95"/>');
      s.push(`<g clip-path="${cl}">${cols.map((c2, i) => `<rect x="80" y="${100 + i * 40}" width="240" height="40" fill="${c2}"/>`).join('')}<circle cx="200" cy="200" r="95" fill="${d.lg([[0, '#fff', 0.3], [0.5, '#fff', 0], [1, '#3a1c3c', 0.3]], { x1: 0.2, y1: 0.1, x2: 0.8, y2: 1 })}"/></g>`);
      s.push(flat('circle', { cx: 200, cy: 200, r: 95, fill: 'none', stroke: '#6a4a7a', 'stroke-width': 3 }), star(200, 200, 22, '#FFFFFF'), ballGloss(200, 200, 95));
      break;
    }
    case 'octopus': // juggling balls
      s.push(shadow(200, 320, 120));
      for (const [x, y, r, c2] of [[130, 250, 60, '#FF6B6B'], [270, 250, 60, '#5AA9F0'], [200, 140, 60, '#FFD24A']]) {
        s.push(sh('circle', { cx: x, cy: y, r }, c2, { grad: { cx: 0.35, cy: 0.3 } }));
        const cl = d.clip(`<circle cx="${x}" cy="${y}" r="${r}"/>`);
        s.push(`<g clip-path="${cl}"><path d="M${x - r},${y + 10} Q${x},${y - 20} ${x + r},${y + 10}" stroke="#FFFFFF" stroke-width="10" fill="none" opacity="0.9"/></g>`, ballGloss(x, y, r));
      }
      break;
  }
  d.add(...s);
  return d.svg();
}

// ======================= batch d: capybara =======================
export const IDS_D = ['capybara'];
/** a little orange (yuzu) with a leaf */
function orangeFruit(d, x, y, r) {
  return [
    shape(d, 'circle', { cx: x, cy: y, r }, '#FF9A2A', { sw: 2.5, grad: { cx: 0.36, cy: 0.3, hl: 0.4 } }),
    ...[[-0.35, -0.1], [0.2, 0.25], [0.4, -0.2], [-0.1, 0.45]].map(([a, b]) => flat('circle', { cx: x + a * r, cy: y + b * r, r: r * 0.05, fill: '#E07A1A', opacity: 0.6 })),
    flat('ellipse', { cx: x, cy: y - r * 0.92, rx: r * 0.12, ry: r * 0.08, fill: '#6A8A2A' }),
    shape(d, 'path', { d: `M${pt(x + r * 0.05, y - r * 0.9)} C${pt(x + r * 0.3, y - r * 1.5)} ${pt(x + r * 0.9, y - r * 1.4)} ${pt(x + r * 1.05, y - r * 1.15)} C${pt(x + r * 0.7, y - r * 0.85)} ${pt(x + r * 0.3, y - r * 0.85)} ${pt(x + r * 0.05, y - r * 0.9)}Z` }, '#6FC04A', { sw: 2 }),
    gloss(x - r * 0.35, y - r * 0.4, r * 0.25, r * 0.15, 0.75, -30),
  ].join('');
}
SPECIES.capybara = { main: '#B5845A', belly: '#D8B48E', ear: '#8E5E3C', inner: '#6A4430', iris: '#2A1A10', nose: '#C39066', ears: 'round', earR: 0.15, earA: 0.8, muzzle: 'cow', tail: 'none', headK: [1.12, 0.92], bodyK: 1.06, paws: '#8A5E3E' };
YOUNG.capybara = { eyes: 'shades', mouth: 'smirk', acc: 'shades', col: '#2A2440', pose: 'thumbs' };
GROWN.capybara = { pose: 'flex', cape: '#FF8A2A', belt: '#2E3A6E', bands: '#FF8A2A', emblem: 'star' };
HOOKS.capybara = {
  // the signature orange, sat on the head at every stage
  headFront: (X) => { const r = X.baby ? 22 : X.adult ? 15 : 17; X.d.add(orangeFruit(X.d, CX + X.hrx * 0.18, X.hy - X.hry - r * 0.55, r)); },
};
META_A.capybara = { food: 'תירס', toy: 'ברווז גומי', color: '#F3E6D6', spark: '🍊♨️', taps: ['float', 'squish', 'wiggle'], toyMove: 'bubbles' };

// ======================= batch e: messi (a cartoon footballer, drawn with batch c's people builders) =======================
export const IDS_E = ['messi'];
const PEOPLE = (() => {
  // ---- copied from more-c.mjs (lines 9-511: helpers, drawHead, ctx, drawBaby, drawStanding); more-c only exports drawC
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
  if (ch.P && ch.P[stage]) Object.assign(P, ch.P[stage]); // per-character build (more-a addition)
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

  // ---------------- messi: a cute cartoon footballer (light-blue / white striped 10 shirt, brown hair, short beard when grown)
  const SKY = '#74B9EC', NAVY = '#1E3A8A';
  const ball = (d, x, y, r) => {
    const pent = (px, py, pr, rot = 0) => { const P = []; for (let i = 0; i < 5; i++) { const t = rot + (i / 5) * Math.PI * 2 - Math.PI / 2; P.push(pt(px + Math.cos(t) * pr, py + Math.sin(t) * pr)); } return `<path d="M${P.join(' L')}Z" fill="#3A3450"/>`; };
    const cl = d.clip(`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}"/>`);
    const ring = [0, 1, 2, 3, 4].map((i) => { const t = (i / 5) * Math.PI * 2 - Math.PI / 2; return pent(x + Math.cos(t) * r * 0.93, y + Math.sin(t) * r * 0.93, r * 0.27, Math.PI / 5) + line(`M${pt(x + Math.cos(t) * r * 0.32, y + Math.sin(t) * r * 0.32)} L${pt(x + Math.cos(t) * r * 0.68, y + Math.sin(t) * r * 0.68)}`, '#3A3450', Math.max(1.5, r * 0.035)); }).join('');
    return shape(d, 'circle', { cx: x, cy: y, r }, '#FFFFFF', { grad: { hl: 0.2, sh: 0.18 } }) + `<g clip-path="${cl}">${pent(x, y, r * 0.32)}${ring}</g>` + gloss(x - r * 0.35, y - r * 0.42, r * 0.3, r * 0.17, 0.75, -35);
  };
  const ten = (x, y, size) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${f1(size)}" font-family="Arial Black, Arial, sans-serif" font-weight="900" text-anchor="middle" fill="${NAVY}" stroke="#FFFFFF" stroke-width="${f1(size * 0.08)}" paint-order="stroke">10</text>`;
  const stripes = (x0, x1, y0, y1, w) => { const s = []; for (let x = CX - w * 2.5; x > x0 - w; x -= w * 2) s.push(x); for (let x = CX + w * 1.5; x < x1 + w; x += w * 2) s.push(x); s.push(CX - w * 0.5); return s.map((x) => flat('rect', { x: f1(x), y: f1(y0), width: f1(w), height: f1(y1 - y0), fill: SKY })).join(''); };
  const trophy = (d, x, y, k) => { // gold cup held up at its foot (x,y)
    const g = '#FFCE3A';
    return [
      glow(d, x, y - 70 * k, 70 * k, '#FFF2A8', 0.7),
      shape(d, 'rect', { x: x - 24 * k, y: y - 8 * k, width: 48 * k, height: 20 * k, rx: 5 * k }, '#2FA36B', { sw: 2.5 }),
      shape(d, 'path', { d: `M${pt(x - 14 * k, y - 8 * k)} Q${pt(x - 18 * k, y - 40 * k)} ${pt(x - 8 * k, y - 52 * k)} L${pt(x + 8 * k, y - 52 * k)} Q${pt(x + 18 * k, y - 40 * k)} ${pt(x + 14 * k, y - 8 * k)}Z` }, g, { sw: 2.5 }),
      ...[-1, 1].map((s) => tube(d, `M${pt(x + s * 28 * k, y - 100 * k)} q${f1(s * 26 * k)},${f1(6 * k)} ${f1(s * 12 * k)},${f1(34 * k)} q${f1(-s * 8 * k)},${f1(10 * k)} ${f1(-s * 22 * k)},${f1(8 * k)}`, 8 * k, g)),
      shape(d, 'path', { d: `M${pt(x - 40 * k, y - 112 * k)} L${pt(x + 40 * k, y - 112 * k)} Q${pt(x + 38 * k, y - 62 * k)} ${pt(x, y - 52 * k)} Q${pt(x - 38 * k, y - 62 * k)} ${pt(x - 40 * k, y - 112 * k)}Z` }, g, { grad: { cx: 0.35, cy: 0.3, hl: 0.5 } }),
      shape(d, 'ellipse', { cx: x, cy: y - 112 * k, rx: 40 * k, ry: 9 * k }, L(g, 0.25), { sw: 2.5 }),
      star(x, y - 84 * k, 12 * k, '#FFF3A8', '#C9921E', 2),
      gloss(x - 22 * k, y - 96 * k, 6 * k, 14 * k, 0.8, 10),
      sparkle(x + 46 * k, y - 120 * k, 12 * k), sparkle(x - 50 * k, y - 80 * k, 9 * k),
    ].join('');
  };
  const CH = {
    messi: {
      skin: '#F2C29A', hair: '#6B4226', iris: '#5A3A22', top: '#FFFFFF', pants: NAVY, shoes: '#FFB43D', hairStyle: 'swoop',
      P: { adult: { sw: 90, ww: 58, hw: 60, arm: 36, leg: 44, footX: 56, hipX: 32 } },
      torso(X) {
        const { d } = X;
        if (X.baby) {
          X.inBody(stripes(CX - 120, CX + 120, X.top - 10, X.ground + 10, 18) + flat('rect', { x: CX - 120, y: X.ground - 54, width: 240, height: 70, fill: d.rg(NAVY) }));
          d.add(ten(CX, X.top + 84, 40));
          d.add(shape(d, 'path', { d: `M${pt(CX - 26, X.top + 4)} Q${pt(CX, X.top + 22)} ${pt(CX + 26, X.top + 4)}` }, NAVY, { sw: 3 }).replace(/fill="[^"]*"/, 'fill="none"'));
          return;
        }
        const { y0, yw, sw, adult } = X;
        X.inT(stripes(CX - 140, CX + 140, y0 - 20, 400, adult ? 22 : 15));
        d.add(ten(CX, y0 + (adult ? 82 : 62), adult ? 50 : 36));
        d.add(line(`M${pt(CX - sw * 0.5, y0 - 6)} Q${pt(CX, y0 + (adult ? 22 : 16))} ${pt(CX + sw * 0.5, y0 - 6)}`, NAVY, adult ? 6 : 4.5));
        void yw;
      },
      lower(X) { // shorts, bare knees, socks, gold boots; the teen rests one foot on a ball
        const { d, c, ground, adult, young } = X; const P = X;
        const footY = ground - 10;
        const legs = [];
        for (const side of [-1, 1]) {
          const onBall = young && side === 1;
          const hip = [CX + side * P.hipX, X.yh - 14];
          const foot = onBall ? [CX + 58, footY - 52] : [CX + side * P.footX, footY - 8];
          const knee = onBall ? [CX + 52, (hip[1] + foot[1]) / 2 - 8] : [(hip[0] + foot[0]) / 2 + side * (adult ? 10 : 3), (hip[1] + foot[1]) / 2];
          legs.push({ side, hip, foot, knee, onBall, fy: onBall ? footY - 52 : footY });
        }
        if (young) d.add(ball(d, CX + 64, ground - 26, 30));
        for (const { side, hip, foot, knee, fy } of legs) {
          d.add(tube(d, `M${pt(...hip)} L${pt(...knee)} L${pt(...foot)}`, P.leg, X.skin));
          const sk = [knee[0] + (foot[0] - knee[0]) * 0.25, knee[1] + (foot[1] - knee[1]) * 0.25];
          d.add(tube(d, `M${pt(...sk)} L${pt(...foot)}`, P.leg + 4, c('#FFFFFF')));
          d.add(tube(d, `M${pt(sk[0] - P.leg * 0.5, sk[1] + 6)} L${pt(sk[0] + P.leg * 0.5, sk[1] + 6)}`, adult ? 8 : 6, c(SKY), { cap: 'butt' }));
          const fx = foot[0] + side * 7, frx = adult ? 32 : 21, fry = adult ? 16 : 12;
          d.add(shape(d, 'ellipse', ell(fx, fy, frx, fry), c(X.ch.shoes)), gloss(fx - frx * 0.3, fy - fry * 0.45, frx * 0.3, fry * 0.18, 0.6));
          d.add(line(`M${pt(fx - frx * 0.2, fy + fry * 0.7)} l0,4 M${pt(fx + frx * 0.2, fy + fry * 0.7)} l0,4`, D(c(X.ch.shoes), 0.4), 3));
          // shorts leg
          d.add(shape(d, 'path', { d: `M${pt(hip[0] - side * P.hipX * 1.05, hip[1] - 24)} L${pt(hip[0] + side * P.leg * 0.9, hip[1] - 24)} L${pt(hip[0] + side * P.leg * 0.95 + (knee[0] - hip[0]) * 0.45, hip[1] + (knee[1] - hip[1]) * 0.55)} L${pt(hip[0] - side * P.leg * 0.55 + (knee[0] - hip[0]) * 0.45, hip[1] + (knee[1] - hip[1]) * 0.6)}Z` }, c(NAVY), { grad: { cx: 0.4, cy: 0.3 } }));
        }
        d.add(shape(d, 'rect', { x: CX - X.hw - 2, y: X.yh - 40, width: (X.hw + 2) * 2, height: 34, rx: 10 }, c(NAVY), { grad: { cx: 0.4, cy: 0.3 } }));
      },
      headFront(X) {
        const { d, hy, hrx, hry } = X;
        if (X.adult) { // short neat beard
          const bc = X.c('#6B4226');
          const p = `M${pt(CX - hrx * 0.96, hy + hry * 0.05)} Q${pt(CX - hrx * 0.95, hy + hry * 0.8)} ${pt(CX - hrx * 0.45, hy + hry * 1.02)} Q${pt(CX, hy + hry * 1.18)} ${pt(CX + hrx * 0.45, hy + hry * 1.02)} Q${pt(CX + hrx * 0.95, hy + hry * 0.8)} ${pt(CX + hrx * 0.96, hy + hry * 0.05)} Q${pt(CX + hrx * 0.82, hy + hry * 0.5)} ${pt(CX + hrx * 0.5, hy + hry * 0.62)} Q${pt(CX + hrx * 0.3, hy + hry * 0.9)} ${pt(CX, hy + hry * 0.92)} Q${pt(CX - hrx * 0.3, hy + hry * 0.9)} ${pt(CX - hrx * 0.5, hy + hry * 0.62)} Q${pt(CX - hrx * 0.82, hy + hry * 0.5)} ${pt(CX - hrx * 0.96, hy + hry * 0.05)}Z`;
          d.add(shape(d, 'path', { d: p }, bc, { sw: 2.4, grad: { hl: 0.25, sh: 0.1 } }));
          const my = hy + hry * 0.47;
          d.add(shape(d, 'path', { d: `M${pt(CX, my)} Q${pt(CX - hrx * 0.18, my - 6)} ${pt(CX - hrx * 0.36, my + 5)} Q${pt(CX - hrx * 0.18, my + 5)} ${pt(CX, my + 3)} Q${pt(CX + hrx * 0.18, my + 5)} ${pt(CX + hrx * 0.36, my + 5)} Q${pt(CX + hrx * 0.18, my - 6)} ${pt(CX, my)}Z` }, bc, { sw: 2 }));
          // redraw the grin over the beard
          d.add(grin(d, CX, hy + hry * 0.6, hrx * 0.12, 1.3));
        }
        if (X.young) { // white sweatband with a sky-blue stripe
          const y = hy - hry * 0.56;
          const p = `M${pt(CX - hrx * 1.05, y + 6)} Q${pt(CX, y - 14)} ${pt(CX + hrx * 1.05, y + 6)} L${pt(CX + hrx * 1.04, y + 22)} Q${pt(CX, y + 2)} ${pt(CX - hrx * 1.04, y + 22)}Z`;
          d.add(shape(d, 'path', { d: p }, '#FFFFFF', { sw: 2.5 }));
          d.add(line(`M${pt(CX - hrx * 1.0, y + 14)} Q${pt(CX, y - 5)} ${pt(CX + hrx * 1.0, y + 14)}`, SKY, 5));
        }
      },
      front(X) { if (X.baby) X.d.add(ball(X.d, CX + X.bw * 1.02, X.ground - 26, 30)); },
      baby: { face: { eyes: 'normal', mouth: 'open' } },
      pet: { R: 'thumbs', L: 'hip', face: { eyes: 'wink', mouth: 'grin' }, forearm: 'skin', sleeve: '#FFFFFF' },
      adult: {
        R: 'flex', L: 'flex', sleeve: 'skin',
        prop(X, side, h, e) { // captain's armband on the upper left arm
          if (side !== -1) return;
          const s0 = [CX - (X.sw - X.arm * 0.35), X.y0 + 18], m = [s0[0] + (e[0] - s0[0]) * 0.55, s0[1] + (e[1] - s0[1]) * 0.55];
          const dx = e[0] - s0[0], dy = e[1] - s0[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
          X.d.add(tube(X.d, `M${pt(m[0] - ux * 9, m[1] - uy * 9)} L${pt(m[0] + ux * 9, m[1] + uy * 9)}`, X.arm + 8, '#FFCE3A', { cap: 'butt' }));
          X.d.add(`<text x="${f1(m[0] - 2)}" y="${f1(m[1] + 7)}" font-size="20" font-family="Arial Black, Arial, sans-serif" font-weight="900" text-anchor="middle" fill="${NAVY}">C</text>`);
        },
        propFront(X, side, h) { if (side === 1) X.d.add(trophy(X.d, h[0], h[1] - 6, 0.72)); },
      },
    },
  };

  return { baby: (id) => drawBaby(id), standing: (id, stage) => drawStanding(id, stage) };
})();
export function drawE(id, kind) {
  if (kind === 'egg') return eggA(id);
  if (kind === 'food') return foodA(id);
  if (kind === 'toy') return toyA(id);
  return kind === 'baby' ? PEOPLE.baby(id) : PEOPLE.standing(id, kind);
}
META_A.messi = { food: 'אלפחורס', toy: 'כדורגל', color: '#E3F1FB', spark: '⚽⭐', taps: ['jump', 'spin', 'dance'], toyMove: 'bounce' };
