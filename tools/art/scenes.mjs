// Szenen, Ebenen, Gliederpuppe und Symbole des Prologs im Stil Herbarium.
import { Art, C, rng } from './herbarium.mjs';

const W = 1280, H = 720;

function mountains(a, seedShift = 0) {
  a.rect(0, 0, W, H, C.sky, { exact: true });
  // Wolken zieht das Spiel selbst (src/render/leben.mjs)
  const s = seedShift;
  a.ell(813, 166, 120, 120, '#ffefbc', { op: .24 });
  a.ell(813, 166, 76, 76, '#fff3ce');
  a.path('M0 198L307 187 251 202 450 211 0 223Z M722 170L1090 152 979 174Z', C.snow, { op: .55 });
  a.poly([[0, 360], [140, 230 + s], [230, 290], [380, 150], [520, 270 - s], [640, 200], [790, 300], [930, 190 + s], [1080, 280], [1180, 230], [1280, 270], [1280, 480], [0, 480]], C.mtnFar, { j: 4 });
  for (const [x,y,w] of [[140,230+s,90],[380,150,140],[640,200,150],[930,190+s,150],[1180,230,100]]) {
    a.poly([[x,y],[x+w,y+124],[x+65,y+110],[x+15,y+148],[x+28,y+76],[x-8,y+96]], '#405e7b', { op:.65, j:3 });
    a.poly([[x,y],[x-11,y+49],[x-37,y+68],[x-27,y+36],[x-76,y+80]], '#e4f2ee',{op:.8});
  }
  a.poly([[380, 150], [418, 183], [404, 180], [392, 192], [380, 182], [368, 193], [352, 175]], C.snow, { j: 1.2 });
  a.poly([[930, 190 + s], [964, 220 + s], [951, 217 + s], [940, 228 + s], [930, 219 + s], [919, 228 + s], [903, 213 + s]], C.snow, { j: 1.2 });
  a.poly([[640, 200], [668, 224], [657, 222], [648, 230], [640, 224], [631, 230], [617, 221]], C.snow, { j: 1.2 });
}

