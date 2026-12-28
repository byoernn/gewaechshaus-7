// Szenen, Ebenen und Symbole für Kapitel 2 im Stil Herbarium.
// Ebenen ohne Schrift halten, sonst wird die Schrift in jede Datei eingebettet.
import { Art, C, rng, layerShadow } from './herbarium.mjs';
import { figure } from './figuren.mjs';

const W = 1280, H = 720;
const layer = seed => new Art(W, H, { seed });
const WATER = '#8fc3d6', MOSS = '#6f9a4e', VIOLET = '#8a6bb0';

function door(a, x, y, w, h, fill = C.frame) {
  a.rect(x - 8, y - 8, w + 16, h + 8, C.rockDark, { sh: true });
  a.rect(x, y, w, h, fill, { exact: true });
  a.rect(x + 8, y + 10, w - 16, h * .45, C.glass, { op: .6, exact: true });
  a.ell(x + w - 14, y + h * .58, 4, 4, C.metal);
}
function wheel(a, x, y, r, fill = C.red) {
  a.ell(x, y, r, r * .9, fill, { sh: true });
  a.ell(x, y, r * .72, r * .64, C.ink, { op: .85 });
  a.line(`M${x - r * .7},${y} H${x + r * .7} M${x},${y - r * .62} V${y + r * .62}`, fill, 5);
  a.ell(x, y, r * .2, r * .18, fill);
}
function mound(seed, x, y) {
  const a = layer(seed);
  a.ell(x, y, 26, 8, C.soil, { sh: true });
  a.line(`M${x + 14},${y} V${y - 34}`, C.wood, 3);
  a.rect(x + 4, y - 50, 22, 16, C.label, { exact: true });
  return a;
}

// ---------- Hof: neue Ebenen für Kapitel 2 ----------
export function hofLeiterling() {
  const a = layer(201);
  a.line('M1222,512 C1214,460 1236,430 1226,390 C1218,350 1240,320 1232,290 M1258,512 C1266,470 1248,430 1262,390 C1270,350 1250,320 1258,290', C.leafDark, 6);
  for (let y = 500; y > 300; y -= 26) {
    a.line(`M1224,${y} H1258`, C.leaf, 5);
    a.ell(1218, y - 8, 12, 6, C.leaf, { rot: -30 }); a.ell(1264, y - 12, 12, 6, C.leaf, { rot: 30 });
  }
  a.ell(1240, 286, 18, 10, C.leaf, { sh: true });
  return a;
}
export function hofLoch() {
  const a = layer(202);
  a.poly([[676, 512], [674, 466], [690, 442], [716, 436], [740, 452], [742, 512]], C.ink, { op: .85 });
  a.poly([[686, 512], [690, 470], [714, 456], [732, 474], [732, 512]], '#3d3a33');
  for (const [x, y, r] of [[660, 520, 9], [676, 530, 7], [750, 524, 10], [764, 534, 6], [700, 538, 8]]) a.ell(x, y, r, r * .7, C.rock, { sh: true });
  a.ell(708, 508, 28, 12, '#d8c9a4', { sh: true });
  a.ell(700, 503, 9, 4, C.white, { op: .6 });
  return a;
}
export function hofKellerOffen() {
  const a = layer(203);
  a.rect(750, 448, 36, 64, '#2e2a24', { exact: true });
  a.poly([[750, 448], [732, 452], [732, 514], [750, 512]], C.wood, { sh: true });
  a.line('M754,500 H782 M758,488 H778', C.rock, 3, { op: .7 });
  return a;
}
export function hofDuftfahne() {
  const a = layer(204);
  const r = rng(5);
  for (let i = 0; i < 9; i++) {
    const x = 886 + i * 17, h = 50 + r() * 40, y = 622;
    a.line(`M${x},${y} C${x - 6},${y - h / 2} ${x + 6},${y - h * .7} ${x},${y - h}`, C.leafDark, 3);
    a.ell(x - 8, y - h * .4, 9, 4, C.leaf, { rot: -30 });
    a.ell(x, y - h - 6, 10, 9, i % 2 ? C.ochre : VIOLET, { sh: true });
    a.ell(x, y - h - 6, 4, 4, C.white, { op: .7 });
  }
  return a;
}
export const hofPfiff = () => layer(205).put(figure('pfiff'), 'translate(1090 652)');

