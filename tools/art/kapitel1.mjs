// Szenen, Ebenen und Symbole für Hof (Prolog) und Kapitel 1 im Stil Herbarium.
// Ebenen ohne Schrift halten, sonst wird die Schrift in jede Datei eingebettet.
import { Art, C, rng } from './herbarium.mjs';

const W = 1280, H = 720;
const layer = seed => new Art(W, H, { seed });

// Glaswand von innen: Himmel und Berge durch Scheiben, Sprossen davor
function glassInterior(a, tint, seed) {
  a.rect(0, 0, W, H, tint.sky, { exact: true });
  a.poly([[0, 330], [180, 240], [330, 300], [520, 200], [700, 290], [880, 220], [1060, 300], [1280, 250], [1280, 470], [0, 470]], tint.mtn, { j: 4 });
  a.poly([[520, 200], [552, 226], [536, 224], [520, 236], [506, 224], [490, 228]], C.snow, { j: 1 });
  a.poly([[0, 0], [W, 0], [W, 90], [0, 90]], tint.roof, { op: .55 });
  let d = 'M0,90 H1280 M0,300 H1280';
  for (let x = 0; x <= W; x += 128) d += ` M${x},0 V470`;
  a.line(d, C.frame, 6, { op: .9 });
  const r = rng(seed);
  for (let i = 0; i < 7; i++) {
    const x = r() * W, y = 120 + r() * 300;
    a.line(`M${x.toFixed(0)},${y.toFixed(0)} l${(30 + r() * 40).toFixed(0)},${(-20 - r() * 30).toFixed(0)}`, C.white, 2, { op: .35 });
  }
  // Boden
  a.poly([[0, 470], [W, 470], [W, H], [0, H]], tint.floor, { j: 2 });
  let tiles = '';
  for (let y = 500; y < H; y += 44) tiles += ` M0,${y} H1280`;
  for (let x = -400; x < W + 400; x += 110) tiles += ` M${640 + (x - 640) * .55},470 L${x},720`;
  a.line(tiles, C.ink, 1, { op: .12 });
}

function door(a, x, y, w, h, fill = C.frame) {
  a.rect(x - 8, y - 8, w + 16, h + 8, C.rockDark, { sh: true });
  a.rect(x, y, w, h, fill, { exact: true });
  a.rect(x + 8, y + 10, w - 16, h * .45, C.glass, { op: .6, exact: true });
  a.ell(x + w - 14, y + h * .58, 4, 4, C.metal);
}

function bed(a, x, y, w) {
  a.poly([[x, y], [x + w, y], [x + w + 14, y + 46], [x - 14, y + 46]], C.wood, { sh: true });
  a.poly([[x + 6, y + 4], [x + w - 6, y + 4], [x + w + 4, y + 22], [x - 4, y + 22]], C.soil);
}

