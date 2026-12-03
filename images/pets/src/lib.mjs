// Shared drawing helpers for the hand-drawn pet art (SVG strings).
export const hexToRgb = (h) => { h = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
export const rgbToHex = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, t) => { const A = hexToRgb(a), B = hexToRgb(b); return rgbToHex(...A.map((v, i) => v + (B[i] - v) * t)); };
export const L = (c, t) => mix(c, '#ffffff', t);
export const D = (c, t) => mix(c, '#3a1c3c', t);

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) {
    const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6;
  }
  return [h, s, l];
}
function hslToRgb(h, s, l) {
  if (s === 0) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = (t) => { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; };
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
}
/** deeper colour: a little more saturated and darker */
export const deepen = (c, k = 1) => {
  const [h, s, l] = rgbToHsl(...hexToRgb(c));
  if (l > 0.93) return mix(c, '#e9e2ea', 0.25 * k);
  return rgbToHex(...hslToRgb(h, Math.min(1, s * (1 + 0.18 * k)), Math.max(0, l - 0.07 * k)));
};

export const f1 = (n) => Math.round(n * 10) / 10;

export class Doc {
  constructor() { this.defs = []; this.out = []; this.n = 0; this.cache = new Map(); }
  id(p = 'i') { return p + this.n++; }
  add(...s) { this.out.push(...s); return this; }
  /** glossy radial gradient for a colour */
  rg(c, { hl = 0.34, sh = 0.2, cx = 0.36, cy = 0.28, r = 0.8 } = {}) {
    const k = `rg${c}${hl}${sh}${cx}${cy}${r}`;
    if (this.cache.has(k)) return this.cache.get(k);
    const id = this.id('g');
    this.defs.push(`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" fx="${cx - 0.04}" fy="${cy - 0.05}"><stop offset="0" stop-color="${L(c, hl)}"/><stop offset="0.5" stop-color="${c}"/><stop offset="1" stop-color="${D(c, sh)}"/></radialGradient>`);
    const u = `url(#${id})`; this.cache.set(k, u); return u;
  }
  lg(stops, { x1 = 0, y1 = 0, x2 = 0, y2 = 1 } = {}) {
    const id = this.id('l');
    this.defs.push(`<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, op = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${op}"/>`).join('')}</linearGradient>`);
    return `url(#${id})`;
  }
  clip(inner) { const id = this.id('c'); this.defs.push(`<clipPath id="${id}">${inner}</clipPath>`); return `url(#${id})`; }
  svg() {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-150 -150 700 700" width="700" height="700">
<defs>
<filter id="blur3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="blur6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="blur10" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>
${this.defs.join('\n')}
</defs>
${this.out.join('\n')}
</svg>`;
  }
}

export const attrs = (o) => Object.entries(o).filter(([, v]) => v !== undefined && v !== null).map(([k, v]) => `${k}="${typeof v === 'number' ? f1(v) : v}"`).join(' ');

/** a shaded shape with outline */
export function shape(d, tag, a, color, { line = true, sw = 3, grad = {}, outline } = {}) {
  const st = line ? { stroke: outline || D(color, 0.5), 'stroke-width': sw, 'stroke-linejoin': 'round' } : {};
  return `<${tag} ${attrs({ ...a, fill: d.rg(color, grad), ...st })}/>`;
}
export const flat = (tag, a) => `<${tag} ${attrs(a)}/>`;
export const ell = (cx, cy, rx, ry, rot = 0) => ({ cx, cy, rx, ry, transform: rot ? `rotate(${f1(rot)} ${f1(cx)} ${f1(cy)})` : undefined });
/** soft white gloss highlight */
export const gloss = (cx, cy, rx, ry, op = 0.5, rot = 0) => flat('ellipse', { ...ell(cx, cy, rx, ry, rot), fill: '#fff', opacity: op, filter: 'url(#blur3)' });
export const shadow = (cx, cy, rx, ry = rx * 0.16) => flat('ellipse', { cx, cy, rx, ry, fill: '#5b3a7a', opacity: 0.22, filter: 'url(#blur6)' });

/** thick stroked tube with outline + gradient (tails, trunks, handles) */
export function tube(d, path, w, color, { line = true, cap = 'round' } = {}) {
  const s = [];
  if (line) s.push(`<path d="${path}" fill="none" stroke="${D(color, 0.5)}" stroke-width="${f1(w + 6)}" stroke-linecap="${cap}" stroke-linejoin="round"/>`);
  s.push(`<path d="${path}" fill="none" stroke="${d.rg(color, { cx: 0.4, cy: 0.3, r: 0.9 })}" stroke-width="${f1(w)}" stroke-linecap="${cap}" stroke-linejoin="round"/>`);
  return s.join('');
}
export const pt = (x, y) => `${f1(x)},${f1(y)}`;