// ---------- Haus 4: Wasserwerk ----------
// Wand und Boden im Wasserwerk: Sockelfarbe, Putzflecken, Leitungen, Werkzeugwand, Lampe, Pfützen
function haus4Wand(a) {
  a.poly([[0, 420], [W, 416], [W, 540], [0, 540]], '#8fa79b', { op: .75, j: 2 });
  a.rect(0, 412, W, 7, C.frame, { op: .55 });
  for (const p of [[[40, 110], [150, 96], [190, 170], [96, 206], [30, 180]], [[540, 210], [604, 196], [612, 300], [560, 330]], [[900, 90], [1010, 84], [1040, 150], [930, 176]], [[1090, 130], [1200, 120], [1230, 200], [1120, 226]]]) a.poly(p, '#b9b19e', { op: .8, j: 3 });
  a.line('M1100,140 l20,16 l-6,18 l22,14 M60,120 l16,20 l-8,14', '#8f8775', 2, { op: .7 });
  layerShadow(a, 50, { dy: 9 }); layerShadow(a, 540, { dy: -8, n: 3 });
  // Leitungen unter der Decke mit Schellen und Druckmessern
  a.line('M0,96 H620', C.metalDark, 15); a.line('M0,92 H620', C.metal, 6); a.line('M0,128 H250 V262', '#8a6a4a', 11); a.line('M0,125 H246', '#b08a62', 4);
  for (const x of [70, 200, 340, 480, 600]) a.rect(x, 84, 12, 24, C.ink, { op: .6, exact: true });
  a.line('M900,150 H1280', C.metalDark, 12); a.line('M900,147 H1280', C.metal, 4); a.line('M1140,150 V240', C.metalDark, 10);
  for (const [x, y, q] of [[390, 142, -30], [450, 142, 40], [960, 184, 10]]) { a.line(`M${x},${y - 46} V${y - 18}`, C.metalDark, 6); a.ell(x, y, 22, 22, C.metalDark, { sh: true }); a.ell(x, y, 16, 16, C.label); a.line(`M${x},${y} l${(Math.sin(q / 57) * 12).toFixed(1)},${(-Math.cos(q / 57) * 12).toFixed(1)}`, C.red, 2.5); }
  // Rostfahnen und feuchte Flecken
  for (const [x, l] of [[206, 60], [486, 80], [606, 50], [1140, 90]]) a.poly([[x - 5, 110], [x + 7, 110], [x + 3, 110 + l], [x - 1, 110 + l]], '#9a6a44', { op: .35 });
  // Werkzeugwand
  a.rect(690, 190, 48, 176, C.woodPale, { sh: true }); a.line('M702,210 V262 M702,210 l-6,-8 M702,210 l6,-8', C.metalDark, 5); a.line('M724,206 V270', C.wood, 5); a.rect(714, 200, 20, 14, C.metalDark, { exact: true });
  a.line('M704,290 a11,11 0 1,0 1,0 M724,292 V340', C.metalDark, 4); a.rect(719, 326, 10, 22, C.red, { exact: true });
  // Regal mit Kanistern und Gläsern
  a.rect(884, 330, 100, 10, C.wood, { sh: true }); a.line('M896,340 l14,22 M972,340 l-14,22', C.wood, 4);
  a.rect(890, 292, 26, 38, '#5d7a6e', { sh: true }); a.rect(897, 284, 12, 9, C.ink, { exact: true }); a.rect(922, 302, 22, 28, C.ochre, { sh: true }); a.rect(950, 296, 26, 34, C.glass, { sh: true, op: .9 }); a.rect(953, 312, 20, 16, WATER, { exact: true });
  // Plan der Leitungen
  a.rect(1108, 300, 56, 74, C.label, { sh: true, rot: -2, cx: 1136, cy: 337 }); a.line('M1118,318 H1140 V344 H1154 M1140,330 H1128 V358', '#4d7f95', 2.5); a.ell(1118, 318, 3, 3, C.red); a.ell(1154, 344, 3, 3, C.red);
  // Hängelampe mit Lichtkegel
  a.poly([[528, 214], [572, 214], [680, 540], [420, 540]], C.glow, { op: .1 }); a.line('M550,50 V184', C.ink, 3); a.poly([[534, 184], [566, 184], [582, 214], [518, 214]], C.frame, { sh: true }); a.ell(550, 216, 14, 7, C.glow);
  // Fässer und Schlauch links
  a.rect(58, 440, 62, 104, '#7a5a44', { sh: true }); a.ell(89, 440, 31, 9, '#94705a'); a.line('M58,470 H120 M58,512 H120', C.metalDark, 4);
  a.line('M470,540 a34,30 0 1,1 60,-6 a26,22 0 1,1 -48,2', '#4f7360', 8);
  // Boden: Platten, Gully, Pfützen, Risse
  layerShadow(a, 540, { dy: 9 });
  let v = ''; for (let x = -300; x < W + 300; x += 130) v += ` M${(640 + (x - 640) * .72).toFixed(0)},540 L${x},720`; a.line(v, C.ink, 1.5, { op: .13 });
  for (const p of [[[180, 620], [330, 612], [345, 648], [170, 656]], [[960, 574], [1080, 572], [1096, 606], [968, 610]], [[640, 660], [800, 656], [822, 700], [640, 706]]]) a.poly(p, '#958d7b', { op: .5, j: 3 });
  a.ell(560, 612, 92, 17, WATER, { op: .55 }); a.ell(536, 608, 40, 6, C.white, { op: .35 }); a.ell(1040, 676, 60, 11, WATER, { op: .4 });
  a.rect(700, 596, 90, 24, C.ink, { op: .65 }); a.line('M712,598 V618 M726,598 V618 M740,598 V618 M754,598 V618 M768,598 V618', C.metal, 4);
  a.line('M300,690 l40,-14 l18,10 l46,-16 M900,650 l30,12 l28,-8', C.ink, 2, { op: .25 });
}