// ---------- Szene: Gletscherhang mit Wrack ----------
export function hang() {
  const a = new Art(W, H, { seed: 11 });
  mountains(a);
  a.poly([[0, 430], [180, 350], [330, 410], [520, 340], [700, 420], [860, 380], [1000, 430], [1280, 400], [1280, 520], [0, 520]], C.mtnMid, { j: 4 });
  // Fichtenstaffel auf der gegenüberliegenden Talseite.
  const pine = rng(27);
  for (let i=0; i<114; i++) {
    const x=i*9, y=434+Math.sin(x/61)*13+pine()*18, h=10+pine()*51;
    a.poly([[x,y-h],[x+6,y-h*.45],[x+3,y-h*.48],[x+10,y],[x-10,y],[x-4,y-h*.48],[x-6,y-h*.42]], '#193f50', {op:.58});
  }
  // Station weit unten rechts
  for (let i = 0; i < 5; i++) {
    const x = 1020 + i * 46, y = 478 - (i % 2) * 4;
    a.rect(x, y, 36, 12, C.glass, { exact: true });
    a.poly([[x - 2, y], [x + 18, y - 16], [x + 38, y]], C.glass, { j: .6 });
    a.line(`M${x - 2},${y} L${x + 18},${y - 16} L${x + 38},${y} M${x + 18},${y - 16} V${y + 12} M${x},${y + 12} H${x + 36}`, C.frame, 1.6);
  }
  a.poly([[0, 505], [300, 492], [620, 498], [900, 490], [1280, 505], [1280, 720], [0, 720]], C.snow, { j: 3 });
  a.poly([[0, 560], [260, 548], [420, 560], [200, 575], [0, 582]], C.snowShade, { op: .8 });
  a.poly([[760, 600], [1000, 590], [1150, 604], [930, 618]], C.snowShade, { op: .8 });
  a.poly([[300, 680], [620, 668], [700, 690], [380, 700]], C.snowShade, { op: .8 });
  a.poly([[1040, 520], [1080, 500], [1120, 512], [1135, 540], [1050, 545]], C.rock, { sh: true });
  a.poly([[60, 640], [110, 615], [150, 628], [160, 660], [70, 664]], C.rock, { sh: true });
  a.poly([[880, 520], [905, 508], [925, 522], [900, 530]], C.rockDark);
  // abgebrochene Flügelspitze hinten
  a.poly([[800, 500], [960, 430], [972, 442], [818, 512]], C.fuselage, { sh: true });
  a.poly([[806, 497], [962, 432], [966, 437], [810, 503]], C.ochre);
  a.path('M155 520L745 451 847 496 351 568 171 556Z','#41648a',{op:.38});
  // Rumpf
  a.poly([[150, 520], [170, 480], [230, 452], [330, 440], [560, 452], [760, 440], [790, 436], [792, 452], [560, 505], [330, 525], [200, 535]], C.fuselage, { sh: true, j: 1.2 });
  a.poly([[200, 535], [330, 525], [560, 505], [792, 452], [792, 462], [560, 515], [330, 535], [210, 545]], C.fuselageShade);
  a.poly([[240, 470], [560, 462], [770, 447], [772, 454], [560, 472], [240, 482]], C.ochre);
  a.text(632, 492, 'D-KLMA', { size: 26, rot: -4 });
  // Seitenleitwerk, abgeknickt
  a.poly([[700, 446], [740, 380], [770, 372], [778, 384], [790, 440]], C.fuselage, { sh: true });
  a.poly([[742, 378], [770, 372], [774, 386], [748, 392]], C.red);
  // Cockpithaube mit Sprung
  a.poly([[175, 482], [215, 450], [290, 442], [335, 448], [325, 478], [200, 492]], C.lens, { j: .8 });
  a.poly([[222, 456], [262, 450], [240, 470]], '#c3dcd8', { op: .8 });
  a.line('M215,450 L200,492 M290,442 L282,484', C.metalDark, 3);
  a.line('M250,448 L262,466 L254,474 M262,466 L284,470', C.ink, 1.6);
  // Flügel vorn links im Schnee
  a.poly([[420, 515], [470, 510], [150, 588], [40, 600], [36, 588]], C.fuselage, { sh: true });
  a.poly([[40, 596], [150, 584], [470, 512], [470, 518], [150, 592], [42, 602]], C.fuselageShade);
  // Seitentasche mit Thermoskanne
  a.rect(368, 464, 16, 16, C.red, { rx: 3 });
  a.poly([[350, 482], [410, 478], [414, 512], [352, 516]], '#6b6f5e', { sh: true });
  a.poly([[348, 478], [412, 474], [412, 490], [350, 494]], '#585c4d');
  // Frachtluke offen
  a.poly([[500, 470], [575, 466], [578, 500], [502, 504]], '#3a332b');
  a.poly([[500, 504], [578, 500], [590, 525], [505, 530]], C.fuselageShade, { sh: true });
  // Erste-Hilfe-Kasten
  a.poly([[668, 458], [712, 455], [713, 486], [669, 489]], C.firstAid, { sh: true });
  a.rect(686, 461, 8, 23, C.white, { exact: true });
  a.rect(679, 468, 22, 8, C.white, { exact: true });
  // Werkzeugkiste
  a.rect(280, 560, 80, 46, C.wood, { sh: true });
  a.rect(276, 556, 88, 12, C.woodLight, { sh: true });
  a.line('M305,556 q15,-16 30,0', C.metalDark, 4);
  a.rect(314, 572, 12, 10, C.metal, { exact: true });
  // Wegweiser
  a.rect(1150, 430, 10, 110, C.wood, { sh: true });
  a.poly([[1092, 440], [1215, 436], [1238, 452], [1215, 468], [1092, 470]], C.woodPale, { sh: true });
  a.text(1160, 461, 'Station Moosgrat', { size: 21, rot: -1 });
  // Fußspuren zum Weg
  const r = rng(3);
  for (let i = 0; i < 9; i++) {
    const x = 760 + i * 52, y = 650 - i * 5 + (i % 2) * 14;
    a.ell(x, y, 9, 4, C.snowShade, { rot: -8 + r() * 6 });
  }
  a.poly([[0, 690], [200, 676], [340, 700], [340, 720], [0, 720]], C.white, { j: 3 });
  return a;
}

