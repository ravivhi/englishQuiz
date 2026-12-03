// Parametric chibi animals: baby / pet (young) / adult.
import { Doc, L, D, deepen, shape, flat, ell, gloss, shadow, tube, pt, f1 } from './lib.mjs';

export const CX = 200;
const STAGES = {
  baby: { H: 100, hy: 165, top: 225, ground: 368, bw: 74, neck: 52, es: 1.16, arm: 0.9 },
  pet: { H: 86, hy: 140, top: 198, ground: 370, bw: 80, neck: 50, es: 1.08, arm: 1 },
  adult: { H: 74, hy: 104, top: 150, ground: 372, bw: 80, neck: 48, es: 1.0, arm: 1.05 },
};

// ---------- species ----------
export const SPECIES = {
  dog: { main: '#EDBB7A', belly: '#FFF3DF', ear: '#B9773F', inner: '#F7B7A3', iris: '#6B3F22', nose: '#4A2C2A', ears: 'floppy', muzzle: 'snout', tail: 'dog', tongue: true },
  cat: { main: '#C9C1DE', belly: '#FFFFFF', ear: '#C9C1DE', inner: '#FFB3C7', iris: '#4E8FD0', nose: '#FF8FAA', ears: 'pointy', muzzle: 'cat', tail: 'cat', marks: 'tabby', dark: '#9C91BD', whiskers: true },
  frog: { main: '#86D06A', belly: '#EAF8C8', inner: '#86D06A', iris: '#2E5A1E', ears: 'frog', muzzle: 'none', tail: 'none', head: 'frog', body: 'frog', marks: 'frogspots', dark: '#5DAE4B' },
  panda: { main: '#FAF8F5', belly: '#FFFFFF', ear: '#3D3A4E', inner: '#3D3A4E', iris: '#3A2A20', nose: '#2E2A3A', ears: 'round', earR: 0.3, earA: 0.72, muzzle: 'panda', tail: 'none', marks: 'panda', dark: '#3D3A4E', limbs: '#3D3A4E' },
  monkey: { main: '#B47A4C', belly: '#F4D3AE', ear: '#B47A4C', inner: '#F4D3AE', iris: '#4A2A18', nose: '#6A3A26', ears: 'side', muzzle: 'monkey', tail: 'monkey', tuft: true },
  tiger: { main: '#F8A048', belly: '#FFF4E4', ear: '#F8A048', inner: '#FFF4E4', iris: '#3C7A3A', nose: '#FF8FA0', ears: 'round', earR: 0.26, earA: 0.66, muzzle: 'snout', tail: 'tiger', marks: 'tiger', dark: '#5A3424', whiskers: true },
  lion: { main: '#F5C865', belly: '#FFF2D2', ear: '#F5C865', inner: '#FFD9A8', iris: '#7A4A1E', nose: '#8A4A36', ears: 'round', earR: 0.25, earA: 0.7, muzzle: 'snout', tail: 'lion', marks: 'mane', mane: '#E08A3A' },
  pig: { main: '#F9B8C8', belly: '#FFDCE5', ear: '#F9B8C8', inner: '#F38AA6', iris: '#5A3040', nose: '#F38AA6', ears: 'pig', muzzle: 'pig', tail: 'pig' },
  chick: { main: '#FFD84E', belly: '#FFEE9E', iris: '#3A2A18', ears: 'none', muzzle: 'beak', tail: 'none', body: 'chick', head: 'chick', beak: '#FF9F2E' },
  cow: { main: '#FBF7F1', belly: '#FFFFFF', ear: '#FBF7F1', inner: '#F7B9BE', iris: '#3A2A28', nose: '#F7B9BE', ears: 'cow', muzzle: 'cow', tail: 'cow', marks: 'cow', dark: '#8A5E4A', hoof: '#8A5E4A' },
  koala: { main: '#AEB5C6', belly: '#F4F5F9', ear: '#AEB5C6', inner: '#F4F5F9', iris: '#3A3A4A', nose: '#4A4858', ears: 'koala', muzzle: 'koala', tail: 'none' },
  elephant: { main: '#A9BCDD', belly: '#C8D6EE', ear: '#A9BCDD', inner: '#F8C2CF', iris: '#2E3550', ears: 'elephant', muzzle: 'trunk', tail: 'elephant', nails: '#F4EEE4' },
  hamster: { main: '#F3B56C', belly: '#FFF6EA', ear: '#F3B56C', inner: '#FFB6C4', iris: '#3A2418', nose: '#FF9FB2', ears: 'round', earR: 0.22, earA: 0.78, muzzle: 'hamster', tail: 'none', head: 'hamster', body: 'hamster' },
};

