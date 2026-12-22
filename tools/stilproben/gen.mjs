// Erzeugt 3 Stilproben derselben Szene (Haus 1 – Anzucht) als SVG.
// Aufruf: node tools/stilproben/gen.mjs docs/stil
import fs from 'node:fs';
import path from 'node:path';

const W = 1280, H = 720;

// Zufall mit Startwert, damit jede Erzeugung gleich aussieht
function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Geometrie der Szene (für alle Stile gleich) ----------
const S = [];
const poly = (p, r, o = {}) => S.push({ k: 'poly', p, r, ...o });
const rect = (x, y, w, h, r, o = {}) => S.push({ k: 'rect', x, y, w, h, r, ...o });
const ell = (cx, cy, rx, ry, r, o = {}) => S.push({ k: 'ell', cx, cy, rx, ry, r, ...o });
const pth = (d, r, o = {}) => S.push({ k: 'path', d, r, ...o });
const line = (d, r, w, o = {}) => S.push({ k: 'line', d, r, w, ...o });
const text = (x, y, t, r, size, o = {}) => S.push({ k: 'text', x, y, t, r, size, ...o });

// Himmel und Berge hinter dem Glas
rect(0, 0, W, 560, 'sky', { bg: true });
poly([[0,380],[160,250],[260,320],[420,180],[560,300],[700,220],[880,340],[1000,240],[1140,330],[1280,260],[1280,560],[0,560]], 'mtnFar', { j: 5 });
poly([[420,180],[459,213],[445,209],[433,221],[420,211],[407,221],[393,208]], 'snow', { j: 1.5 });
poly([[1000,240],[1033,268],[1021,265],[1010,274],[999,266],[988,274],[977,263]], 'snow', { j: 1.5 });
poly([[700,220],[729,245],[719,243],[710,251],[700,244],[690,251],[677,241]], 'snow', { j: 1.5 });
poly([[0,470],[220,360],[380,450],[600,380],[820,470],[1050,400],[1280,470],[1280,560],[0,560]], 'mtnNear', { j: 5, hatch: true });
rect(0, 40, W, 520, 'glass', { glass: true });
// Rahmen des Gewächshauses
rect(0, 0, W, 40, 'frame', { sh: true });
for (let x = 0; x <= W; x += 160) rect(x - 6, 40, 12, 480, 'frame');
rect(0, 296, W, 10, 'frame');
// Sockel und Boden
rect(0, 520, W, 40, 'wallLow', { sh: true });
rect(0, 560, W, 160, 'floor', { hatch: true });
line('M0,600 H1280 M0,655 H1280 M150,560 L130,600 M420,600 L405,655 M700,560 L690,600 M980,600 L995,655 M1200,560 L1210,600', 'floorLine', 2);

// Hängekörbe
for (const [x, y] of [[300, 150], [780, 130]]) {
  line(`M${x},40 V${y - 20} M${x - 26},${y - 2} L${x},${y - 20} L${x + 26},${y - 2}`, 'ink', 2);
  poly([[x - 30, y - 4], [x + 30, y - 4], [x + 22, y + 26], [x - 22, y + 26]], 'terracotta', { sh: true });
  for (let i = 0; i < 5; i++) ell(x - 30 + i * 15, y + 10 + (i % 2) * 22 + i * 6, 10, 5, 'leaf', { rot: i % 2 ? 30 : -30 });
}

// Saatgutschrank
rect(80, 296, 180, 284, 'wood', { sh: true });
rect(72, 282, 196, 16, 'wood', { sh: true });
for (let c = 0; c < 3; c++) for (let rI = 0; rI < 5; rI++) {
  const x = 95 + c * 52, y = 310 + rI * 52;
  rect(x, y, 46, 44, 'woodLight');
  rect(x + 9, y + 8, 28, 11, 'label');
  ell(x + 23, y + 32, 4, 4, 'ink');
}

