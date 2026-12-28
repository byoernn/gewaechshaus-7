// Bewegte Details je Szene und je Papierbild. Alles folgt allein aus der Zeit t (Sekunden):
// kein Zustand, kein Zufall zur Laufzeit. Bei „weniger Bewegung“ bleibt t stehen.
import { visor } from './figuren.mjs';

const TAU = Math.PI * 2, W = 1280;
const h = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };   // feste Streuung 0 bis 1
const mod = (a, b) => ((a % b) + b) % b;
const ell = (c, x, y, rx, ry, fill, op = 1, rot = 0) => { c.globalAlpha = Math.max(0, op); c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); c.globalAlpha = 1; };
const poly = (c, pts, fill, op = 1) => { c.globalAlpha = op; c.fillStyle = fill; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); c.globalAlpha = 1; };
const line = (c, pts, stroke, w, op = 1) => { c.globalAlpha = op; c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.globalAlpha = 1; };
const clip = (c, [x, y, w, hh], fn) => { c.save(); c.beginPath(); c.rect(x, y, w, hh); c.clip(); fn(); c.restore(); };

// ---------- Bausteine ----------
// list: [Start-x, y, Größe, Tempo in Pixel je Sekunde]
const clouds = (list, op = 1) => (c, t, o) => {
  if (!o.cloud) return;
  c.globalAlpha = op;
  for (const [x, y, s, v] of list) c.drawImage(o.cloud, mod(x + v * t + 300, W + 600) - 300, y + Math.sin(t * .2 + x) * 3, 280 * s, 70 * s);
  c.globalAlpha = 1;
};
const snow = (n, [x, y, w, hh] = [0, 0, W, 720], { size = 3, v = 34, op = .9 } = {}) => (c, t) => clip(c, [x, y, w, hh], () => {
  for (let i = 0; i < n; i++) { const s = size * (.6 + h(i) * .8); ell(c, x + mod(h(i, 1) * w + Math.sin(t * .7 + i) * 18 + t * 9, w), y + mod(h(i, 2) * hh + t * v * (.7 + h(i, 3) * .7), hh), s, s, '#fbf8ef', op); }
});
const smoke = (x, y, { n = 6, color = '#d9d4c6', rise = 110, drift = 40, size = 20, life = 5 } = {}) => (c, t) => {
  for (let i = 0; i < n; i++) { const p = mod(t / life + i / n, 1); ell(c, x + drift * p * p + Math.sin(t + i * 2) * 5 * p, y - rise * p, 5 + size * p, 4 + size * .75 * p, color, .62 * (1 - p) * Math.min(1, p * 8)); }
};
// Tropfen fällt von y0 nach y1, danach ein Ring auf der Fläche
const drip = (x, y0, y1, { every = 2.4, shift = 0, color = '#8fc3d6', ring = 24 } = {}) => (c, t) => {
  const p = mod(t + shift, every), hang = .7, fall = Math.sqrt((y1 - y0) / 620);
  if (p < hang) ell(c, x, y0 + 3, 2 + p * 2, 3 + p * 4, color);
  else if (p < hang + fall) ell(c, x, y0 + (p - hang) ** 2 * 620, 3, 7, color);
  else { const q = (p - hang - fall) / .8; if (q < 1) { c.globalAlpha = 1 - q; c.strokeStyle = '#f7f4ea'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y1, ring * q + 2, (ring * q + 2) * .24, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; } }
};
// Staub im Licht, Sporen, Glühwürmchen
const motes = (n, [x, y, w, hh], color, { size = 2.4, vx = 5, vy = -6, op = .7 } = {}) => (c, t) => {
  for (let i = 0; i < n; i++) ell(c, x + mod(h(i, 4) * w + t * vx * (.5 + h(i)) + Math.sin(t * .6 + i) * 14, w), y + mod(h(i, 5) * hh + t * vy * (.5 + h(i, 6)), hh), size * (.6 + h(i, 7)), size * (.6 + h(i, 7)), color, op * (.35 + .65 * Math.abs(Math.sin(t * .9 + i * 1.9))));
};
// Blätter oder Blüten segeln herab
const falling = (n, colors, { x0 = 0, x1 = W, y0 = 100, y1 = 700, v = 46, size = 11 } = {}) => (c, t) => {
  for (let i = 0; i < n; i++) { const p = mod(h(i, 8) + t * v * (.7 + h(i, 9) * .6) / (y1 - y0), 1); ell(c, x0 + h(i, 10) * (x1 - x0) + Math.sin(t * 1.3 + i * 2) * 34, y0 + p * (y1 - y0), size, size * .45, colors[i % colors.length], Math.min(1, p * 9, (1 - p) * 9), Math.sin(t * 1.7 + i) * 1.2); }
};
const butterfly = (cx, cy, rx, ry, color, { v = .5, size = 1, shift = 0 } = {}) => (c, t) => {
  const a = t * v + shift, x = cx + Math.sin(a) * rx + Math.sin(a * 2.3) * rx * .2, y = cy + Math.sin(a * 1.6) * ry + Math.sin(t * 4) * 4, f = .25 + .75 * Math.abs(Math.sin(t * 8 + shift));
  c.save(); c.translate(x, y); c.rotate(Math.cos(a) * .35); c.scale(size, size);
  for (const s of [-1, 1]) { ell(c, s * 9 * f, -5, 10 * f, 9, color, 1, s * .5); ell(c, s * 7 * f, 6, 7 * f, 6, color, .85, s * -.4); ell(c, s * 9 * f, -5, 4 * f, 3.4, '#f7f0de', .8); }
  line(c, [[0, -9], [0, 10]], '#2b2a28', 2.6);
  c.restore();
};
const birds = (list) => (c, t) => {
  for (const [x, y, s, v] of list) { const bx = mod(x + v * t + 80, W + 160) - 80, f = Math.sin(t * 6 + x) * 8 * s, by = y + Math.sin(t * .8 + x) * 9; line(c, [[bx - 15 * s, by - f], [bx - 5 * s, by - 3 * s], [bx, by], [bx + 5 * s, by - 3 * s], [bx + 15 * s, by - f]], '#4f5a55', 3 * s, .8); }
};
const blinkLight = (x, y, color, every = 1.8, r = 5) => (c, t) => { const on = Math.max(0, Math.sin(t * TAU / every)); ell(c, x, y, r * 3, r * 3, color, .22 * on); ell(c, x, y, r, r, color, .3 + .7 * on); };
const glow = (x, y, rx, ry, color, op = .12, v = 1.2) => (c, t) => ell(c, x, y, rx, ry, color, op * (.55 + .45 * Math.sin(t * v)));
const shimmer = (n, [x, y, w, hh], len = 46) => (c, t) => { for (let i = 0; i < n; i++) { const px = x + h(i, 11) * w, py = y + h(i, 12) * hh, k = Math.sin(t * 1.1 + i * 2.1); if (k > 0) line(c, [[px - len * k / 2, py], [px + len * k / 2, py]], '#f7f4ea', 3, .75 * k); } };
// Wasser im Brunnen: Ringe und ein Bogen Tropfen
const fountain = (c, t) => {
  for (let i = 0; i < 3; i++) { const q = mod(t / 1.8 + i / 3, 1); c.globalAlpha = (1 - q) * .8; c.strokeStyle = '#f7f4ea'; c.lineWidth = 2; c.beginPath(); c.ellipse(648, 561, 4 + 20 * q, 1.5 + 5 * q, 0, 0, TAU); c.stroke(); }
  c.globalAlpha = 1;
  for (let i = 0; i < 5; i++) { const q = mod(t * 1.5 + i / 5, 1); ell(c, 648 + q * 1.5, 502 + q * q * 58, 2.6, 4 + q * 4, '#9ec7c4', .95); }
};
const lizard = (c, t) => {
  const p = mod(t, 17); if (p > 5.4) return;
  // huscht los, hält kurz an, huscht weiter
  const run = p < 2 ? p / 2 * .45 : p < 3.4 ? .45 : .45 + (p - 3.4) / 2 * .55, still = p >= 2 && p < 3.4;
  const x = 1220 - run * 1300, y = 640, w = still ? 0 : Math.sin(t * 26) * 5;
  line(c, [[x + 16, y], [x + 34, y - w], [x + 54, y + w]], '#7d8f4e', 5);
  line(c, [[x - 8, y - 8 + w], [x - 2, y], [x - 8, y + 8 - w]], '#7d8f4e', 3); line(c, [[x + 14, y - 8 - w], [x + 8, y], [x + 14, y + 8 + w]], '#7d8f4e', 3);
  ell(c, x, y, 20, 6.5, '#8fa257'); ell(c, x - 23, y - (still ? 3 : 0), 9, 6.5, '#8fa257'); ell(c, x - 26, y - (still ? 5 : 2), 1.8, 1.8, '#2b2a28');
};
const eyes = (x, y, seed) => (c, t) => { const p = mod(t + seed, 6.5); if (p > 4.6 || (p > 2 && p < 2.15)) return; for (const s of [-9, 9]) { ell(c, x + s, y, 5, 6, '#ffd36b', .85); ell(c, x + s + Math.sin(t * .7) * 1.5, y, 1.8, 3.6, '#14130f'); } };
const when = (test, ...fx) => (c, t, o) => { if (test(o)) for (const f of fx) f(c, t, o); };
const flag = name => o => !!o.flags?.[name];
const not = f => o => !f(o);