const pear = (cx, top, ground, neck, bw) => {
  const h = ground - top;
  return `M${pt(cx, top)} C${pt(cx - neck * 1.1, top)} ${pt(cx - neck, top + h * 0.12)} ${pt(cx - neck * 1.08, top + h * 0.3)}
  C${pt(cx - bw * 1.12, top + h * 0.55)} ${pt(cx - bw * 1.1, ground + 2)} ${pt(cx - bw * 0.5, ground + 2)}
  L${pt(cx + bw * 0.5, ground + 2)} C${pt(cx + bw * 1.1, ground + 2)} ${pt(cx + bw * 1.12, top + h * 0.55)} ${pt(cx + neck * 1.08, top + h * 0.3)}
  C${pt(cx + neck, top + h * 0.12)} ${pt(cx + neck * 1.1, top)} ${pt(cx, top)}Z`;
};

export function eye(d, x, y, rx, ry, iris) {
  const g = d.lg([[0, '#1a1030'], [0.55, '#2a1c40'], [1, iris]]);
  return [
    flat('ellipse', { cx: x, cy: y, rx, ry, fill: g }),
    flat('ellipse', { cx: x, cy: y + ry * 0.42, rx: rx * 0.62, ry: ry * 0.32, fill: L(iris, 0.35), opacity: 0.55, filter: 'url(#blur3)' }),
    flat('circle', { cx: x + rx * 0.28, cy: y - ry * 0.36, r: rx * 0.44, fill: '#fff' }),
    flat('circle', { cx: x - rx * 0.36, cy: y + ry * 0.38, r: rx * 0.17, fill: '#fff', opacity: 0.95 }),
  ].join('');
}

export function mouth(d, x, y, m, { tongue = true, teeth = false, wide = 1 } = {}) {
  const mw = m * wide;
  const p = `M${pt(x - mw, y)} Q${pt(x - mw * 0.5, y + m * 0.32)} ${pt(x, y)} Q${pt(x + mw * 0.5, y + m * 0.32)} ${pt(x + mw, y)} Q${pt(x + mw * 0.92, y + m * 1.9)} ${pt(x, y + m * 1.9)} Q${pt(x - mw * 0.92, y + m * 1.9)} ${pt(x - mw, y)}Z`;
  const c = d.clip(`<path d="${p}"/>`);
  const s = [`<path d="${p}" fill="#7A2340"/>`, `<g clip-path="${c}">`];
  if (tongue) s.push(flat('ellipse', { cx: x, cy: y + m * 1.62, rx: mw * 0.62, ry: m * 0.55, fill: '#FF8FA6' }), flat('ellipse', { cx: x - mw * 0.15, cy: y + m * 1.4, rx: mw * 0.2, ry: m * 0.12, fill: '#FFC2CF', opacity: 0.8 }));
  if (teeth) s.push(flat('rect', { x: x - m * 0.42, y: y - 2, width: m * 0.4, height: m * 0.55, rx: 2, fill: '#fff' }), flat('rect', { x: x + m * 0.02, y: y - 2, width: m * 0.4, height: m * 0.55, rx: 2, fill: '#fff' }));
  s.push('</g>', `<path d="${p}" fill="none" stroke="#4A1A2E" stroke-width="2.6" stroke-linejoin="round"/>`);
  return s.join('');
}

