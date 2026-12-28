// Bewegung der Gliederpuppen: aus Zeit und Lage werden Winkel je Teil, dazu Augen und Mund.
// Reine Rechnung (pose) und Zeichnen (drawPuppet) sind getrennt, damit Tests ohne Browser laufen.
const INK = '#2b2a28', GLOW = '#ffd36b', SKIN = '#e8bd98';
const TAU = Math.PI * 2;

// Armhaltung von Mika (Winkel des vorderen Arms): greifen, Funkgerät am Ohr, Topf halten
export const ARM = { reach: -1.4, funk: -2.72, topf: -1.2 };

// Blinzeln: kurz, ungleichmäßig, je Figur versetzt
export function blinking(t, seed = 0) {
  const p = (t + seed * 1.7) % 7.3;
  return p < .13 || (p > 3.1 && p < 3.23) || (p > 3.42 && p < 3.53);
}

// o: walking, phase, arm (Winkel des vorderen Arms), talking (Laut gerade eben), speaking (Zeile läuft)
export function pose(who, t, o = {}) {
  const rot = {}, dy = {}, breath = Math.sin(t * 1.9);
  if (who === 'mika') {
    const swing = o.walking ? Math.sin(o.phase) : 0;
    rot.legL = swing * .32; rot.legR = -swing * .32;
    rot.armL = -swing * .26 + (o.walking ? 0 : breath * .025) + (o.speaking ? .12 + Math.sin(t * 3.1) * .12 : 0);
    rot.armR = (o.arm ?? 0) + (Math.abs(o.arm ?? 0) < .3 ? swing * .26 - (o.walking ? 0 : breath * .025) : 0);
    rot.head = o.walking ? swing * .02 : Math.sin(t * .55) * .025 + (o.talking ? Math.sin(t * 17) * .02 : 0);
    const lift = o.walking ? 0 : breath * -1.1;
    dy.body = lift; dy.armL = lift; dy.armR = lift; dy.head = lift * 1.7;
    dy.all = o.walking ? Math.abs(Math.cos(o.phase)) * -5 : 0;
  } else if (who === 'gernot') {
    const sweep = o.speaking ? 0 : Math.sin(t * 2.6);
    rot.besen = sweep * .13; rot.torso = sweep * .018; rot.armL = sweep * -.12 + (o.speaking ? .35 + Math.sin(t * 5) * .16 : 0);
    rot.head = o.speaking ? Math.sin(t * 6) * .035 : sweep * -.03 + Math.sin(t * .4) * .03;
    dy.torso = breath * -.7; dy.head = breath * -1.3 + (o.talking ? -1.5 : 0); dy.besen = Math.abs(sweep) * -1.5;
  } else if (who === 'pfiff') {
    rot.head = Math.sin(t * .9) * .07 + (o.talking ? Math.sin(t * 15) * .05 : 0);
    dy.head = breath * -1.2; dy.body = breath * -.5;
  }
  return { rot, dy, blink: blinking(t, who.length), mouth: o.talking ? .35 + Math.abs(Math.sin(t * 13)) * .65 : 0 };
}

const stroke = (ctx, color, w, d) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); d(ctx); ctx.stroke(); };
const ell = (ctx, x, y, rx, ry, fill) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill(); };

const FACE = {
  mika(ctx, p) {
    for (const x of [-12, 12]) {
      if (p.blink) stroke(ctx, INK, 2.2, c => { c.moveTo(x - 4, -333); c.lineTo(x + 4, -333); });
      else ell(ctx, x, -334, 3, 3.5, INK);
    }
    if (p.mouth) { ell(ctx, 1, -314, 6.5, 2 + p.mouth * 5, INK); ell(ctx, 1, -312 + p.mouth * 2, 3.6, 1.6, '#b8423b'); }
    else stroke(ctx, INK, 2.2, c => { c.moveTo(-9, -315); c.quadraticCurveTo(2, -309, 11, -318); });
  },
  gernot(ctx, p) { visor(ctx, 0, -169, 1, p); },
  pfiff(ctx, p) {
    for (const x of [-8, 8]) {
      if (p.blink) stroke(ctx, INK, 1.6, c => { c.moveTo(x - 3, -78); c.lineTo(x + 3, -78); });
      else ell(ctx, x, -78, 2, 2, INK);
    }
    if (p.mouth) ell(ctx, 0, -65, 3, 1 + p.mouth * 2.6, INK);
  },
};
// Leuchtende Augen im Visier, beim Sprechen dazu ein Lichtbalken. Auch für das Fenster im Pförtnerhaus.
export function visor(ctx, x, y, s, p) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  stroke(ctx, GLOW, 3.5, c => {
    if (p.blink) { c.moveTo(-16, 1); c.lineTo(-5, 1); c.moveTo(5, 1); c.lineTo(16, 1); }
    else { c.moveTo(-16, -3); c.lineTo(-4, 2); c.moveTo(4, 2); c.lineTo(16, -3); }
  });
  if (p.mouth) stroke(ctx, GLOW, 2, c => { const w = 3 + p.mouth * 9; c.moveTo(-w, 9); c.lineTo(w, 9); });
  ctx.restore();
}

// Puppe mit dem Ursprung zwischen den Füßen zeichnen. held: Bild in der vorderen Hand { img, w, h, kind }
export function drawPuppet(ctx, who, parts, p, held = null) {
  ctx.save();
  ctx.translate(0, p.dy.all ?? 0);
  for (const part of parts) {
    const [px, py] = part.pivot;
    ctx.save();
    ctx.translate(px, py + (p.dy[part.name] ?? 0)); ctx.rotate(p.rot[part.name] ?? 0); ctx.translate(-px, -py);
    ctx.drawImage(part.img, part.x, part.y, part.w, part.h);
    if (part.name === 'head') FACE[who](ctx, p);
    ctx.restore();
  }
  if (held) {
    const part = parts.find(q => q.name === 'armR'), r = p.rot.armR ?? 0, len = 92;
    const hx = part.pivot[0] - Math.sin(r - .1) * len, hy = part.pivot[1] + (p.dy.armR ?? 0) + Math.cos(r - .1) * len;
    ctx.save();
    ctx.translate(hx, hy); ctx.rotate(held.tilt ?? 0);
    ctx.drawImage(held.img, -held.w / 2, -held.h * (held.grip ?? .5), held.w, held.h);
    ctx.restore();
    ell(ctx, hx, hy, 8, 8, SKIN);
  }
  ctx.restore();
}
