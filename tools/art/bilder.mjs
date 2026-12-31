// Ganze Papierbilder: Titel, Nacht und die 4 Enden. Links bleibt Platz für Schrift und Knöpfe.
// Ohne Schrift, damit sie in jeder Sprache passen.
import { Art, C, rng } from './herbarium.mjs';
import { figure } from './figuren.mjs';
import { hof } from './kapitel1.mjs';

const W = 1280, H = 720;
const PINK = '#e7a3b4', PINKPALE = '#f3c6d1', VINE = '#4f7f43', VINEDARK = '#3b6233';
const pic = seed => new Art(W, H, { seed });
const at = (x, y, s, sx = 1) => `translate(${x} ${y}) scale(${s * sx} ${s})`;

function bloom(a, x, y, s = 1) {
  for (let k = 0; k < 6; k++) { const t = k / 6 * Math.PI * 2; a.ell(x + Math.cos(t) * 24 * s, y + Math.sin(t) * 24 * s, 19 * s, 12 * s, k % 2 ? PINK : PINKPALE, { rot: t * 57.3, sh: true, shx: 3, shy: 3 }); }
  a.ell(x, y, 12 * s, 12 * s, C.glow);
}
function leafAt(a, x, y, s, rot, fill = VINE) { a.ell(x, y, 44 * s, 19 * s, fill, { rot, sh: true }); }

// Himmel aus Papierlagen, von oben nach unten
function sky(a, colors) {
  a.rect(0, 0, W, H, colors[0], { exact: true });
  colors.slice(1).forEach((c, i) => {
    const y = 90 + i * 90, r = rng(i + 3), pts = [];
    for (let x = 0; x <= W; x += 160) pts.push([x, y + (r() - .5) * 46]);
    a.poly([...pts, [W, H], [0, H]], c, { j: 3 });
  });
}
// Der Hof ohne den Pfeil zum Tor
function hofBild() { const a = hof(); a.items = a.items.filter(it => it.p?.[0][0] !== 1244); return a; }
// Ottokar im Topf: der Sämling mit Gesicht
function ottokar() {
  const a = new Art(1, 1, { seed: 91, jitter: .8 });
  a.line('M0,-54 C-6,-78 6,-92 0,-112', C.leaf, 6);
  a.ell(-22, -96, 22, 10, C.leaf, { rot: 25, sh: true, shx: 3, shy: 3 }); a.ell(22, -104, 22, 10, C.leaf, { rot: -25, sh: true, shx: 3, shy: 3 });
  a.ell(0, -122, 19, 17, '#7fb46f', { sh: true, shx: 3, shy: 3 });
  a.ell(-6, -124, 2.4, 3, C.ink); a.ell(6, -124, 2.4, 3, C.ink); a.line('M-6,-116 Q0,-111 6,-116', C.ink, 2);
  a.poly([[-30, -50], [30, -50], [20, 0], [-20, 0]], C.terracotta, { sh: true });
  a.rect(-34, -60, 68, 14, C.terracottaDark);
  return a;
}

