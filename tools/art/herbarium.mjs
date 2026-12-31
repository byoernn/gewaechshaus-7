// Bibliothek für den Grafikstil „Herbarium“ (Stilprobe A, docs/stil/probe-a-herbarium.svg).
// Flache Papierformen mit leicht unruhigen Kanten, kleine Papierschatten, Papierstruktur.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

// Gemeinsame Farben. Jede Szene darf eigene Farben dazunehmen.
export const C = {
  paper: '#efe6d2', sky: '#8dc2ce', cloud: '#f3f0e6',
  mtnFar: '#7696aa', mtnMid: '#476c7a', mtnNear: '#355967', snow: '#f7f4ea', snowShade: '#b2cfdd', ice: '#9ec8d4',
  rock: '#7b7468', rockDark: '#5e5850',
  frame: '#214d48', glass: '#a2d4c8',
  wood: '#8a5a3b', woodLight: '#aa6037', woodPale: '#c9b48f', gravel: '#cdb994', gravelDark: '#a8946c',
  terracotta: '#c3653f', terracottaDark: '#a4502f', soil: '#5a4130', leaf: '#68a551', leafDark: '#226050',
  metal: '#7d8b86', metalDark: '#66736e', ink: '#2b2a28', shadow: '#3a2e22',
  ochre: '#d9a441', red: '#b8423b', jacket: '#e48b22', jacketLine: '#a8732a', trousers: '#4f5d6b', boots: '#3b2c24',
  skin: '#e8bd98', hair: '#3a2a22', lens: '#5194a5', robot: '#c9cfc4', robotDark: '#56635c', visor: '#24302b', glow: '#ffd36b',
  firstAid: '#3f8a5a', white: '#f7f4ea', label: '#f1e9d6', fuselage: '#e9e4d6', fuselageShade: '#c9c3b2',
};

export function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f1 = n => Math.round(n * 10) / 10;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Kanten leicht unruhig machen, wie mit der Schere geschnitten
function jitterPts(pts, amount, rnd) {
  if (!amount) return pts;
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    out.push([a[0] + (rnd() - .5) * 2 * amount, a[1] + (rnd() - .5) * 2 * amount]);
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const steps = Math.floor(len / 55);
    for (let s = 1; s <= steps; s++) {
      const t = s / (steps + 1);
      out.push([a[0] + (b[0] - a[0]) * t + (rnd() - .5) * amount, a[1] + (b[1] - a[1]) * t + (rnd() - .5) * amount]);
    }
  }
  return out;
}

let fontCache = null;
function fontData() {
  if (fontCache === null) {
    const file = fileURLToPath(new URL('../../public/fonts/caveat-500.woff2', import.meta.url));
    fontCache = fs.readFileSync(file).toString('base64');
  }
  return fontCache;
}

// Weicher Schatten aus Papierlagen, zum Beispiel wo die Wand auf den Boden trifft. dy < 0: nach oben
export function layerShadow(a, y, { w = 1280, dy = 14, n = 4, op = .07 } = {}) {
  for (let i = 1; i <= n; i++) a.rect(0, dy < 0 ? y + dy * i : y, w, Math.abs(dy) * i, C.shadow, { exact: true, op });
}

export class Art {
  // vb: eigener Ausschnitt [x, y, w, h], zum Beispiel für Teile der Gliederpuppe
  constructor(w, h, { seed = 7, jitter = 1, vb = null } = {}) {
    this.w = w; this.h = h; this.items = []; this.rnd = rng(seed); this.jitter = jitter; this.usesText = false;
    this.vb = vb ?? [0, 0, w, h];
  }
  poly(p, fill, o = {}) { this.items.push({ k: 'poly', p, fill, ...o }); return this; }
  rect(x, y, w, h, fill, o = {}) { this.items.push({ k: 'rect', x, y, w, h, fill, ...o }); return this; }
  ell(cx, cy, rx, ry, fill, o = {}) { this.items.push({ k: 'ell', cx, cy, rx, ry, fill, ...o }); return this; }
  path(d, fill, o = {}) { this.items.push({ k: 'path', d, fill, ...o }); return this; }
  line(d, stroke, w, o = {}) { this.items.push({ k: 'line', d, stroke, w, ...o }); return this; }
  text(x, y, t, o = {}) { this.usesText = true; this.items.push({ k: 'text', x, y, t, ...o }); return this; }
  raw(markup) { this.items.push({ k: 'raw', markup }); return this; }

