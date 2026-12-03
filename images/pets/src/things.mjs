// Eggs, favourite foods and favourite toys.
import { Doc, L, D, shape, flat, ell, gloss, shadow, tube, pt, f1 } from './lib.mjs';
import { SPECIES } from './animals.mjs';

export const META = {
  dog: { food: 'עצם', toy: 'כדור טניס', color: '#FFF1DD' },
  cat: { food: 'דג', toy: 'כדור צמר', color: '#F0EBFB' },
  frog: { food: 'זבוב', toy: 'סירה', color: '#E6F7DC' },
  panda: { food: 'במבוק', toy: 'תוף', color: '#EAF5E4' },
  monkey: { food: 'בננה', toy: 'בלון', color: '#FFF3D9' },
  tiger: { food: 'שוק עוף', toy: 'כדור ים', color: '#FFEBDA' },
  lion: { food: 'סטייק', toy: 'כתר', color: '#FFF6D8' },
  pig: { food: 'תפוח', toy: 'סביבון', color: '#FFE7EF' },
  chick: { food: 'תירס', toy: 'קוביות', color: '#FFFADC' },
  cow: { food: 'בקבוק חלב', toy: 'פעמון', color: '#E6F3FF' },
  koala: { food: 'עלי אקליפטוס', toy: 'ברווז גומי', color: '#E6F2EE' },
  elephant: { food: 'בוטנים', toy: 'בועות סבון', color: '#E5ECFB' },
  hamster: { food: 'חמנייה', toy: 'גלגל ריצה', color: '#FFEFE2' },
};

const sparkle = (x, y, r, op = 0.95) => `<path d="M${pt(x, y - r)} Q${pt(x + r * 0.18, y - r * 0.18)} ${pt(x + r, y)} Q${pt(x + r * 0.18, y + r * 0.18)} ${pt(x, y + r)} Q${pt(x - r * 0.18, y + r * 0.18)} ${pt(x - r, y)} Q${pt(x - r * 0.18, y - r * 0.18)} ${pt(x, y - r)}Z" fill="#fff" opacity="${op}"/>`;

// ---------------- eggs ----------------
const EGG = 'M200,92 C258,92 286,186 286,226 C286,280 248,312 200,312 C152,312 114,280 114,226 C114,186 142,92 200,92Z';
const eggBase = { dog: '#F2C58C', cat: '#D2CBE6', frog: '#8FD676', panda: '#FBFAF7', monkey: '#BE875A', tiger: '#F9A852', lion: '#F6CD6E', pig: '#FAC0CF', chick: '#FFDC5C', cow: '#FCF9F4', koala: '#B6BDCD', elephant: '#AFC2E2', hamster: '#F5BC78' };

