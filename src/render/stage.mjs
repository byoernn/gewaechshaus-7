// Canvas-Darstellung: Szenenbild und Ebenen werden einmal pro Szene gerastert,
// Mika ist eine Gliederpuppe aus 5 Teilen. Logische Größe: 1280 × 720.
import { test } from '../engine/engine.mjs';
import { asset, loadText } from '../assets.mjs';
import { findPath } from '../walk/walk.mjs';

export const W = 1280, H = 720;
const MIKA_H = 390;      // Höhe der Puppe bei Maßstab 1
const SPEED = 330;       // Pixel pro Sekunde bei Maßstab 1

function loadImage(url) {
  return new Promise((ok, fail) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => fail(new Error(`Bild fehlt: ${url}`));
    img.src = url.startsWith('data:') ? url : asset(url);
  });
}

// Schilder in der Grafik: in anderer Sprache den Text der SVG-Datei austauschen
const signed = new Map();
async function loadArt(url, signs) {
  if (!signs?.size) return loadImage(url);
  if (!signed.has(url)) {
    signed.set(url, loadText(url).then(svg => {
      if (!svg.includes('<text')) return url;
      const out = svg.replace(/>([^<]+)<\/text>/g, (m, s) => signs.has(s) ? `>${signs.get(s)}</text>` : m);
      return out === svg ? url : `data:image/svg+xml;charset=utf-8,${encodeURIComponent(out)}`;
    }).catch(() => url));
  }
  return loadImage(await signed.get(url));
}

function raster(img, w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c;
}

