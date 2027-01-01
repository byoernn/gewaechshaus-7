// Canvas-Darstellung: Szenenbild und Ebenen werden einmal pro Szene gerastert,
// Mika, Gernot und Frau Pfiff sind Gliederpuppen (figuren.mjs), bewegte Details stehen in leben.mjs.
// Logische Größe: 1280 × 720.
import { itemIcon, test } from '../engine/engine.mjs';
import { asset, loadText } from '../assets.mjs';
import { findPath } from '../walk/walk.mjs';
import { ARM, drawPuppet, pose } from './figuren.mjs';
import { drawLife } from './leben.mjs';

export const W = 1280, H = 720;
const SPEED = 330;       // Pixel pro Sekunde bei Maßstab 1
// Ebenen, die eine Puppe zeigen: wer und wo die Füße stehen
const ACTORS = { 'hof-gernot': { who: 'gernot', x: 230, y: 640 }, 'hof-pfiff': { who: 'pfiff', x: 1090, y: 652 } };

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
async function artUrl(url, signs) {
  if (!signs?.size) return asset(url);
  if (!signed.has(url)) {
    signed.set(url, loadText(url).then(svg => {
      if (!svg.includes('<text')) return url;
      const out = svg.replace(/>([^<]+)<\/text>/g, (m, s) => signs.has(s) ? `>${signs.get(s)}</text>` : m);
      return out === svg ? url : `data:image/svg+xml;charset=utf-8,${encodeURIComponent(out)}`;
    }).catch(() => url));
  }
  return signed.get(url);
}
const loadArt = async (url, signs) => loadImage(await artUrl(url, signs));

function raster(img, w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c;
}

// Diese Schilder stehen schon in der gemalten Kulisse. Noch einmal gezeichnet stünden sie doppelt da.
// null: Text gilt in jeder Sprache. Sonst für die Übersetzung: `clear` sind die Flächen mit der gemalten Schrift [x, y, Breite, Höhe],
// `strip` ist ein leerer Streifen desselben Bretts, der sie überdeckt. Ohne `clear` ist das gemalte Brett leer. `at` ist die Mitte des neuen Textes, `max` seine größte Breite.
const PAINTED = {
  hang: { 'D-KLMA': null, 'Station Moosgrat': { clear: [[1101, 446, 124, 21]], strip: [1097, 446, 4, 21], at: [1162, 455], max: 120, size: 22 } },
  hof: {
    1: null, 2: null, 4: null,
    'Gäste': { clear: [[33, 369, 36, 15]], strip: [30, 369, 3, 15], at: [50, 376], max: 44, size: 15 },
    Funk: { clear: [[1044, 337, 41, 17]], strip: [1039, 337, 4, 17], at: [1064, 345], max: 60, size: 19 },
  },
  haus4: { Zisterne: { at: [235, 387], max: 136, size: 29 } },
  tor: {
    'Station Moosgrat': { clear: [[867, 281, 150, 21], [880, 301, 128, 5]], strip: [863, 283, 3, 18], at: [941, 292], max: 142, size: 28 },
    Hausordnung: { clear: [[187, 342, 82, 19]], strip: [184, 342, 3, 19], at: [228, 351], max: 78, size: 20 },
    'Zum Hang': { clear: [[45, 450, 87, 26]], strip: [134, 450, 4, 26], at: [88, 463], max: 86, size: 24 },
  },
};

// Hausnummern am Giebel der gemalten Gewächshäuser hinter dem Zaun: Mitte [x, y] und Maßstab, kleiner wegen der Entfernung.
const GABLE = { tor: { 1: [629, 342, .66], 2: [788, 359, .66], 3: [974, 361, .66], 7: [1161, 357, .66] } };