// ---------- Hof ----------
export function hof() {
  const a = new Art(W, H, { seed: 101 });
  a.rect(0, 0, W, H, C.sky, { exact: true });
  a.poly([[0, 300], [200, 170], [400, 240], [620, 110], [820, 230], [1020, 150], [1280, 240], [1280, 420], [0, 420]], C.mtnFar, { j: 4 });
  // Gletscher
  a.poly([[420, 190], [620, 110], [800, 220], [700, 250], [600, 228], [500, 250]], C.ice, { j: 3 });
  a.poly([[560, 140], [620, 110], [680, 150], [620, 160]], C.snow);
  a.poly([[0, 380], [1280, 360], [1280, 470], [0, 470]], C.mtnMid, { j: 3 });
  // Haus 7 hinten, vernagelt, mit Ranke
  a.rect(600, 300, 140, 90, C.glass, { exact: true });
  a.poly([[596, 300], [670, 262], [744, 300]], C.glass, { j: .8 });
  a.line('M596,300 L670,262 L744,300 M600,300 H740 M624,300 V390 M648,300 V390 M672,300 V390 M696,300 V390 M720,300 V390', C.frame, 2);
  a.poly([[602, 322], [738, 314], [738, 326], [602, 334]], C.woodLight);
  a.line('M690,390 C684,340 720,320 700,280 C690,262 716,248 736,244', C.leafDark, 7);
  a.ell(714, 316, 14, 7, C.leaf, { rot: 30 }); a.ell(700, 276, 14, 7, C.leaf, { rot: -30 });
  // Haus 1 links
  a.rect(20, 300, 300, 200, C.glass, { exact: true });
  a.poly([[14, 300], [170, 220], [326, 300]], C.glass, { j: .8 });
  let d1 = 'M14,300 L170,220 L326,300 M20,300 H320 M20,400 H320';
  for (let x = 20; x <= 320; x += 30) d1 += ` M${x},300 V500`;
  a.line(d1, C.frame, 2.5);
  for (let i = 0; i < 5; i++) a.ell(50 + i * 55, 470, 20, 12, C.leaf, { op: .5 });
  door(a, 140, 380, 70, 120);
  a.rect(150, 330, 50, 34, C.label, { sh: true });
  a.text(175, 356, '1', { size: 30 });
  // Haus 2 Mitte links, beschlagen
  a.rect(360, 330, 200, 170, '#d9e3dc', { exact: true });
  a.poly([[354, 330], [460, 270], [566, 330]], '#d9e3dc', { j: .8 });
  let d2 = 'M354,330 L460,270 L566,330 M360,330 H560 M360,415 H560';
  for (let x = 360; x <= 560; x += 25) d2 += ` M${x},330 V500`;
  a.line(d2, C.frame, 2.5);
  a.ell(420, 390, 40, 26, C.leafDark, { op: .35 }); a.ell(500, 380, 34, 30, C.leafDark, { op: .35 });
  door(a, 430, 395, 60, 105);
  a.rect(440, 348, 40, 30, C.label, { sh: true });
  a.text(460, 371, '2', { size: 26 });
  // Mauer zu Haus 3 mit Ritze und tropfendem Rohr
  a.rect(560, 420, 300, 92, C.rock, { sh: true });
  let st = '';
  for (let y = 442; y < 512; y += 22) st += ` M562,${y} H858`;
  for (let y = 420, k = 0; y < 512; y += 22, k++) for (let x = 580 + (k % 2) * 30; x < 860; x += 60) st += ` M${x},${y} V${y + 22}`;
  a.line(st, C.rockDark, 1.5, { op: .6 });
  a.poly([[700, 470], [712, 468], [716, 512], [704, 512]], C.ink, { op: .75 });
  a.line('M640,420 V390 H730 V440', C.metalDark, 8);
  a.ell(730, 452, 3, 5, C.lens); a.ell(728, 484, 2.5, 4, C.lens, { op: .8 });
  a.ell(710, 512, 22, 5, C.lens, { op: .5 });
  // Funkraum rechts: Steinhaus mit Antenne
  a.rect(900, 330, 220, 180, C.woodPale, { sh: true });
  a.poly([[884, 336], [1010, 270], [1136, 336]], C.frame, { sh: true });
  a.line('M1060,290 V180 M1040,200 H1080 M1046,220 H1074 M1052,240 H1068', C.ink, 3);
  a.rect(940, 360, 60, 44, '#3b4a42', { exact: true });
  a.line('M970,360 V404 M940,382 H1000', C.wood, 4);
  door(a, 1030, 400, 64, 110, C.wood);
  a.rect(1000, 430, 20, 30, C.metalDark, { rx: 3, sh: true });
  a.rect(1004, 436, 12, 6, C.visor, { exact: true });
  a.rect(1028, 366, 70, 26, C.label, { sh: true });
  a.text(1063, 386, 'Funk', { size: 22 });
  // Haus 4 rechts angeschnitten mit Tür und Rankgitter
  a.rect(1140, 300, 140, 212, '#c7d6cf', { exact: true });
  let d4 = 'M1140,300 H1280 M1140,400 H1280';
  for (let x = 1140; x <= 1280; x += 28) d4 += ` M${x},300 V512`;
  a.line(d4, C.frame, 2.5);
  door(a, 1150, 410, 46, 102, C.metalDark);
  a.rect(1150, 316, 40, 26, C.label, { sh: true });
  a.text(1170, 337, '4', { size: 24 });
  a.line('M1210,512 V350 H1272 V512', C.wood, 5);
  a.line('M1210,380 H1272 M1210,420 H1272 M1210,460 H1272 M1241,350 V512', C.woodLight, 3);
  // Kellertür in der Mauer zu Haus 3
  a.rect(744, 442, 48, 70, C.rockDark, { sh: true });
  a.rect(750, 448, 36, 64, C.wood, { exact: true });
  a.line('M750,466 H786 M750,488 H786', C.woodLight, 2, { op: .7 });
  a.ell(780, 482, 3, 3, C.metal);
  // Pförtnerhaus von hinten, Tür zum Gästezimmer (links vorn)
  // Boden
  a.poly([[0, 500], [W, 500], [W, H], [0, H]], '#d8cfb7', { j: 2 });
  a.poly([[0, 520], [1280, 510], [1280, 560], [0, 570]], C.gravel, { op: .5 });
  // Brunnen
  a.ell(600, 590, 90, 26, C.rockDark, { sh: true });
  a.rect(510, 560, 180, 30, C.rock, { exact: true });
  a.ell(600, 560, 90, 22, C.rock);
  a.ell(600, 560, 74, 16, C.lens);
  a.rect(592, 480, 16, 80, C.metalDark, { exact: true });
  a.line('M600,486 C620,470 640,476 648,500', C.metalDark, 6);
  a.ell(649, 512, 3, 5, C.lens);
  // Wetterstation
  a.rect(812, 420, 8, 160, C.metalDark, { exact: true, sh: true });
  a.rect(790, 470, 52, 46, C.white, { sh: true });
  a.line('M790,482 H842 M790,494 H842 M790,506 H842', C.frame, 1.5, { op: .5 });
  a.line('M816,420 L796,402 M816,420 L836,402 M816,420 V396', C.ink, 2);
  a.ell(796, 402, 6, 4, C.red); a.ell(836, 402, 6, 4, C.red); a.ell(816, 394, 6, 4, C.red);
  // Erdloch mit Sonnenbeet vorn links
  a.ell(1130, 652, 40, 14, C.soil);
  a.ell(1130, 650, 26, 8, C.ink, { op: .8 });
  a.poly([[870, 606], [1030, 602], [1046, 646], [860, 652]], C.woodLight, { sh: true });
  a.poly([[878, 610], [1024, 607], [1036, 632], [870, 636]], C.soil);
  // Pfeil zum Tor am rechten Rand
  a.poly([[1244, 600], [1270, 620], [1244, 640]], C.frame, { op: .6 });
  // Pförtnerhaus-Rückseite links mit Gästezimmertür
  a.rect(0, 360, 100, 200, C.woodPale, { sh: true });
  a.line('M0,384 H100 M0,408 H100 M0,432 H100 M0,456 H100 M0,480 H100 M0,504 H100 M0,528 H100', C.woodLight, 1.5, { op: .45 });
  door(a, 18, 430, 62, 130, C.wood);
  a.rect(26, 400, 46, 20, C.label, { sh: true });
  a.text(49, 416, 'Gäste', { size: 16 });
  return a;
}

