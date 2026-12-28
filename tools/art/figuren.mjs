// Gliederpuppen (Mika, Gernot, Frau Pfiff) und kleine bewegte Papierteile.
// Ursprung (0,0) jeder Puppe liegt zwischen den Füßen. Jedes Teil hat einen Drehpunkt.
// Das Spiel bewegt die Teile (src/render/figuren.mjs). figure() setzt sie zu einem Standbild zusammen.
import { Art, C } from './herbarium.mjs';
import { MIKA_PARTS, MIKA_ORDER } from './scenes.mjs';

const FUR = '#9a6b45', FURDARK = '#6e4a2e', FURPALE = '#c9a27c';

const GERNOT = {
  base: { pivot: [0, 0], vb: [-40, -42, 84, 52], draw: a => {
    a.rect(-30, -34, 60, 30, C.robotDark, { rx: 8 });
    a.ell(-18, -6, 9, 9, C.ink); a.ell(18, -6, 9, 9, C.ink);
    a.ell(-18, -6, 3, 3, C.metal); a.ell(18, -6, 3, 3, C.metal);
  } },
  armL: { pivot: [-30, -110], vb: [-62, -122, 42, 60], draw: a => {
    a.line('M-30,-110 L-48,-74', C.robotDark, 7); a.ell(-49, -72, 6, 6, C.robotDark);
  } },
  torso: { pivot: [0, -32], vb: [-42, -146, 86, 122], draw: a => {
    a.rect(-10, -144, 20, 18, C.robotDark, { exact: true });
    a.rect(-34, -130, 68, 98, C.robot, { rx: 12, sh: true });
    a.rect(-22, -110, 44, 30, C.robotDark, { rx: 4 });
    a.ell(-10, -95, 4, 4, C.glow); a.ell(6, -95, 4, 4, C.red);
    a.line('M-20,-62 H20 M-20,-52 H20', C.robotDark, 2, { op: .5 });
  } },
  besen: { pivot: [36, -118], vb: [20, -182, 62, 196], draw: a => {
    a.line('M50,-4 L30,-170', C.wood, 6);
    a.poly([[34, -20], [70, -22], [62, 2], [38, 4]], C.ochre, { sh: true });
    a.line('M44,-18 L45,0 M52,-19 L52,0 M60,-19 L58,0', '#a8792a', 1.5, { op: .7 });
    a.line('M30,-110 L46,-80 L40,-140', C.robotDark, 7);
  } },
  head: { pivot: [0, -138], vb: [-46, -246, 92, 116], draw: a => {
    a.rect(-32, -196, 64, 58, C.robot, { rx: 16, sh: true });
    a.rect(-24, -182, 48, 26, C.visor, { rx: 10 });
    a.poly([[-36, -192], [36, -192], [30, -212], [-30, -212]], C.frame);
    a.rect(-40, -196, 44, 7, C.frame, { exact: true });
    a.line('M22,-212 L30,-232', C.ink, 2.5);
    a.ell(31, -234, 4, 4, C.red);
  } },
};

const PFIFF = {
  body: { pivot: [0, 0], vb: [-38, -72, 80, 84], draw: a => {
    a.ell(0, -30, 26, 34, FUR, { sh: true });
    a.ell(0, -22, 16, 22, FURPALE);
    a.line('M-18,-40 L-8,-28 M18,-40 L8,-28', FURDARK, 5);
    a.ell(-22, -2, 9, 5, FURDARK); a.ell(22, -2, 9, 5, FURDARK);
  } },
  head: { pivot: [0, -58], vb: [-28, -102, 60, 54], draw: a => {
    a.ell(0, -74, 20, 18, FUR, { sh: true });
    a.ell(-14, -88, 6, 5, FURDARK); a.ell(14, -88, 6, 5, FURDARK);
    a.ell(0, -68, 9, 6, FURPALE);
    a.ell(0, -71, 3, 2.4, C.ink);
    a.ell(-8, -78, 7, 7, C.lens, { op: .5 }); a.ell(8, -78, 7, 7, C.lens, { op: .5 });
    a.line('M-15,-78 a7,7 0 1,0 14,0 a7,7 0 1,0 -14,0 M1,-78 a7,7 0 1,0 14,0 a7,7 0 1,0 -14,0 M-1,-78 H1', C.ink, 1.6);
  } },
};

export const PUPPETS = {
  mika: { parts: MIKA_PARTS, order: MIKA_ORDER },
  gernot: { parts: GERNOT, order: ['base', 'armL', 'torso', 'besen', 'head'] },
  pfiff: { parts: PFIFF, order: ['body', 'head'] },
};

const FACE = {
  mika: a => { a.ell(-12, -334, 3, 3.5, C.ink); a.ell(12, -334, 3, 3.5, C.ink); a.line('M-10,-315 Q2,-306 12,-318', C.ink, 2.4); },
  gernot: a => a.line('M-16,-172 L-4,-167 M4,-167 L16,-172', C.glow, 3.5),
  pfiff: a => { a.ell(-8, -78, 2, 2, C.ink); a.ell(8, -78, 2, 2, C.ink); },
};

// Standbild einer Puppe. pose: Winkel je Teil in Grad, without: Teile weglassen, wear: eigene Teile über dem Kopf
export function figure(who, { pose = {}, without = [], wear = null } = {}) {
  const { parts, order } = PUPPETS[who], all = new Art(1, 1, { seed: 51, jitter: .8 });
  all.ell(0, 0, who === 'pfiff' ? 30 : 46, who === 'pfiff' ? 7 : 10, C.shadow, { op: .25, exact: true });
  for (const name of order) {
    if (without.includes(name)) continue;
    const part = parts[name], a = new Art(1, 1, { seed: 51, jitter: .8 });
    part.draw(a);
    if (name === 'head') { FACE[who](a); wear?.(a); }
    all.put(a, pose[name] ? `rotate(${pose[name]} ${part.pivot[0]} ${part.pivot[1]})` : '');
  }
  return all;
}

// Kleine Papierteile, die das Spiel über die Szene bewegt
export const SPRITES = {
  'leben-wolke': () => { const a = new Art(280, 70, { seed: 71 });
    a.poly([[14, 42], [60, 22], [110, 26], [150, 10], [206, 22], [262, 36], [226, 52], [60, 56]], C.cloud, { sh: true, shy: 4, j: 2 }); return a; },
  spross: () => { const a = new Art(120, 160, { seed: 72 });
    a.line('M60,150 C54,110 66,80 60,40', C.leafDark, 6);
    for (const [x, y, r] of [[38, 100, -28], [84, 82, 26], [42, 58, -30], [78, 42, 24]]) a.ell(x, y, 24, 11, C.leaf, { rot: r, sh: true, shx: 3, shy: 3 });
    a.ell(60, 28, 12, 15, '#e7a3b4', { sh: true, shx: 3, shy: 3 });
    a.ell(60, 152, 40, 8, C.soil); return a; },
};