// Schilder bleiben übersetzbar. Die Koordinaten stammen aus der
// ursprünglichen SVG-Bühne, darunter liegt die gemalte Kulisse.
async function background(base, name, signs, w, h, lit = false) {
  const [img, xml] = await Promise.all([
    loadImage(base+'malerei/'+name+'.webp'),
    loadText(base+'art/'+name+'.svg'),
  ]);
  const cv = raster(img, w, h), c = cv.getContext('2d');
  c.scale(cv.width/W,cv.height/H);
  if (name === 'stollen') {
    // Gleicher Fels in beiden Zuständen. Nur das Leuchtglas zeigt die Nische.
    if (!lit) {
      c.fillStyle = 'rgba(7,10,20,.84)';
      c.fillRect(0,0,W,H);
    } else {
      const glow = c.createRadialGradient(330,410,15,330,410,490);
      glow.addColorStop(0,'rgba(155,255,194,.36)');
      glow.addColorStop(1,'rgba(135,255,182,0)');
      c.fillStyle = glow;
      c.fillRect(0,0,W,H);
      c.fillStyle = '#14141e';
      c.beginPath();
      c.moveTo(238,444); c.lineTo(246,350); c.lineTo(280,325);
      c.lineTo(329,343); c.lineTo(347,444); c.closePath(); c.fill();
      c.fillStyle = '#94836d'; c.fillRect(229,440,121,6);
    }
  }
  c.textAlign = 'center'; c.textBaseline = 'middle';
  const labels = new DOMParser().parseFromString(xml,'image/svg+xml').querySelectorAll('text');
  for (const label of labels) {
    const str = signs?.get(label.textContent) ?? label.textContent;
    const painted = PAINTED[name]?.[label.textContent];
    if (painted !== undefined) {
      if (painted && (!painted.clear || str !== label.textContent)) {
        const k = img.naturalWidth/W;
        for (const r of painted.clear ?? []) c.drawImage(img, ...painted.strip.map(v => v*k), ...r);
        c.font = `bold ${painted.size}px Caveat, cursive`;
        c.fillStyle = '#231a18'; c.fillText(str, ...painted.at, painted.max);
      }
      continue;
    }
    const [x, y, scale] = GABLE[name]?.[label.textContent] ?? [+label.getAttribute('x'), +label.getAttribute('y')-6, 1];
    c.save(); c.translate(x,y); c.scale(scale,scale);
    c.font = 'bold 22px Caveat, cursive';
    const width = Math.min(179,c.measureText(str).width+14);
    c.fillStyle = '#64442e'; c.fillRect(-width/2-2,-15,width+4,32);
    c.fillStyle = '#ffefc9'; c.fillRect(-width/2,-13,width,27);
    c.fillStyle = '#33221e'; c.fillText(str,0,0,width-8);
    c.restore();
  }
  return cv;
}

function frame(ctx, img, index, size, offset, lift) {
  const u = img.naturalWidth/3;
  ctx.drawImage(img,index%3*u,Math.floor(index/3)*u,u,u,
    -size/2+offset,-size+lift,size,size);
}

export class Stage {
  constructor(canvas, game, t, { base = '', signs = null } = {}) {
    this.signs = signs;
    this.rooms = new Set(Object.values(game.scenes).map(sc=>sc.art));
    this.cv = canvas; this.ctx = canvas.getContext('2d'); this.game = game; this.t = t; this.base = base;
    this.scale = 0; this.cache = new Map(); this.sceneId = null; this.state = null;
    this.mika = { x: 0, y: 0, face: 1, walking: false, phase: 0, speed: 1 };
    this.walkJob = null; this.walkGen = 0; this.showSpots = false; this.hover = null; this.dragLabel = null;
    this.time = 0; this.speaker = null; this.voice = {}; this.arm = 0; this.reachUntil = 0; this.prop = null;
    this.fade = 0; this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.last = performance.now();
    // Das nächste Bild steht zuerst an: Ein Fehler in einem Bild hält das Spiel nicht an
    const loop = now => {
      requestAnimationFrame(loop);
      const dt = Math.min(.05, (now - this.last) / 1000);
      this.last = now;
      try { this.tick(dt); this.draw(); this.onFrame?.(); } catch (e) { this.cleanCanvas(); this.onError?.(e); }
    };
    requestAnimationFrame(loop);
  }