export function haus4() {
  const a = new Art(W, H, { seed: 211 });
  a.rect(0, 0, W, H, '#cbc5b6', { exact: true });
  let blocks = '';
  for (let y = 60; y < 540; y += 48) blocks += ` M0,${y} H1280`;
  for (let y = 60, k = 0; y < 540; y += 48, k++) for (let x = (k % 2) * 60; x < W; x += 120) blocks += ` M${x},${y} V${y + 48}`;
  a.line(blocks, '#a59e8c', 1.5, { op: .5 });
  // Decke mit Trägern und Dachluke
  a.rect(0, 0, W, 50, C.metalDark, { exact: true });
  for (let x = 40; x < W; x += 200) a.rect(x, 0, 24, 70, C.metal, { exact: true, sh: true });
  a.rect(752, 40, 136, 80, C.ink, { sh: true });
  a.rect(762, 48, 116, 64, '#dfe6e3', { exact: true });
  a.line('M762,80 H878 M820,48 V112', C.metalDark, 4);
  // Boden
  a.poly([[0, 540], [W, 540], [W, H], [0, H]], '#a9a291', { j: 2 });
  let fl = '';
  for (let y = 566; y < H; y += 40) fl += ` M0,${y} H1280`;
  a.line(fl, C.ink, 1, { op: .12 });
  haus4Wand(a);
  // Zisterne
  a.rect(130, 270, 320, 290, C.metal, { sh: true });
  a.ell(290, 560, 160, 26, C.metalDark);
  a.rect(130, 270, 320, 290, C.metal, { exact: true });
  a.ell(290, 270, 160, 28, '#9aa7a2');
  for (let y = 320; y < 560; y += 60) a.line(`M130,${y} Q290,${y + 22} 450,${y}`, C.metalDark, 2, { op: .6 });
  for (let x = 150; x < 450; x += 30) a.ell(x, 300 + Math.sin(x) * 2, 2.5, 2.5, C.metalDark);
  a.rect(392, 300, 28, 240, C.ink, { exact: true });
  a.rect(396, 304, 20, 232, '#3c4a46', { exact: true });
  a.rect(160, 360, 150, 40, C.label, { sh: true });
  a.text(235, 388, 'Zisterne', { size: 24 });
  // Rohr zur Pumpe und nach oben
  a.line('M450,500 H600', C.metalDark, 18);
  a.line('M640,420 V50', C.metalDark, 18);
  a.ell(640, 140, 16, 6, C.metal);
  // Pumpe
  a.rect(590, 420, 100, 120, C.frame, { sh: true });
  a.ell(640, 420, 50, 12, '#4f7360');
  a.rect(626, 380, 28, 40, C.metal, { exact: true });
  a.rect(632, 372, 16, 12, C.ink, { exact: true });
  a.rect(604, 470, 30, 20, C.label, { exact: true });
  // Rohrlager: Gestell mit krummen Rohren
  a.rect(770, 452, 10, 90, C.wood, { exact: true }); a.rect(930, 452, 10, 90, C.wood, { exact: true });
  a.line('M770,470 H940 M770,520 H940', C.woodLight, 6);
  a.line('M790,512 Q830,490 860,512 T930,508', C.metal, 8);
  // Spind
  a.rect(1000, 250, 92, 252, C.metal, { sh: true });
  a.rect(1008, 260, 76, 234, '#8f9c97', { exact: true });
  a.line('M1020,280 H1072 M1020,292 H1072 M1020,304 H1072', C.metalDark, 3);
  a.rect(1022, 330, 48, 18, C.label, { exact: true });
  a.ell(1074, 380, 4, 4, C.ink);
  // Tür zur Seilbahn
  door(a, 1190, 300, 70, 230, C.metalDark);
  a.rect(1178, 262, 94, 28, C.label, { sh: true });
  a.text(1225, 283, 'Seilbahn', { size: 20 });
  // Ausgang links
  a.rect(0, 280, 40, 260, C.frame, { exact: true, op: .5 });
  return a;
}
export function haus4Rohre() {
  const a = layer(212);
  for (let i = 0; i < 3; i++) a.line(`M776,${458 + i * 7} H936`, i % 2 ? C.metal : '#9aa7a2', 7);
  return a;
}
export function haus4SpindOffen() {
  const a = layer(213);
  a.rect(1008, 260, 76, 234, '#4c5551', { exact: true });
  a.poly([[1084, 260], [1132, 276], [1132, 500], [1084, 494]], '#8f9c97', { sh: true });
  a.line('M1016,300 H1076', C.metal, 4);
  return a;
}
export function haus4Handrad() { const a = layer(214); wheel(a, 640, 376, 34); return a; }
export function haus4Leiter() {
  const a = layer(215);
  a.line('M796,560 L806,112 M846,560 L838,112', '#9aa7a2', 9);
  for (let y = 140; y < 560; y += 38) a.line(`M${800 + (560 - y) / 45},${y} H${844 - (560 - y) / 55}`, C.metal, 6);
  for (let y = 160; y < 560; y += 76) { a.ell(800 + (560 - y) / 45, y, 6, 4, C.ink); a.ell(843 - (560 - y) / 55, y, 6, 4, C.ink); }
  return a;
}
export function haus4Wasser() {
  const a = layer(216);
  a.rect(396, 330, 20, 206, WATER, { exact: true });
  a.line('M398,340 h16 M398,380 h16 M398,420 h16', C.white, 2, { op: .6 });
  a.ell(640, 140, 10, 4, WATER);
  a.ell(632, 404, 4, 4, '#7fd18b');
  return a;
}