export function egg(id) {
  const sp = SPECIES[id]; const d = new Doc(); const base = eggBase[id];
  const s = [];
  const blob = (x, y, rx, ry, col, rot = 0, op = 1) => flat('ellipse', { ...ell(x, y, rx, ry, rot), fill: d.rg(col, { hl: 0.25, sh: 0.15 }), opacity: op });
  // a sleeping baby face peeking through the shell: closed happy eyes, tiny smile, blush
  const face = (y, sep, col, { mouthY = y + 26, nose, blush = false, mouth = true } = {}) => {
    const f = [];
    for (const side of [-1, 1]) f.push(`<path d="M${200 + side * sep - 10},${y + 3} Q${200 + side * sep},${y - 8} ${200 + side * sep + 10},${y + 3}" stroke="${col}" stroke-width="5" fill="none" stroke-linecap="round"/>`);
    if (blush) for (const side of [-1, 1]) f.push(flat('ellipse', { cx: 200 + side * (sep + 16), cy: y + 16, rx: 11, ry: 6, fill: '#FF7FA0', opacity: 0.5, filter: 'url(#blur3)' }));
    if (nose) f.push(flat('ellipse', { cx: 200, cy: mouthY - 9, rx: 7, ry: 5, fill: nose }));
    if (mouth) f.push(`<path d="M190,${mouthY} Q195,${mouthY + 6} 200,${mouthY} Q205,${mouthY + 6} 210,${mouthY}" stroke="${col === '#FFFFFF' ? '#3D3A4E' : col}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`);
    return f.join('');
  };
  const tri = (x, y, w, hgt, col, rot = 0) => `<path d="M${pt(x - w, y)} Q${pt(x - w * 0.3, y - hgt * 0.7)} ${pt(x, y - hgt)} Q${pt(x + w * 0.3, y - hgt * 0.7)} ${pt(x + w, y)}Z" fill="${d.rg(col, { hl: 0.2 })}" transform="rotate(${rot} ${x} ${y})"/>`;
  switch (id) {
    case 'dog':
      s.push(`<path d="M150,120 C110,135 112,215 132,238 C150,250 168,220 166,190 C164,160 172,130 150,120Z" fill="${d.rg(sp.ear)}"/>`, `<path d="M250,120 C290,135 288,215 268,238 C250,250 232,220 234,190 C236,160 228,130 250,120Z" fill="${d.rg(sp.ear)}"/>`);
      s.push(flat('ellipse', { cx: 200, cy: 248, rx: 22, ry: 18, fill: L(sp.belly, 0.2) }), ...[[-26, -22], [-9, -34], [9, -34], [26, -22]].map(([x, y]) => flat('ellipse', { cx: 200 + x, cy: 248 + y, rx: 8, ry: 10, fill: L(sp.belly, 0.2) })));
      break;
    case 'cat':
      s.push(tri(160, 140, 26, 44, '#B6ABD2', -18), tri(240, 140, 26, 44, '#B6ABD2', 18), tri(160, 136, 14, 26, sp.inner, -18), tri(240, 136, 14, 26, sp.inner, 18));
      for (const [x, y, r] of [[200, 150, 0], [180, 155, -10], [220, 155, 10]]) s.push(`<path d="M${x - 6},${y - 40} Q${x},${y + 15} ${x + 6},${y - 40}Z" fill="#9C91BD" transform="rotate(${r} ${x} ${y})"/>`);
      for (const side of [-1, 1]) for (const y of [228, 252, 276]) s.push(`<path d="M${200 + side * 90},${y} Q${200 + side * 60},${y + 4} ${200 + side * 48},${y + 12}" stroke="#9C91BD" stroke-width="9" fill="none" stroke-linecap="round"/>`);
      break;
    case 'frog':
      s.push(flat('ellipse', { cx: 200, cy: 285, rx: 72, ry: 45, fill: d.rg(sp.belly) }));
      for (const [x, y, r] of [[160, 150, 16], [232, 175, 12], [150, 215, 10], [250, 232, 18], [200, 205, 9]]) s.push(blob(x, y, r, r * 0.9, '#5DAE4B'));
      break;
    case 'panda':
      s.push(blob(138, 128, 36, 36, sp.dark), blob(262, 128, 36, 36, sp.dark), flat('rect', { x: 100, y: 262, width: 200, height: 60, fill: d.rg('#3D3A4E') }));
      for (const [x, r] of [[168, -30], [232, 30]]) s.push(blob(x, 196, 19, 25, '#3D3A4E', r));
      s.push(face(196, 32, '#FFFFFF', { mouthY: 230, nose: '#3D3A4E' }));
      break;
    case 'monkey':
      s.push(blob(117, 200, 24, 28, sp.belly), blob(283, 200, 24, 28, sp.belly), blob(176, 196, 34, 34, sp.belly), blob(224, 196, 34, 34, sp.belly), blob(200, 232, 52, 38, sp.belly));
      s.push(`<path d="M200,92 C175,95 178,70 196,70 C188,82 204,86 210,94Z" fill="${sp.main}"/>`);
      s.push(face(198, 26, '#5A3424', { mouthY: 238, blush: true }));
      break;
    case 'lion': {
      const n = 14; for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; s.push(blob(200 + Math.cos(t) * 62, 210 + Math.sin(t) * 62, 24, 24, sp.mane)); }
      s.push(flat('circle', { cx: 200, cy: 210, r: 60, fill: d.rg(sp.mane) }), blob(168, 166, 13, 13, sp.main), blob(232, 166, 13, 13, sp.main), flat('circle', { cx: 200, cy: 210, r: 46, fill: d.rg(base, { hl: 0.3 }) }));
      s.push(face(204, 20, '#6A3A24', { mouthY: 232, nose: '#8A4A36', blush: true }));
      break;
    }
    case 'pig':
      s.push(tri(150, 150, 24, 40, '#F38AA6', -25), tri(250, 150, 24, 40, '#F38AA6', 25));
      s.push(face(196, 34, '#7A3A50', { blush: true }));
      s.push(shape(d, 'ellipse', { cx: 200, cy: 232, rx: 34, ry: 23 }, '#F59AB3', { sw: 2.5 }), flat('ellipse', { cx: 188, cy: 232, rx: 5.5, ry: 8, fill: '#C9627F' }), flat('ellipse', { cx: 212, cy: 232, rx: 5.5, ry: 8, fill: '#C9627F' }));
      for (const [x, y] of [[145, 285], [258, 278], [200, 296]]) s.push(`<path d="M${x},${y + 6} C${x - 14},${y - 4} ${x - 6},${y - 14} ${x},${y - 6} C${x + 6},${y - 14} ${x + 14},${y - 4} ${x},${y + 6}Z" fill="#FF8FB0"/>`);
      break;
    case 'tiger':
      s.push(flat('ellipse', { cx: 200, cy: 292, rx: 80, ry: 38, fill: d.rg('#FFF4E4') }));
      for (const side of [-1, 1]) for (const y of [150, 195, 240]) s.push(`<path d="M${200 + side * 95},${y - 12} Q${200 + side * 50},${y - 2} ${200 + side * 35},${y + 2} Q${200 + side * 52},${y + 8} ${200 + side * 95},${y + 12}Z" fill="#5A3424"/>`);
      for (const x of [184, 200, 216]) s.push(`<path d="M${x - 6},90 Q${x},${x === 200 ? 140 : 128} ${x + 6},90Z" fill="#5A3424"/>`);
      break;
    case 'chick':
      s.push(`<path d="M100,212 L122,196 L140,214 L160,194 L180,214 L200,194 L220,214 L240,194 L260,214 L278,196 L300,212 L300,320 L100,320Z" fill="${d.rg('#FFF6DA')}"/>`, `<path d="M100,212 L122,196 L140,214 L160,194 L180,214 L200,194 L220,214 L240,194 L260,214 L278,196 L300,212" fill="none" stroke="#E7B93A" stroke-width="4" stroke-linejoin="round"/>`);
      s.push(`<path d="M196,96 Q180,64 198,58 Q196,74 204,80 Q214,58 228,70 Q210,82 210,96Z" fill="${sp.main}"/>`, blob(200, 150, 14, 9, sp.beak));
      break;
    case 'cow':
      s.push(blob(150, 140, 34, 28, '#8A5E4A', 25), blob(255, 215, 30, 38, '#8A5E4A', -15), blob(165, 270, 26, 20, '#8A5E4A', 10), blob(240, 120, 12, 10, '#8A5E4A'));
      s.push(flat('ellipse', { cx: 200, cy: 300, rx: 70, ry: 26, fill: d.rg('#F7B9BE'), opacity: 0.8 }));
      break;
    case 'koala':
      for (const side of [-1, 1]) { s.push(blob(200 + side * 72, 140, 36, 36, '#9AA2B4')); for (let i = 0; i < 7; i++) { const t = (i / 7) * Math.PI * 2; s.push(flat('circle', { cx: 200 + side * 74 + Math.cos(t) * 14, cy: 144 + Math.sin(t) * 14, r: 9, fill: '#F4F5F9' })); } s.push(flat('circle', { cx: 200 + side * 74, cy: 144, r: 15, fill: '#F4F5F9' })); }
      s.push(face(196, 36, '#3A3A4A', { blush: true, mouth: false }), shape(d, 'ellipse', { cx: 200, cy: 222, rx: 16, ry: 22 }, '#4A4858', { sw: 2 }), flat('ellipse', { cx: 200, cy: 300, rx: 66, ry: 30, fill: d.rg('#F4F5F9') }));
      break;
    case 'elephant':
      for (const side of [-1, 1]) s.push(`<path d="M${200 + side * 62},150 C${200 + side * 115},130 ${200 + side * 122},240 ${200 + side * 84},258 C${200 + side * 60},268 ${200 + side * 48},215 ${200 + side * 62},150Z" fill="${d.rg('#F8C2CF')}"/>`);
      s.push(face(190, 28, '#2E3550', { blush: true, mouth: false }));
      s.push(`<path d="M200,198 C198,240 204,262 224,262 C238,262 242,250 238,242" fill="none" stroke="${D('#A2B6DA', 0.25)}" stroke-width="22" stroke-linecap="round"/><path d="M200,198 C198,240 204,262 224,262 C238,262 242,250 238,242" fill="none" stroke="#B9CAE8" stroke-width="15" stroke-linecap="round"/>`);
      for (const [x, y] of [[148, 292], [262, 290]]) s.push(`<path d="M${x},${y - 14} Q${x + 10},${y} ${x},${y + 6} Q${x - 10},${y} ${x},${y - 14}Z" fill="#7FC4F0"/>`);
      break;
    case 'hamster':
      s.push(`<path d="M100,214 Q150,236 200,214 Q250,192 300,214 L300,320 L100,320Z" fill="${d.rg('#FFF6EA')}"/>`, blob(152, 118, 20, 20, '#E8A25A'), blob(248, 118, 20, 20, '#E8A25A'), blob(152, 120, 11, 11, '#FFB6C4'), blob(248, 120, 11, 11, '#FFB6C4'));
      s.push(face(184, 34, '#5A3424', { mouthY: 222, nose: '#FF9FB2', blush: true }));
      break;
  }
  const clip = d.clip(`<path d="${EGG}"/>`);
  d.add(shadow(200, 312, 80, 12));
  d.add(shape(d, 'path', { d: EGG }, base, { sw: 3.5, grad: { cx: 0.36, cy: 0.3, r: 0.8, hl: 0.4 } }));
  d.add(`<g clip-path="${clip}">${s.join('')}`);
  // inner shading over the pattern so it sits on the curved shell
  d.add(`<path d="${EGG}" fill="${d.lg([[0, '#fff', 0.0], [0.6, '#000', 0], [1, '#3a1c3c', 0.22]], { x1: 0.2, y1: 0.1, x2: 0.8, y2: 1 })}"/>`);
  d.add(flat('ellipse', { cx: 236, cy: 270, rx: 60, ry: 40, fill: '#3a1c3c', opacity: 0.08, filter: 'url(#blur10)' }), '</g>');
  d.add(gloss(166, 140, 20, 38, 0.6, 25), flat('ellipse', { cx: 160, cy: 132, rx: 6, ry: 12, fill: '#fff', opacity: 0.85, transform: 'rotate(25 160 132)' }));
  d.add(sparkle(242, 128, 9, 0.9));
  return d.svg();
}