// ---------- Titel: Haus 7 in der Dämmerung ----------
export function bildTitel() {
  const a = pic(501);
  sky(a, ['#152e46', '#24546a', '#588592', '#e68e68', '#ffbc73']);
  a.poly([[0, 400], [150, 250], [260, 320], [430, 170], [590, 310], [760, 220], [930, 320], [1100, 200], [1280, 310], [1280, 520], [0, 520]], '#66788a', { j: 4, sh: true });
  a.poly([[430, 170], [476, 211], [458, 208], [440, 224], [426, 210], [404, 220], [390, 206]], '#e9dcc8', { j: 1.2 });
  a.poly([[1100, 200], [1150, 232], [1126, 232], [1106, 246], [1090, 232], [1062, 224]], '#e9dcc8', { j: 1.2 });
  a.poly([[0, 470], [260, 410], [560, 470], [860, 420], [1280, 470], [1280, 580], [0, 580]], '#4e6460', { j: 4, sh: true });
  a.ell(782,239,94,94,'#ffe694',{op:.32});
  a.ell(782,239,68,68,'#ffecb8');
  // Haus 7: groß, vernagelt, von innen hell
  const x = 660, y = 330, w = 520, h = 240;
  a.ell(920, 430, 380, 270, C.glow, { op: .1, exact: true });
  a.poly([[x - 14, y], [x + w / 2, y - 170], [x + w + 14, y], [x + w, y + h], [x, y + h]], '#f0d489', { sh: true, j: 1 });
  a.poly([[x + 60, y - 10], [x + w / 2, y - 130], [x + w - 60, y - 10], [x + w - 90, y + h], [x + 90, y + h]], '#fbe9ae', { op: .8 });
  const r = rng(8);
  a.line(`M920,${y + h} C900,470 950,400 915,320 C890,260 930,220 925,170 C922,130 960,110 990,96`, VINEDARK, 26);
  for (const [lx, ly, s, rot] of [[830, 420, 1.7, -24], [1010, 400, 1.8, 22], [800, 500, 1.6, 14], [1050, 490, 1.7, -14], [850, 330, 1.4, -34], [990, 310, 1.4, 30], [720, 530, 1.3, -30], [1130, 540, 1.3, 26]]) leafAt(a, lx, ly, s, rot, r() > .4 ? VINEDARK : VINE);
  let d = `M${x - 14},${y} L${x + w / 2},${y - 170} L${x + w + 14},${y} M${x},${y} H${x + w} M${x},${y + 120} H${x + w} M${x + 130},${y - 82} H${x + w - 130}`;
  for (let vx = x; vx <= x + w; vx += 52) d += ` M${vx},${y} V${y + h} M${vx},${y} L${x + w / 2 + (vx - x - w / 2) * .5},${y - 85}`;
  for (let i=0;i<5;i++) {
    const vx=x+i*104;
    a.path(`M${vx+2} 334h44l-44 94Z M${vx+55} 454h44l-44 96Z`, '#fffce1',{op:.42});
  }
  a.line(d, '#163b3a', 7);
  a.line('M646 325L920 155 1194 325','#ffd283',3);
  for (const [bx, by, bw, rot] of [[690, 380, 210, -5], [960, 372, 214, 6], [700, 470, 180, 4], [990, 480, 190, -5]]) { a.rect(bx, by, bw, 24, C.woodLight, { sh: true, rot, cx: bx + bw / 2, cy: by + 12 }); }
  // Ranke bricht oben heraus
  a.line('M924,172 C918,120 960,112 992,84 C1016,62 1050,70 1066,48', VINE, 16);
  for (const [lx, ly, s, rot] of [[962, 74, 1, -30], [1000, 116, 1, 34], [1040, 84, .9, 20]]) leafAt(a, lx, ly, s, rot);
  bloom(a, 1074, 44, 1.05);
  // Tür mit Siegel
  a.rect(872, 440, 96, 130, C.wood, { sh: true }); a.rect(884, 452, 72, 118, '#6f452b', { exact: true });
  a.line('M872,470 L968,540 M968,470 L872,540', C.red, 7); a.ell(920, 505, 17, 17, '#c9a24a', { sh: true });
  // Boden
  a.poly([[0, 568], [400, 552], [860, 566], [1280, 556], [1280, 720], [0, 720]], '#c3b493', { j: 3 });
  a.poly([[800, 566], [1040, 566], [1180, 720], [620, 720]], '#f0d08a', { op: .45 });
  a.poly([[0, 600], [280, 580], [420, 606], [200, 636], [0, 630]], '#e9e2d0', { op: .85 }); a.poly([[1080, 612], [1280, 600], [1280, 660], [1140, 650]], '#e9e2d0', { op: .85 });
  for (let i = 0; i < 26; i++) a.ell(r() * W, 590 + r() * 120, 5 + r() * 12, 3 + r() * 4, '#9c8c6c', { op: .5 });
  for (const side of [0,1280]) {
    const sign = side ? -1 : 1;
    for (let i=0;i<18;i++) {
      const px=side+sign*i*13;
      a.path(`M${px} 723q-48 -60 ${sign*32} ${-r()*124}q26 65 -6 128Z`,i%2?'#153b39':'#315c4d');
    }
  }
  a.put(figure('gernot', { pose: { head: 5 } }), at(1130, 664, 1.05, -1));
  a.put(figure('mika', { pose: { armR: -62, armL: 8, head: -3 } }), at(690, 684, .78));
  a.put(ottokar(), at(772, 508, .62));
  return a;
}