// ---------- Dach von Haus 4 ----------
export function dach4() {
  const a = new Art(W, H, { seed: 221 });
  a.rect(0, 0, W, H, C.sky, { exact: true });
  a.poly([[0, 260], [160, 120], [300, 170], [470, 60], [640, 160], [820, 100], [1000, 180], [1280, 120], [1280, 380], [0, 380]], C.mtnFar, { j: 4 });
  // Gletscher mit Rinne
  a.poly([[120, 200], [300, 110], [470, 60], [560, 150], [480, 230], [300, 250]], C.ice, { j: 3 });
  a.poly([[400, 90], [470, 60], [520, 100], [460, 112]], C.snow);
  a.poly([[0, 360], [1280, 330], [1280, 470], [0, 480]], C.mtnMid, { j: 3 });
  // Rinne vom Gletscher zum Dach, mit Abfluss nach unten
  a.line('M330,240 C400,280 520,310 640,330 S800,360 840,380 V540', C.metalDark, 22);
  a.line('M330,240 C400,280 520,310 640,330 S800,360 840,380', C.metal, 12);
  // Wasser läuft neben der Rinne vorbei
  a.line('M420,286 C430,330 400,380 410,440', WATER, 5, { op: .8 });
  a.ell(410, 446, 14, 4, WATER, { op: .6 });
  // Schieber
  a.rect(640, 270, 70, 100, C.metalDark, { sh: true });
  a.rect(648, 300, 54, 60, C.metal, { exact: true });
  a.ell(675, 286, 10, 10, C.ochre, { sh: true });
  a.ell(675, 286, 4, 4, C.ink);
  // Glasdach mit Laufsteg
  a.poly([[0, 500], [W, 480], [W, H], [0, H]], C.glass, { j: 1 });
  let g = '';
  for (let x = -200; x < W + 200; x += 120) g += ` M${x},${H} L${640 + (x - 640) * .7},500`;
  a.line(g, C.frame, 3, { op: .8 });
  a.poly([[40, 560], [1220, 548], [1240, 700], [20, 706]], C.woodLight, { sh: true });
  let pl = '';
  for (let y = 580; y < 700; y += 26) pl += ` M30,${y} H1236`;
  a.line(pl, C.wood, 2, { op: .5 });
  // Luke im Dach
  a.rect(250, 522, 160, 64, C.ink, { sh: true });
  a.rect(258, 528, 144, 52, '#3c4a46', { exact: true });
  a.line('M330,528 V580', C.metal, 3);
  // Rand mit Rankgitter rechts
  a.rect(1196, 300, 84, 260, C.frame, { op: .35 });
  a.line('M1210,560 V320 H1272 V560 M1210,380 H1272 M1210,440 H1272 M1210,500 H1272', C.wood, 4);
  // Seilbahn in der Ferne
  a.line('M860,250 L1280,120', C.ink, 2);
  a.ell(940, 226, 6, 6, C.metalDark);
  return a;
}
export function dach4Offen() {
  const a = layer(222);
  a.line('M330,240 C400,280 520,310 640,330 S800,360 840,380 V540', WATER, 7, { op: .9 });
  a.rect(648, 236, 54, 60, C.metal, { sh: true });
  a.rect(648, 300, 54, 60, C.metalDark, { exact: true, op: .5 });
  a.line('M675,296 V270', C.ink, 3);
  return a;
}
export function dach4Kabine() {
  const a = layer(223);
  a.line('M1100,182 V198', C.ink, 2);
  a.rect(1084, 198, 34, 26, C.red, { sh: true });
  a.rect(1090, 204, 22, 10, C.glass, { exact: true });
  return a;
}
export function dach4Ranke() {
  const a = layer(224);
  a.line('M1222,560 C1214,480 1236,420 1226,360 C1220,330 1236,312 1232,290 M1258,560 C1266,480 1248,420 1262,360 C1268,330 1252,312 1258,290', C.leafDark, 7);
  for (let y = 540; y > 300; y -= 30) { a.line(`M1224,${y} H1258`, C.leaf, 6); a.ell(1216, y - 8, 13, 6, C.leaf, { rot: -30 }); a.ell(1266, y - 12, 13, 6, C.leaf, { rot: 30 }); }
  return a;
}

