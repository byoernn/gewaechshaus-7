// Szene, Ebenen und Symbole für Kapitel 4 im Stil Herbarium.
// Ebenen ohne Schrift halten, sonst wird die Schrift in jede Datei eingebettet.
import { Art, C, rng, layerShadow } from './herbarium.mjs';

const W = 1280, H = 720;
const layer = seed => new Art(W, H, { seed });
const ICE = '#dcecf0', ICEDARK = '#a9c8d2', BRASS = '#c9a24a', VINE = '#4f7f43', VINEDARK = '#3b6233', PINK = '#e7a3b4', PAPER = '#efe6d2';

// ---------- Hof: Haus 7 ----------
export function hofEis() {
  const a = layer(401);
  a.poly([[606, 392], [606, 336], [622, 326], [640, 340], [660, 322], [684, 338], [706, 324], [736, 340], [736, 392]], ICE, { op: .9, sh: true });
  a.line('M620,392 v-30 M652,392 v-44 M690,392 v-36 M720,392 v-28', ICEDARK, 3, { op: .8 });
  for (const x of [612, 640, 668, 700, 728]) a.poly([[x - 4, 300], [x + 4, 300], [x, 318]], ICE);
  return a;
}
export function hofSiegel() {
  const a = layer(402);
  a.line('M610,330 L730,384 M730,330 L610,384', C.red, 5);
  a.ell(670, 357, 16, 16, BRASS, { sh: true });
  a.ell(670, 357, 9, 9, '#a8832f');
  return a;
}
export function hofH7Offen() {
  const a = layer(403);
  a.rect(646, 334, 50, 56, '#2f3a2c', { exact: true });
  a.poly([[646, 334], [630, 338], [630, 392], [646, 390]], C.woodLight, { sh: true });
  a.ell(671, 380, 30, 8, C.glow, { op: .25, exact: true });
  a.line('M676,334 C664,316 690,304 680,290', VINE, 4);
  return a;
}

// ---------- Pförtnerhaus: Schlüsselbrett ----------
export function torBrett() {
  const a = layer(404);
  a.rect(600, 380, 76, 96, C.wood, { sh: true });
  for (const [x, y] of [[616, 400], [638, 400], [660, 400], [616, 440], [660, 440]]) a.ell(x, y, 3, 3, C.metal);
  return a;
}
export function torSchluessel() {
  const a = layer(405);
  a.line('M638,440 V460', C.metalDark, 2);
  a.rect(632, 458, 12, 18, C.metal, { exact: true });
  a.rect(626, 444, 24, 10, C.label, { exact: true });
  return a;
}

// ---------- Wasserwerk: Ventil, Haus 2: Seil ----------
export function haus4Ventil() {
  const a = layer(406);
  a.line('M508,250 V340 M508,250 H470', C.metalDark, 10);
  a.ell(508, 300, 26, 22, C.red, { sh: true });
  a.line('M486,300 H530 M508,280 V320', '#8e2f2a', 4);
  a.rect(480, 330, 56, 18, C.label, { exact: true });
  return a;
}
export function haus2Seil() {
  const a = layer(407);
  a.line('M690,170 C700,240 680,300 700,360 C710,400 690,420 700,440', C.ochre, 5);
  a.ell(690, 168, 8, 6, C.metalDark);
  return a;
}

