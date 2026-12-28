// Szenen, Ebenen und Symbole für Kapitel 3 im Stil Herbarium.
// Ebenen ohne Schrift halten, sonst wird die Schrift in jede Datei eingebettet.
import { Art, C, rng, layerShadow } from './herbarium.mjs';

const W = 1280, H = 720;
const layer = seed => new Art(W, H, { seed });
const SAND = '#e2c98f', SANDDARK = '#c9a96a', CACTUS = '#5b8a52', PAPER = '#efe6d2', ROOT = '#8b6a4a', ROOTDARK = '#5f4630', GLOW = '#d6f08a', VIOLET = '#8a6bb0';

function door(a, x, y, w, h, fill = C.frame) {
  a.rect(x - 8, y - 8, w + 16, h + 8, C.rockDark, { sh: true });
  a.rect(x, y, w, h, fill, { exact: true });
  a.rect(x + 8, y + 10, w - 16, h * .45, C.glass, { op: .6, exact: true });
  a.ell(x + w - 14, y + h * .58, 4, 4, C.metal);
}
function mound(seed, x, y) {
  const a = layer(seed);
  a.ell(x, y, 26, 8, C.soil, { sh: true });
  a.line(`M${x + 14},${y} V${y - 34}`, C.wood, 3);
  a.rect(x + 4, y - 50, 22, 16, C.label, { exact: true });
  return a;
}
function wall(a, top, fill, line) {
  a.rect(0, 0, W, H, fill, { exact: true });
  let st = '';
  for (let y = 40; y < top; y += 34) for (let x = (y / 34) % 2 ? 0 : 60; x < W; x += 120) st += ` M${x},${y} h110`;
  a.line(st, line, 1.5, { op: .5 });
}