  shape(it, fill, extra = '') {
    const tr = it.rot ? ` transform="rotate(${it.rot} ${it.cx ?? 0} ${it.cy ?? 0})"` : '';
    const op = it.op != null ? ` opacity="${it.op}"` : '';
    if (it.k === 'poly' || (it.k === 'rect' && !it.rx && this.jitter && !it.exact)) {
      let pts = it.k === 'poly' ? it.p : [[it.x, it.y], [it.x + it.w, it.y], [it.x + it.w, it.y + it.h], [it.x, it.y + it.h]];
      if (!it.exact) pts = jitterPts(pts, this.jitter * (it.j ?? 1.6), this.rnd);
      return `<polygon points="${pts.map(p => f1(p[0]) + ',' + f1(p[1])).join(' ')}" fill="${fill}"${op}${extra}${tr}/>`;
    }
    if (it.k === 'rect') return `<rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}"${it.rx ? ` rx="${it.rx}"` : ''} fill="${fill}"${op}${extra}${tr}/>`;
    if (it.k === 'ell') return `<ellipse cx="${it.cx}" cy="${it.cy}" rx="${it.rx}" ry="${it.ry}" fill="${fill}"${op}${extra}${it.rot ? ` transform="rotate(${it.rot} ${it.cx} ${it.cy})"` : ''}/>`;
    if (it.k === 'path') return `<path d="${it.d}" fill="${fill}"${op}${extra}${tr}/>`;
    return '';
  }

  // Fremdes Bild oder Figur einsetzen: gleiche Formen, eigene Lage (transform wie in SVG)
  put(other, transform = '', { text = true } = {}) {
    if (!text) other.items = other.items.filter(it => it.k !== 'text');
    this.usesText ||= other.items.some(it => it.k === 'text') || (text && other.usesText);
    return this.raw(`<g${transform ? ` transform="${transform}"` : ''}>${other.markup()}</g>`);
  }

  markup() {
    const out = [];
    for (const it of this.items) {
      if (it.k === 'raw') { out.push(it.markup); continue; }
      if (it.k === 'line') {
        out.push(`<path d="${it.d}" fill="none" stroke="${it.stroke}" stroke-width="${it.w}" stroke-linecap="round" stroke-linejoin="round"${it.op != null ? ` opacity="${it.op}"` : ''}${it.dash ? ` stroke-dasharray="${it.dash}"` : ''}/>`);
        continue;
      }
      if (it.k === 'text') {
        const rot = it.rot ? ` transform="rotate(${it.rot} ${it.x} ${it.y})"` : '';
        out.push(`<text x="${it.x}" y="${it.y}" text-anchor="${it.anchor ?? 'middle'}" font-family="Caveat, cursive" font-size="${it.size ?? 24}" fill="${it.fill ?? C.ink}"${rot}>${esc(it.t)}</text>`);
        continue;
      }
      if (it.sh) out.push(`<g transform="translate(${it.shx ?? 4} ${it.shy ?? 5})" opacity=".24">${this.shape(it, C.shadow).replace(/ opacity="[^"]*"/, '')}</g>`);
      out.push(this.shape(it, it.fill));
    }
    return out.join('\n');
  }

  // texture: true = Papierstruktur über das ganze Bild (Szenen),
  // 'clip' = Struktur nur auf den Formen (Ebenen, Figuren, Symbole), false = keine
  svg({ texture = true, title = '', scale = 1 } = {}) {
    const defs = [];
    let body = this.markup();
    if (texture === 'clip') {
      defs.push('<filter id="tex" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .23 0 0 0 0 .18 0 0 0 0 .12 .55 0 0 0 -.18" result="n"/><feComposite in="n" in2="SourceAlpha" operator="in" result="nc"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="nc"/></feMerge></filter>');
      body = `<g filter="url(#tex)">${body}</g>`;
    } else if (texture) {
      // Licht auf der Papierbühne, transparente Spielebenen bleiben frei.
      if (this.w === 1280 && this.h === 720) {
        defs.push('<radialGradient id="wash" cx="68%" cy="36%" r="80%"><stop stop-color="#fff5be" stop-opacity=".14"/><stop offset=".43" stop-color="#ffce80" stop-opacity="0"/><stop offset="1" stop-color="#102c46" stop-opacity=".32"/></radialGradient>');
        body += '<rect width="1280" height="720" fill="url(#wash)"/>';
      }
      defs.push('<filter id="paper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .23 0 0 0 0 .18 0 0 0 0 .12 .28 0 0 0 -.1"/></filter>');
      defs.push('<filter id="fibre" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .25" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 .95 .2 0 0 0 -.07"/></filter>');
      body += `\n<rect width="${this.w}" height="${this.h}" filter="url(#fibre)"/>\n<rect width="${this.w}" height="${this.h}" filter="url(#paper)"/>`;
    }
    // Schrift einbetten: SVG als Bild darf keine fremden Dateien laden
    const style = this.usesText ? `<style>@font-face{font-family:Caveat;src:url(data:font/woff2;base64,${fontData()}) format("woff2")}</style>` : '';
    const [vx, vy, vw, vh] = this.vb;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${vw} ${vh}" width="${f1(vw * scale)}" height="${f1(vh * scale)}">${title ? `<title>${esc(title)}</title>` : ''}<defs>${style}${defs.join('')}</defs>\n${body}\n</svg>\n`;
  }
}