// Hochbeet
rect(320, 486, 460, 104, 'terracotta', { sh: true });
rect(312, 474, 476, 18, 'terracottaDark', { sh: true });
rect(328, 470, 444, 10, 'soil');
for (const x of [360, 410, 460, 510, 565, 615]) {
  line(`M${x},474 C${x - 2},466 ${x + 2},462 ${x},454`, 'leaf', 3);
  ell(x - 8, 455, 8, 4, 'leaf', { rot: -30 });
  ell(x + 8, 452, 8, 4, 'leaf', { rot: 30 });
}
// Leiterling, noch jung
line('M700,474 C690,450 716,430 700,406 C690,388 706,372 698,356', 'leaf', 4);
for (const [x, y, rI] of [[688, 444, -35], [714, 424, 30], [688, 396, -30], [710, 376, 35], [692, 358, -20]]) ell(x, y, 11, 5, 'leaf', { rot: rI });
line('M742,474 V430', 'wood', 3);
rect(716, 410, 64, 24, 'label', { sh: true, rot: -4, cx: 748, cy: 422 });
text(748, 428, 'Leiterling', 'ink', 15, { hand: true, rot: -4 });

// Wärmelampe
line('M550,40 V300', 'ink', 2);
ell(550, 380, 120, 70, 'glow', { glow: true });
poly([[510, 330], [590, 330], [572, 300], [528, 300]], 'metal', { sh: true });
ell(550, 332, 16, 5, 'glowCore');

// Hocker mit dem Sämling
rect(805, 528, 80, 12, 'wood', { sh: true });
rect(812, 540, 10, 52, 'wood');
rect(868, 540, 10, 52, 'wood');
poly([[818, 474], [872, 474], [864, 528], [826, 528]], 'terracotta', { sh: true });
rect(812, 464, 66, 12, 'terracottaDark');
line('M845,466 C842,450 850,440 846,426', 'leaf', 4);
ell(832, 438, 14, 6, 'leaf', { rot: -25 });
ell(860, 434, 14, 6, 'leaf', { rot: 25 });
line('M846,426 q7,-10 -1,-15 q-7,2 -2,8', 'leaf', 3);

// Mika
ell(960, 644, 58, 10, 'shadow', { soft: true });
poly([[930, 482], [958, 482], [955, 630], [932, 630]], 'trousers', { hatch: true });
poly([[962, 482], [990, 482], [988, 630], [965, 630]], 'trousers', { hatch: true });
poly([[926, 622], [958, 622], [960, 646], [916, 646]], 'boots');
poly([[962, 622], [994, 622], [1006, 646], [962, 646]], 'boots');
poly([[912, 368], [1006, 368], [1014, 494], [906, 494]], 'jacket', { sh: true });
line('M960,380 V490 M916,452 H950 M970,452 H1004', 'jacketLine', 2);
poly([[908, 374], [926, 380], [915, 408], [893, 400]], 'jacket');
poly([[994, 372], [1012, 375], [1022, 460], [1004, 462]], 'jacket');
rect(950, 334, 20, 24, 'skin');
poly([[926, 352], [994, 352], [998, 380], [922, 380]], 'scarf', { sh: true });
poly([[978, 372], [1000, 374], [1008, 424], [990, 420]], 'scarf');
ell(1013, 466, 9, 9, 'skin');
// Gießkanne über dem Sämling
rect(856, 392, 46, 32, 'metal', { sh: true, rx: 4 });
poly([[860, 398], [826, 378], [822, 384], [858, 412]], 'metal');
line('M894,394 C894,372 864,372 864,394', 'metalLine', 5);
ell(899, 404, 9, 9, 'skin');
for (const [x, y] of [[822, 394], [826, 408], [820, 420]]) ell(x, y, 2.5, 4, 'lens');
// Kopf
ell(960, 306, 34, 38, 'skin', { sh: true });
pth('M925,302 Q924,262 960,261 Q997,262 996,302 L996,326 Q988,302 975,293 Q955,302 935,297 L929,326 Z', 'hair');
rect(931, 274, 58, 16, 'metal', { rx: 7 });
ell(946, 282, 8, 7, 'lens');
ell(974, 282, 8, 7, 'lens');
ell(948, 312, 3, 3.5, 'ink');
ell(972, 312, 3, 3.5, 'ink');
line('M941,302 L954,300 M966,299 L979,302 M960,316 l-3,7 h5 M951,331 Q962,336 971,327', 'ink', 2.2);