export class Stage {
  constructor(canvas, game, t, { base = '', signs = null } = {}) {
    this.signs = signs;
    this.cv = canvas; this.ctx = canvas.getContext('2d'); this.game = game; this.t = t; this.base = base;
    this.scale = 0; this.cache = new Map(); this.sceneId = null; this.state = null;
    this.mika = { x: 0, y: 0, face: 1, walking: false, phase: 0, speed: 1 };
    this.walkJob = null; this.walkGen = 0; this.showSpots = false; this.hover = null; this.dragLabel = null;
    this.fade = 0; this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.last = performance.now();
    const loop = now => { this.tick(Math.min(.05, (now - this.last) / 1000)); this.last = now; this.draw(); this.onFrame?.(); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  // Auflösung an Bildschirm anpassen (Maßstab k mal Pixeldichte)
  resize(k) {
    // Beschriftungen der Hotspots: auf dem Handy mindestens 14 CSS-Pixel
    this.labelPx = Math.max(26, 14 / k);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const r = Math.min(2, k * dpr);
    if (Math.abs(r - this.scale) < .01 && this.cv.width) return;
    this.scale = r;
    this.cv.width = Math.round(W * r); this.cv.height = Math.round(H * r);
    this.cache.clear();
    if (this.sceneId) this.prepare(this.sceneId);
  }

  async art(name, w, h) {
    const k = `${name}@${this.scale}`;
    if (!this.cache.has(k)) this.cache.set(k, loadArt(`${this.base}art/${name}.svg`, this.signs).then(img => raster(img, w * this.scale, h * this.scale)));
    return this.cache.get(k);
  }

  async loadMika() {
    const meta = JSON.parse(await loadText(`${this.base}art/mika.json`));
    // Teile in doppelter Auflösung rastern, die Puppe wird beim Zeichnen skaliert
    this.parts = await Promise.all(meta.parts.map(async p => {
      const img = await loadImage(this.base + p.file);
      return { ...p, img: raster(img, p.w * 2, p.h * 2) };
    }));
  }

  async prepare(sceneId) {
    const sc = this.game.scenes[sceneId];
    const [bg, ...layers] = await Promise.all([this.art(sc.art, W, H), ...sc.layers.map(l => this.art(l.art, W, H))]);
    return { bg, layers };
  }

  async setScene(sceneId, pos, state) {
    this.prepared = await this.prepare(sceneId);
    this.sceneId = sceneId; this.state = state;
    this.mika.x = pos[0]; this.mika.y = pos[1]; this.mika.walking = false;
    this.walkJob?.done(); this.walkJob = null;
  }

  setState(state) { this.state = state; }

  depthScale(y) {
    const [y1, s1, y2, s2] = this.game.scenes[this.sceneId].depth;
    const t = Math.max(0, Math.min(1, (y - y1) / (y2 - y1)));
    return s1 + (s2 - s1) * t;
  }

  // Laufen über die Wegfindung; ein neuer Weg bricht den alten ab
  async walkPath(target, opts = {}) {
    const gen = ++this.walkGen;
    const path = findPath(this.game.scenes[this.sceneId].walk, [this.mika.x, this.mika.y], target);
    this.rush = opts.run ? 'run' : null;
    for (const p of path) {
      if (gen !== this.walkGen) return false;
      if (this.rush === 'skip') { [this.mika.x, this.mika.y] = path.at(-1); break; }
      await this.walkTo(p, { run: this.rush === 'run' });
    }
    return gen === this.walkGen;
  }

  // Laufenden Weg beschleunigen: Mika rennt den Rest oder steht mit skip sofort am Ziel
  hurry({ skip = false } = {}) {
    if (!this.walkJob) return false;
    if (this.rush !== 'skip') this.rush = skip ? 'skip' : 'run';
    this.mika.speed = 1.9;
    if (skip) this.walkJob.done();
    return true;
  }

  // Weg abbrechen, z. B. wenn ein anderer Spielstand geladen wird. Wer darauf wartet, wartet weiter.
  stopWalk() { this.walkGen++; this.walkJob = null; this.mika.walking = false; }

  walkTo([x, y], { run = false } = {}) {
    this.walkJob?.done();
    const m = this.mika;
    if (Math.hypot(x - m.x, y - m.y) < 4) return Promise.resolve();
    if (Math.abs(x - m.x) > 3) m.face = x < m.x ? -1 : 1;
    if (this.reduced) { m.x = x; m.y = y; return Promise.resolve(); }
    return new Promise(done => {
      m.walking = true; m.speed = run ? 1.9 : 1;
      this.walkJob = { x, y, done: () => { m.walking = false; this.walkJob = null; done(); } };
    });
  }

  tick(dt) {
    const m = this.mika, j = this.walkJob;
    if (j) {
      const dx = j.x - m.x, dy = j.y - m.y, d = Math.hypot(dx, dy);
      const v = SPEED * m.speed * this.depthScale(m.y) * dt;
      if (d <= v) { m.x = j.x; m.y = j.y; j.done(); }
      else { m.x += dx / d * v; m.y += dy / d * v; m.phase += dt * 9 * m.speed; }
    } else m.phase = 0;
  }

  // Treffer: Hotspot unter dem Punkt. minPx ist die Mindestgröße in logischen Pixeln (44 CSS-Pixel).
  spotAt(x, y, minPx = 44) {
    if (!this.sceneId) return null;
    let best = null, bd = Infinity;
    for (const sp of this.game.scenes[this.sceneId].spots) {
      let [rx, ry, rw, rh] = sp.rect;
      if (rw < minPx) { rx -= (minPx - rw) / 2; rw = minPx; }
      if (rh < minPx) { ry -= (minPx - rh) / 2; rh = minPx; }
      if (x < rx || x > rx + rw || y < ry || y > ry + rh) continue;
      const d = Math.hypot(x - (sp.rect[0] + sp.rect[2] / 2), y - (sp.rect[1] + sp.rect[3] / 2));
      if (d < bd) { bd = d; best = sp; }
    }
    return best;
  }

  drawMika() {
    if (!this.parts) return;
    const { ctx } = this, m = this.mika, s = this.depthScale(m.y);
    const swing = Math.sin(m.phase) * (m.walking ? 1 : 0);
    const rot = { legL: swing * .32, legR: -swing * .32, armL: -swing * .26, armR: swing * .26, body: 0 };
    const bob = m.walking ? Math.abs(Math.cos(m.phase)) * -5 : 0;
    ctx.save();
    ctx.translate(m.x, m.y);
    // Schatten am Boden
    ctx.fillStyle = 'rgba(58,46,34,.22)';
    ctx.beginPath(); ctx.ellipse(0, 0, 52 * s, 11 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.scale(s * m.face, s);
    ctx.translate(0, bob);
    for (const p of this.parts) {
      ctx.save();
      const [px, py] = p.pivot;
      ctx.translate(px, py); ctx.rotate(rot[p.name] ?? 0); ctx.translate(-px, -py);
      ctx.drawImage(p.img, p.x, p.y, p.w, p.h);
      ctx.restore();
    }
    ctx.restore();
  }

  // boxes: schon belegte Flächen. Die Beschriftung weicht nach oben oder unten aus.
  label(text, x, y, { strong = false, arrow = false, boxes = null } = {}) {
    const { ctx } = this;
    const px = this.labelPx + (strong ? 4 : 0);
    ctx.font = `${px}px Caveat, cursive`;
    const w = ctx.measureText(text).width + (arrow ? 44 : 28), h = px + 12;
    x = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, x));
    const fit = v => Math.max(h / 2 + 6, Math.min(H - h / 2 - 6, v));
    y = fit(y);
    if (boxes) {
      const free = v => boxes.every(b => Math.abs(b.x - x) >= (b.w + w) / 2 + 4 || Math.abs(b.y - v) >= (b.h + h) / 2 + 4);
      for (let d = 0; d < 260; d += 7) {
        const v = [fit(y + d), fit(y - d)].find(free);
        if (v != null) { y = v; break; }
      }
      boxes.push({ x, y, w, h });
    }
    ctx.fillStyle = 'rgba(58,46,34,.25)';
    ctx.fillRect(x - w / 2 + 3, y - h / 2 + 4, w, h);
    ctx.fillStyle = strong ? '#fff7df' : '#f1e9d6';
    ctx.fillRect(x - w / 2, y - h / 2, w, h);
    ctx.fillStyle = '#2b2a28';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(arrow ? `${text} ➜` : text, x, y + 1);
  }

  draw() {
    const { ctx } = this;
    ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    if (!this.prepared) { ctx.fillStyle = '#efe6d2'; ctx.fillRect(0, 0, W, H); return; }
    ctx.drawImage(this.prepared.bg, 0, 0, W, H);
    const sc = this.game.scenes[this.sceneId];
    // Ebenen mit „front Y“ liegen vor Mika, wenn sie weiter hinten steht (kleineres y)
    const vis = sc.layers.map((l, i) => [l, i]).filter(([l]) => this.state && test(this.game, this.state, l.when));
    const inFront = ([l]) => l.front != null && this.mika.y < l.front;
    for (const e of vis) if (!inFront(e)) ctx.drawImage(this.prepared.layers[e[1]], 0, 0, W, H);
    this.drawMika();
    for (const e of vis) if (inFront(e)) ctx.drawImage(this.prepared.layers[e[1]], 0, 0, W, H);
    if (this.debug) this.drawDebug(sc);
    if (this.showSpots) {
      ctx.fillStyle = 'rgba(43,42,40,.18)'; ctx.fillRect(0, 0, W, H);
      const boxes = [];
      for (const sp of sc.spots) {
        const [x, y, w, h] = sp.rect;
        const on = this.hover === sp.id;
        ctx.strokeStyle = on ? '#fff7df' : 'rgba(255,247,223,.75)'; ctx.lineWidth = on ? 4 : 2.5; ctx.setLineDash(on ? [] : [10, 7]);
        ctx.strokeRect(x, y, w, h); ctx.setLineDash([]);
        this.label(this.t(`spot.${this.sceneId}.${sp.id}`), x + w / 2, y + h / 2, { strong: on, arrow: sp.kind === 'exit', boxes });
      }
    } else if (this.hover) {
      const sp = sc.spots.find(s => s.id === this.hover);
      if (sp) this.label(this.dragLabel ?? this.t(`spot.${this.sceneId}.${sp.id}`), sp.rect[0] + sp.rect[2] / 2, sp.rect[1] - 26, { strong: true });
    }
    if (this.fade > 0) { ctx.fillStyle = `rgba(239,230,210,${this.fade})`; ctx.fillRect(0, 0, W, H); }
  }

  // Entwickleransicht: Lauffläche, Trefferflächen, Standpunkte
  drawDebug(sc) {
    const { ctx } = this;
    ctx.save();
    ctx.lineWidth = 2; ctx.strokeStyle = '#d0306a'; ctx.fillStyle = 'rgba(208,48,106,.12)';
    ctx.beginPath(); sc.walk.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#1f6fd0'; ctx.fillStyle = '#1f6fd0'; ctx.font = '16px system-ui';
    for (const sp of sc.spots) {
      ctx.strokeRect(...sp.rect);
      ctx.beginPath(); ctx.arc(sp.stand[0], sp.stand[1], 5, 0, 7); ctx.fill();
      ctx.fillText(sp.id, sp.rect[0] + 3, sp.rect[1] + 16);
    }
    ctx.fillStyle = '#0a8f4f';
    for (const [n, [x, y]] of Object.entries(sc.entries)) { ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); ctx.fillText(n, x + 8, y - 8); }
    ctx.restore();
  }

  fadeTo(target, ms = 260) {
    // Eine neue Blende löst die alte ab
    const gen = this.fadeGen = (this.fadeGen ?? 0) + 1;
    if (this.reduced) { this.fade = target; return Promise.resolve(); }
    const from = this.fade, t0 = performance.now();
    return new Promise(done => {
      const f = now => {
        if (gen !== this.fadeGen) { done(); return; }
        const p = Math.min(1, (now - t0) / ms);
        this.fade = from + (target - from) * p;
        if (p < 1) requestAnimationFrame(f); else done();
      };
      requestAnimationFrame(f);
    });
  }
}