// ---------- Nacht im Hof ----------
export function bildNacht() {
  const a = pic(502);
  a.put(hofBild(), '', { text: false });
  a.rect(0, 0, W, H, '#1b2b48', { exact: true, op: .64 });
  const r = rng(21);
  for (let i = 0; i < 46; i++) { const s = 1.2 + r() * 2.2; a.ell(r() * W, 14 + r() * 150, s, s, '#f7eccb', { op: .5 + r() * .5 }); }
  a.ell(980, 100, 92, 92, '#f7eccb', { op: .09, exact: true });
  a.ell(980, 100, 56, 56, '#f2e4bb', { sh: true }); a.ell(962, 88, 10, 8, '#d9c896', { op: .7 }); a.ell(998, 118, 14, 10, '#d9c896', { op: .7 }); a.ell(992, 76, 6, 5, '#d9c896', { op: .7 });
  // Licht in den Fenstern
  a.rect(940, 360, 60, 44, C.glow, { exact: true }); a.line('M970,360 V404 M940,382 H1000', '#5b3f2a', 4);
  a.poly([[930, 512], [1010, 512], [1060, 600], [880, 600]], C.glow, { op: .16 });
  a.rect(26, 442, 46, 56, C.glow, { exact: true, op: .85 }); a.poly([[18, 560], [80, 560], [130, 640], [0, 640]], C.glow, { op: .14 });
  a.rect(600, 300, 140, 90, '#d6f08a', { exact: true, op: .16 }); a.ell(670, 330, 120, 80, '#d6f08a', { op: .1, exact: true });
  a.put(figure('gernot', { pose: { head: 8, besen: -4 } }), at(780, 660, .95));
  a.ell(780, 500, 60, 40, C.glow, { op: .08, exact: true });
  return a;
}

// ---------- Ende: Abflug ----------
export function bildEndeAbflug() {
  const a = pic(503);
  sky(a, ['#9cc3cf', '#b8d2d3', '#d6ddd0', '#efdfbd']);
  a.ell(250, 190, 120, 120, '#fff4c8', { op: .35, exact: true }); a.ell(250, 190, 66, 66, '#fbe6a4', { sh: true });
  a.poly([[0, 520], [170, 380], [330, 470], [520, 330], [700, 480], [900, 390], [1090, 480], [1280, 400], [1280, 720], [0, 720]], C.mtnFar, { j: 4, sh: true });
  a.poly([[520, 330], [566, 368], [546, 366], [528, 382], [510, 366], [480, 366]], C.snow, { j: 1.2 });
  a.poly([[0, 600], [260, 520], [520, 590], [800, 520], [1280, 590], [1280, 720], [0, 720]], C.mtnMid, { j: 4, sh: true });
  // Station unten, grün überwachsen
  a.poly([[640, 640], [900, 590], [1280, 600], [1280, 720], [560, 720]], C.mtnNear, { j: 3, sh: true });
  for (const [x, y, s] of [[760, 640, 1], [890, 622, 1.2], [1130, 636, 1]]) {
    a.poly([[x, y], [x, y - 46 * s], [x + 48 * s, y - 80 * s], [x + 96 * s, y - 46 * s], [x + 96 * s, y]], C.glass, { sh: true });
    a.line(`M${x},${y - 46 * s} L${x + 48 * s},${y - 80 * s} L${x + 96 * s},${y - 46 * s} M${x},${y - 46 * s} h${96 * s} M${x + 32 * s},${y - 46 * s} V${y} M${x + 64 * s},${y - 46 * s} V${y}`, C.frame, 3);
  }
  a.line('M944,622 C930,570 970,540 950,500 C940,474 966,456 984,452', VINE, 13);
  for (const [x, y, s, rot] of [[916, 570, .8, -30], [976, 548, .8, 28], [930, 510, .7, -20], [870, 610, .7, 10], [1010, 606, .7, -10], [1160, 616, .6, 20], [770, 620, .6, -20]]) leafAt(a, x, y, s, rot);
  bloom(a, 992, 446, .9);
  a.put(ottokar(), at(1060, 650, .7));
  // Flugzeug
  const f = new Art(1, 1, { seed: 93 });
  f.poly([[60, -10], [230, -70], [262, -64], [130, 8]], C.fuselageShade, { sh: true });
  f.poly([[-230, 6], [-200, -34], [-120, -58], [60, -52], [250, -22], [300, -18], [300, 2], [80, 40], [-140, 42], [-210, 30]], C.fuselage, { sh: true, j: 1.2 });
  f.poly([[-226, 10], [300, -10], [300, -2], [-222, 20]], C.ochre);
  f.poly([[232, -22], [268, -98], [306, -104], [304, -14]], C.fuselage, { sh: true }); f.poly([[266, -98], [306, -104], [306, -84], [258, -78]], C.red);
  f.poly([[-168, -46], [-120, -92], [-30, -92], [-6, -54]], C.lens, { sh: true, j: .8 });
  f.ell(-86, -62, 19, 21, C.skin); f.path('M-106,-64 Q-108,-88 -86,-88 Q-64,-88 -66,-62 L-74,-72 Q-88,-78 -104,-70 Z', C.hair); f.rect(-104, -78, 36, 9, C.metal, { rx: 4 });
  f.ell(-93, -61, 2.2, 2.6, C.ink); f.ell(-80, -61, 2.2, 2.6, C.ink); f.line('M-94,-52 Q-87,-46 -79,-53', C.ink, 2);
  f.poly([[-70, -46], [-20, -50], [60, -96], [40, -40]], C.red);
  f.poly([[-60, 14], [70, 10], [10, 118], [-34, 122]], C.fuselage, { sh: true }); f.poly([[-20, 86], [30, 82], [10, 118], [-34, 122]], C.ochre);
  f.rect(120, -22, 30, 26, C.firstAid, { exact: true }); f.rect(132, -19, 6, 20, C.white, { exact: true }); f.rect(125, -12, 20, 6, C.white, { exact: true });
  f.ell(-232, 6, 10, 13, C.metalDark); f.ell(-240, 6, 5, 74, C.cloud, { op: .45, exact: true });
  a.put(f, 'translate(850 230) rotate(6)');
  return a;
}