// ---------- Bergstation ----------
export function bergstation() {
  const a = new Art(W, H, { seed: 301 });
  a.rect(0, 0, W, H, C.sky, { exact: true });
  a.poly([[0, 300], [160, 160], [330, 240], [520, 90], [700, 220], [900, 120], [1080, 200], [1280, 140], [1280, 560], [0, 560]], C.snowShade, { j: 4 });
  a.poly([[400, 150], [520, 90], [640, 170], [560, 160], [520, 130], [470, 170]], C.snow, { j: 2 });
  a.poly([[820, 160], [900, 120], [980, 170], [930, 160]], C.snow, { j: 2 });
  a.poly([[0, 420], [300, 360], [700, 400], [1000, 330], [1280, 380], [1280, 560], [0, 560]], C.mtnFar, { j: 3 });
  // Tiefblick rechts oben
  a.poly([[1040, 250], [1120, 196], [1280, 186], [1280, 260]], C.mtnNear, { op: .6, j: 2 });
  for (const [x, y] of [[1130, 214], [1160, 210], [1190, 206], [1222, 204]]) { a.poly([[x, y], [x, y - 8], [x + 8, y - 13], [x + 16, y - 8], [x + 16, y]], C.glass, { op: .9 }); a.line(`M${x},${y - 8} L${x + 8},${y - 13} L${x + 16},${y - 8}`, C.frame, 1.5); }
  a.line('M1252,204 C1246,190 1258,180 1250,166', C.leafDark, 3);
  // Boden aus Fels und Schnee
  a.poly([[0, 560], [W, 560], [W, H], [0, H]], C.rock, { j: 2 });
  a.poly([[0, 560], [W, 560], [W, 590], [0, 600]], C.snowShade, { op: .7 });
  const r = rng(3);
  for (let i = 0; i < 18; i++) a.ell(r() * W, 610 + r() * 100, 14 + r() * 16, 6 + r() * 6, C.rockDark, { op: .5 });
  // Station der Seilbahn links
  a.poly([[0, 250], [300, 270], [300, 300], [0, 290]], C.frame, { sh: true });
  a.rect(20, 290, 26, 270, C.rockDark, { exact: true });
  a.line('M0,240 L300,262', C.ink, 2.5);
  a.ell(240, 268, 24, 24, C.metalDark, { sh: true });
  a.rect(90, 330, 170, 200, C.red, { sh: true });
  a.rect(104, 346, 142, 80, C.glass, { exact: true });
  a.line('M175,346 V426', C.red, 5);
  a.line('M175,300 V330', C.ink, 3);
  // Haus 5: Glashaus mit Wüste
  a.poly([[360, 524], [360, 360], [475, 300], [590, 360], [590, 524]], C.glass, { op: .8, sh: true });
  a.line('M360,360 L475,300 L590,360 M418,330 V524 M532,330 V524 M360,440 H590', C.frame, 5);
  a.ell(400, 500, 14, 26, CACTUS); a.ell(550, 496, 10, 20, CACTUS);
  door(a, 430, 400, 90, 124, C.frame);
  a.rect(456, 312, 38, 24, C.label, { exact: true });
  a.text(475, 330, '5', { size: 20 });
  // Haus 6: Steinhaus, Archiv
  a.poly([[680, 524], [680, 350], [805, 290], [930, 350], [930, 524]], '#a39a8a', { sh: true, j: 2 });
  let st = '';
  for (let y = 370; y < 524; y += 28) st += ` M680,${y} H930`;
  a.line(st, C.rockDark, 1.5, { op: .5 });
  a.poly([[668, 354], [805, 284], [942, 354], [930, 362], [805, 300], [680, 362]], C.frame, { sh: true });
  a.rect(760, 400, 90, 124, C.wood, { sh: true });
  a.line('M805,400 V524', C.ink, 2, { op: .4 });
  a.rect(792, 452, 26, 30, C.metalDark, { exact: true });
  a.ell(805, 462, 5, 5, C.ink);
  a.rect(780, 318, 50, 24, C.label, { exact: true });
  a.text(805, 336, '6', { size: 20 });
  // Fels mit Stollentür
  a.poly([[960, 560], [990, 300], [1080, 250], [1200, 270], [1280, 300], [1280, 560]], C.rockDark, { j: 4 });
  a.poly([[1040, 530], [1040, 360], [1110, 320], [1180, 360], [1180, 530]], '#4a4640', { sh: true });
  a.rect(1050, 370, 120, 160, C.metalDark, { exact: true });
  a.line('M1050,410 H1170 M1050,450 H1170 M1050,490 H1170', C.metal, 3, { op: .6 });
  a.rect(1066, 336, 88, 22, C.label, { exact: true });
  a.text(1110, 352, 'Stollen', { size: 16 });
  // Sprachschloss
  a.rect(1192, 388, 58, 76, C.metal, { sh: true });
  for (let y = 400; y < 440; y += 8) a.line(`M1202,${y} H1240`, C.ink, 2, { op: .7 });
  a.ell(1221, 450, 6, 6, C.red);
  // Felsbeet
  a.poly([[600, 590], [610, 552], [800, 548], [804, 590]], C.rockDark, { sh: true });
  a.ell(702, 556, 96, 10, C.soil);
  return a;
}
export function bergstationArchivOffen() {
  const a = layer(302);
  a.rect(760, 400, 90, 124, '#3a3428', { exact: true });
  a.poly([[760, 400], [730, 408], [730, 528], [760, 524]], C.wood, { sh: true });
  a.rect(770, 440, 60, 6, C.woodPale, { exact: true, op: .5 });
  return a;
}
export function bergstationStollenOffen() {
  const a = layer(303);
  a.rect(1050, 370, 120, 160, '#1f1d1a', { exact: true });
  a.rect(1050, 340, 120, 30, C.metalDark, { exact: true });
  a.ell(1221, 450, 6, 6, C.leaf);
  return a;
}
export const bergstationMound = () => mound(304, 700, 572);