function crateBox(a, open) {
  a.ell(666,611,76,10,"#493c63",{ op:.46 });
  a.poly([[600, 548], [700, 544], [702, 612], [602, 616]], C.woodLight, { sh: true });
  a.poly([[700, 544], [716, 530], [718, 596], [702, 612]], C.wood);
  a.line('M601,570 L701,566 M602,592 L702,588', C.ink, 1.5, { op: .35 });
  a.text(651, 600, 'Lebende Fracht!', { size: 17, fill: C.red, rot: -2 });
  // Maserung der einzelnen Bretter und eiserne Eckbänder.
  for (let i = 0; i < 15; i++) {
    const y = 551 + 4*i;
    const x = 611 + i*23%42;
    a.line(`M${x},${y} q12,-3 22,-1 l18,-1`, i%3 ? '#512813' : '#f9c886', 1.4, { op:.55 });
  }
  for (const x of [609,692]) {
    const y = x === 609 ? 548 : 545;
    a.line(`M${x},${y} l2,67`, '#342936', 9);
    a.line(`M${x-2},${y} l2,67`, '#9b8272', 2);
    for (const dy of [5,32,60]) a.ell(x+1,y+dy,1.8,1.8,'#ffc980');
  }
  a.line('M599,549 L700,545 L716,531 M602,615 L702,611 L717,596','#402b2d',3);
  a.line('M613,570 L687,567 M614,592 L687,589','#ffce83',1.8);
  a.poly([[656,576],[680,573],[682,592],[658,595]],'#ffe0a2');
  a.line('M663,587 l-1,-8 m-3,4 l3,-4 4,3 M676,586 l-1,-8 m-3,4 l3,-4 4,3','#a53626',2);
  if (!open) {
    a.poly([[600, 548], [700, 544], [716, 530], [618, 534]], '#c48d62');
    a.line('M650,532 L651,614 M608,541 L708,537', C.metalDark, 2);
    a.ell(651, 562, 6, 6, C.red);
  } else {
    a.poly([[604, 547], [698, 543], [713, 531], [619, 535]], '#4a3a2c');
    for (let i = 0; i < 6; i++) a.line(`M${612 + i * 15},${541 - i * .8} q6,-6 12,0 q6,6 12,0`, C.ochre, 2.2);
    a.poly([[718, 530], [762, 542], [754, 614], [716, 600]], '#c48d62', { sh: true });
    a.line('M738,536 L735,608', C.metalDark, 2, { op: .6 });
  }
}
export function hangKisteZu() { const a = new Art(W, H, { seed: 21 }); crateBox(a, false); return a; }
export function hangKisteOffen() { const a = new Art(W, H, { seed: 21 }); crateBox(a, true); return a; }

// ---------- Szene: Pförtnerhaus ----------
function greenhouse(a, x, y, w, h, label) {
  const roof = Math.round(w * .28);
  a.rect(x, y + h - 10, w, 10, C.frame, { exact: true });
  a.rect(x, y, w, h - 10, C.glass, { exact: true });
  a.poly([[x - 4, y], [x + w / 2, y - roof], [x + w + 4, y]], C.glass, { j: .8 });
  const r = rng(x);
  for (let i = 0; i < 4; i++) a.ell(x + 15 + r() * (w - 30), y + h - 18 - r() * 20, 14 + r() * 10, 10 + r() * 8, C.leaf, { op: .55 });
  let d = `M${x - 4},${y} L${x + w / 2},${y - roof} L${x + w + 4},${y} M${x},${y} H${x + w} M${x},${y + (h - 10) / 2} H${x + w}`;
  for (let vx = x; vx <= x + w; vx += 24) d += ` M${vx},${y} V${y + h - 10}`;
  a.line(d, C.frame, 2.2);
  if (label) a.text(x + 14, y + h - 1, label, { size: 15, fill: C.white, anchor: 'start' });
}