// Gernot als ganze Figur mit Besen, steht im Hof
export function hofGernot() {
  const a = layer(111);
  const x = 230, y = 640;
  a.ell(x, y, 46, 10, C.shadow, { op: .25, exact: true });
  a.line(`M${x + 50},${y - 4} L${x + 30},${y - 170}`, C.wood, 6);
  a.poly([[x + 34, y - 20], [x + 70, y - 22], [x + 62, y + 2], [x + 38, y + 4]], C.ochre, { sh: true });
  a.rect(x - 30, y - 34, 60, 30, C.robotDark, { rx: 8 });
  a.ell(x - 18, y - 6, 9, 9, C.ink); a.ell(x + 18, y - 6, 9, 9, C.ink);
  a.rect(x - 34, y - 130, 68, 98, C.robot, { rx: 12, sh: true });
  a.rect(x - 22, y - 110, 44, 30, C.robotDark, { rx: 4 });
  a.ell(x - 10, y - 95, 4, 4, C.glow); a.ell(x + 6, y - 95, 4, 4, C.red);
  a.line(`M${x + 30},${y - 110} L${x + 46},${y - 80} L${x + 40},${y - 140}`, C.robotDark, 7);
  a.line(`M${x - 30},${y - 110} L${x - 48},${y - 74}`, C.robotDark, 7);
  a.rect(x - 32, y - 196, 64, 58, C.robot, { rx: 16, sh: true });
  a.rect(x - 24, y - 182, 48, 26, C.visor, { rx: 10 });
  a.line(`M${x - 16},${y - 172} L${x - 4},${y - 167} M${x + 4},${y - 167} L${x + 16},${y - 172}`, C.glow, 3.5);
  a.poly([[x - 36, y - 192], [x + 36, y - 192], [x + 30, y - 212], [x - 30, y - 212]], C.frame);
  a.rect(x - 40, y - 196, 44, 7, C.frame, { exact: true });
  a.line(`M${x + 22},${y - 212} L${x + 30},${y - 232}`, C.ink, 2.5);
  a.ell(x + 31, y - 234, 4, 4, C.red);
  return a;
}
export function hofWetterOffen() {
  const a = layer(112);
  a.poly([[790, 516], [842, 516], [852, 540], [800, 540]], C.white, { sh: true });
  a.rect(800, 482, 32, 26, C.ink, { exact: true, op: .8 });
  return a;
}
export function hofFunkLicht() {
  const a = layer(113);
  a.rect(1004, 436, 12, 6, '#7fd18b', { exact: true });
  a.rect(940, 360, 60, 44, C.glow, { exact: true, op: .45 });
  return a;
}
// Erdhügel mit Pflanzschild an einer Pflanzstelle
function mound(seed, x, y) {
  const a = layer(seed);
  a.ell(x, y, 26, 8, C.soil, { sh: true });
  a.line(`M${x + 14},${y} V${y - 34}`, C.wood, 3);
  a.rect(x + 4, y - 50, 22, 16, C.label, { exact: true });
  return a;
}
export const hofMoundGitter = () => mound(114, 1236, 508);
export const hofMoundRitze = () => mound(115, 708, 514);
export const hofMoundBeet = () => mound(116, 950, 624);

