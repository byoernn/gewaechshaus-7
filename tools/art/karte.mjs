// Hintergrund der Stationskarte: Papierkarte mit Bergen, Wegen und Seilbahn, ohne Schrift
import { Art, C, rng } from './herbarium.mjs';
import { MAP_W as W, MAP_H as H, PLACES as P, WAYS } from '../../src/render/karte.mjs';

export function karte() {
  const a = new Art(W, H, { seed: 610 });
  a.rect(0, 0, W, H, '#dfe3d2', { exact: true });
  // Berg rechts oben, Tal unten
  a.poly([[380, 250], [520, 120], [600, 150], [760, 0], [1180, 0], [1180, 330], [900, 300], [640, 340]], C.mtnFar, { j: 4, sh: true });
  a.poly([[560, 330], [700, 210], [800, 240], [960, 110], [1180, 200], [1180, 420], [820, 400]], C.mtnMid, { j: 4, sh: true });
  a.poly([[640, 580], [760, 400], [900, 350], [1040, 390], [1180, 330], [1180, 580]], C.mtnNear, { j: 4, sh: true });
  a.poly([[0, 240], [200, 226], [420, 236], [620, 250], [600, 580], [0, 580]], '#d8cda9', { j: 5, sh: true });
  // Gletscher links unten
  a.poly([[0, 455], [120, 462], [205, 500], [214, 580], [0, 580]], C.snow, { j: 4, sh: true });
  // Tannen
  const r = rng(77);
  for (let i = 0; i < 15; i++) {
    const x = 800 + r() * 340, y = 440 + r() * 110, s = .7 + r() * .6;
    a.rect(x - 3 * s, y, 6 * s, 12 * s, C.wood, { exact: true });
    a.poly([[x, y - 52 * s], [x + 20 * s, y + 2], [x - 20 * s, y + 2]], r() < .5 ? C.leafDark : C.frame, { j: 1.2, sh: true });
  }
  // Wege gestrichelt, Seilbahn als Draht mit Gondel
  for (const [f, t] of WAYS) {
    const [x1, y1] = P[f], [x2, y2] = P[t], n = Math.round(Math.hypot(x2 - x1, y2 - y1) / 15);
    for (let i = 1; i < n; i++) a.ell(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, 3.6, 3.6, C.rockDark, { op: .75 });
  }
  const [sx, sy] = P.seilbahn, [bx, by] = P.bergstation;
  a.line(`M${sx},${sy} L${bx},${by}`, C.ink, 4);
  a.line(`M${(sx + bx) / 2},${(sy + by) / 2} v14`, C.ink, 3);
  a.rect((sx + bx) / 2 - 17, (sy + by) / 2 + 13, 34, 28, C.red, { sh: true }); a.rect((sx + bx) / 2 - 11, (sy + by) / 2 + 18, 22, 11, C.glass, { exact: true });
  return a;
}