// Funkgerät: laufende Welle und blinkende Lampen
const radio = (c, t) => {
  clip(c, [600, 270, 160, 60], () => {
    c.fillStyle = '#bfe8c9'; c.fillRect(600, 270, 160, 60);
    const pts = []; for (let x = 0; x <= 160; x += 5) pts.push([600 + x, 301 + Math.sin(x * .11 + t * 5) * 11 * Math.sin(x * .031 + t * .9) + Math.sin(x * .5 + t * 11) * 4]);
    line(c, pts, '#2f6b45', 2.5);
  });
  for (let i = 0; i < 5; i++) ell(c, 800 + i * 34, 300, 5, 5, i % 2 ? '#ffd36b' : '#7fd18b', Math.sin(t * (1.6 + i * .7) + i) > -.2 ? 1 : .2);
};
const spin = (x, y, r, v) => (c, t) => { for (let i = 0; i < 3; i++) { const a = t * v + i * Math.PI / 3; line(c, [[x - Math.cos(a) * r, y - Math.sin(a) * r], [x + Math.cos(a) * r, y + Math.sin(a) * r]], '#9aa7a2', 4); } };
// Kleine Gondel fährt am fernen Seil hin und her
const cabin = ([x0, y0], [x1, y1], s, life = 26) => (c, t) => {
  const p = .5 - .5 * Math.cos(t / life * TAU), x = x0 + (x1 - x0) * p, y = y0 + (y1 - y0) * p;
  line(c, [[x, y], [x, y + 14 * s]], '#2b2a28', 2 * s); poly(c, [[x - 16 * s, y + 14 * s], [x + 16 * s, y + 14 * s], [x + 16 * s, y + 38 * s], [x - 16 * s, y + 38 * s]], '#b8423b'); poly(c, [[x - 11 * s, y + 18 * s], [x + 11 * s, y + 18 * s], [x + 11 * s, y + 27 * s], [x - 11 * s, y + 27 * s]], '#cfe0d6');
};
const gateGernot = (c, t, o) => {
  c.fillStyle = '#24302b'; c.fillRect(343, 415, 44, 20);
  visor(c, 365, 424, 1.2, o.face?.('gernot') ?? { blink: false, mouth: 0 });
};