// ---------- Haus 1: Anzucht ----------
const TINT1 = { sky: '#e6ebe0', mtn: '#c7d0c3', roof: '#cfe0d6', floor: '#d5ccb6' };
export function haus1() {
  const a = new Art(W, H, { seed: 121 });
  glassInterior(a, TINT1, 121);
  // Werkbank rechts
  a.rect(930, 400, 300, 22, C.wood, { sh: true });
  a.rect(946, 422, 14, 110, C.wood, { exact: true }); a.rect(1200, 422, 14, 110, C.wood, { exact: true });
  for (let i = 0; i < 5; i++) { a.poly([[960 + i * 50, 400], [998 + i * 50, 400], [992 + i * 50, 372], [966 + i * 50, 372]], C.terracotta, { sh: true }); }
  // Saatgutschrank links
  a.rect(60, 230, 190, 290, C.woodLight, { sh: true });
  a.rect(72, 244, 80, 260, C.wood, { exact: true });
  a.rect(158, 244, 80, 260, C.wood, { exact: true });
  a.ell(144, 380, 5, 5, C.metal); a.ell(166, 380, 5, 5, C.metal);
  a.rect(100, 196, 110, 30, C.label, { sh: true });
  a.text(155, 218, 'Saatgut', { size: 22 });
  // Zeitlampe auf Ständer, Mitte hinten
  a.rect(636, 300, 10, 230, C.metalDark, { exact: true, sh: true });
  a.ell(641, 530, 40, 10, C.metalDark);
  a.line('M641,300 L700,270', C.metalDark, 8);
  a.poly([[680, 262], [744, 262], [760, 300], [664, 300]], C.metal, { sh: true });
  a.rect(612, 470, 58, 32, C.robotDark, { rx: 4 });
  a.rect(620, 478, 20, 14, C.visor, { exact: true });
  a.rect(620, 410, 70, 24, C.label, { sh: true });
  a.text(655, 428, 'Zeitlampe', { size: 17 });
  // Beete A und B
  bed(a, 320, 560, 220);
  bed(a, 760, 580, 220);
  a.rect(330, 540, 40, 20, C.label, { sh: true }); a.text(350, 556, 'A', { size: 18 });
  a.rect(770, 560, 40, 20, C.label, { sh: true }); a.text(790, 576, 'B', { size: 18 });
  // Wärmelampen oben (aus)
  for (const x of [430, 870]) { a.line(`M${x},90 V150`, C.ink, 2); a.poly([[x - 26, 150], [x + 26, 150], [x + 16, 170], [x - 16, 170]], C.metalDark); }
  // Ausgang links unten
  a.rect(0, 470, 30, 250, C.frame, { exact: true, op: .5 });
  return a;
}
export function haus1Eis() {
  const a = layer(122);
  a.poly([[66, 236], [244, 238], [246, 300], [200, 280], [150, 320], [110, 290], [64, 330]], C.ice, { op: .85 });
  a.poly([[66, 520], [244, 518], [246, 470], [190, 490], [130, 460], [64, 480]], C.ice, { op: .85 });
  a.line('M90,300 l10,40 M130,320 l6,30 M200,284 l8,44 M226,300 l4,22', C.white, 3, { op: .8 });
  return a;
}
export function haus1Offen() {
  const a = layer(123);
  a.rect(72, 244, 166, 260, '#3c3328', { exact: true });
  a.poly([[72, 244], [20, 260], [20, 490], [72, 504]], C.wood, { sh: true });
  a.poly([[238, 244], [290, 260], [290, 490], [238, 504]], C.wood, { sh: true });
  a.line('M76,330 H234 M76,420 H234', C.woodLight, 5);
  for (let i = 0; i < 6; i++) a.rect(84 + i * 24, 300, 18, 28, C.label, { exact: true });
  for (let i = 0; i < 5; i++) a.rect(90 + i * 28, 392, 20, 26, C.label, { exact: true });
  return a;
}
export function haus1Sicherung() { const a = layer(124); a.rect(110, 452, 40, 46, C.metalDark, { rx: 4, sh: true }); a.rect(118, 462, 24, 10, C.ochre, { exact: true }); return a; }
export function haus1Samen() { const a = layer(125); a.rect(180, 462, 34, 38, C.label, { sh: true, rot: 4, cx: 197, cy: 480 }); a.ell(197, 482, 7, 5, C.wood); return a; }
export function haus1Schaufel() {
  const a = layer(126);
  a.line('M1080,396 L1160,320', C.wood, 6);
  a.poly([[1150, 326], [1176, 300], [1192, 312], [1168, 338]], C.metal, { sh: true });
  return a;
}
export function haus1Licht() {
  const a = layer(127);
  a.poly([[664, 300], [760, 300], [860, 560], [560, 560]], C.glow, { op: .22 });
  a.rect(620, 478, 20, 14, '#7fd18b', { exact: true });
  for (const x of [430, 870]) a.poly([[x - 16, 170], [x + 16, 170], [x + 110, 560], [x - 110, 560]], '#ffb36b', { op: .12 });
  return a;
}
export const haus1MoundA = () => mound(128, 430, 576);
export const haus1MoundB = () => mound(129, 870, 596);