export function tor() {
  const a = new Art(W, H, { seed: 31 });
  mountains(a, 18);
  a.poly([[0, 420], [200, 380], [420, 430], [640, 370], [880, 420], [1080, 380], [1280, 410], [1280, 520], [0, 520]], C.mtnMid, { j: 4 });
  a.poly([[0, 452], [1280, 440], [1280, 560], [0, 560]], '#b8bfa6', { j: 2 });
  // Gewächshäuser hinter dem Zaun
  greenhouse(a, 560, 392, 150, 86, '1');
  greenhouse(a, 732, 404, 120, 74, '2');
  greenhouse(a, 900, 410, 150, 70, '3');
  // Haus 7: vernagelt, eine Ranke bricht durch das Dach
  a.rect(1100, 388, 170, 92, C.glass, { exact: true });
  a.rect(1100, 470, 170, 10, C.frame, { exact: true });
  a.poly([[1096, 388], [1185, 340], [1274, 388]], C.glass, { j: .8 });
  a.line('M1096,388 L1185,340 L1274,388 M1100,388 H1270 M1124,388 V470 M1148,388 V470 M1172,388 V470 M1196,388 V470 M1220,388 V470 M1244,388 V470', C.frame, 2.2);
  a.poly([[1102, 410], [1268, 400], [1268, 414], [1102, 424]], C.woodLight, { sh: true });
  a.poly([[1102, 444], [1268, 452], [1268, 466], [1102, 458]], C.woodLight, { sh: true });
  a.line('M1185,470 C1180,420 1210,390 1190,350 C1176,322 1206,300 1230,290 C1250,282 1262,262 1250,246', C.leafDark, 9);
  for (const [x, y, rI, s] of [[1205, 380, 30, 1], [1176, 340, -30, 1.2], [1222, 300, 25, 1.3], [1252, 258, -20, 1.5]]) a.ell(x, y, 16 * s, 8 * s, C.leaf, { rot: rI });
  a.text(1118, 479, '7', { size: 15, fill: C.white, anchor: 'start' });
  // Zaun
  let mesh = '';
  for (let x = 520; x < 1280; x += 18) mesh += ` M${x},390 L${x + 150},545 M${x + 150},390 L${x},545`;
  a.line(mesh, C.frame, 1.1, { op: .3 });
  let posts = 'M520,392 H1280 M520,470 H1280';
  a.line(posts, C.frame, 4);
  for (let x = 520; x <= 1280; x += 95) a.rect(x, 380, 8, 168, C.frame, { exact: true });
  // Torbogen mit Schild
  a.rect(816, 330, 18, 220, C.frame, { sh: true });
  a.rect(1046, 330, 18, 220, C.frame, { sh: true });
  a.line('M820,352 Q940,296 1060,352', C.frame, 10);
  a.rect(866, 296, 148, 38, C.woodPale, { sh: true });
  a.text(940, 323, 'Station Moosgrat', { size: 24 });
  // Boden und Weg
  a.poly([[0, 548], [1280, 545], [1280, 720], [0, 720]], '#ddd5bf', { j: 2 });
  a.poly([[850, 548], [1030, 548], [1190, 720], [690, 720]], C.gravel, { j: 2.5 });
  a.poly([[0, 610], [140, 600], [230, 622], [120, 640], [0, 640]], C.snow, { op: .9 });
  a.poly([[1100, 600], [1280, 590], [1280, 640], [1160, 632]], C.snow, { op: .9 });
  a.poly([[340, 680], [560, 670], [640, 700], [400, 706]], C.snow, { op: .9 });
  // Pförtnerhaus
  a.rect(160, 330, 330, 220, C.woodPale, { sh: true });
  let planks = '';
  for (let y = 352; y < 530; y += 22) planks += ` M162,${y} H488`;
  a.line(planks, C.woodLight, 1.5, { op: .45 });
  a.rect(160, 530, 330, 20, C.rock, { exact: true });
  a.rect(420, 262, 26, 54, C.rockDark, { sh: true });
  a.poly([[128, 338], [325, 250], [522, 338]], C.frame, { sh: true, j: 2 });
  // Fenster mit Gernot
  a.rect(290, 372, 150, 104, C.wood, { sh: true });
  a.rect(300, 382, 130, 84, '#3b4a42', { exact: true });
  a.rect(318, 452, 94, 16, C.robot, { exact: true });
  a.rect(330, 398, 70, 58, C.robot, { rx: 16 });
  a.rect(338, 412, 54, 26, C.visor, { rx: 10 });
  a.line('M346,420 L360,426 M372,426 L386,420', C.glow, 4);
  a.poly([[334, 402], [396, 402], [391, 384], [339, 384]], C.frame);
  a.rect(326, 398, 48, 8, C.frame, { exact: true });
  a.line('M388,384 L398,364', C.ink, 2.5);
  a.ell(399, 362, 4, 4, C.red);
  a.line('M365,382 H430', '#4b5a52', 2, { op: .5 });
  a.rect(284, 470, 162, 12, C.woodLight, { sh: true });
  a.line('M414,470 L426,446', C.wood, 4);
  a.poly([[404, 464], [424, 462], [428, 472], [402, 474]], C.ochre);
  // Klingel
  a.rect(456, 410, 18, 26, C.metal, { rx: 3 });
  a.ell(465, 423, 5, 5, C.red);
  // Hausordnung
  a.rect(186, 356, 84, 150, C.label, { sh: true, rot: -1, cx: 228, cy: 431 });
  a.text(228, 378, 'Hausordnung', { size: 17, rot: -1 });
  const r = rng(5);
  let lines = '';
  for (let y = 390; y < 500; y += 6.5) lines += ` M196,${y.toFixed(1)} H${(250 - r() * 30).toFixed(1)}`;
  a.line(lines, C.ink, 1.1, { op: .4 });
  // Wegweiser zurück
  a.rect(70, 470, 8, 90, C.wood, { sh: true });
  a.poly([[20, 486], [44, 470], [130, 472], [130, 500], [44, 502]], C.woodPale, { sh: true });
  a.text(84, 493, 'Zum Hang', { size: 19 });
  return a;
}

