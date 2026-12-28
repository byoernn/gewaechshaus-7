// Musik, im Browser erzeugt (P29): ruhige Flächen und eine Spieluhr, je Szene eine Stimmung.
// Keine Audiodateien. Ottokars Melodie kommt in jeder Stimmung ab und zu vor.
import { audio, isEnabled, isPaused } from './sound.mjs';

// Grundton (Hz), Tonleiter (Halbtöne), Tempo (Schläge je Minute), Klangfarbe der Spieluhr, Dichte der Töne
const MOODS = {
  draussen: { root: 196, scale: [0, 2, 4, 7, 9], bpm: 60, bell: 'triangle', density: .35 },
  station: { root: 220, scale: [0, 2, 4, 7, 9], bpm: 66, bell: 'triangle', density: .45 },
  haus: { root: 174.6, scale: [0, 2, 4, 5, 7, 9], bpm: 72, bell: 'sine', density: .5 },
  wuste: { root: 233, scale: [0, 1, 4, 5, 7, 8], bpm: 56, bell: 'triangle', density: .3 },
  dunkel: { root: 130.8, scale: [0, 3, 5, 7, 10], bpm: 48, bell: 'sine', density: .2 },
  funk: { root: 207.7, scale: [0, 2, 3, 7, 9], bpm: 64, bell: 'sine', density: .3 },
  finale: { root: 261.6, scale: [0, 2, 4, 7, 9, 11], bpm: 54, bell: 'sine', density: .4 },
};
const SCENE_MOOD = {
  hang: 'draussen', tor: 'draussen', hof: 'station', seilbahn: 'draussen', bergstation: 'draussen', dach4: 'draussen',
  haus1: 'haus', haus2: 'haus', haus4: 'station', haus5: 'wuste', haus6: 'funk', funkraum: 'funk',
  haus3: 'dunkel', stollen: 'dunkel', haus7: 'finale',
};
// Ottokars Melodie (Stufen der Tonleiter): „hmm-hmm-hmmm“
const MOTIF = [2, 3, 4, 2, 1];
const CHORDS = [[0, 2, 4], [3, 5, 7], [1, 3, 5], [4, 6, 8]];

let bus = null, timer = null, mood = null, bar = 0, seed = 1;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const freq = (m, step) => {
  const n = m.scale.length, oct = Math.floor(step / n), i = ((step % n) + n) % n;
  return m.root * 2 ** ((m.scale[i] + 12 * oct) / 12);
};

function note(f, t, { type = 'sine', dur = 1, vol = .05, attack = .01 } = {}) {
  const a = audio(); if (!a || !bus) return;
  const o = a.ctx.createOscillator(), g = a.ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(bus);
  o.start(t); o.stop(t + dur + .05);
}

function playBar() {
  // Im Hintergrund steht die Uhr des Tons. Neue Töne würden sich stauen und beim Zurückkommen gleichzeitig klingen.
  const a = audio(); if (!a || !mood || !isEnabled() || isPaused()) return;
  const m = MOODS[mood], beat = 60 / m.bpm, t0 = a.ctx.currentTime + .05;
  // Fläche: Akkord über 4 Schläge, weich ein- und ausgeblendet
  const ch = CHORDS[bar % CHORDS.length];
  for (const s of ch) note(freq(m, s - 5), t0, { dur: beat * 4.4, vol: .018, attack: beat * 1.2 });
  note(freq(m, ch[0] - 10), t0, { dur: beat * 4.4, vol: .02, attack: beat });
  // Spieluhr: jedes 8. Mal Ottokars Melodie, sonst einzelne Töne
  if (bar % 8 === 7) MOTIF.forEach((s, i) => note(freq(m, s + 5), t0 + i * beat * .75, { type: m.bell, dur: beat * 1.6, vol: .045 }));
  else for (let i = 0; i < 8; i++) if (rnd() < m.density / 2) note(freq(m, ch[Math.floor(rnd() * 3)] + 5 + Math.floor(rnd() * 3)), t0 + i * beat / 2, { type: m.bell, dur: beat * 1.8, vol: .035 });
  bar++;
}

// Szene wechselt: neue Stimmung, sanft überblenden
export function setScene(scene) {
  const next = SCENE_MOOD[scene] ?? 'station';
  const a = audio(); if (!a) { mood = next; return; }
  if (next === mood && timer) return;
  const old = bus;
  if (old) { old.gain.setTargetAtTime(0, a.ctx.currentTime, .6); setTimeout(() => old.disconnect(), 3000); }
  bus = a.ctx.createGain(); bus.gain.value = 0; bus.connect(a.master);
  bus.gain.setTargetAtTime(1, a.ctx.currentTime, 1.2);
  mood = next; bar = 0; seed = [...next].reduce((h, c) => h * 31 + c.charCodeAt(0), 7) % 2147483647 || 1;
  clearInterval(timer);
  playBar();
  timer = setInterval(playBar, 4 * 60 / MOODS[next].bpm * 1000);
}
export function stop() { clearInterval(timer); timer = null; if (bus) bus.gain.value = 0; }