// ---------- Haus 3: Pilzkeller ----------
export function haus3() {
  const a = new Art(W, H, { seed: 231 });
  a.rect(0, 0, W, H, '#3d3a33', { exact: true });
  // Gewölbe
  for (let x = -100; x < W; x += 320) a.line(`M${x},540 V200 Q${x + 160},40 ${x + 320},200 V540`, '#2e2b25', 26);
  let st = '';
  for (let y = 60; y < 540; y += 36) st += ` M0,${y} H1280`;
  a.line(st, '#4a463d', 1.5, { op: .6 });
  // Boden
  a.poly([[0, 540], [W, 540], [W, H], [0, H]], '#4a4538', { j: 2 });
  a.poly([[0, 600], [W, 590], [W, 640], [0, 650]], '#57513f', { op: .5 });
  // Leuchtpilze verteilt
  const r = rng(9);
  for (let i = 0; i < 26; i++) {
    const x = r() * W, y = 545 + r() * 160;
    a.ell(x, y, 18, 8, C.glow, { op: .08, exact: true });
    a.line(`M${x.toFixed(0)},${y.toFixed(0)} v-10`, '#d8c9a4', 3);
    a.ell(x, y - 12, 7, 4, '#e8d9a4');
  }
  // Nasse Wand links
  a.rect(60, 280, 200, 260, '#55504a', { sh: true });
  a.line('M90,280 V540 M150,280 V540 M210,280 V540', WATER, 3, { op: .3 });
  // Sporenkammer
  a.rect(280, 330, 180, 190, C.wood, { sh: true });
  a.rect(292, 344, 156, 164, '#5c6b5f', { exact: true, op: .8 });
  a.line('M292,344 L448,508 M448,344 L292,508', C.white, 1, { op: .1 });
  for (const [x, y] of [[320, 490], [350, 480], [380, 494], [330, 440], [400, 450], [360, 420]]) { a.line(`M${x},${y} v-14`, '#d8c9a4', 3); a.ell(x, y - 16, 10, 6, '#c9b48f'); }
  // Regal
  a.rect(500, 240, 200, 12, C.wood, { sh: true }); a.rect(500, 330, 200, 12, C.wood, { sh: true }); a.rect(500, 420, 200, 12, C.wood, { sh: true });
  a.rect(500, 240, 10, 300, C.wood, { exact: true }); a.rect(690, 240, 10, 300, C.wood, { exact: true });
  for (const [x, y] of [[520, 300], [600, 300], [530, 390], [640, 390]]) { a.poly([[x, y], [x + 50, y], [x + 44, y + 30], [x + 6, y + 30]], C.woodLight, { sh: true }); a.ell(x + 25, y + 2, 18, 6, '#d8c9a4'); }
  // Leuchtflechte an der Wand
  for (let i = 0; i < 14; i++) a.ell(780 + r() * 120, 190 + r() * 120, 14 + r() * 10, 8 + r() * 6, '#b7d36b', { op: .5 });
  a.ell(835, 245, 80, 70, '#d6f08a', { op: .1, exact: true });
  // Moosbank
  a.rect(760, 540, 230, 40, C.rockDark, { sh: true });
  a.ell(875, 540, 118, 14, MOSS);
  for (let x = 770; x < 990; x += 22) a.ell(x, 536, 10, 6, '#86b25e');
  // Treppe nach oben rechts
  for (let i = 0; i < 8; i++) a.rect(1120 + i * 18, 540 - i * 40, 160, 40, i % 2 ? '#5e5850' : '#6b645a', { exact: true });
  a.poly([[1240, 200], [1280, 200], [1280, 260], [1240, 250]], C.glow, { op: .35 });
  return a;
}
export function haus3Loch() {
  const a = layer(232);
  a.poly([[90, 530], [96, 400], [130, 340], [180, 334], [226, 380], [232, 530]], '#d8cfb7');
  a.poly([[110, 530], [112, 420], [150, 380], [196, 400], [210, 530]], C.sky);
  a.poly([[90, 530], [96, 400], [130, 340], [180, 334], [226, 380], [232, 530]], 'none', { stroke: C.ink });
  for (const [x, y] of [[80, 560], [240, 556], [200, 574]]) a.ell(x, y, 12, 7, C.rock, { sh: true });
  return a;
}
export function haus3Handrad() { const a = layer(233); wheel(a, 610, 312, 26); return a; }
export function haus3Folie() {
  const a = layer(234);
  a.poly([[418, 492], [440, 486], [446, 500], [424, 506]], C.red, { sh: true });
  a.poly([[408, 494], [418, 492], [424, 506], [412, 504]], C.ochre); a.poly([[440, 486], [452, 484], [456, 498], [446, 500]], C.ochre);
  a.line('M424,494 l8,-3 M428,500 l10,-4', C.white, 1.5, { op: .8 });
  return a;
}
export const haus3Mound = () => mound(235, 875, 556);