function gate(a, open) {
  // persp > 0: Flügel läuft nach rechts schmaler zu, persp < 0: nach links
  const bars = (x1, x2, y1, y2, persp = 0) => {
    let d = '';
    const n = Math.round((x2 - x1) / 13);
    for (let i = 0; i <= n; i++) {
      const x = x1 + (x2 - x1) * i / n;
      const t = persp > 0 ? i / n : persp < 0 ? 1 - i / n : 0;
      const k = Math.abs(persp) * t;
      d += ` M${x.toFixed(1)},${(y1 + k).toFixed(1)} V${(y2 - k).toFixed(1)}`;
    }
    return d;
  };
  if (!open) {
    a.line(bars(836, 1044, 380, 546), C.frame, 4);
    a.line('M836,384 H1044 M836,462 H1044 M836,542 H1044 M940,380 V546', C.frame, 6);
    a.rect(930, 448, 20, 28, C.metal, { rx: 3, sh: true });
    a.rect(896, 400, 42, 26, C.label, { sh: true, rot: -3, cx: 917, cy: 413 });
    a.text(917, 419, '§ 2', { size: 18, rot: -3 });
  } else {
    a.line(bars(836, 878, 380, 546, 16), C.frame, 4);
    a.line('M836,384 L878,398 M836,462 L878,462 M836,542 L878,528', C.frame, 6);
    a.line(bars(1002, 1044, 380, 546, -16), C.frame, 4);
    a.line('M1044,384 L1002,398 M1044,462 L1002,462 M1044,542 L1002,528', C.frame, 6);
  }
}
export function torZu() { const a = new Art(W, H, { seed: 41 }); gate(a, false); return a; }
export function torOffen() { const a = new Art(W, H, { seed: 41 }); gate(a, true); return a; }