// ---------- Haus 2: Tropen ----------
const TINT2 = { sky: '#dde6dc', mtn: '#c3cec0', roof: '#d3e2d6', floor: '#cdc6ad' };
export function haus2() {
  const a = new Art(W, H, { seed: 131 });
  glassInterior(a, TINT2, 131);
  // Dampf, warmes Grün
  a.rect(0, 0, W, 470, '#dfeadb', { exact: true, op: .55 });
  // Lianen von oben
  const rv = rng(17);
  for (let i = 0; i < 9; i++) {
    const x = 40 + i * 150 + rv() * 60, len = 120 + rv() * 160;
    a.line(`M${x.toFixed(0)},0 C${(x + 20).toFixed(0)},${(len / 3).toFixed(0)} ${(x - 20).toFixed(0)},${(len * .66).toFixed(0)} ${x.toFixed(0)},${len.toFixed(0)}`, C.leafDark, 4);
    for (let k = 1; k < 5; k++) a.ell(x + (k % 2 ? 10 : -10), len * k / 5, 12, 6, C.leaf, { rot: k % 2 ? 30 : -30 });
  }
  // Farne am Boden
  for (const [x, y] of [[300, 540], [700, 530], [880, 540], [1180, 560]]) {
    for (let k = -2; k <= 2; k++) a.ell(x + k * 14, y - 18 + Math.abs(k) * 6, 26, 7, C.leaf, { rot: k * 25, op: .9 });
  }
  // große Blätter
  const leafs = [[120, 420, 90, 34, -30], [200, 380, 80, 30, 20], [1100, 400, 100, 36, 25], [1180, 350, 80, 30, -20], [60, 300, 70, 26, -50], [1220, 280, 70, 28, 40]];
  for (const [x, y, rx, ry, r] of leafs) a.ell(x, y, rx, ry, C.leafDark, { rot: r, sh: true });
  a.line('M150,540 C140,460 120,420 120,420 M1120,540 C1110,470 1100,400 1100,400', C.leafDark, 6);
  // Kletterwand Mitte
  a.rect(470, 160, 240, 360, C.rock, { sh: true });
  const r = rng(13);
  for (let i = 0; i < 22; i++) a.ell(490 + r() * 200, 180 + r() * 320, 7, 5, [C.red, C.ochre, C.lens][i % 3]);
  // Korb unter der Kletterwand
  a.poly([[520, 500], [620, 500], [610, 548], [530, 548]], C.woodLight, { sh: true });
  a.line('M524,512 H616 M526,524 H614 M528,536 H612', C.wood, 2, { op: .6 });
  // nasse Wand links mit Pilzpolster
  a.rect(250, 200, 160, 320, C.rockDark, { sh: true });
  a.line('M280,200 V520 M330,200 V520 M380,200 V520', C.lens, 3, { op: .35 });
  // Sicherungskasten rechts
  a.rect(820, 260, 110, 150, C.metal, { sh: true });
  a.rect(832, 276, 86, 118, C.metalDark, { exact: true });
  for (let i = 0; i < 3; i++) a.rect(844 + i * 26, 300, 16, 40, C.ochre, { exact: true });
  a.rect(844, 350, 66, 28, '#2a2a26', { exact: true });
  a.line('M846,256 C820,230 860,180 830,100', C.ink, 3);
  // Pflanzschilder in Topf
  a.poly([[960, 520], [1020, 520], [1012, 560], [968, 560]], C.terracotta, { sh: true });
  for (let i = 0; i < 4; i++) a.rect(966 + i * 12, 478 - (i % 2) * 8, 10, 46, C.label, { exact: true });
  // Heizung kaputt
  a.rect(60, 560, 220, 50, C.metalDark, { sh: true });
  a.line('M74,560 V610 M96,560 V610 M118,560 V610 M140,560 V610 M162,560 V610 M184,560 V610 M206,560 V610 M228,560 V610 M250,560 V610', C.metal, 3);
  return a;
}
export function haus2Sporen() {
  const a = layer(132);
  for (const [x, y, s] of [[300, 400, 1], [330, 420, .8], [316, 380, .7], [350, 396, .9]]) { a.ell(x, y, 20 * s, 12 * s, '#d8c9a4', { sh: true }); a.ell(x - 4 * s, y - 3 * s, 6 * s, 3 * s, C.white, { op: .6 }); }
  return a;
}
export function haus2Knolle() { const a = layer(133); a.ell(570, 498, 22, 14, '#9b6a45', { sh: true }); a.line('M570,486 C566,470 578,464 574,452', C.leaf, 3); return a; }
export function haus2Stift() { const a = layer(134); a.line('M1030,520 L1062,470', C.ochre, 6); a.line('M1062,470 L1066,464', C.ink, 3); return a; }
export function haus2Sicherung() { const a = layer(135); a.rect(852, 352, 46, 24, C.ochre, { exact: true }); a.rect(868, 356, 14, 16, C.metal, { exact: true }); return a; }
export function haus2Licht() {
  const a = layer(136);
  a.rect(0, 0, W, H, C.glow, { exact: true, op: .08 });
  a.ell(900, 286, 6, 6, '#7fd18b');
  return a;
}