// ---------- Talstation der Seilbahn ----------
export function seilbahn() {
  const a = new Art(W, H, { seed: 241 });
  a.rect(0, 0, W, H, C.sky, { exact: true });
  a.poly([[0, 420], [200, 360], [420, 420], [640, 340], [860, 420], [1080, 350], [1280, 410], [1280, 720], [0, 720]], C.mtnFar, { j: 4 });
  a.poly([[600, 720], [760, 520], [900, 560], [1060, 480], [1280, 520], [1280, 720]], C.mtnMid, { j: 3 });
  // Tal ganz unten
  a.poly([[1000, 600], [1280, 560], [1280, 720], [960, 720]], C.mtnNear, { j: 2 });
  a.line('M1190,560 V520', C.ink, 2);
  a.ell(1190, 516, 4, 4, C.red);
  // Stationsdach
  a.poly([[0, 120], [760, 160], [760, 200], [0, 170]], C.frame, { sh: true });
  a.rect(40, 170, 30, 390, C.rockDark, { exact: true }); a.rect(700, 196, 26, 364, C.rockDark, { exact: true });
  // Seilrad und Seil ins Tal
  a.ell(720, 250, 40, 40, C.metalDark, { sh: true });
  a.ell(720, 250, 12, 12, C.metal);
  a.line('M720,210 L1280,470 M720,290 L1280,520', C.ink, 2.5);
  // Plattform mit Geländer
  a.poly([[0, 560], [1040, 560], [1040, 720], [0, 720]], C.woodPale, { j: 1 });
  let pl = '';
  for (let x = 0; x < 1040; x += 60) pl += ` M${x},560 V720`;
  a.line(pl, C.wood, 1.5, { op: .4 });
  a.line('M1040,560 V720 M1040,500 V560 M1040,500 L1000,500', C.metalDark, 6);
  a.line('M1000,500 V560', C.metalDark, 4);
  // Winde
  a.rect(300, 470, 190, 80, C.frame, { sh: true });
  a.ell(390, 440, 70, 56, C.metalDark, { sh: true });
  a.ell(390, 440, 52, 40, C.metal);
  a.line('M340,440 H440 M390,404 V476', C.metalDark, 3, { op: .6 });
  a.rect(462, 432, 18, 18, C.ink, { exact: true });
  a.line('M390,384 C450,300 600,250 690,250', C.ink, 2.5);
  // Tür zum Wasserwerk
  door(a, 0, 300, 64, 260, C.metalDark);
  return a;
}
export function seilbahnWeit() {
  const a = layer(242);
  a.line('M1150,410 V440', C.ink, 2);
  a.rect(1126, 440, 48, 36, C.red, { sh: true });
  a.rect(1134, 448, 32, 14, C.glass, { exact: true });
  return a;
}
export function seilbahnKabine() {
  const a = layer(243);
  a.line('M840,268 V300', C.ink, 4);
  a.ell(840, 266, 14, 8, C.metalDark);
  a.rect(730, 300, 230, 230, C.red, { sh: true });
  a.rect(748, 320, 194, 100, C.glass, { exact: true });
  a.line('M845,320 V420', C.red, 6);
  a.rect(760, 470, 170, 16, C.wood, { exact: true });
  a.rect(730, 520, 230, 10, C.ink, { exact: true, op: .3 });
  return a;
}
export function seilbahnKurbel() {
  const a = layer(244);
  a.line('M471,441 L520,470', C.metal, 9);
  a.line('M520,470 V500', C.wood, 10);
  return a;
}