export function earPointy(d, G, sp, side, { a = 0.6, len = 1.5, w = 0.36, col, inner }) {
  const { hrx, hry, hy } = G;
  const at = (ang, r) => [CX + Math.sin(ang) * hrx * r, hy - Math.cos(ang) * hry * r];
  const A = side * a;
  const b1 = at(A - side * w, 0.86), b2 = at(A + side * w, 0.86), tip = at(A + side * 0.08, len);
  const c1 = [(b1[0] + tip[0]) / 2 - side * 6, (b1[1] + tip[1]) / 2 - 6];
  const c2 = [(b2[0] + tip[0]) / 2 + side * 10, (b2[1] + tip[1]) / 2 + 4];
  const p = `M${pt(...b1)} Q${pt(...c1)} ${pt(...tip)} Q${pt(...c2)} ${pt(...b2)}Z`;
  const cen = [(b1[0] + b2[0] + tip[0]) / 3, (b1[1] + b2[1] + tip[1]) / 3 + 6];
  const sh = (q, k) => [cen[0] + (q[0] - cen[0]) * k, cen[1] + (q[1] - cen[1]) * k];
  const ip = `M${pt(...sh(b1, 0.6))} Q${pt(...sh(c1, 0.62))} ${pt(...sh(tip, 0.66))} Q${pt(...sh(c2, 0.62))} ${pt(...sh(b2, 0.6))}Z`;
  return shape(d, 'path', { d: p }, col) + shape(d, 'path', { d: ip }, inner, { line: false, grad: { hl: 0.2 } });
}