// ---------- Haus 7 ----------
// Rückwand: Berge hinter blindem Glas, Efeu, altes Regal, Schein von oben
function haus7Wand(a) {
  a.poly([[0, 400], [190, 280], [340, 380], [520, 250], [720, 390], [900, 300], [1100, 390], [1280, 300], [1280, 560], [0, 560]], '#a9bfa4', { j: 4, op: .7 });
  let d = 'M0,300 H1280 M0,440 H1280'; for (let x = 100; x < W; x += 100) d += ` M${x},170 V560`; a.line(d, C.frame, 4, { op: .5 });
  for (const [x, y] of [[500, 180], [900, 320], [200, 310]]) a.line(`M${x},${y} l22,30 l-10,22 l30,26 M${x + 22},${y + 30} l28,-8`, C.white, 2.5, { op: .8 });
  layerShadow(a, 170, { dy: 9, n: 3, op: .05 }); layerShadow(a, 560, { dy: -10, n: 4, op: .06 });
  a.poly([[300, 80], [420, 80], [560, 560], [180, 560]], '#fff4c8', { op: .28 });
  // Regal mit vergessenen Töpfen
  a.rect(100, 330, 12, 230, C.wood, { exact: true, sh: true }); a.rect(330, 330, 12, 230, C.wood, { exact: true, sh: true });
  for (const [y, rot] of [[352, 0], [430, 2], [508, 0]]) a.rect(94, y, 254, 12, C.woodLight, { sh: true, rot, cx: 220, cy: y });
  for (const [x, y, s, k] of [[134, 352, 1, 0], [186, 352, .8, 1], [262, 352, 1.1, 2], [308, 352, .8, 0], [146, 428, 1, 2], [226, 431, .9, 0], [290, 433, 1, 1], [130, 508, 1.1, 1], [200, 508, .9, 2], [300, 508, 1.1, 0]]) {
    a.poly([[x - 17 * s, y - 26 * s], [x + 17 * s, y - 26 * s], [x + 12 * s, y], [x - 12 * s, y]], k === 1 ? '#8a9a90' : C.terracotta, { sh: true });
    if (k !== 1) for (const r of k ? [-60, -20, 20, 60] : [-35, 35]) a.ell(x + r * .22 * s, y - 36 * s, 6 * s, 16 * s, k ? C.leaf : C.leafDark, { rot: r });
  }
  // Hängende Ranken und Efeu
  const r = rng(31);
  for (const [x, l] of [[88, 150], [158, 90], [232, 140], [330, 110], [700, 150], [760, 90], [1230, 190], [1262, 130]]) { a.line(`M${x},170 C${x - 18},${170 + l * .4} ${x + 18},${170 + l * .7} ${x - 4},${170 + l}`, VINEDARK, 5); for (let y = 14; y < l; y += 20) a.ell(x + (r() - .5) * 26, 170 + y, 14, 8, r() > .5 ? C.leaf : C.leafDark, { rot: r() * 120 - 60, sh: true, shx: 2, shy: 3 }); }
}
// Boden: Moos, Farne, Steinplatten, Pfütze
function haus7Boden(a) {
  layerShadow(a, 560, { dy: 9 });
  const r = rng(32);
  for (const p of [[[90, 600], [230, 592], [250, 632], [80, 640]], [[250, 650], [420, 640], [450, 690], [240, 700]], [[560, 676], [690, 672], [700, 712], [560, 716]]]) a.poly(p, '#8f8064', { op: .8, sh: true, shy: 3, j: 3 });
  for (let i = 0; i < 9; i++) a.ell(40 + r() * 1200, 580 + r() * 120, 60 + r() * 50, 12 + r() * 8, '#6f9a4e', { op: .45 });
  a.ell(690, 612, 74, 12, '#8fc3d6', { op: .5 }); a.ell(672, 609, 30, 4, C.white, { op: .4 });
  for (const [x, y, s] of [[60, 580, 1], [372, 576, 1.1], [1230, 600, 1.2], [700, 580, .8]]) for (let k = -3; k <= 3; k++) { const t = k * .38, l = 62 * s; a.path(`M${x},${y} Q${(x + Math.sin(t) * l * .5).toFixed(0)},${(y - l * .9).toFixed(0)} ${(x + Math.sin(t) * l * 1.2).toFixed(0)},${(y - Math.cos(t) * l * .75).toFixed(0)} Q${(x + Math.sin(t) * l * .4).toFixed(0)},${(y - l * .55).toFixed(0)} ${x + 7},${y} Z`, k % 2 ? C.leaf : C.leafDark, { sh: true, shx: 2, shy: 3 }); }
}