// ---------- Symbole ----------
const icon = (seed = 251) => new Art(100, 100, { seed, jitter: .7 });
const sh = { sh: true, shx: 3, shy: 3 };
export const ICONS2 = {
  rohre: () => { const a = icon(); for (let i = 0; i < 3; i++) a.line(`M16,${74 - i * 14} L84,${30 - i * 14 + 20}`, i % 2 ? C.metal : '#9aa7a2', 9); return a; },
  kabelbinder: () => { const a = icon(); for (let i = 0; i < 4; i++) a.line(`M${30 + i * 6},20 C${20 + i * 8},50 ${60 + i * 4},60 ${50 + i * 6},86`, C.ink, 3.5); a.rect(34, 44, 30, 12, C.metalDark, { exact: true }); return a; },
  rohrleiter: () => { const a = icon(); a.line('M30,90 L38,10 M70,90 L62,10', '#9aa7a2', 7); for (let y = 22; y < 90; y += 16) a.line(`M${32 + (90 - y) / 10},${y} H${68 - (90 - y) / 10}`, C.metal, 5); a.ell(50, 38, 22, 4, C.ink, { op: .0 }); return a; },
  gummistiefel: () => { const a = icon(); for (const dx of [0, 26]) { a.poly([[18 + dx, 16], [40 + dx, 16], [42 + dx, 70], [56 + dx, 76], [56 + dx, 88], [18 + dx, 88]], '#3f8a5a', sh); a.rect(18 + dx, 16, 22, 8, '#2f6b45', { exact: true }); } return a; },
  handrad: () => { const a = icon(); wheel(a, 50, 52, 34); return a; },
  glitzerfolie: () => { const a = icon(); a.poly([[30, 36], [70, 30], [74, 66], [34, 72]], C.red, sh); a.poly([[14, 40], [30, 36], [34, 72], [18, 70]], C.ochre); a.poly([[70, 30], [86, 28], [88, 62], [74, 66]], C.ochre); a.line('M38,46 l20,-4 M40,58 l24,-4', C.white, 2.5, { op: .8 }); return a; },
  bluete: () => { const a = icon(); a.line('M50,92 C46,70 54,60 50,44', C.leafDark, 4); a.ell(38, 70, 12, 5, C.leaf, { rot: -30 }); for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2; a.ell(50 + Math.cos(t) * 14, 30 + Math.sin(t) * 14, 11, 7, i % 2 ? VIOLET : C.ochre, { rot: t * 57, ...sh }); } a.ell(50, 30, 8, 8, C.white); return a; },
  kurbel: () => { const a = icon(); a.line('M20,30 H62', C.metal, 10); a.line('M62,30 V74', C.metal, 10); a.line('M62,74 H82', C.wood, 12); a.rect(10, 22, 16, 16, C.ink, { exact: true }); return a; },
  saatgutkatalog: () => { const a = icon(); a.rect(20, 14, 60, 76, C.leafDark, { rx: 3, ...sh }); a.rect(26, 20, 48, 64, C.label, { exact: true }); a.ell(50, 44, 12, 14, C.leaf); a.line('M50,58 V70', C.leafDark, 3); a.line('M32,76 H68', C.ink, 2, { op: .5 }); return a; },
  echolilie_samen: () => { const a = icon(); a.poly([[22, 18], [78, 22], [74, 88], [26, 84]], C.label, sh); a.line('M34,34 H66 M34,42 H58', C.ink, 2, { op: .5 }); a.ell(50, 66, 12, 8, C.white, { sh: true }); a.line('M50,58 C40,50 60,46 50,40', VIOLET, 2.5); return a; },
  flechten_sporen: () => { const a = icon(); a.poly([[26, 40], [74, 40], [70, 86], [30, 86]], C.glass, sh); a.rect(28, 30, 44, 12, C.wood, { exact: true }); for (const [x, y] of [[40, 66], [56, 72], [50, 56], [62, 60]]) a.ell(x, y, 7, 5, '#b7d36b'); a.ell(50, 64, 20, 18, '#d6f08a', { op: .25 }); return a; },
};
