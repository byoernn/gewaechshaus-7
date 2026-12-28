// Töne des Spiels, im Browser erzeugt (WebAudio). Keine Audiodateien, keine fremden Lizenzen.
// Silbenlaute: jede Figur hat eine eigene Stimme (spiel.md, Kapitel 2). Musik folgt getrennt.
let ctx = null, master = null, enabled = true, paused = false;

const VOICES = {
  mika: { f: 330, type: 'triangle', spread: 60 },
  gernot: { f: 130, type: 'square', spread: 10, buzz: true },
  sporn: { f: 520, type: 'sine', spread: 80, radio: true },
  kalle: { f: 400, type: 'sine', spread: 120, radio: true },
  ottokar: { f: 700, type: 'sine', spread: 200 },
  pfiff: { f: 900, type: 'triangle', spread: 150 },
};

export function setEnabled(on) { enabled = on; if (master) master.gain.value = on ? .5 : 0; }
export const isEnabled = () => enabled;

// App oder Tab im Hintergrund: Ton anhalten, beim Zurückkommen weiterspielen
export function setPaused(on) {
  paused = on;
  if (ctx) (on ? ctx.suspend() : ctx.resume()).catch(() => {});
}
export const isPaused = () => paused;

// Erst nach einer Geste des Nutzers erlaubt der Browser Ton
export function unlock() {
  if (paused) return;
  if (ctx) { if (ctx.state !== 'running') ctx.resume(); return; }
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = enabled ? .5 : 0;
  master.connect(ctx.destination);
}

function tone(f, { type = 'sine', at = 0, dur = .08, vol = .18, to = null } = {}) {
  if (!ctx || !enabled || paused) return;
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + .008);
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t); o.stop(t + dur + .02);
}

function noise({ at = 0, dur = .05, vol = .05, freq = 2000 } = {}) {
  if (!ctx || !enabled || paused) return;
  const t = ctx.currentTime + at;
  const len = Math.ceil(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(), flt = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = buf; flt.type = 'bandpass'; flt.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  src.connect(flt).connect(g).connect(master);
  src.start(t);
}

// Silbenlaut zum Zeichen ch (nur bei Buchstaben, jeder dritte)
let count = 0;
export function blip(who, ch) {
  if (!/[\p{L}]/u.test(ch) || count++ % 3) return;
  const v = VOICES[who] ?? VOICES.mika;
  const f = v.f + (ch.toLowerCase().charCodeAt(0) % 7) / 6 * v.spread;
  tone(f, { type: v.type, dur: .06, vol: v.type === 'square' ? .06 : .12 });
  if (v.buzz) tone(f * 1.5, { type: 'sawtooth', dur: .04, vol: .02 });
  if (v.radio) noise({ dur: .05, vol: .025, freq: 3000 });
}

export const sfx = {
  take: () => { tone(523, { dur: .09 }); tone(784, { at: .08, dur: .14 }); },
  drop: () => tone(392, { dur: .1, to: 300 }),
  plant: () => { noise({ dur: .12, vol: .08, freq: 400 }); tone(220, { at: .05, dur: .15, vol: .1 }); },
  water: () => { for (let i = 0; i < 3; i++) tone(900 + i * 150, { at: i * .07, dur: .06, vol: .08, to: 500 }); },
  grow: () => { [392, 494, 587, 784].forEach((f, i) => tone(f, { at: i * .09, dur: .25, vol: .1 })); },
  goal: () => { tone(659, { dur: .12 }); tone(988, { at: .1, dur: .3 }); },
  scene: () => noise({ dur: .25, vol: .04, freq: 800 }),
  night: () => { [262, 330, 392].forEach(f => tone(f, { dur: 1.6, vol: .07 })); },
  chapter: () => { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, { at: i * .12, dur: .5, vol: .09 })); },
  nope: () => tone(196, { type: 'triangle', dur: .12, vol: .08 }),
};

// Für die Musik (src/audio/music.mjs): gemeinsamer Audio-Kontext und Lautstärke
export const audio = () => (ctx && master ? { ctx, master } : null);