export function haus7() {
  const a = new Art(W, H, { seed: 411 });
  a.rect(0, 0, W, H, '#dfe8d8', { exact: true });
  // Glasdach mit Löchern
  let gl = '';
  for (let x = 0; x <= W; x += 128) gl += ` M${x},0 L${x + 40},170`;
  a.line(gl + ' M0,170 H1280 M0,80 H1280', C.frame, 6);
  a.poly([[300, 0], [420, 0], [400, 80], [330, 80]], C.sky, { op: .8 });
  a.poly([[880, 0], [1000, 0], [1010, 80], [900, 80]], C.sky, { op: .8 });
  // Lichtschein von oben
  a.poly([[880, 0], [1000, 0], [1160, 560], [760, 560]], '#fff4c8', { op: .25 });
  // Rückwand
  a.poly([[0, 170], [W, 170], [W, 560], [0, 560]], '#c9d6bf', { op: .7 });
  haus7Wand(a);
  // Boden voller Blätter
  a.poly([[0, 560], [W, 560], [W, H], [0, H]], '#7c6a4c', { j: 2 });
  const r = rng(4);
  for (let i = 0; i < 40; i++) a.ell(r() * W, 570 + r() * 140, 16 + r() * 14, 6 + r() * 5, r() > .5 ? C.leaf : C.leafDark, { op: .5, rot: r() * 180 });
  haus7Boden(a);
  // Mutterpflanze: Stamm, riesige Blätter, geschlossene Blüten
  a.line('M960,560 C950,460 990,380 960,280 C940,200 980,140 960,90', VINEDARK, 46);
  for (const [x, y, rx, ry, rot] of [[840, 300, 120, 50, -25], [1090, 260, 130, 52, 20], [860, 440, 110, 44, 15], [1080, 420, 120, 46, -15], [950, 150, 100, 40, 0], [1180, 360, 80, 34, 35], [760, 380, 80, 30, -40]]) {
    a.ell(x, y, rx, ry, VINE, { rot, sh: true });
    a.line(`M${x - rx * .8},${y} L${x + rx * .8},${y}`, VINEDARK, 3, { op: .6 });
  }
  for (const [x, y] of [[900, 230], [1030, 200], [1000, 330], [880, 370]]) { a.ell(x, y, 18, 26, '#b9809a', { sh: true }); a.line(`M${x},${y - 20} V${y + 20}`, '#9c6680', 2); }
  // Wurzeln über den Boden
  a.line('M960,560 C900,600 760,610 640,700 M960,560 C1040,610 1160,620 1280,690 M960,560 C980,620 960,660 990,720', VINEDARK, 18);
  // alte Gießkanne und Hocker
  a.poly([[560, 600], [620, 600], [612, 650], [568, 650]], C.metal, { sh: true });
  a.line('M620,612 L654,590', C.metal, 6);
  a.rect(480, 610, 50, 10, C.wood, { exact: true }); a.rect(486, 620, 8, 40, C.wood, { exact: true }); a.rect(516, 620, 8, 40, C.wood, { exact: true });
  // Eingang links
  a.rect(0, 280, 70, 280, '#a7b49e', { exact: true });
  a.rect(10, 300, 50, 260, '#f2ecd8', { op: .6, exact: true });
  return a;
}
export function haus7Ranken() {
  const a = layer(412);
  const r = rng(12);
  for (let i = 0; i < 10; i++) {
    const x = 400 + i * 28;
    a.line(`M${x},560 C${x - 40 + r() * 80},440 ${x - 40 + r() * 80},300 ${x - 20 + r() * 40},120`, i % 2 ? VINE : VINEDARK, 12 + r() * 6);
  }
  for (let i = 0; i < 18; i++) a.ell(400 + r() * 280, 150 + r() * 400, 20, 9, C.leaf, { rot: r() * 180 });
  return a;
}
export function haus7Wach() {
  const a = layer(413);
  for (const [x, y, s] of [[900, 230, 1], [1030, 200, 1.2], [1000, 330, 1], [880, 370, .9], [1120, 300, .8], [800, 280, .8]]) {
    for (let k = 0; k < 6; k++) { const t = k / 6 * Math.PI * 2; a.ell(x + Math.cos(t) * 24 * s, y + Math.sin(t) * 24 * s, 18 * s, 11 * s, k % 2 ? PINK : '#f3c6d1', { rot: t * 57, sh: true }); }
    a.ell(x, y, 12 * s, 12 * s, C.glow);
  }
  a.ell(960, 300, 300, 260, C.glow, { op: .08, exact: true });
  return a;
}

// ---------- Symbole ----------
const icon = (seed = 451) => new Art(100, 100, { seed, jitter: .7 });
const sh = { sh: true, shx: 3, shy: 3 };
export const ICONS4 = {
  funkenbluete: () => { const a = icon(); a.ell(50, 44, 34, 34, C.glow, { op: .25 }); a.line('M50,92 C46,74 54,64 50,54', C.leafDark, 4); for (let i = 0; i < 5; i++) { const t = i / 5 * Math.PI * 2; a.ell(50 + Math.cos(t) * 14, 40 + Math.sin(t) * 14, 12, 7, i % 2 ? C.red : '#e0884a', { rot: t * 57, ...sh }); } a.ell(50, 40, 7, 7, C.glow); return a; },
  seilgras: () => { const a = icon(); for (let i = 0; i < 6; i++) a.line(`M${20 + i * 3},86 C${40 + i * 4},60 ${30 + i * 6},30 ${60 + i * 4},14`, i % 2 ? C.leafDark : '#a8b85a', 4); a.rect(30, 58, 30, 10, C.ochre, { exact: true }); return a; },
  kletterseil: () => { const a = icon(); a.line('M18,50 C18,20 82,20 82,50 C82,76 26,76 26,50 C26,30 74,30 74,50 C74,66 34,66 34,50', C.ochre, 6); a.line('M74,50 L90,88', C.ochre, 6); return a; },
  entlueftungsschluessel: () => { const a = icon(); a.rect(42, 14, 16, 16, C.metal, sh); a.line('M50,30 V82', C.metal, 8); a.line('M30,82 H70', C.metal, 8); a.rect(60, 40, 26, 14, C.label, { exact: true }); return a; },
  messingsiegel: () => { const a = icon(); a.ell(50, 50, 34, 34, BRASS, sh); a.ell(50, 50, 24, 24, '#a8832f'); a.line('M38,50 H62 M50,38 V62', '#f3dc9a', 3); a.ell(38, 36, 8, 4, C.white, { op: .6 }); return a; },
  hausordnung_seite: () => { const a = icon(); a.poly([[20, 12], [76, 14], [80, 90], [22, 88]], PAPER, sh); a.line('M30,30 H66 M30,42 H70 M30,54 H62', C.ink, 2, { op: .5 }); a.ell(62, 74, 12, 12, C.red, { op: .8 }); a.line('M14,20 l10,6 l-6,6', C.ink, 1.5, { op: .3 }); return a; },
};