// ---------- Haus 5: Wüste ----------
// Wüstenhaus: Sonne und Berge hinter Glas, Sonnensegel, Regale mit Sukkulenten
function haus5Wand(a) {
  a.ell(980, 236, 150, 150, '#fff4c8', { op: .5, exact: true }); a.ell(980, 236, 84, 84, '#f7d98a', { op: .8 });
  a.poly([[0, 420], [170, 300], [300, 380], [470, 260], [650, 390], [820, 320], [1010, 400], [1160, 310], [1280, 370], [1280, 530], [0, 530]], '#dcbf8c', { j: 4, op: .8 });
  a.poly([[0, 470], [240, 410], [520, 470], [800, 420], [1090, 476], [1280, 430], [1280, 530], [0, 530]], '#cfa873', { j: 4, op: .75 });
  let d = 'M0,336 H1280'; for (let x = 160; x < W; x += 160) d += ` M${x},140 V520`; a.line(d, C.frame, 5, { op: .55 });
  // Sonnensegel unter dem Dach
  for (const [x, w, c] of [[80, 210, '#c97b4a'], [300, 190, '#efe0bd'], [820, 200, '#c97b4a'], [1030, 190, '#efe0bd']]) a.poly([[x, 132], [x + w, 132], [x + w - 14, 164], [x + w * .5, 184], [x + 14, 164]], c, { sh: true });
  layerShadow(a, 140, { dy: 8, n: 3 });
  // Regale mit Töpfen
  const pot = (x, y, s, k) => { a.poly([[x - 17 * s, y - 24 * s], [x + 17 * s, y - 24 * s], [x + 12 * s, y], [x - 12 * s, y]], k % 2 ? C.terracotta : '#b07a52', { sh: true });
    if (k === 0) a.ell(x, y - 38 * s, 15 * s, 17 * s, CACTUS, { sh: true });
    if (k === 1) for (const r of [-50, -25, 0, 25, 50]) a.ell(x + r * .3 * s, y - 38 * s, 5 * s, 18 * s, '#7fa06a', { rot: r });
    if (k === 2) { a.rect(x - 7 * s, y - 62 * s, 14 * s, 40 * s, CACTUS, { rx: 6, sh: true }); a.ell(x, y - 63 * s, 7 * s, 5 * s, '#e06c8a'); }
    if (k === 3) for (const [dx, dy] of [[-9, -34], [9, -34], [0, -46], [-14, -48], [13, -52]]) a.ell(x + dx * s, y + dy * s, 9 * s, 11 * s, '#6f9a5c', { sh: true, shx: 2, shy: 2 }); };
  a.rect(80, 330, 180, 12, C.wood, { sh: true }); a.line('M100,342 l16,24 M240,342 l-16,24', C.wood, 5); [[112, 1, 1], [170, 1.1, 0], [226, .9, 2]].forEach(([x, s, k]) => pot(x, 330, s, k));
  a.rect(860, 372, 230, 12, C.wood, { sh: true }); a.line('M884,384 l16,24 M1066,384 l-16,24', C.wood, 5); [[892, 1, 3], [948, .9, 2], [1004, 1.1, 1], [1060, 1, 0]].forEach(([x, s, k]) => pot(x, 372, s, k));
  a.line('M470,140 V196 M470,196 a16,20 0 1,0 1,0', C.ink, 2.5); a.poly([[448, 214], [494, 214], [484, 246], [458, 246]], C.terracotta, { sh: true }); for (const [x, l] of [[452, 56], [464, 84], [478, 66], [490, 44]]) { a.line(`M${x},240 q-6,${l / 2} 2,${l}`, '#7fa06a', 4); for (let y = 12; y < l; y += 12) a.ell(x, 242 + y, 6, 5, '#7fa06a'); }
}
function haus5Boden(a) {
  layerShadow(a, 508, { dy: 8, n: 3, op: .05 });
  // Rippeln im Sand, Steine, Feigenkaktus, Schatten der Kakteen
  let d = ''; const r = rng(17);
  for (let i = 0; i < 26; i++) { const x = r() * 1180, y = 552 + r() * 150, w = 60 + r() * 90; d += ` M${x.toFixed(0)},${y.toFixed(0)} q${(w / 4).toFixed(0)},-7 ${(w / 2).toFixed(0)},0 t${(w / 2).toFixed(0)},0`; }
  a.line(d, '#a98850', 2.5, { op: .45 });
  a.ell(450, 540, 120, 13, C.shadow, { op: .16, exact: true }); a.ell(1010, 530, 170, 12, C.shadow, { op: .16, exact: true });
  for (const [x, y, s] of [[640, 516, 1], [676, 522, .6], [1130, 540, .9], [90, 546, .8], [240, 536, .6], [560, 690, 1], [604, 700, .6], [1210, 660, .9]]) a.poly([[x - 26 * s, y], [x - 18 * s, y - 20 * s], [x + 4 * s, y - 26 * s], [x + 24 * s, y - 12 * s], [x + 28 * s, y]], '#a58c66', { sh: true });
  for (const [x, y, rx, ry, rot] of [[530, 496, 17, 25, 0], [512, 462, 14, 20, -28], [548, 458, 14, 21, 24], [536, 430, 11, 16, 8]]) { a.ell(x, y, rx, ry, '#6b9660', { rot, sh: true }); a.line(`M${x - 5},${y - 6} l0,-3 M${x + 5},${y} l0,-3 M${x},${y + 8} l0,-3`, '#f1e9d6', 1.5); }
  a.ell(536, 412, 6, 5, '#e06c8a');
}