// ---------- Ende: Neue Gärtnerin ----------
export function bildEndeGaertnerin() {
  const a = pic(504);
  a.rect(0, 0, W, H, '#e6ead2', { exact: true });
  a.poly([[0, 330], [260, 220], [470, 320], [700, 210], [960, 320], [1280, 230], [1280, 520], [0, 520]], '#b9c9b2', { j: 4 });
  a.poly([[860, 0], [1120, 0], [900, 560], [420, 560]], '#fff4c8', { op: .4 });
  let d = 'M0,110 H1280 M0,340 H1280'; for (let x = 0; x <= W; x += 128) d += ` M${x},0 V500`;
  a.line(d, C.frame, 7);
  // Mutterpflanze im Rücken
  a.line('M1120,560 C1104,440 1150,340 1110,220 C1090,150 1120,90 1130,30', VINEDARK, 38);
  for (const [x, y, s, rot] of [[1010, 300, 2.3, -22], [1210, 260, 2.3, 24], [1020, 430, 2, 14], [1220, 420, 2.1, -16], [1090, 130, 2, -8], [960, 190, 1.4, -34]]) leafAt(a, x, y, s, rot);
  for (const [x, y, s] of [[1050, 220, 1.2], [1180, 170, 1], [1160, 350, 1.2], [980, 370, .9]]) bloom(a, x, y, s);
  // Hängepflanzen
  for (const [x, l] of [[70, 120], [250, 80], [430, 140], [620, 90], [800, 120]]) { a.line(`M${x},0 C${x - 14},${l * .4} ${x + 14},${l * .7} ${x},${l}`, VINE, 5); for (let y = 20; y < l; y += 26) a.ell(x + (y % 52 ? 13 : -13), y, 15, 7, C.leaf, { rot: y % 52 ? 25 : -25 }); }
  a.poly([[0, 500], [W, 496], [W, H], [0, H]], '#c9b48f', { j: 2 });
  a.poly([[0, 500], [W, 496], [W, 520], [0, 526]], C.shadow, { op: .12 });
  for (let i = 0, r = rng(5); i < 30; i++) a.ell(r() * W, 540 + r() * 170, 8 + r() * 14, 4 + r() * 4, '#a8946c', { op: .4 });
  // Tisch mit Kuchen
  a.rect(906, 560, 250, 18, C.wood, { sh: true }); a.rect(924, 578, 14, 96, C.wood, { exact: true }); a.rect(1124, 578, 14, 96, C.wood, { exact: true });
  a.ell(1010, 558, 64, 9, C.white, { sh: true }); a.rect(962, 508, 96, 46, '#8a5a3b', { sh: true }); a.poly([[958, 508], [1062, 508], [1056, 524], [1040, 518], [1026, 530], [1010, 518], [992, 530], [976, 518], [964, 526]], PINKPALE); a.ell(1010, 508, 50, 8, PINKPALE); a.ell(1010, 498, 8, 8, C.red);
  a.put(ottokar(), at(1110, 560, .85));
  // Mika mit Schürze und Gießkanne, Gernot daneben
  const m = figure('mika', { pose: { armR: -48, armL: 10 } });
  m.poly([[-34, -250], [34, -250], [48, -84], [-48, -84]], '#5f8a62', { sh: true }); m.rect(-20, -150, 40, 30, '#4c7350', { exact: true }); m.line('M-30,-250 L-22,-276 M30,-250 L22,-276', '#5f8a62', 6);
  a.put(m, at(720, 690, .95));
  a.poly([[790, 506], [850, 506], [844, 562], [796, 562]], C.metal, { sh: true }); a.line('M850,544 L896,514', C.metal, 8); a.line('M796,508 C790,474 850,474 846,508', C.metalDark, 6); a.ell(900, 510, 9, 6, C.metalDark, { rot: -35 });
  a.put(figure('gernot', { pose: { head: -6 } }), at(1214, 700, 1.1, -1));
  return a;
}