export function ears(d, G, sp, front) {
  const { hrx, hry, hy } = G; const s = [];
  const kind = sp.ears;
  if (front) {
    if (kind === 'floppy') {
      for (const side of [-1, 1]) {
        const x = CX + side * hrx * 0.9, y = hy + hry * 0.02;
        const p = `M${pt(x - side * hrx * 0.12, y - hry * 0.62)} C${pt(x + side * hrx * 0.42, y - hry * 0.7)} ${pt(x + side * hrx * 0.48, y + hry * 0.25)} ${pt(x + side * hrx * 0.22, y + hry * 0.55)} C${pt(x + side * hrx * 0.05, y + hry * 0.75)} ${pt(x - side * hrx * 0.25, y + hry * 0.5)} ${pt(x - side * hrx * 0.2, y + hry * 0.1)} C${pt(x - side * hrx * 0.22, y - hry * 0.2)} ${pt(x - side * hrx * 0.28, y - hry * 0.5)} ${pt(x - side * hrx * 0.12, y - hry * 0.62)}Z`;
        s.push(shape(d, 'path', { d: p }, G.c(sp.ear), { grad: { cx: 0.5, cy: 0.2 } }));
      }
    }
    return s.join('');
  }
  if (kind === 'pointy') for (const side of [-1, 1]) s.push(earPointy(d, G, sp, side, { a: 0.62, len: 1.5, w: 0.34, col: G.c(sp.main), inner: sp.inner }));
  if (kind === 'pig') for (const side of [-1, 1]) s.push(earPointy(d, G, sp, side, { a: 0.95, len: 1.24, w: 0.3, col: G.c(sp.main), inner: sp.inner }));
  if (kind === 'round' || kind === 'koala') {
    const r = hrx * (kind === 'koala' ? 0.44 : sp.earR), A = kind === 'koala' ? 0.98 : sp.earA, dist = kind === 'koala' ? 0.92 : 0.9;
    for (const side of [-1, 1]) {
      const x = CX + Math.sin(side * A) * hrx * dist, y = hy - Math.cos(A) * hry * dist;
      s.push(shape(d, 'circle', { cx: x, cy: y, r }, G.c(sp.ear)));
      if (kind === 'koala') {
        // fluffy inner: a scalloped white tuft
        const n = 7, pts = [];
        for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; pts.push(flat('circle', { cx: x + side * r * 0.08 + Math.cos(t) * r * 0.42, cy: y + r * 0.05 + Math.sin(t) * r * 0.42, r: r * 0.24, fill: sp.inner })); }
        s.push(...pts, flat('circle', { cx: x + side * r * 0.08, cy: y + r * 0.05, r: r * 0.45, fill: sp.inner }));
      } else if (sp.inner !== sp.ear) s.push(flat('circle', { cx: x + side * r * 0.08, cy: y + r * 0.12, r: r * 0.56, fill: sp.inner }));
    }
  }
  if (kind === 'side' || kind === 'elephant' || kind === 'cow') {
    for (const side of [-1, 1]) {
      if (kind === 'side') {
        const x = CX + side * hrx * 1.0, y = hy + hry * 0.02, r = hrx * 0.3;
        s.push(shape(d, 'circle', { cx: x, cy: y, r }, G.c(sp.ear)), shape(d, 'circle', { cx: x + side * 2, cy: y + 1, r: r * 0.6 }, sp.inner, { line: false }));
      } else if (kind === 'elephant') {
        const x = CX + side * hrx * 1.0, y = hy + hry * 0.08;
        const p = `M${pt(x - side * hrx * 0.25, y - hry * 0.7)} C${pt(x + side * hrx * 0.55, y - hry * 0.95)} ${pt(x + side * hrx * 0.85, y - hry * 0.1)} ${pt(x + side * hrx * 0.6, y + hry * 0.45)} C${pt(x + side * hrx * 0.42, y + hry * 0.8)} ${pt(x + side * hrx * 0.05, y + hry * 0.72)} ${pt(x - side * hrx * 0.2, y + hry * 0.45)}Z`;
        s.push(shape(d, 'path', { d: p }, G.c(sp.ear), { grad: { cx: 0.5, cy: 0.35 } }));
        const ip = `M${pt(x - side * hrx * 0.05, y - hry * 0.5)} C${pt(x + side * hrx * 0.45, y - hry * 0.68)} ${pt(x + side * hrx * 0.65, y - hry * 0.05)} ${pt(x + side * hrx * 0.48, y + hry * 0.32)} C${pt(x + side * hrx * 0.34, y + hry * 0.58)} ${pt(x + side * hrx * 0.08, y + hry * 0.52)} ${pt(x - side * hrx * 0.05, y + hry * 0.3)}Z`;
        s.push(shape(d, 'path', { d: ip }, sp.inner, { line: false, grad: { hl: 0.2 } }));
      } else {
        // cow: horns + sideways ears
        const hx = CX + side * hrx * 0.42, hyy = hy - hry * 0.82;
        const hp = `M${pt(hx - side * hrx * 0.1, hyy + 8)} Q${pt(hx + side * hrx * 0.05, hyy - hry * 0.42)} ${pt(hx + side * hrx * 0.2, hyy - hry * 0.3)} Q${pt(hx + side * hrx * 0.22, hyy - hry * 0.05)} ${pt(hx + side * hrx * 0.14, hyy + 10)}Z`;
        s.push(shape(d, 'path', { d: hp }, '#F6E7C4'));
        const x = CX + side * hrx * 1.02, y = hy - hry * 0.22;
        s.push(shape(d, 'ellipse', ell(x, y, hrx * 0.36, hry * 0.17, side * -18), G.c(sp.main)), flat('ellipse', { ...ell(x + side * 4, y + 1, hrx * 0.22, hry * 0.09, side * -18), fill: sp.inner }));
      }
    }
  }
  if (kind === 'frog') {
    for (const side of [-1, 1]) s.push(shape(d, 'circle', { cx: CX + side * hrx * 0.48, cy: hy - hry * 0.62, r: hrx * 0.34 }, G.c(sp.main)));
  }
  return s.join('');
}