  // Nach einem Abbruch mitten im Zeichnen: gemerkte Zustände (save) verwerfen
  cleanCanvas() { if (this.ctx.reset) this.ctx.reset(); else for (let i = 0; i < 20; i++) this.ctx.restore(); }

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
    // Laufende Szene in der neuen Auflösung nachladen, bis dahin bleibt das alte Bild
    const id = this.sceneId;
    if (id) this.prepare(id).then(p => { if (this.sceneId === id && this.scale === r) this.prepared = p; }).catch(e => this.onError?.(e));
  }

  async art(name, w, h) {
    const k = `${name}@${this.scale}`;
    if (!this.cache.has(k)) {
      const original = () => loadArt(`${this.base}art/${name}.svg`, this.signs).then(img => raster(img, w * this.scale, h * this.scale));
      const lit = name === 'stollen-licht';
      const job = lit || this.rooms.has(name)
        ? background(this.base,lit ? 'stollen' : name,this.signs,w*this.scale,h*this.scale,lit).catch(original)
        : original();
      this.cache.set(k, job);
      // Nicht geladen (Netz weg): beim nächsten Mal neu versuchen
      job.catch(() => { if (this.cache.get(k) === job) this.cache.delete(k); });
    }
    return this.cache.get(k);
  }

  // Adresse eines Bildes, Schilder in der Sprache des Spiels (für Karten außerhalb der Bühne)
  picture(name) {
    if (this.rooms.has(name) || name === 'bild-titel') return Promise.resolve(asset(this.base+'malerei/'+name+'.webp'));
    return artUrl(`${this.base}art/${name}.svg`, this.signs); }

  async loadPuppets() {
    const meta = JSON.parse(await loadText(`${this.base}art/puppen.json`));
    // Teile in doppelter Auflösung rastern, die Puppe wird beim Zeichnen skaliert
    const part = async p => ({ ...p, img: raster(await loadImage(this.base + p.file), p.w * 2, p.h * 2) });
    const small = async (file, w, h) => raster(await loadImage(`${this.base}art/${file}.svg`), w * 2, h * 2);
    const [puppets, frames, cloud, funk] = await Promise.all([
      Promise.all(Object.entries(meta).map(async ([who, parts]) => [who, await Promise.all(parts.map(part))])),
      loadImage(this.base+'malerei/figuren.webp').catch(()=>null),
      small('leben-wolke', 280, 70), small('items/funkgeraet', 100, 100),
    ]);
    this.frames = frames;
    this.puppets = Object.fromEntries(puppets); this.cloud = cloud; this.funk = funk;
  }

  // ---------- Sprechen und Greifen ----------
  // Wer gerade eine Zeile hat. Am Funk hält Mika das Gerät ans Ohr, für Ottokar den Topf in der Hand.
  setSpeaker(who) {
    this.speaker = who;
    if (who === 'kalle' || who === 'sporn') this.prop = this.sceneId === 'funkraum' ? null : 'funk';
    else if (who === 'ottokar') this.prop = this.state?.inv.includes('topf') ? 'topf' : null;
    else if (who !== 'mika') this.prop = null;
  }
  // Ein Laut: Der Mund bewegt sich, solange Laute kommen
  voiceOf(who) { this.voice[who] = this.time + .17; }
  reach() { this.reachUntil = this.time + .5; }

  potImage() {
    const icon = itemIcon(this.game, this.state, 'topf');
    if (this.pot?.icon !== icon) {
      const pot = this.pot = { icon, img: this.pot?.img ?? null };
      loadImage(`${this.base}art/items/${icon}.svg`).then(img => { pot.img = raster(img, 200, 200); }).catch(() => {});
    }
    return this.pot.img;
  }

  face(who) { const talking = this.time < (this.voice[who] ?? 0); return pose(who, this.time, { talking, speaking: this.speaker === who }); }

  async prepare(sceneId) {
    const sc = this.game.scenes[sceneId];
    const [bg, ...layers] = await Promise.all([this.art(sc.art, W, H), ...sc.layers.map(l => (ACTORS[l.art] ? null : this.art(l.art, W, H)))]);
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
    if (!this.reduced) this.time += dt;
    const want = this.time < this.reachUntil ? ARM.reach : this.prop ? ARM[this.prop] : 0;
    this.arm = this.reduced ? want : this.arm + (want - this.arm) * Math.min(1, dt * 13);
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

  shadow(x, y, rx, ry) { const { ctx } = this; ctx.fillStyle = 'rgba(58,46,34,.22)'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }

  drawMika() {
    if (!this.puppets) return;
    const { ctx } = this, m = this.mika, s = this.depthScale(m.y);
    const p = pose('mika', this.time, { walking: m.walking, phase: m.phase, arm: this.arm, talking: this.time < (this.voice.mika ?? 0), speaking: this.speaker === 'mika' });
    let held = null;
    if (this.prop === 'funk') held = { img: this.funk, w: 62, h: 62 };
    if (this.prop === 'topf') { const img = this.potImage(); if (img) held = { img, w: 96, h: 96, grip: .72, tilt: this.time < (this.voice.ottokar ?? 0) ? Math.sin(this.time * 16) * .07 : 0 }; }
    ctx.save();
    ctx.translate(m.x, m.y);
    this.shadow(0, 0, 52 * s, 11 * s);
    ctx.scale(s * m.face, s);
    if (this.frames) {
      // Bei jedem Schritt folgt auf den Ausfallschritt die Standphase.
      const walk = [0,1,0,2][Math.floor(m.phase*2/Math.PI)%4];
      const i = this.prop === 'funk' ? 4 : this.prop === 'topf' ? 5 :
        this.arm < -.5 ? 3 : m.walking ? walk : 0;
      const lift = this.reduced ? 0 : p.dy.all+p.dy.body-(p.mouth>0?3:0);
      frame(ctx,this.frames,i,380,i===3 ? 45 : 0,lift);
      if (i===5 && held?.img) ctx.drawImage(held.img,26,-262,95,95);
    } else drawPuppet(ctx, 'mika', this.puppets.mika, p, held);
    ctx.restore();
  }

  drawLayer([l, i]) {
    const { ctx } = this, a = ACTORS[l.art];
    if (!a) { ctx.drawImage(this.prepared.layers[i], 0, 0, W, H); return; }
    if (!this.puppets) return;
    ctx.save(); ctx.translate(a.x, a.y);
    this.shadow(0, 0, a.who === 'pfiff' ? 30 : 46, a.who === 'pfiff' ? 7 : 10);
    if (a.who==='gernot' && this.frames) {
      const i = this.speaker==='gernot' ? 7 : this.time%6<3 ? 6 : 8;
      frame(ctx,this.frames,i,236,i===6?-30:0,this.reduced?0:Math.sin(this.time*3)*2);
    } else drawPuppet(ctx, a.who, this.puppets[a.who], this.face(a.who));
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
    const life = { flags: this.state?.flags, cloud: this.cloud, face: w => this.face(w) };
    // Reihenfolge: Ebenen, bewegte Details, Figuren. So liegt nichts Bewegtes über einer Figur hinter Mika.
    for (const e of vis) if (!inFront(e) && !ACTORS[e[0].art]) this.drawLayer(e);
    drawLife(ctx, this.sceneId, this.time, life);
    for (const e of vis) if (!inFront(e) && ACTORS[e[0].art]) this.drawLayer(e);
    this.drawMika();
    for (const e of vis) if (inFront(e)) this.drawLayer(e);
    drawLife(ctx, this.sceneId, this.time, life, 'front');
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