const PETAL = ['#e7a3b4', '#f3c6d1'], LEAF = ['#5f9a5c', '#467a45', '#8fa257'];

// back: hinter Mika, front: vor Mika. Jede Szene hat mindestens ein bewegtes Detail (Test).
export const LIFE = {
  hang: { back: [clouds([[60, 84, 1, 7], [620, 50, 1.2, 10], [1010, 138, .85, 5]]), birds([[300, 190, .8, 26], [360, 214, .6, 26]]), smoke(178, 474, { rise: 170, drift: -70, size: 26, color: '#a9a69c', life: 6 })], front: [snow(34)] },
  tor: { back: [clouds([[80, 70, 1, 7], [660, 46, 1.2, 10], [1060, 132, .8, 5]]), smoke(433, 260, { rise: 140, drift: 60 }), gateGernot], front: [snow(12, [0, 0, W, 720], { size: 2.4, v: 26 })] },
  hof: { back: [clouds([[180, 30, 1.1, 8], [760, 54, .8, 5], [1120, 16, 1, 7]]), birds([[900, 120, .7, -22], [950, 140, .55, -22]]), blinkLight(1060, 178, '#b8423b', 2.6, 4), drip(730, 446, 510, { ring: 18 }), fountain], front: [falling(3, LEAF, { y0: 260, y1: 690, v: 38 })] },
  haus1: { back: [snow(26, [0, 96, W, 370], { size: 2.6, v: 24, op: .75 }), when(flag('strom'), motes(22, [560, 300, 300, 260], '#ffe9a8', { vy: -9 }))], front: [drip(1010, 92, 610, { every: 5, color: '#cfe4ea' })] },
  haus2: { back: [drip(330, 96, 600, { every: 3.4 }), drip(990, 96, 640, { every: 4.3, shift: 2 }), motes(20, [0, 120, W, 420], '#f7f4ea', { size: 3, vy: -12, op: .5 })], front: [butterfly(690, 300, 420, 90, '#d9883f'), falling(3, LEAF, { y0: 60, y1: 690, v: 40 })] },
  funkraum: { back: [snow(12, [134, 154, 212, 142], { size: 2.2, v: 26 }), when(flag('strom'), radio), motes(14, [120, 180, 420, 320], '#fff4c8', { op: .55 })], front: [] },
  haus3: { back: [glow(835, 245, 110, 90, '#d6f08a', .22), glow(875, 536, 150, 34, '#d6f08a', .16, .9), drip(150, 290, 540, { every: 2.9 }), drip(1010, 70, 560, { every: 4.6, shift: 1.4 })], front: [motes(30, [0, 160, W, 540], '#e6f2a0', { vy: -14, size: 2.8 })] },
  haus4: { back: [glow(550, 232, 90, 50, '#ffd36b', .16, 3.1), drip(480, 106, 608, { every: 2.6 }), drip(1040, 160, 674, { every: 4.1, shift: 1 }), when(flag('wasser'), smoke(640, 372, { color: '#f3f0e6', rise: 90, drift: 16, size: 15, life: 3 }), motes(7, [398, 340, 16, 180], '#f7f4ea', { vx: 0, vy: -46, size: 2.6 }))], front: [] },
  dach4: { back: [clouds([[40, 30, 1.1, 8], [700, 20, .9, 6]]), birds([[200, 210, .7, 24]]), when(flag('seilbahn'), cabin([890, 241], [1260, 126], .8)), when(not(flag('rinne_offen')), drip(415, 290, 446, { every: 1.1 }), drip(412, 300, 446, { every: 1.3, shift: .5 })), when(flag('rinne_offen'), shimmer(6, [350, 250, 90, 40], 22), drip(840, 384, 545, { every: .9 }))], front: [snow(14, [0, 0, W, 720], { size: 2.4, v: 24 })] },
  seilbahn: { back: [clouds([[180, 230, 1, 9], [820, 60, 1.2, 12], [500, 40, .8, 7]]), birds([[1000, 330, .7, -24], [1050, 350, .55, -24]]), when(flag('seilbahn'), spin(720, 250, 30, 1.6)), blinkLight(1190, 516, '#b8423b', 2.2, 4)], front: [] },
  bergstation: { back: [clouds([[120, 60, 1, 14], [760, 34, 1.2, 18]]), birds([[600, 210, .7, 30]]), blinkLight(1221, 450, '#b8423b', 2.4, 4)], front: [snow(46, [0, 0, W, 720], { v: 52 })] },
  haus5: { back: [glow(980, 236, 150, 150, '#fff4c8', .3, .8), lizard], front: [motes(34, [0, 300, W, 400], '#f4e2b0', { vx: 34, vy: -3, size: 2.6 })] },
  haus6: { back: [motes(26, [560, 170, 200, 220], '#fff4c8', { vy: 5, vx: 3 }), butterfly(650, 250, 70, 46, '#c9b48f', { v: 1.1, size: .7 })], front: [] },
  stollen: { back: [eyes(990, 200, 0), eyes(700, 300, 3.4), drip(520, 40, 610, { every: 3.7, color: '#7fa3b0' })], front: [motes(12, [0, 200, W, 460], '#d6f08a', { op: .4 })] },
  haus7: { back: [motes(26, [760, 60, 400, 480], '#fff4c8'), when(flag('mutter_wach'), glow(960, 300, 280, 240, '#ffd36b', .13))], front: [when(flag('mutter_wach'), falling(12, PETAL, { x0: 620, y0: 160, y1: 690 })), when(not(flag('mutter_wach')), falling(5, LEAF, { y0: 170, y1: 690, v: 40 })), butterfly(520, 260, 380, 110, '#e7a3b4', { v: .42 })] },
  // Papierbilder
  'bild-titel': { back: [clouds([[40, 60, 1, 6], [620, 26, .8, 4]], .35), glow(920, 430, 330, 230, '#ffd36b', .12), motes(26, [560, 180, 700, 420], '#ffe9a8', { size: 3 }), snow(18, [0, 0, W, 720], { size: 2.6, v: 24, op: .8 }), falling(3, PETAL, { x0: 960, x1: 1180, y0: 70, y1: 660, v: 34 })] },
  'bild-nacht': { back: [glow(980, 100, 104, 104, '#f7eccb', .14, .7), motes(28, [0, 10, W, 150], '#f7eccb', { vx: 0, vy: 0, size: 2.4, op: .95 }), blinkLight(1060, 178, '#e0584e', 2.6, 4), motes(12, [560, 260, 240, 160], '#d6f08a', { size: 3 })] },
  'bild-ende-abflug': { back: [clouds([[200, 330, 1.2, -34], [900, 80, 1, -26], [1200, 400, 1.4, -44], [560, 40, .8, -20]]), birds([[600, 470, .8, -40], [640, 492, .6, -40]]), falling(4, PETAL, { x0: 940, x1: 1120, y0: 450, y1: 690, v: 30, size: 8 })] },
  'bild-ende-gaertnerin': { back: [butterfly(760, 220, 260, 80, '#d9883f'), falling(7, PETAL, { x0: 880, y0: 180, y1: 690 }), motes(20, [500, 60, 520, 480], '#fff4c8')] },
  'bild-ende-wildwuchs': { back: [birds([[300, 70, .8, 24], [360, 92, .6, 24]]), falling(14, PETAL, { y0: 120, y1: 700 }), butterfly(860, 340, 300, 90, '#d9883f'), butterfly(640, 420, 200, 60, '#8a6bb0', { shift: 2, size: .8 })] },
  'bild-ende-urlaub': { back: [clouds([[100, 60, 1.1, 7], [640, 30, .9, 5]]), birds([[500, 130, .8, 22], [550, 152, .6, 22]]), shimmer(12, [520, 500, 720, 74]), butterfly(900, 600, 280, 40, '#d9883f', { size: .9 })] },
};

export function drawLife(ctx, id, t, opts = {}, where = 'back') {
  for (const f of LIFE[id]?.[where] ?? []) { ctx.save(); f(ctx, t, opts); ctx.restore(); }
}