// ---------- Ende: Wildwuchs ----------
export function bildEndeWildwuchs() {
  const a = pic(505);
  a.put(hofBild(), '', { text: false });
  a.rect(0, 0, W, H, '#f6e3a8', { exact: true, op: .16 });
  const vines = ['M670,300 C640,210 760,170 700,90 C680,50 720,20 760,10', 'M690,380 C840,300 900,240 1040,270 C1140,290 1180,210 1280,220', 'M650,380 C500,320 470,230 330,220 C200,210 170,150 60,170', 'M740,400 C900,440 1000,420 1080,480 C1140,520 1220,500 1280,540', 'M600,400 C480,470 420,440 330,510 C290,540 240,540 210,560'];
  vines.forEach((v, i) => { a.line(v, VINEDARK, 24 - i * 2); a.line(v, VINE, 9); });
  for (const [x, y, s, rot] of [[640, 210, 1.7, -24], [770, 170, 1.7, 26], [650, 90, 1.5, -30], [780, 60, 1.4, 20], [860, 290, 1.8, -12], [980, 240, 1.7, 18], [1110, 290, 1.7, -20], [1200, 190, 1.5, 24], [520, 330, 1.8, 14], [420, 210, 1.7, -18], [280, 240, 1.7, 16], [140, 140, 1.6, -20], [900, 440, 1.6, 10], [1060, 450, 1.5, -24], [1200, 540, 1.5, 12], [440, 460, 1.5, -14], [300, 540, 1.4, 20], [60, 200, 1.3, 30]]) leafAt(a, x, y, s, rot, (x + y) % 3 ? VINE : '#6a9a55');
  for (const [x, y, s] of [[730, 200, 1.2], [560, 280, 1.1], [1000, 290, 1.2], [360, 200, 1.1], [1150, 240, 1], [180, 190, 1], [840, 400, 1], [1130, 510, 1], [380, 490, .9]]) bloom(a, x, y, s);
  // Ottokar auf der höchsten Blüte
  bloom(a, 790, 128, 1.9); a.put(ottokar(), at(790, 134, .85));
  a.put(figure('gernot', { pose: { besen: 9, head: -7 } }), at(960, 680, 1.15));
  for (const [x, y, rot] of [[1040, 676, 10], [1064, 664, -20], [1090, 680, 30], [1074, 688, 0], [1112, 670, -30]]) a.ell(x, y, 17, 8, C.leaf, { rot, sh: true, shx: 2, shy: 3 });
  a.put(figure('mika', { pose: { armR: -150, armL: 12, head: -5 } }), at(690, 690, .74));
  return a;
}