// ---------- Funkraum ----------
export function funkraum() {
  const a = new Art(W, H, { seed: 141 });
  a.rect(0, 0, W, H, '#d9cfb8', { exact: true });
  let planks = '';
  for (let y = 40; y < 470; y += 30) planks += ` M0,${y} H1280`;
  a.line(planks, C.woodLight, 1.5, { op: .35 });
  a.rect(0, 470, W, 250, '#b59a76', { exact: true });
  let fl = '';
  for (let x = 0; x < W; x += 90) fl += ` M${x},470 L${x - 60},720`;
  a.line(fl, C.wood, 1.5, { op: .35 });
  // Fenster mit Bergblick
  a.rect(120, 140, 240, 170, C.wood, { sh: true });
  a.rect(134, 154, 212, 142, C.sky, { exact: true });
  a.poly([[134, 260], [200, 200], [250, 240], [300, 190], [346, 230], [346, 296], [134, 296]], C.mtnFar);
  a.line('M240,154 V296 M134,225 H346', C.wood, 6);
  // Tisch mit großem Funkgerät
  a.rect(520, 400, 520, 24, C.wood, { sh: true });
  a.rect(540, 424, 16, 120, C.wood, { exact: true }); a.rect(1004, 424, 16, 120, C.wood, { exact: true });
  a.rect(580, 250, 400, 150, C.metalDark, { sh: true });
  a.rect(600, 270, 160, 60, C.lens, { exact: true, op: .7 });
  for (let i = 0; i < 5; i++) a.ell(800 + i * 34, 300, 12, 12, C.metal);
  a.rect(600, 350, 360, 30, C.metal, { exact: true });
  a.line('M620,300 Q680,280 740,300', C.ink, 2, { op: .6 });
  a.line('M980,270 C1040,240 1060,180 1040,40', C.ink, 4);
  // Mikrofon
  a.line('M900,400 L920,360', C.ink, 4); a.ell(922, 352, 10, 12, C.robotDark);
  // Stuhl
  a.rect(700, 470, 120, 20, C.woodLight, { sh: true });
  a.rect(706, 490, 10, 70, C.wood, { exact: true }); a.rect(804, 490, 10, 70, C.wood, { exact: true });
  // Pinnwand
  a.rect(1100, 160, 140, 180, C.woodPale, { sh: true });
  a.rect(1112, 176, 50, 40, C.label, { rot: -4, cx: 1137, cy: 196 }); a.rect(1170, 190, 56, 46, C.label, { rot: 3, cx: 1198, cy: 213 });
  a.rect(1120, 250, 70, 60, '#e8d9b5', { rot: 2, cx: 1155, cy: 280 });
  // Tür links
  door(a, 20, 300, 90, 200, C.wood);
  return a;
}
export function funkLicht() {
  const a = layer(142);
  a.rect(600, 270, 160, 60, '#bfe8c9', { exact: true });
  a.line('M612,312 L630,290 L648,318 L666,284 L684,306 L702,296 L720,312 L740,292', '#2f6b45', 2.5);
  for (let i = 0; i < 5; i++) a.ell(800 + i * 34, 300, 4, 4, i % 2 ? C.glow : '#7fd18b');
  return a;
}