// ---------- Mika als Gliederpuppe ----------
// Ursprung (0,0) ist zwischen den Füßen. Jedes Teil hat einen Drehpunkt.
export const MIKA_PARTS = {
  legL: { pivot: [-16, -164], draw: a => {
    a.poly([[-30, -166], [-2, -166], [-5, -16], [-28, -16]], C.trousers);
    a.poly([[-34, -24], [-2, -24], [0, 0], [-44, 0]], C.boots);
  } },
  legR: { pivot: [16, -164], draw: a => {
    a.poly([[2, -166], [30, -166], [28, -16], [5, -16]], C.trousers);
    a.poly([[2, -24], [34, -24], [46, 0], [2, 0]], C.boots);
  } },
  body: { pivot: [0, -160], draw: a => {
    a.rect(-10, -314, 20, 26, C.skin);
    a.poly([[-48, -278], [46, -278], [54, -152], [-54, -152]], C.jacket);
    a.line('M0,-266 V-156 M-44,-194 H-10 M10,-194 H44', C.jacketLine, 2);
    a.poly([[-34, -294], [34, -294], [38, -266], [-38, -266]], C.red);
    a.poly([[18, -274], [40, -272], [48, -222], [30, -226]], C.red);
  } },
  // Augen und Mund zeichnet das Spiel (src/render/figuren.mjs), damit Mika blinzelt und spricht
  head: { pivot: [0, -300], draw: a => {
    a.ell(0, -340, 34, 38, C.skin);
    a.path('M-35,-344 Q-36,-384 0,-385 Q37,-384 36,-344 L36,-320 Q28,-344 15,-353 Q-5,-344 -25,-349 L-31,-320 Z', C.hair);
    a.rect(-29, -372, 58, 16, C.metal, { rx: 7 });
    a.ell(-14, -364, 8, 7, C.lens);
    a.ell(14, -364, 8, 7, C.lens);
    a.line('M-19,-344 L-6,-346 M6,-347 L19,-344 M0,-330 l-3,7 h5', C.ink, 2.2);
  } },
  armL: { pivot: [-44, -270], draw: a => {
    a.poly([[-52, -274], [-34, -270], [-40, -178], [-60, -180]], C.jacket);
    a.ell(-51, -174, 9, 9, C.skin);
  } },
  armR: { pivot: [43, -272], draw: a => {
    a.poly([[34, -276], [52, -273], [62, -188], [44, -186]], C.jacket);
    a.ell(53, -182, 9, 9, C.skin);
  } },
};
export const MIKA_ORDER = ['legL', 'legR', 'armR', 'body', 'head', 'armL'];

export function mikaPart(name) { return puppetPart(MIKA_PARTS[name]); }
export function puppetPart(part) {
  // Ausschnitt großzügig um das Teil
  const probe = new Art(1, 1, { jitter: 0 });
  part.draw(probe);
  let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
  const add = (x, y) => { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); };
  for (const it of probe.items) {
    if (it.k === 'poly') it.p.forEach(p => add(p[0], p[1]));
    if (it.k === 'rect') { add(it.x, it.y); add(it.x + it.w, it.y + it.h); }
    if (it.k === 'ell') { add(it.cx - it.rx, it.cy - it.ry); add(it.cx + it.rx, it.cy + it.ry); }
  }
  const m = 6, vb = part.vb ?? [Math.floor(minX - m), Math.floor(minY - m), Math.ceil(maxX - minX + 2 * m), Math.ceil(maxY - minY + 2 * m)];
  const a = new Art(vb[2], vb[3], { seed: 51, vb, jitter: .8 });
  part.draw(a);
  return { art: a, vb, pivot: part.pivot };
}