export function haus5() {
  const a = new Art(W, H, { seed: 311 });
  a.rect(0, 0, W, H, '#f2e3bf', { exact: true });
  // Glasdach mit Sprung
  let gl = '';
  for (let x = 0; x <= W; x += 160) gl += ` M${x},0 L${x},140`;
  a.line(gl + ' M0,140 H1280', C.frame, 6);
  a.line('M560,30 L610,70 L590,95 L650,120 M610,70 L680,60', C.white, 2.5);
  a.poly([[600, 140], [700, 140], [820, 530], [560, 530]], '#fff4c8', { op: .35 });
  // Rückwand aus Glas
  a.poly([[0, 140], [W, 140], [W, 530], [0, 530]], '#ead8ad', { op: .6 });
  haus5Wand(a);
  // Sanddünen
  a.poly([[0, 530], [300, 500], [640, 520], [960, 490], [1280, 520], [1280, H], [0, H]], SAND, { j: 3 });
  a.poly([[0, 620], [400, 600], [800, 630], [1280, 600], [1280, H], [0, H]], SANDDARK, { op: .5, j: 2 });
  haus5Boden(a);
  // Großer Kaktus
  a.rect(330, 260, 60, 270, CACTUS, { rx: 28, sh: true });
  a.rect(280, 330, 40, 110, CACTUS, { rx: 18, sh: true }); a.rect(290, 420, 50, 30, CACTUS, { exact: true });
  a.rect(400, 300, 40, 100, CACTUS, { rx: 18, sh: true }); a.rect(380, 380, 50, 30, CACTUS, { exact: true });
  let sp = '';
  for (let y = 280; y < 520; y += 22) sp += ` M330,${y} l-10,-4 M390,${y} l10,-4 M360,${y + 10} l0,-8`;
  a.line(sp, '#f1e9d6', 1.5);
  a.ell(360, 270, 14, 8, '#e06c8a');
  // Wandlampe
  a.rect(588, 200, 24, 40, C.metalDark, { exact: true });
  a.poly([[560, 240], [640, 240], [620, 290], [580, 290]], C.metal, { sh: true });
  // Vertrockneter Strauch
  a.line('M770,480 C760,420 740,380 720,350 M770,480 C780,420 810,390 820,350 M770,440 C790,420 800,410 790,380', ROOTDARK, 5);
  // Wüstenbeet
  a.rect(860, 480, 260, 44, '#b98a52', { sh: true });
  a.ell(990, 482, 128, 12, '#d9b26a');
  // kleine Kakteen
  for (const [x, h] of [[1180, 60], [1220, 40], [140, 50], [200, 34]]) { a.rect(x, 520 - h, 22, h, CACTUS, { rx: 10, sh: true }); }
  // Thermometer
  a.rect(1160, 220, 30, 160, C.white, { rx: 12, sh: true });
  a.rect(1170, 240, 10, 120, C.red, { exact: true });
  a.ell(1175, 370, 12, 12, C.red);
  // Ausgang links
  door(a, 0, 300, 56, 230, C.frame);
  return a;
}
export function haus5Schluessel() {
  const a = layer(312);
  a.ell(360, 360, 14, 14, C.ochre, { sh: true });
  a.ell(360, 360, 6, 6, CACTUS);
  a.line('M360,374 V410 M360,398 h10 M360,406 h8', C.ochre, 6);
  return a;
}
export function haus5Birne() {
  const a = layer(313);
  a.ell(600, 300, 14, 16, '#fff6d0', { sh: true });
  a.rect(593, 286, 14, 8, C.metal, { exact: true });
  return a;
}
export function haus5Kapsel() {
  const a = layer(314);
  a.ell(790, 376, 16, 20, C.red, { sh: true });
  a.line('M780,370 l20,6 M782,384 l16,-4', '#e0884a', 2);
  a.ell(790, 376, 30, 30, C.glow, { op: .15, exact: true });
  return a;
}
export const haus5Mound = () => mound(315, 990, 500);