// Gernot
ell(1140, 644, 64, 10, 'shadow', { soft: true });
ell(1140, 614, 26, 26, 'tire');
ell(1140, 614, 9, 9, 'metal');
rect(1094, 470, 92, 132, 'robot', { rx: 14, sh: true });
rect(1110, 494, 60, 62, 'robotDark', { rx: 6 });
text(1140, 532, 'HW-2', 'eyeGlow', 18, { mono: true });
rect(1132, 450, 16, 22, 'metal');
rect(1100, 384, 80, 68, 'robot', { rx: 18, sh: true });
rect(1110, 401, 60, 30, 'visor', { rx: 12 });
line('M1121,410 L1137,417 M1159,417 L1175,410', 'eyeGlow', 4);
poly([[1106, 390], [1174, 390], [1168, 368], [1112, 368]], 'hat', { sh: true });
rect(1092, 384, 54, 9, 'hat');
line('M1166,368 L1178,344', 'ink', 2.5);
ell(1179, 342, 5, 5, 'accent');
// Besen und Arme
line('M1050,440 L1076,632', 'wood', 8);
poly([[1060, 618], [1096, 616], [1110, 652], [1046, 654]], 'ochre', { sh: true });
line('M1098,500 L1070,510 L1057,480 M1098,540 L1074,560 L1069,580', 'metalLine', 8);
ell(1056, 478, 7, 7, 'robotDark');
ell(1069, 580, 7, 7, 'robotDark');
for (const [x, y, rI] of [[1030, 650, 6], [1018, 640, 4], [1122, 652, 5], [1036, 632, 3]]) ell(x, y, rI, rI, 'dust', { soft: true });

// Schild des Hauses
rect(40, 70, 240, 58, 'label', { sh: true, rot: -3, cx: 160, cy: 99 });
ell(160, 78, 5, 5, 'accent');
text(160, 112, 'Haus 1 · Anzucht', 'ink', 28, { hand: true, rot: -3 });

// ---------- Stile ----------
const PAL = {
  a: { sky: '#e9e2cf', mtnFar: '#bcc6b1', snow: '#f7f2e6', mtnNear: '#93ab95', frame: '#3f5e4c', floor: '#cdb994', floorLine: '#a8946c', wallLow: '#a98b63', wood: '#8a5a3b', woodLight: '#b07a52', label: '#f1e9d6', ink: '#2b2a28', terracotta: '#c3653f', terracottaDark: '#a4502f', soil: '#5a4130', leaf: '#5f9a5c', metal: '#7d8b86', metalLine: '#66736e', glow: '#f3d27a', glowCore: '#fff1b8', shadow: '#3a2e22', trousers: '#4f5d6b', boots: '#3b2c24', jacket: '#d79a3a', jacketLine: '#a8732a', scarf: '#b8423b', skin: '#e8bd98', hair: '#3a2a22', lens: '#9ec7c4', robot: '#c9cfc4', robotDark: '#56635c', visor: '#24302b', eyeGlow: '#ffd36b', hat: '#3f5e4c', accent: '#b8423b', ochre: '#d9b25a', dust: '#bba67c', tire: '#2b2a28' },
  b: { sky: 'url(#skyG)', mtnFar: '#9cc7b8', snow: '#ffffff', mtnNear: '#6fae8f', frame: '#2d5b49', floor: '#e6d3a8', floorLine: '#d4bd8c', wallLow: '#c9a978', wood: '#9b5e3c', woodLight: '#c98756', label: '#fff7e6', ink: '#1f2a26', terracotta: '#e0774a', terracottaDark: '#c35f36', soil: '#5b3d2b', leaf: '#43a35f', metal: '#93a3a0', metalLine: '#7a8b88', glow: '#ffe08a', glowCore: '#fff6c8', shadow: '#1f2a26', trousers: '#3f5873', boots: '#2e2622', jacket: '#f0a23a', jacketLine: '#d4862a', scarf: '#e0485a', skin: '#f1c6a2', hair: '#2c2220', lens: '#8fd6e0', robot: '#dfe4df', robotDark: '#4b5d57', visor: '#1b2522', eyeGlow: '#ffcf4a', hat: '#2d5b49', accent: '#e0485a', ochre: '#f2c35b', dust: '#d9c497', tire: '#1f2a26' },
  c: (() => {
    const paper = '#f4efe3', green = '#86b393', red = '#d0694a', yellow = '#e9c560', ink = '#24302b';
    return { sky: paper, mtnFar: paper, snow: paper, mtnNear: green, frame: paper, floor: paper, floorLine: ink, wallLow: green, wood: red, woodLight: paper, label: paper, ink, terracotta: red, terracottaDark: red, soil: ink, leaf: green, metal: paper, metalLine: ink, glow: yellow, glowCore: yellow, shadow: ink, trousers: green, boots: ink, jacket: yellow, jacketLine: ink, scarf: red, skin: paper, hair: ink, lens: paper, robot: paper, robotDark: green, visor: ink, eyeGlow: yellow, hat: green, accent: red, ochre: yellow, dust: paper, tire: ink };
  })(),
};