// ---------------- foods ----------------
export function food(id) {
  const d = new Doc(); const s = [];
  const sh = (tag, a, col, o) => shape(d, tag, a, col, o);
  switch (id) {
    case 'dog': { // bone
      const c = '#F8EEDC';
      s.push(shadow(200, 268, 110));
      s.push(`<g transform="rotate(-22 200 200)">`);
      s.push(sh('circle', { cx: 105, cy: 178, r: 30 }, c), sh('circle', { cx: 105, cy: 222, r: 30 }, c), sh('circle', { cx: 295, cy: 178, r: 30 }, c), sh('circle', { cx: 295, cy: 222, r: 30 }, c));
      s.push(sh('rect', { x: 108, y: 175, width: 184, height: 50, rx: 22 }, c, { line: false }));
      s.push(`<path d="M120,175 L280,175 M120,225 L280,225" stroke="${D(c, 0.5)}" stroke-width="3"/>`);
      s.push(gloss(190, 186, 70, 6, 0.8), gloss(95, 166, 10, 8, 0.8), gloss(285, 166, 10, 8, 0.8), '</g>');
      break;
    }
    case 'cat': { // fish
      const c = '#7CC6F2';
      s.push(shadow(200, 262, 110));
      s.push(sh('path', { d: 'M265,200 L330,150 Q318,200 330,250Z' }, '#5FAFE6'));
      s.push(sh('path', { d: 'M180,150 Q200,110 240,148Z' }, '#5FAFE6'));
      s.push(sh('path', { d: 'M80,200 C100,140 200,130 275,200 C200,270 100,260 80,200Z' }, c, { grad: { cx: 0.35, cy: 0.3 } }));
      s.push(flat('path', { d: 'M88,212 C120,250 200,255 262,210 C200,240 120,238 88,212Z', fill: '#E8F7FF', opacity: 0.9 }));
      for (const [x, y] of [[170, 185], [195, 175], [195, 205], [220, 190], [170, 215]]) s.push(`<path d="M${x},${y - 10} Q${x + 12},${y} ${x},${y + 10}" stroke="#4E9ED8" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.7"/>`);
      s.push(`<path d="M138,170 Q150,200 138,230" stroke="#4E9ED8" stroke-width="3.5" fill="none" stroke-linecap="round"/>`);
      s.push(flat('circle', { cx: 112, cy: 192, r: 11, fill: '#1E2440' }), flat('circle', { cx: 115, cy: 188, r: 4.5, fill: '#fff' }));
      s.push(`<path d="M86,210 Q94,214 100,208" stroke="#3A5A88" stroke-width="3" fill="none" stroke-linecap="round"/>`, gloss(150, 165, 40, 8, 0.7, -8));
      break;
    }
    case 'frog': { // a cute little fly
      s.push(shadow(200, 290, 70));
      s.push(flat('ellipse', { ...ell(150, 150, 52, 32, -30), fill: '#DDF3FF', opacity: 0.85, stroke: '#9ACBE8', 'stroke-width': 3 }), flat('ellipse', { ...ell(250, 150, 52, 32, 30), fill: '#DDF3FF', opacity: 0.85, stroke: '#9ACBE8', 'stroke-width': 3 }));
      s.push(gloss(140, 140, 22, 8, 0.9, -30), gloss(240, 140, 22, 8, 0.9, 30));
      for (const side of [-1, 1]) for (const k of [0, 1, 2]) s.push(`<path d="M${200 + side * 20},${222 + k * 12} Q${200 + side * 48},${232 + k * 14} ${200 + side * 52},${262 + k * 6}" stroke="#4A4E6A" stroke-width="5" fill="none" stroke-linecap="round"/>`);
      s.push(sh('ellipse', { cx: 200, cy: 222, rx: 48, ry: 44 }, '#6C7FA8'));
      for (const y of [214, 236]) s.push(`<path d="M${158},${y} Q200,${y + 10} ${242},${y}" stroke="#4A577A" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.6"/>`);
      s.push(sh('circle', { cx: 200, cy: 168, r: 34 }, '#8FA2CA'));
      for (const side of [-1, 1]) s.push(flat('ellipse', { cx: 200 + side * 14, cy: 164, rx: 10, ry: 12.5, fill: '#1E1630' }), flat('circle', { cx: 200 + side * 14 + 3, cy: 159, r: 4.5, fill: '#fff' }), flat('circle', { cx: 200 + side * 14 - 3, cy: 169, r: 1.8, fill: '#fff' }), flat('ellipse', { cx: 200 + side * 25, cy: 180, rx: 6, ry: 3.5, fill: '#FF8FB0', opacity: 0.7 }));
      s.push(`<path d="M190,184 Q200,192 210,184" stroke="#2A2E48" stroke-width="3" fill="none" stroke-linecap="round"/>`, gloss(186, 205, 16, 8, 0.4));
      break;
    }
    case 'panda': { // bamboo
      const c = '#8CCB5E';
      s.push(shadow(200, 330, 90));
      for (const [x, y0, rot] of [[175, 80, -8], [232, 110, 10]]) {
        s.push(`<g transform="rotate(${rot} ${x} 330)">`);
        s.push(sh('rect', { x: x - 18, y: y0, width: 36, height: 330 - y0, rx: 14 }, c, { grad: { cx: 0.3, cy: 0.5, r: 0.7 } }));
        for (let y = y0 + 70; y < 320; y += 75) s.push(sh('rect', { x: x - 21, y: y - 6, width: 42, height: 12, rx: 6 }, '#6DB244', { sw: 2.5 }));
        s.push(flat('rect', { x: x - 10, y: y0 + 8, width: 6, height: 300 - y0, rx: 3, fill: '#fff', opacity: 0.35 }), '</g>');
      }
      for (const [x, y, rot] of [[120, 160, -40], [140, 120, -70], [275, 190, 30], [290, 150, 55]]) s.push(sh('path', { d: `M${x},${y} q30,-14 60,0 q-30,14 -60,0Z`, transform: `rotate(${rot} ${x} ${y})` }, '#6FC04A', { sw: 2.5 }));
      break;
    }
    case 'monkey': { // banana
      s.push(shadow(200, 300, 100));
      s.push(sh('path', { d: 'M92,150 C90,250 200,300 300,220 C318,206 312,192 296,198 C220,240 130,230 118,140 C116,124 94,128 92,150Z' }, '#FFD94A', { grad: { cx: 0.5, cy: 0.3 } }));
      s.push(`<path d="M110,160 C120,230 200,262 290,212" stroke="#E8B830" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"/>`);
      s.push(sh('path', { d: 'M96,136 L100,108 Q106,100 114,106 L118,136Z' }, '#8BA542'), sh('circle', { cx: 304, cy: 206, r: 7 }, '#6A4A2A', { sw: 2 }));
      s.push(gloss(130, 220, 40, 8, 0.7, 30));
      break;
    }
    case 'tiger': { // drumstick
      s.push(shadow(200, 300, 100));
      s.push(sh('rect', { x: 210, y: 168, width: 90, height: 30, rx: 14, transform: 'rotate(30 210 168)' }, '#FBF3E4'));
      s.push(sh('circle', { cx: 290, cy: 245, r: 18 }, '#FBF3E4'), sh('circle', { cx: 268, cy: 262, r: 18 }, '#FBF3E4'));
      s.push(sh('path', { d: 'M110,150 C120,90 220,90 240,160 C250,200 220,230 180,232 C130,234 100,200 110,150Z' }, '#D8843E', { grad: { cx: 0.35, cy: 0.3, hl: 0.3 } }));
      s.push(flat('path', { d: 'M130,140 C150,110 200,112 215,145', stroke: '#F2B070', 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round', opacity: 0.8 }), gloss(150, 135, 22, 10, 0.6, -20));
      for (const [x, y] of [[150, 190], [190, 205], [205, 170]]) s.push(flat('ellipse', { cx: x, cy: y, rx: 8, ry: 4, fill: '#B5652A', opacity: 0.6 }));
      break;
    }
    case 'lion': { // steak
      s.push(shadow(200, 300, 115));
      s.push(sh('path', { d: 'M90,190 C80,120 170,100 230,120 C300,140 330,200 300,250 C270,300 160,300 120,270 C100,255 94,225 90,190Z' }, '#FFF1E6', { grad: { hl: 0.3 } }));
      s.push(sh('path', { d: 'M106,192 C100,135 175,118 228,134 C288,152 312,205 286,244 C260,284 165,284 132,260 C116,248 110,222 106,192Z' }, '#E8676A', { sw: 2.5, grad: { cx: 0.35, cy: 0.3 } }));
      s.push(sh('path', { d: 'M178,170 C190,160 214,165 216,185 C218,205 196,214 182,206 C168,198 168,178 178,170Z' }, '#FFF1E6', { sw: 2.5 }));
      for (const p of ['M130,220 Q160,232 168,256', 'M240,150 Q236,180 260,200', 'M210,240 Q236,236 252,252']) s.push(`<path d="${p}" stroke="#FFD0CC" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.9"/>`);
      s.push(gloss(160, 150, 34, 10, 0.55, -15));
      break;
    }
    case 'pig': { // apple
      s.push(shadow(200, 312, 90));
      s.push(sh('path', { d: 'M200,140 C230,110 300,120 300,200 C300,270 250,310 220,300 C210,296 190,296 180,300 C150,310 100,270 100,200 C100,120 170,110 200,140Z' }, '#F2585E', { grad: { cx: 0.35, cy: 0.3 } }));
      s.push(`<path d="M196,140 Q194,112 206,92" stroke="#7A4A2A" stroke-width="8" fill="none" stroke-linecap="round"/>`);
      s.push(sh('path', { d: 'M206,118 C220,90 260,92 272,104 C255,126 225,130 206,118Z' }, '#7CCB52', { sw: 2.5 }));
      s.push(`<path d="M212,116 Q240,108 262,104" stroke="#5AA638" stroke-width="2.5" fill="none"/>`);
      s.push(gloss(150, 170, 18, 30, 0.6, 20), flat('ellipse', { cx: 146, cy: 162, rx: 6, ry: 12, fill: '#fff', opacity: 0.85, transform: 'rotate(20 146 162)' }));
      break;
    }
    case 'chick': { // corn
      s.push(shadow(200, 330, 80));
      const cob = 'M200,80 C240,80 252,150 250,220 C248,280 230,320 200,320 C170,320 152,280 150,220 C148,150 160,80 200,80Z';
      s.push(sh('path', { d: cob }, '#FFD54A'));
      const cl = d.clip(`<path d="${cob}"/>`);
      const k = [];
      for (let row = 0; row < 12; row++) for (let col = -3; col <= 3; col++) {
        const y = 96 + row * 20 + (col % 2 ? 10 : 0), x = 200 + col * 16;
        k.push(flat('ellipse', { cx: x, cy: y, rx: 7.5, ry: 9, fill: d.rg('#FFD54A', { hl: 0.5, sh: 0.25 }) }));
      }
      s.push(`<g clip-path="${cl}">${k.join('')}${flat('path', { d: cob, fill: d.lg([[0, '#000', 0.12], [0.35, '#000', 0], [0.75, '#000', 0], [1, '#000', 0.2]], { x1: 0, y1: 0, x2: 1, y2: 0 }) })}</g>`);
      s.push(sh('path', { d: 'M200,330 C140,320 110,240 128,170 C150,220 170,270 200,330Z' }, '#8CCB5E'), sh('path', { d: 'M200,330 C260,320 290,240 272,170 C250,220 230,270 200,330Z' }, '#7CBF4E'));
      s.push(gloss(178, 140, 8, 30, 0.6));
      break;
    }
    case 'cow': { // milk bottle
      s.push(shadow(200, 332, 70));
      s.push(sh('path', { d: 'M168,140 L232,140 L232,160 C262,175 266,200 266,230 L266,300 C266,318 254,328 236,328 L164,328 C146,328 134,318 134,300 L134,230 C134,200 138,175 168,160Z' }, '#FFFFFF', { grad: { hl: 0.2, sh: 0.12 } }));
      s.push(flat('rect', { x: 146, y: 230, width: 108, height: 62, rx: 12, fill: d.rg('#BFE3FF', { hl: 0.3 }) }), `<path d="M200,276 C186,264 176,256 182,248 C188,240 198,244 200,252 C202,244 212,240 218,248 C224,256 214,264 200,276Z" fill="#FF8FB0"/>`);
      s.push(sh('rect', { x: 160, y: 116, width: 80, height: 30, rx: 8 }, '#FF9FB8'));
      s.push(sh('path', { d: 'M176,118 C176,80 186,62 200,62 C214,62 224,80 224,118Z' }, '#FFC6A8'));
      s.push(gloss(152, 200, 8, 40, 0.8), gloss(190, 80, 5, 10, 0.7));
      break;
    }
    case 'koala': { // eucalyptus branch
      s.push(shadow(200, 320, 90));
      s.push(`<path d="M120,320 C160,260 200,200 280,90" stroke="#8A6248" stroke-width="10" fill="none" stroke-linecap="round"/>`);
      const leaves = [[150, 270, -150], [168, 248, -20], [190, 214, -160], [208, 192, -10], [226, 160, -150], [246, 140, 0], [268, 112, -120], [282, 92, -60]];
      for (const [x, y, rot] of leaves) s.push(sh('path', { d: `M${x},${y} q36,-26 78,0 q-42,26 -78,0Z`, transform: `rotate(${rot} ${x} ${y})` }, '#8FC9B0', { sw: 2.5 }), `<path d="M${x},${y} l70,0" stroke="#6AA88C" stroke-width="2" transform="rotate(${rot} ${x} ${y})"/>`);
      break;
    }
    case 'elephant': { // peanuts
      s.push(shadow(200, 300, 110));
      const nut = (x, y, rot) => `<g transform="rotate(${rot} ${x} ${y})">${sh('path', { d: `M${x - 70},${y} C${x - 70},${y - 40} ${x - 20},${y - 44} ${x},${y - 22} C${x + 20},${y - 44} ${x + 70},${y - 40} ${x + 70},${y} C${x + 70},${y + 40} ${x + 20},${y + 44} ${x},${y + 22} C${x - 20},${y + 44} ${x - 70},${y + 40} ${x - 70},${y}Z` }, '#E9C489', { grad: { cx: 0.35, cy: 0.3 } })}${[-50, -35, -20, 20, 35, 50].map((dx) => [-12, 0, 12].map((dy) => flat('circle', { cx: x + dx, cy: y + dy, r: 2.6, fill: '#C79A5A', opacity: 0.8 })).join('')).join('')}${gloss(x - 40, y - 18, 16, 6, 0.6)}</g>`;
      s.push(nut(170, 240, 20), nut(225, 175, -25));
      break;
    }
    case 'hamster': { // sunflower
      s.push(shadow(200, 340, 70));
      s.push(`<path d="M200,250 C196,290 204,320 200,340" stroke="#6DB244" stroke-width="12" fill="none" stroke-linecap="round"/>`, sh('path', { d: 'M202,300 q40,-30 70,-6 q-36,28 -70,6Z' }, '#7CCB52', { sw: 2.5 }));
      for (let i = 0; i < 16; i++) { const t = (i / 16) * 360; s.push(sh('ellipse', { ...ell(200, 92, 18, 42), transform: `rotate(${t} 200 170)` }, i % 2 ? '#FFD23F' : '#FFC52A', { sw: 2.5 })); }
      s.push(sh('circle', { cx: 200, cy: 170, r: 52 }, '#8A5A34'));
      for (let r = 8; r < 48; r += 10) for (let a = 0; a < 360; a += 360 / Math.round(r * 0.6)) s.push(flat('ellipse', { ...ell(200 + Math.cos(a * Math.PI / 180) * r, 170 + Math.sin(a * Math.PI / 180) * r, 3, 4.5, a), fill: '#5A3A22' }));
      s.push(gloss(180, 150, 16, 8, 0.4));
      break;
    }
  }
  d.add(...s);
  return d.svg();
}

// ---------------- toys ----------------
export function toy(id) {
  const d = new Doc(); const s = [];
  const sh = (tag, a, col, o) => shape(d, tag, a, col, o);
  const ballGloss = (x, y, r) => [gloss(x - r * 0.35, y - r * 0.4, r * 0.3, r * 0.18, 0.75, -35), sparkle(x - r * 0.42, y - r * 0.45, r * 0.12)].join('');
  switch (id) {
    case 'dog': { // tennis ball
      s.push(shadow(200, 300, 90), sh('circle', { cx: 200, cy: 200, r: 95 }, '#D6EE5A', { grad: { cx: 0.35, cy: 0.3 } }));
      const cl = d.clip('<circle cx="200" cy="200" r="95"/>');
      s.push(`<g clip-path="${cl}"><path d="M120,100 C190,150 190,250 120,300" stroke="#fff" stroke-width="10" fill="none"/><path d="M280,100 C210,150 210,250 280,300" stroke="#fff" stroke-width="10" fill="none"/></g>`, ballGloss(200, 200, 95));
      break;
    }
    case 'cat': { // yarn
      s.push(shadow(200, 300, 95));
      s.push(`<path d="M260,270 C300,300 330,250 300,240 C280,234 290,290 340,300" stroke="#F27BA6" stroke-width="7" fill="none" stroke-linecap="round"/>`);
      s.push(sh('circle', { cx: 200, cy: 200, r: 95 }, '#F79AC0', { grad: { cx: 0.35, cy: 0.3 } }));
      const cl = d.clip('<circle cx="200" cy="200" r="92"/>');
      const lines = [];
      for (let i = -4; i <= 4; i++) lines.push(`<path d="M${110 + i * 4},${140 + i * 22} Q200,${100 + i * 30} ${300},${160 + i * 18}" stroke="#E46F9E" stroke-width="4" fill="none" opacity="0.7"/>`);
      for (let i = -3; i <= 3; i++) lines.push(`<path d="M${150 + i * 26},110 Q${120 + i * 30},200 ${160 + i * 22},300" stroke="#FFC4DA" stroke-width="4" fill="none" opacity="0.8"/>`);
      s.push(`<g clip-path="${cl}">${lines.join('')}</g>`, ballGloss(200, 200, 95));
      break;
    }
    case 'frog': { // sailboat
      s.push(shadow(200, 318, 110));
      s.push(sh('rect', { x: 194, y: 60, width: 10, height: 210, rx: 4 }, '#B98A5A', { sw: 2.5 }));
      s.push(sh('path', { d: 'M210,70 C260,120 290,200 296,250 L210,250Z' }, '#FFFFFF', { grad: { hl: 0.2, sh: 0.12 } }), sh('path', { d: 'M188,100 C160,150 130,210 120,250 L188,250Z' }, '#8FD0FF', { grad: { hl: 0.2 } }));
      s.push(sh('path', { d: 'M204,60 L250,72 L204,86Z' }, '#FF7B8C', { sw: 2.5 }));
      s.push(sh('path', { d: 'M90,255 L310,255 C300,300 270,315 200,315 C130,315 100,300 90,255Z' }, '#F7684F', { grad: { cx: 0.4, cy: 0.3 } }));
      s.push(flat('rect', { x: 100, y: 262, width: 200, height: 10, fill: '#FFF1D6', opacity: 0.9 }), gloss(140, 282, 30, 6, 0.6));
      for (const x of [160, 200, 240]) s.push(sh('circle', { cx: x, cy: 290, r: 8 }, '#BDE6FF', { sw: 2.5 }));
      break;
    }
    case 'panda': { // drum
      s.push(shadow(200, 320, 110));
      s.push(sh('path', { d: 'M100,150 L100,270 C100,300 300,300 300,270 L300,150Z' }, '#5AA9F0', { grad: { cx: 0.35, cy: 0.4, r: 0.9 } }));
      const cl = d.clip('<path d="M100,150 L100,270 C100,300 300,300 300,270 L300,150Z"/>');
      s.push(`<g clip-path="${cl}"><path d="M100,175 L133,250 L166,175 L200,250 L233,175 L266,250 L300,175" stroke="#FFE066" stroke-width="7" fill="none" stroke-linejoin="round"/></g>`);
      s.push(sh('path', { d: 'M96,262 C96,302 304,302 304,262 L304,276 C304,316 96,316 96,276Z' }, '#F2585E', { sw: 2.5 }));
      s.push(sh('ellipse', { cx: 200, cy: 150, rx: 104, ry: 30 }, '#F2585E'), sh('ellipse', { cx: 200, cy: 148, rx: 92, ry: 23 }, '#FFF8EC', { sw: 2, grad: { hl: 0.2, sh: 0.1 } }));
      s.push(gloss(124, 210, 8, 40, 0.5));
      for (const [x, rot] of [[150, -30], [255, 30]]) s.push(`<g transform="rotate(${rot} ${x} 120)">${sh('rect', { x: x - 5, y: 40, width: 10, height: 100, rx: 5 }, '#D9A06A', { sw: 2.5 })}${sh('circle', { cx: x, cy: 40, r: 13 }, '#FFC94A', { sw: 2.5 })}</g>`);
      break;
    }
    case 'monkey': { // balloon
      s.push(`<path d="M200,262 C190,290 214,310 200,340 C192,356 206,366 200,380" stroke="#9A8AB0" stroke-width="3" fill="none" stroke-linecap="round"/>`);
      s.push(sh('path', { d: 'M200,60 C265,60 290,115 290,160 C290,215 240,258 200,262 C160,258 110,215 110,160 C110,115 135,60 200,60Z' }, '#FF6B81', { grad: { cx: 0.36, cy: 0.3 } }));
      s.push(sh('path', { d: 'M190,262 L210,262 L216,276 L184,276Z' }, '#F0506A', { sw: 2.5 }));
      s.push(gloss(160, 110, 18, 30, 0.75, 25), flat('ellipse', { cx: 152, cy: 104, rx: 6, ry: 14, fill: '#fff', opacity: 0.9, transform: 'rotate(25 152 104)' }));
      break;
    }
    case 'tiger': { // beach ball
      s.push(shadow(200, 300, 90));
      const cols = ['#FF6B6B', '#FFFFFF', '#4FA8F0', '#FFFFFF', '#FFD24A', '#FFFFFF'];
      const cl = d.clip('<circle cx="200" cy="200" r="95"/>');
      const segs = cols.map((c, i) => { const a0 = (i / 6) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / 6) * Math.PI * 2 - Math.PI / 2; return `<path d="M200,200 L${pt(200 + Math.cos(a0) * 260, 200 + Math.sin(a0) * 260)} A260,260 0 0 1 ${pt(200 + Math.cos(a1) * 260, 200 + Math.sin(a1) * 260)}Z" fill="${c}"/>`; });
      s.push(`<g clip-path="${cl}"><g transform="translate(-12,-38)">${segs.join('')}</g>${flat('circle', { cx: 200, cy: 200, r: 95, fill: d.rg('#ffffff', { hl: 0, sh: 0 }), opacity: 0 })}<circle cx="200" cy="200" r="95" fill="${d.lg([[0, '#fff', 0.25], [0.5, '#fff', 0], [1, '#3a1c3c', 0.3]], { x1: 0.2, y1: 0.1, x2: 0.8, y2: 1 })}"/></g>`);
      s.push(flat('circle', { cx: 200, cy: 200, r: 95, fill: 'none', stroke: '#6a4a7a', 'stroke-width': 3 }), sh('ellipse', { cx: 188, cy: 162, rx: 15, ry: 12 }, '#FFFFFF', { sw: 2 }), ballGloss(200, 200, 95));
      break;
    }
    case 'lion': { // crown
      s.push(shadow(200, 300, 110));
      const cr = 'M92,280 L82,130 L140,190 L200,100 L260,190 L318,130 L308,280Z';
      s.push(sh('path', { d: cr }, '#FFC93C', { grad: { cx: 0.35, cy: 0.3 } }), sh('rect', { x: 88, y: 252, width: 224, height: 42, rx: 10 }, '#F5B52A'));
      for (const [x, y, r] of [[82, 126, 12], [200, 96, 14], [318, 126, 12]]) s.push(sh('circle', { cx: x, cy: y, r }, '#FFE27A', { sw: 2.5 }));
      s.push(sh('circle', { cx: 200, cy: 272, r: 14 }, '#F2585E', { sw: 2.5 }), sh('circle', { cx: 140, cy: 272, r: 10 }, '#5AA9F0', { sw: 2.5 }), sh('circle', { cx: 260, cy: 272, r: 10 }, '#6FD08C', { sw: 2.5 }));
      s.push(sh('path', { d: 'M200,180 l14,24 l-14,24 l-14,-24Z' }, '#C78BF5', { sw: 2.5 }));
      s.push(gloss(120, 200, 8, 30, 0.6), sparkle(240, 150, 12));
      break;
    }
    case 'pig': { // spinning top
      s.push(shadow(200, 330, 60));
      s.push(sh('rect', { x: 190, y: 70, width: 20, height: 60, rx: 8 }, '#C78BF5'));
      const top = 'M200,325 L110,210 C100,160 300,160 290,210Z';
      s.push(sh('path', { d: 'M200,328 L190,310 L210,310Z' }, '#9A8AB0', { sw: 2 }));
      s.push(sh('path', { d: top }, '#FF8FB0', { grad: { cx: 0.35, cy: 0.3 } }));
      const cl = d.clip(`<path d="${top}"/>`);
      s.push(`<g clip-path="${cl}">${flat('rect', { x: 100, y: 205, width: 200, height: 22, fill: '#FFE066' })}${flat('rect', { x: 100, y: 240, width: 200, height: 20, fill: '#6FC0F5' })}${flat('rect', { x: 100, y: 272, width: 200, height: 16, fill: '#FFE066' })}<path d="${top}" fill="${d.lg([[0, '#fff', 0.3], [0.45, '#fff', 0], [1, '#3a1c3c', 0.3]], { x1: 0, y1: 0, x2: 1, y2: 0 })}"/></g>`);
      s.push(sh('ellipse', { cx: 200, cy: 175, rx: 92, ry: 26 }, '#FFB3CA', { sw: 3 }), sh('circle', { cx: 200, cy: 172, r: 14 }, '#C78BF5', { sw: 2.5 }), gloss(150, 172, 26, 6, 0.6));
      break;
    }
    case 'chick': { // blocks
      s.push(shadow(200, 318, 120));
      const cube = (x, y, a, c, sym) => {
        const top = `M${x},${y} L${x + a},${y - a * 0.45} L${x + 2 * a},${y} L${x + a},${y + a * 0.45}Z`;
        const left = `M${x},${y} L${x + a},${y + a * 0.45} L${x + a},${y + a * 1.55} L${x},${y + a * 1.1}Z`;
        const right = `M${x + a},${y + a * 0.45} L${x + 2 * a},${y} L${x + 2 * a},${y + a * 1.1} L${x + a},${y + a * 1.55}Z`;
        const o = D(c, 0.5);
        const cx = x + a * 0.5, cy = y + a * 0.78;
        const symbol = sym === 'star' ? `<path d="M${cx},${cy - 16} l5,10 l11,1 l-8,8 l2,11 l-10,-5 l-10,5 l2,-11 l-8,-8 l11,-1Z" fill="#fff" opacity="0.95"/>` : sym === 'heart' ? `<path d="M${cx},${cy + 12} C${cx - 18},${cy} ${cx - 12},${cy - 14} ${cx},${cy - 4} C${cx + 12},${cy - 14} ${cx + 18},${cy} ${cx},${cy + 12}Z" fill="#fff"/>` : `<circle cx="${cx}" cy="${cy}" r="12" fill="#fff"/>`;
        return `<path d="${left}" fill="${c}" stroke="${o}" stroke-width="3" stroke-linejoin="round"/><path d="${right}" fill="${D(c, 0.18)}" stroke="${o}" stroke-width="3" stroke-linejoin="round"/><path d="${top}" fill="${L(c, 0.3)}" stroke="${o}" stroke-width="3" stroke-linejoin="round"/>${symbol}`;
      };
      s.push(cube(90, 220, 56, '#6FC0F5', 'star'), cube(202, 220, 56, '#7CD08C', 'circle'), cube(146, 132, 56, '#FF7B8C', 'heart'));
      break;
    }
    case 'cow': { // bell
      s.push(shadow(200, 312, 90));
      s.push(sh('path', { d: 'M150,92 C150,60 250,60 250,92', fill: 'none' }, '#C4362E'), `<path d="M150,100 C150,52 250,52 250,100" fill="none" stroke="#E2463E" stroke-width="16" stroke-linecap="round"/>`);
      s.push(sh('circle', { cx: 200, cy: 292, r: 22 }, '#D99A2B'));
      s.push(sh('path', { d: 'M110,280 C120,250 126,210 130,170 C136,120 166,100 200,100 C234,100 264,120 270,170 C274,210 280,250 290,280 C292,292 108,292 110,280Z' }, '#FFCB3E', { grad: { cx: 0.35, cy: 0.3 } }));
      s.push(sh('path', { d: 'M100,282 C100,268 300,268 300,282 C300,302 100,302 100,282Z' }, '#F5B52A'));
      s.push(sh('path', { d: 'M200,108 C170,90 150,100 160,118 C170,130 192,120 200,108 C208,120 230,130 240,118 C250,100 230,90 200,108Z' }, '#E2463E', { sw: 2.5 }), sh('circle', { cx: 200, cy: 110, r: 10 }, '#C4362E', { sw: 2.5 }));
      s.push(gloss(160, 180, 10, 40, 0.65, 8));
      break;
    }
    case 'koala': { // rubber duck
      s.push(shadow(200, 300, 110));
      s.push(sh('path', { d: 'M90,215 C90,180 120,170 150,190 C190,210 250,200 290,170 C310,160 320,190 308,220 C296,270 250,295 190,295 C130,295 90,260 90,215Z' }, '#FFD84A', { grad: { cx: 0.4, cy: 0.3 } }));
      s.push(sh('path', { d: 'M150,228 C170,205 220,205 236,232 C210,250 175,252 150,228Z' }, '#FFC21E', { sw: 2.5 }));
      s.push(sh('circle', { cx: 150, cy: 140, r: 56 }, '#FFD84A'));
      s.push(sh('path', { d: 'M96,140 C70,132 62,150 70,158 C82,168 100,160 104,156Z' }, '#FF8C2E', { sw: 2.5 }));
      s.push(flat('circle', { cx: 132, cy: 126, r: 10, fill: '#2A1C30' }), flat('circle', { cx: 135, cy: 122, r: 4, fill: '#fff' }), flat('ellipse', { cx: 120, cy: 152, rx: 9, ry: 5, fill: '#FF8FA6', opacity: 0.6 }));
      s.push(gloss(165, 108, 18, 8, 0.6, -20), gloss(250, 220, 26, 7, 0.5, -15));
      break;
    }
    case 'elephant': { // soap bubbles
      s.push(shadow(170, 330, 70));
      s.push(sh('rect', { x: 128, y: 230, width: 14, height: 100, rx: 7, transform: 'rotate(-20 135 280)' }, '#C78BF5'));
      s.push(`<circle cx="150" cy="210" r="34" fill="none" stroke="${D('#C78BF5', 0.4)}" stroke-width="16"/><circle cx="150" cy="210" r="34" fill="none" stroke="#C78BF5" stroke-width="10"/>`);
      const bub = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${d.rg('#BFE6FF', { hl: 0.6, sh: 0.0, cx: 0.5, cy: 0.5, r: 0.55 })}" opacity="0.8"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#6FAEE6" stroke-width="3.5"/><path d="M${x + r * 0.2},${y + r * 0.9} A${r * 0.9},${r * 0.9} 0 0 0 ${x + r * 0.9},${y + r * 0.2}" stroke="#F7A8D8" stroke-width="4" fill="none" opacity="0.7"/>${gloss(x - r * 0.38, y - r * 0.4, r * 0.28, r * 0.15, 0.95, -40)}${flat('circle', { cx: x - r * 0.5, cy: y - r * 0.48, r: r * 0.08, fill: '#fff' })}`;
      s.push(bub(150, 210, 30), bub(232, 160, 50), bub(290, 250, 32), bub(170, 100, 28), bub(282, 82, 20));
      break;
    }
    case 'hamster': { // running wheel
      s.push(shadow(200, 330, 110));
      s.push(`<path d="M120,330 L200,180 L280,330" stroke="${D('#9A8AB0', 0.4)}" stroke-width="20" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M120,330 L200,180 L280,330" stroke="#B8A9D9" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
      s.push(`<circle cx="200" cy="180" r="118" fill="none" stroke="${D('#6FC0F5', 0.45)}" stroke-width="30"/><circle cx="200" cy="180" r="118" fill="none" stroke="#6FC0F5" stroke-width="24"/>`);
      for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; s.push(`<line x1="${f1(200 + Math.cos(a) * 108)}" y1="${f1(180 + Math.sin(a) * 108)}" x2="${f1(200 + Math.cos(a) * 128)}" y2="${f1(180 + Math.sin(a) * 128)}" stroke="#4E9ED8" stroke-width="3"/>`); }
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.3; s.push(`<line x1="200" y1="180" x2="${f1(200 + Math.cos(a) * 104)}" y2="${f1(180 + Math.sin(a) * 104)}" stroke="#FF9FB8" stroke-width="7" stroke-linecap="round"/>`); }
      s.push(`<path d="M120,95 A118,118 0 0 1 200,62" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.7"/>`);
      s.push(sh('circle', { cx: 200, cy: 180, r: 20 }, '#FFD24A'));
      break;
    }
  }
  d.add(...s);
  return d.svg();
}