// ---------- Haus 6: Archiv ----------
export function haus6() {
  const a = new Art(W, H, { seed: 321 });
  wall(a, 530, '#bdb3a0', '#9a907d');
  a.poly([[0, 530], [W, 530], [W, H], [0, H]], C.woodLight, { j: 1 });
  let fl = '';
  for (let x = 0; x < W; x += 80) fl += ` M${x},530 L${x - 40},720`;
  a.line(fl, C.wood, 1.5, { op: .4 });
  // Fenster
  a.rect(580, 60, 140, 110, C.glass, { sh: true });
  a.line('M650,60 V170 M580,115 H720', C.frame, 5);
  a.poly([[580, 170], [720, 170], [780, 380], [520, 380]], '#fff4c8', { op: .2 });
  // Formularschrank
  a.rect(110, 210, 160, 310, C.frame, { sh: true });
  for (let y = 226; y < 510; y += 46) { a.rect(122, y, 136, 38, '#557560', { exact: true }); a.rect(178, y + 14, 24, 8, C.metal, { exact: true }); }
  // Schreibtisch
  a.rect(470, 400, 300, 18, C.wood, { sh: true });
  a.rect(486, 418, 18, 110, C.wood, { exact: true }); a.rect(736, 418, 18, 110, C.wood, { exact: true });
  a.rect(640, 418, 110, 70, C.woodLight, { exact: true });
  a.rect(560, 380, 40, 20, C.label, { exact: true });
  a.ell(720, 390, 14, 10, C.white, { sh: true }); a.ell(720, 386, 10, 4, '#7a5a3a');
  // Stuhl
  a.rect(560, 440, 70, 12, C.wood, { exact: true }); a.rect(566, 380, 10, 60, C.wood, { exact: true });
  // Regal mit Ordnern
  a.rect(830, 190, 220, 340, C.wood, { sh: true });
  for (let y = 200; y < 520; y += 80) {
    a.rect(840, y + 66, 200, 8, C.woodLight, { exact: true });
    const r = rng(y);
    for (let x = 846; x < 1030; x += 18) a.rect(x, y + 8 + r() * 10, 14, 58 - r() * 10, ['#557560', C.ochre, C.red, '#6a7f9a'][Math.floor(r() * 4)], { exact: true });
  }
  // Saatgutbank
  a.rect(1080, 250, 170, 270, C.metalDark, { sh: true });
  for (let y = 262; y < 510; y += 30) for (let x = 1090; x < 1240; x += 38) { a.rect(x, y, 32, 24, C.metal, { exact: true }); a.rect(x + 12, y + 10, 8, 4, C.ink, { exact: true }); }
  // Ausgang links
  door(a, 0, 300, 56, 230, C.wood);
  return a;
}
export function haus6Buch() {
  const a = layer(322);
  a.rect(520, 384, 90, 18, '#557560', { sh: true });
  a.rect(526, 380, 80, 6, PAPER, { exact: true });
  return a;
}
export function haus6Formular() {
  const a = layer(323);
  a.poly([[140, 196], [220, 192], [224, 212], [144, 214]], PAPER, { sh: true });
  a.line('M150,202 H210', C.ink, 1.5, { op: .5 });
  return a;
}
export function haus6Gehaeuse() {
  const a = layer(324);
  a.rect(900, 360, 44, 30, C.ochre, { sh: true });
  a.ell(944, 375, 8, 14, C.metal);
  a.line('M900,364 l-14,-12', C.metalDark, 4);
  return a;
}
export function haus6Schublade() {
  const a = layer(325);
  a.rect(1128, 382, 32, 24, '#2e2b25', { exact: true });
  a.rect(1124, 406, 40, 14, C.metal, { sh: true });
  return a;
}