const STYLE = {
  a: { name: 'Herbarium', jitter: 1, paperShadow: true, stroke: false, texture: true },
  b: { name: 'Flach', jitter: 0, paperShadow: false, stroke: false, texture: false },
  c: { name: 'Tusche', jitter: 0.6, paperShadow: false, stroke: true, texture: false },
};

const f1 = n => Math.round(n * 10) / 10;

function jitterPts(pts, amount, rnd) {
  if (!amount) return pts;
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    out.push([a[0] + (rnd() - .5) * 2 * amount, a[1] + (rnd() - .5) * 2 * amount]);
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const steps = Math.floor(len / 60);
    for (let s = 1; s <= steps; s++) {
      const t = s / (steps + 1);
      out.push([a[0] + (b[0] - a[0]) * t + (rnd() - .5) * amount, a[1] + (b[1] - a[1]) * t + (rnd() - .5) * amount]);
    }
  }
  return out;
}

function shapeMarkup(it, st, pal, rnd, fill, extra = '') {
  const tr = it.rot && it.k !== 'ell' && it.k !== 'text' ? ` transform="rotate(${it.rot} ${it.cx} ${it.cy})"` : '';
  if (it.k === 'poly' || (it.k === 'rect' && !it.rx && st.jitter && !it.bg && !it.glass)) {
    let pts = it.k === 'poly' ? it.p : [[it.x, it.y], [it.x + it.w, it.y], [it.x + it.w, it.y + it.h], [it.x, it.y + it.h]];
    const amt = st.jitter * (it.j ?? 1.6);
    pts = jitterPts(pts, amt, rnd);
    return `<polygon points="${pts.map(p => f1(p[0]) + ',' + f1(p[1])).join(' ')}" fill="${fill}"${extra}${tr}/>`;
  }
  if (it.k === 'rect') return `<rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}"${it.rx ? ` rx="${it.rx}"` : ''} fill="${fill}"${extra}${tr}/>`;
  if (it.k === 'ell') return `<ellipse cx="${it.cx}" cy="${it.cy}" rx="${it.rx}" ry="${it.ry}" fill="${fill}"${extra}${it.rot ? ` transform="rotate(${it.rot} ${it.cx} ${it.cy})"` : ''}/>`;
  if (it.k === 'path') return `<path d="${it.d}" fill="${fill}"${extra}/>`;
  return '';
}