// ---------- Symbole für das Inventar (100 × 100) ----------
const icon = (seed = 61) => new Art(100, 100, { seed, jitter: .7 });
export const ICONS = {
  funkgeraet: () => { const a = icon();
    a.line('M60,32 L64,16 L74,6', C.ink, 3);
    a.rect(28, 30, 44, 60, C.metalDark, { rx: 6, sh: true, shx: 3, shy: 3 });
    a.rect(34, 38, 32, 14, C.lens, { exact: true });
    a.line('M36,62 H64 M36,69 H64 M36,76 H64', C.ink, 2, { op: .6 });
    a.ell(64, 84, 4, 4, C.red); return a; },
  frachtbrief: () => { const a = icon();
    a.poly([[22, 14], [78, 18], [76, 88], [20, 84]], C.label, { sh: true, shx: 3, shy: 3 });
    a.line('M30,30 H66 M30,40 H70 M30,50 H58 M30,60 H66', C.ink, 2, { op: .5 });
    a.ell(60, 74, 9, 9, C.red, { op: .65 }); return a; },
  rettungsdecke: () => { const a = icon();
    a.poly([[18, 30], [82, 24], [86, 76], [16, 80]], '#e0b84a', { sh: true, shx: 3, shy: 3 });
    a.poly([[18, 30], [52, 27], [40, 56]], '#f0d27a');
    a.poly([[52, 27], [82, 24], [70, 52]], '#c99c33');
    a.poly([[16, 80], [40, 56], [60, 78]], '#f0d27a'); return a; },
  zange: () => { const a = icon();
    a.poly([[44, 46], [52, 46], [30, 92], [20, 88]], C.red, { sh: true, shx: 3, shy: 3 });
    a.poly([[48, 46], [56, 46], [80, 88], [70, 92]], C.red, { sh: true, shx: 3, shy: 3 });
    a.poly([[42, 10], [50, 8], [54, 48], [46, 48]], C.metal);
    a.poly([[54, 10], [62, 12], [54, 48], [48, 48]], C.metalDark);
    a.ell(50, 48, 5, 5, C.metal); return a; },
  samen: () => { const a = icon();
    a.ell(50, 54, 34, 30, C.glow, { op: .25 });
    a.ell(50, 54, 22, 16, C.wood, { rot: -20, sh: true, shx: 3, shy: 3 });
    a.ell(43, 49, 7, 3.5, C.woodLight, { rot: -20 });
    a.line('M38,62 Q50,52 64,46', C.soil, 1.5, { op: .6 }); return a; },
  topf: () => pot(0),
  'topf-s0': () => pot(1),
  'topf-s1': () => pot(2),
  'topf-s2': () => pot(3),
  'topf-s3': () => { const a = pot(3); a.ell(50, 8, 7, 7, C.ochre, { sh: true }); a.ell(50, 8, 3, 3, C.red); return a; },
  thermoskanne: () => { const a = icon();
    a.rect(36, 24, 28, 66, '#5d7a6e', { rx: 6, sh: true, shx: 3, shy: 3 });
    a.rect(34, 12, 32, 16, C.red, { rx: 3 });
    a.line('M40,40 V78', C.white, 3, { op: .4 }); return a; },
  ausweis: () => { const a = icon();
    a.poly([[14, 22], [86, 18], [88, 80], [12, 84]], '#e0b84a', { sh: true, shx: 3, shy: 3 });
    a.poly([[22, 30], [78, 27], [80, 72], [20, 75]], C.label);
    a.rect(28, 36, 16, 20, C.metal, { exact: true });
    a.line('M50,40 H72 M50,48 H68 M28,64 H72', C.ink, 2, { op: .55 }); return a; },
};

function pot(stage) {
  const a = icon(71);
  if (stage >= 3) {
    a.line('M50,40 C46,28 56,18 50,6', C.leaf, 3.5);
    a.ell(36, 22, 13, 6, C.leaf, { rot: -25 });
    a.ell(64, 16, 13, 6, C.leaf, { rot: 25 });
  }
  a.poly([[26, 46], [74, 46], [66, 92], [34, 92]], C.terracotta, { sh: true, shx: 3, shy: 3 });
  a.rect(22, 38, 56, 12, C.terracottaDark);
  a.ell(50, 40, 24, 4, C.soil);
  a.rect(38, 62, 24, 12, C.label, { rot: -4, cx: 50, cy: 68 });
  if (stage === 1) a.ell(50, 38, 5, 3, C.soil);
  if (stage === 2) {
    a.line('M50,40 C48,32 52,28 50,22', C.leaf, 3);
    a.ell(42, 26, 8, 4, C.leaf, { rot: -30 });
    a.ell(58, 24, 8, 4, C.leaf, { rot: 30 });
    a.line('M50,22 q5,-8 -1,-11 q-5,1 -1,6', C.leaf, 2.2);
  }
  return a;
}