// ---------- Stollen ----------
function roots(a, op) {
  const r = rng(8);
  for (let i = 0; i < 9; i++) {
    const x = 640 + i * 55, w = 14 + r() * 16;
    a.line(`M${x},0 C${x - 30 + r() * 60},150 ${x - 40 + r() * 80},300 ${x - 20 + r() * 40},${520 - r() * 60}`, i % 2 ? ROOT : ROOTDARK, w, { op });
  }
}
export function stollen() {
  const a = new Art(W, H, { seed: 331 });
  a.rect(0, 0, W, H, '#14130f', { exact: true });
  a.poly([[0, 540], [W, 540], [W, H], [0, H]], '#1d1b16');
  roots(a, .12);
  a.ell(100, 400, 70, 160, '#2a2721', { op: .8 });
  return a;
}
export function stollenLicht() {
  const a = layer(332);
  a.rect(0, 0, W, H, '#3a362e', { exact: true });
  let st = '';
  for (let y = 40; y < 540; y += 46) st += ` M0,${y} C300,${y + 10} 900,${y - 10} 1280,${y}`;
  a.line(st, '#2c2923', 3, { op: .6 });
  a.poly([[0, 540], [W, 540], [W, H], [0, H]], '#4a4538', { j: 2 });
  a.line('M0,600 L1280,620 M0,640 L1280,660', C.metalDark, 5, { op: .6 });
  for (let x = 0; x < W; x += 70) a.line(`M${x},590 L${x - 8},680`, C.wood, 6, { op: .5 });
  // Wurzeln
  roots(a, 1);
  for (let i = 0; i < 12; i++) a.ell(660 + i * 40, 520 - (i % 3) * 20, 18, 6, ROOTDARK, { op: .7 });
  a.ell(860, 300, 260, 220, '#f2c66b', { op: .06, exact: true });
  // Nische
  a.poly([[230, 440], [236, 330], [290, 316], [344, 330], [350, 440]], '#24211c', { sh: true });
  // Eingang links
  a.ell(60, 420, 60, 170, '#6f6a60', { op: .5 });
  // Lichtschein
  a.ell(400, 600, 360, 200, GLOW, { op: .05, exact: true });
  return a;
}
export function stollenBatterie() {
  const a = layer(333);
  a.rect(276, 410, 28, 30, '#3f6b8a', { sh: true });
  a.rect(284, 404, 12, 6, C.metal, { exact: true });
  return a;
}