function render(key) {
  const st = STYLE[key], pal = PAL[key], rnd = rng(7);
  const out = [];
  const defs = [];
  if (key === 'b') {
    defs.push('<linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3e0"/><stop offset="1" stop-color="#eef7f0"/></linearGradient>');
    defs.push('<linearGradient id="glassG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".28"/><stop offset=".6" stop-color="#ffffff" stop-opacity="0"/></linearGradient>');
    defs.push('<radialGradient id="glowG"><stop offset="0" stop-color="#ffe08a" stop-opacity=".7"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>');
  }
  if (key === 'a') {
    defs.push('<radialGradient id="glowG"><stop offset="0" stop-color="#f3d27a" stop-opacity=".6"/><stop offset="1" stop-color="#f3d27a" stop-opacity="0"/></radialGradient>');
    defs.push('<filter id="paper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .23 0 0 0 0 .18 0 0 0 0 .12 .55 0 0 0 -.18"/></filter>');
    defs.push('<filter id="fibre" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .25" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 .95 .4 0 0 0 -.12"/></filter>');
  }
  if (key === 'c') {
    defs.push('<pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><line x1="0" y1="0" x2="0" y2="7" stroke="#24302b" stroke-width="1.1" opacity=".55"/></pattern>');
    defs.push('<pattern id="dots" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#24302b" opacity=".5"/></pattern>');
  }
  const font = 'Caveat, \'Segoe Print\', \'Comic Sans MS\', cursive';
  for (const it of S) {
    const col = pal[it.r];
    if (it.k === 'line') {
      const c = st.stroke && !['leaf'].includes(it.r) ? pal.ink : col;
      const op = it.r === 'floorLine' ? (key === 'c' ? ' opacity=".5"' : ' opacity=".6"') : '';
      out.push(`<path d="${it.d}" fill="none" stroke="${c}" stroke-width="${st.stroke ? Math.max(it.w, 2.2) : it.w}" stroke-linecap="round" stroke-linejoin="round"${op}/>`);
      continue;
    }
    if (it.k === 'text') {
      const ff = it.mono ? 'ui-monospace, Menlo, monospace' : it.hand && key !== 'b' ? font : 'Inter, system-ui, sans-serif';
      const fw = it.mono || key === 'b' ? ' font-weight="700"' : '';
      const size = key === 'b' && it.hand ? it.size * 0.72 : it.size;
      out.push(`<text x="${it.x}" y="${it.y}" text-anchor="middle" font-family="${ff}" font-size="${size}"${fw} fill="${col}"${it.rot ? ` transform="rotate(${it.rot} ${it.x} ${it.y})"` : ''}>${it.t}</text>`);
      continue;
    }
    if (it.glass) {
      if (key === 'b') out.push(`<rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" fill="url(#glassG)"/>`);
      if (key === 'a') out.push(`<rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" fill="#ffffff" opacity=".14"/>`);
      continue;
    }
    if (it.glow) {
      if (key === 'c') out.push(`<ellipse cx="${it.cx}" cy="${it.cy}" rx="${it.rx}" ry="${it.ry}" fill="url(#dots)"/>`);
      else out.push(`<ellipse cx="${it.cx}" cy="${it.cy}" rx="${it.rx}" ry="${it.ry}" fill="url(#glowG)"/>`);
      continue;
    }
    if (it.soft) {
      if (key === 'c') { out.push(shapeMarkup(it, st, pal, rnd, 'url(#hatch)')); continue; }
      const op = it.r === 'dust' ? .7 : key === 'a' ? .22 : .16;
      out.push(shapeMarkup(it, st, pal, rnd, col, ` opacity="${op}"`));
      continue;
    }
    if (st.paperShadow && it.sh) {
      out.push(`<g transform="translate(4 5)" opacity=".24">${shapeMarkup(it, st, pal, rng(99), pal.shadow)}</g>`);
    }
    const stroke = st.stroke && !it.bg ? ` stroke="${pal.ink}" stroke-width="2.2" stroke-linejoin="round"` : '';
    out.push(shapeMarkup(it, st, pal, rnd, col, stroke));
    if (key === 'c' && it.hatch) out.push(shapeMarkup(it, { ...st, jitter: 0 }, pal, rnd, 'url(#hatch)'));
    if (key === 'b' && it.sh && it.k === 'rect' && it.w > 30 && !it.rot) {
      // flacher Schatten rechts unten als Lichtkante
      out.push(`<rect x="${it.x + it.w - Math.min(14, it.w * .12)}" y="${it.y}" width="${Math.min(14, it.w * .12)}" height="${it.h}"${it.rx ? ` rx="${it.rx}"` : ''} fill="#000" opacity=".1"/>`);
    }
  }
  if (st.texture) {
    out.push(`<rect width="${W}" height="${H}" filter="url(#fibre)"/>`);
    out.push(`<rect width="${W}" height="${H}" filter="url(#paper)"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">\n<title>Stilprobe ${st.name}: Haus 1 – Anzucht</title>\n<defs>${defs.join('')}</defs>\n${out.join('\n')}\n</svg>\n`;
}

const dir = process.argv[2] || '.';
fs.mkdirSync(dir, { recursive: true });
const names = { a: 'probe-a-herbarium.svg', b: 'probe-b-flach.svg', c: 'probe-c-tusche.svg' };
for (const k of Object.keys(names)) {
  const file = path.join(dir, names[k]);
  fs.writeFileSync(file, render(k));
  console.log(file, fs.statSync(file).size);
}