// ---------- Symbole ----------
const icon = (seed = 151) => new Art(100, 100, { seed, jitter: .7 });
const sh = { sh: true, shx: 3, shy: 3 };
export const ICONS1 = {
  sicherung: () => { const a = icon(); a.rect(30, 20, 40, 64, C.metalDark, { rx: 5, ...sh }); a.rect(38, 30, 24, 18, C.ochre, { exact: true }); a.rect(44, 58, 12, 20, C.metal, { exact: true }); return a; },
  leiterling_samen: () => { const a = icon(); a.poly([[22, 18], [78, 22], [74, 88], [26, 84]], C.label, sh); a.line('M34,34 H66 M34,42 H58', C.ink, 2, { op: .5 }); a.ell(50, 64, 10, 7, C.wood); a.ell(40, 70, 6, 4, C.wood); a.line('M30,80 L44,52 M38,80 L52,52', C.leaf, 2.5); return a; },
  sporen: () => { const a = icon(); a.poly([[26, 40], [74, 40], [70, 86], [30, 86]], C.glass, sh); a.rect(28, 30, 44, 12, C.wood, { exact: true }); for (const [x, y] of [[40, 66], [56, 72], [50, 56], [62, 60]]) a.ell(x, y, 7, 5, '#d8c9a4'); return a; },
  knolle: () => { const a = icon(); a.ell(50, 62, 26, 18, '#9b6a45', sh); a.ell(42, 56, 8, 4, '#b8885e'); a.line('M50,46 C46,30 58,24 54,10', C.leaf, 3.5); a.ell(62, 22, 10, 5, C.leaf, { rot: 30 }); return a; },
  bleistift: () => { const a = icon(); a.poly([[20, 78], [70, 22], [80, 32], [30, 88]], C.ochre, sh); a.poly([[20, 78], [30, 88], [14, 94]], C.woodPale); a.poly([[14, 94], [18, 88], [20, 92]], C.ink); return a; },
  formular: () => { const a = icon(); a.poly([[24, 12], [78, 14], [76, 90], [22, 88]], C.white, sh); a.line('M32,26 H68 M32,38 H54', C.ink, 2.5, { op: .6 }); a.line('M32,52 H68 M32,64 H68 M32,76 H68', C.ink, 1.2, { op: .35 }); return a; },
  formular_voll: () => { const a = icon(); a.poly([[24, 12], [78, 14], [76, 90], [22, 88]], C.white, sh); a.line('M32,26 H68 M32,38 H54', C.ink, 2.5, { op: .6 }); a.line('M32,52 q8,-6 14,0 t14,0 M32,64 q6,-5 12,0 t16,0 M34,78 q10,-10 18,0 q6,6 14,-4', C.ink, 2); return a; },
  dienstausweis: () => { const a = icon(); a.rect(14, 24, 72, 52, C.frame, { rx: 6, ...sh }); a.rect(22, 32, 20, 26, C.label, { exact: true }); a.line('M50,36 H78 M50,46 H72 M22,66 H78', C.white, 2.5, { op: .8 }); return a; },
  batterie: () => { const a = icon(); a.rect(30, 22, 40, 66, '#3d5c4a', { rx: 4, ...sh }); a.rect(42, 14, 16, 10, C.metal, { exact: true }); a.rect(30, 46, 40, 18, C.ochre, { exact: true }); return a; },
  schaufel: () => { const a = icon(); a.line('M24,22 L58,58', C.wood, 6); a.line('M18,16 L30,28', C.ink, 6); a.poly([[52, 56], [64, 46], [88, 74], [76, 88]], C.metal, sh); return a; },
};