// ---------- Symbole ----------
const icon = (seed = 351) => new Art(100, 100, { seed, jitter: .7 });
const sh = { sh: true, shx: 3, shy: 3 };
export const ICONS3 = {
  archivschluessel: () => { const a = icon(); a.ell(30, 34, 18, 18, C.ochre, sh); a.ell(30, 34, 8, 8, C.paper); a.line('M44,46 L86,84 M70,70 l-8,8 M78,78 l-6,6', C.ochre, 8); a.rect(10, 60, 22, 16, C.label, { exact: true }); return a; },
  laborbuch: () => { const a = icon(); a.rect(18, 14, 64, 76, '#557560', { rx: 3, ...sh }); a.rect(24, 18, 6, 68, PAPER, { exact: true }); a.rect(38, 30, 36, 14, C.label, { exact: true }); a.ell(56, 64, 10, 12, C.leaf); return a; },
  formular_k1: () => { const a = icon(); a.poly([[20, 12], [76, 12], [80, 90], [22, 90]], PAPER, sh); a.rect(28, 20, 24, 10, C.red, { exact: true }); a.line('M30,42 H70 M30,54 H66 M30,66 H70 M30,78 H52', C.ink, 2, { op: .5 }); return a; },
  lampengehaeuse: () => { const a = icon(); a.rect(18, 40, 50, 30, C.ochre, sh); a.ell(70, 55, 12, 18, C.metal); a.ell(70, 55, 7, 12, C.ink); a.line('M22,44 L10,28', C.metalDark, 6); return a; },
  gluehbirne: () => { const a = icon(); a.ell(50, 40, 22, 24, '#fff6d0', sh); a.rect(40, 62, 20, 18, C.metal, { exact: true }); a.line('M42,68 H58 M42,74 H58', C.metalDark, 2); a.line('M44,40 C48,30 52,50 56,40', C.ochre, 2); return a; },
  taschenlampe: () => { const a = icon(); a.rect(14, 40, 50, 30, C.ochre, sh); a.ell(66, 55, 12, 18, '#fff6d0'); a.poly([[70, 40], [96, 24], [96, 86], [70, 70]], C.glow, { op: .4 }); a.line('M18,44 L6,28', C.metalDark, 6); return a; },
  leuchtglas: () => { const a = icon(); a.ell(50, 60, 34, 34, GLOW, { op: .3 }); a.poly([[28, 34], [72, 34], [70, 88], [30, 88]], C.glass, sh); a.rect(30, 24, 40, 12, C.wood, { exact: true }); for (const [x, y] of [[40, 64], [56, 72], [50, 54], [60, 60], [44, 78]]) a.ell(x, y, 8, 5, '#b7d36b'); return a; },
  echobluete: () => { const a = icon(); a.line('M50,92 C46,74 54,62 50,50', C.leafDark, 4); a.poly([[50, 52], [30, 20], [44, 30], [50, 12], [56, 30], [70, 20]], C.white, sh); a.ell(50, 40, 6, 6, VIOLET); a.line('M70,40 c6,4 6,12 0,16 M76,34 c10,8 10,20 0,28', VIOLET, 2.5); return a; },
  funkenkraut_samen: () => { const a = icon(); a.poly([[22, 18], [78, 22], [74, 88], [26, 84]], C.label, sh); a.line('M34,34 H66 M34,42 H58', C.ink, 2, { op: .5 }); for (const [x, y] of [[42, 64], [56, 68], [50, 56]]) a.ell(x, y, 6, 4, C.red); a.ell(50, 64, 18, 14, C.glow, { op: .3 }); return a; },
  seilgras_ableger: () => { const a = icon(); a.ell(50, 80, 22, 8, C.soil, sh); for (let i = 0; i < 5; i++) a.line(`M${40 + i * 5},80 C${30 + i * 8},50 ${44 + i * 4},30 ${36 + i * 8},12`, i % 2 ? C.leafDark : '#a8b85a', 3.5); return a; },
};