// ---------- Ende: Gernots Urlaub ----------
export function bildEndeUrlaub() {
  const a = pic(506);
  sky(a, ['#a9d0d4', '#c4dcd2', '#e2e3c6']);
  a.ell(1080, 130, 110, 110, '#fff4c8', { op: .4, exact: true }); a.ell(1080, 130, 60, 60, '#fbe6a4', { sh: true });
  a.poly([[0, 380], [200, 210], [360, 330], [560, 150], [760, 330], [940, 240], [1280, 370], [1280, 480], [0, 480]], C.mtnFar, { j: 4, sh: true });
  a.poly([[560, 150], [610, 196], [588, 192], [566, 210], [548, 192], [516, 192]], C.snow, { j: 1.2 });
  // Seilbahn ins Tal
  a.line('M560,170 L1280,470', C.ink, 3); a.line('M720,237 V258', C.ink, 3); a.rect(690, 258, 62, 58, C.red, { sh: true }); a.rect(698, 266, 46, 24, C.glass, { exact: true });
  a.poly([[0, 440], [340, 390], [700, 440], [1000, 400], [1280, 440], [1280, 560], [0, 560]], C.mtnNear, { j: 4, sh: true });
  for (let i = 0, r = rng(6); i < 16; i++) { const x = 480 + r() * 800, y = 436 + r() * 30, s = .7 + r() * .6; a.poly([[x - 16 * s, y], [x, y - 54 * s], [x + 16 * s, y]], C.leafDark, { sh: true, shx: 2, shy: 3 }); }
  // See und Wiese
  a.poly([[300, 500], [760, 474], [1280, 490], [1280, 590], [420, 600]], '#8fc3d6', { j: 3 }); a.line('M560,520 h90 M760,506 h70 M900,540 h110 M1080,516 h80 M700,556 h80', C.white, 3, { op: .7 });
  a.poly([[0, 560], [420, 550], [760, 580], [1280, 560], [1280, 720], [0, 720]], '#9dbb78', { j: 3, sh: true });
  for (let i = 0, r = rng(16); i < 44; i++) { const x = r() * W, y = 596 + r() * 116; a.ell(x, y, 4, 4, i % 3 ? C.white : PINK); a.line(`M${x.toFixed(0)},${(y + 3).toFixed(0)} v8`, C.leafDark, 2); }
  // Sonnenschirm und Decke
  a.poly([[690, 640], [1010, 630], [1060, 690], [660, 700]], C.red, { sh: true }); a.poly([[760, 638], [810, 636], [820, 696], [760, 698]], C.paper, { op: .8 }); a.poly([[900, 633], [950, 632], [980, 692], [920, 694]], C.paper, { op: .8 });
  a.line('M1000,660 L1040,330', C.wood, 9); a.poly([[860, 380], [900, 316], [1040, 280], [1180, 330], [1216, 398], [1130, 376], [1038, 384], [950, 372]], C.ochre, { sh: true, j: 1 }); a.poly([[950, 372], [980, 300], [1040, 280], [1038, 384]], C.paper, { j: 1 }); a.poly([[1130, 376], [1106, 300], [1180, 330], [1216, 398]], C.paper, { j: 1 });
  // Gernot mit Sonnenhut, Koffer und Limonade
  a.put(figure('gernot', { without: ['besen'], pose: { armL: 24, head: 5 }, wear: h => {
    h.ell(0, -200, 60, 12, '#e2c98f', { sh: true }); h.poly([[-30, -202], [30, -202], [24, -232], [-24, -232]], '#e2c98f'); h.rect(-30, -210, 60, 9, C.red, { exact: true });
    h.rect(-24, -182, 48, 22, C.ink, { rx: 9 }); h.line('M-18,-176 L-6,-164 M8,-176 L18,-166', C.metal, 3, { op: .8 });
  } }), at(850, 670, 1.35));
  a.line('M892,522 L934,500 L940,470', C.robotDark, 9); a.poly([[924, 424], [960, 424], [954, 472], [930, 472]], '#f6dd7a', { sh: true }); a.line('M946,436 L960,398', C.red, 4);
  a.rect(690, 610, 100, 70, C.woodLight, { sh: true }); a.line('M722,610 C722,590 758,590 758,610', C.wood, 6); a.line('M710,612 V678 M770,612 V678', C.wood, 5); a.ell(740, 646, 12, 12, C.frame);
  a.rect(1090, 600, 16, 50, C.wood, { exact: true }); a.poly([[1050, 566], [1160, 560], [1164, 602], [1054, 608]], C.woodPale, { sh: true }); a.line('M1066,578 H1146 M1066,590 H1130', C.ink, 2.5, { op: .5 });
  return a;
}