function tail(d, G, sp) {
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

export function animal(id, stage) {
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
  const G = { stage, H, hy, hrx, hry, top, ground, bw, neck, c };
  const h = ground - top;
  const main = c(sp.main), belly = c(sp.belly), limbs = c(sp.limbs || sp.main);

  d.add(shadow(CX, ground + 4, bw * 1.5));
  d.add(tail(d, G, sp));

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
    for (const side of [-1, 1]) paw(CX + side * bw * (fr ? 0.6 : 0.44), ground - 4, bw * (fr ? 0.3 : 0.27), 13);
    for (const side of [-1, 1]) {
      const ax = CX + side * neck * 0.66, ay = top + h * 0.4;
      d.add(shape(d, 'ellipse', ell(ax, ay, neck * 0.3, h * 0.16, side * -18), limbs));
      d.add(shape(d, 'ellipse', ell(ax - side * 4, ay + h * 0.12, neck * 0.27, neck * 0.22), sp.hoof ? c(sp.hoof) : limbs));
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


  // lion mane behind the head
  if (sp.marks === 'mane' && stage !== 'baby') {
    const n = stage === 'adult' ? 14 : 12, R = stage === 'adult' ? 1.18 : 1.04, r = hrx * (stage === 'adult' ? 0.4 : 0.32);
    const mc = c(sp.mane); const parts = [];
    for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; parts.push(shape(d, 'circle', { cx: CX + Math.cos(t) * hrx * R, cy: hy + hry * 0.08 + Math.sin(t) * hry * R, r }, mc, { grad: { cx: 0.5, cy: 0.4 } })); }
    d.add(...parts, flat('ellipse', { cx: CX, cy: hy + hry * 0.08, rx: hrx * R, ry: hry * R, fill: d.rg(mc) }));
  }
  d.add(ears(d, G, sp, false));

  // head
  let headPath;
  if (sp.head === 'hamster') headPath = `M${pt(CX, hy - hry)} C${pt(CX + hrx * 0.7, hy - hry)} ${pt(CX + hrx, hy - hry * 0.4)} ${pt(CX + hrx, hy + hry * 0.15)} C${pt(CX + hrx, hy + hry * 0.75)} ${pt(CX + hrx * 0.6, hy + hry)} ${pt(CX, hy + hry)} C${pt(CX - hrx * 0.6, hy + hry)} ${pt(CX - hrx, hy + hry * 0.75)} ${pt(CX - hrx, hy + hry * 0.15)} C${pt(CX - hrx, hy - hry * 0.4)} ${pt(CX - hrx * 0.7, hy - hry)} ${pt(CX, hy - hry)}Z`;
  else headPath = `M${pt(CX, hy - hry)} C${pt(CX + hrx * 0.62, hy - hry)} ${pt(CX + hrx, hy - hry * 0.55)} ${pt(CX + hrx, hy + hry * 0.02)} C${pt(CX + hrx, hy + hry * 0.62)} ${pt(CX + hrx * 0.58, hy + hry)} ${pt(CX, hy + hry)} C${pt(CX - hrx * 0.58, hy + hry)} ${pt(CX - hrx, hy + hry * 0.62)} ${pt(CX - hrx, hy + hry * 0.02)} C${pt(CX - hrx, hy - hry * 0.55)} ${pt(CX - hrx * 0.62, hy - hry)} ${pt(CX, hy - hry)}Z`;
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
  if (muz === 'none') d.add(mouth(d, CX, hy + hry * 0.28, m * 1.2, { wide: 1.9 }));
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

  d.add(ears(d, G, sp, true));
  // head gloss
  d.add(gloss(CX - hrx * 0.42, hy - hry * 0.55, hrx * 0.28, hry * 0.13, 0.45, -25));
  d.add(gloss(CX - bw * 0.55, top + h * 0.45, bw * 0.12, h * 0.12, 0.3, 10));
  return d.svg();
}
