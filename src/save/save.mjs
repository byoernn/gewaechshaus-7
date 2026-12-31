// Spielstände im localStorage (Format: docs/spiel.md, Kapitel 10).
// storage ist austauschbar, damit Tests ohne Browser laufen.
import { SAVE_VERSION } from '../engine/engine.mjs';
import { migrate } from './migrate.mjs';
import { PROGRESS_KEY } from './progress.mjs';

export const PREFIX = 'gw7.v1.';
export const SLOTS = ['auto', '1', '2', '3'];
// Sicherung des automatischen Stands vor einem neuen Spiel oder Import
export const BACKUP = 'backup';
const MAX_BYTES = 20 * 1024;
// Gesprächsprotokoll: so viele Zeilen, als [Figur, Text-ID]. So passt es zu jeder Sprache.
export const LOG_MAX = 50;

// Kurze Prüfsumme (FNV-1a) über das übersetzte Skript
export function checksum(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, '0').slice(0, 6);
}

export function toSave(state, { script, playtime = 0, facing = 'right', log = [], visited = [], now = new Date() }) {
  if (state.dialog) throw new Error('Im Dialog kann man nicht speichern');
  return {
    v: SAVE_VERSION, script, savedAt: now.toISOString().replace(/\.\d+Z$/, 'Z'), chapter: state.chapter ?? 0, book: state.book ?? [], hintLog: state.hintLog ?? {},
    scene: state.scene, pos: state.pos, facing,
    inventory: state.inv, flags: Object.keys(state.flags), counters: { n: state.n, nights: state.nights, hintCount: state.hintCount ?? 0 },
    plants: state.planters, seen: Object.keys(state.used), hints: state.hints ?? {}, playtime: Math.round(playtime),
    finished: state.finished, log: log.slice(-LOG_MAX), visited: [...visited],
  };
}

// Ein beendeter Spielstand einer Probefassung geht weiter, wenn das Spiel jetzt Ziele
// für sein Kapitel hat (z. B. Ende von M3 in Kapitel 2, danach kam Kapitel 2 dazu).
// Ein Stand mit einem der 4 Enden ist wirklich zu Ende.
export const resumable = (save, game) => !!save?.finished && !(save.flags ?? []).some(f => f.startsWith('ende_')) && Object.values(game.goals ?? {}).some(g => (g.chapter ?? 0) === (save.chapter ?? 0));

// game dient der Prüfung: unbekannte Merker, Gegenstände und Szenen fallen weg
export function fromSave(save, game, { script } = {}) {
  if (!save || save.v !== SAVE_VERSION) throw new Error('Unbekanntes Spielstand-Format');
  // Anderes Skript: Umbenennungen anwenden (src/save/migrate.mjs)
  if (script && save.script !== script) save = migrate(save);
  if (!game.scenes[save.scene]) throw new Error(`Unbekannte Szene: ${save.scene}`);
  const state = {
    v: SAVE_VERSION, scene: save.scene, pos: save.pos,
    flags: Object.fromEntries((save.flags ?? []).map(f => [f, true])),
    inv: (save.inventory ?? []).filter(i => game.items[i]),
    planters: Object.fromEntries(Object.entries(save.plants ?? {}).filter(([, p]) => game.plants[p.plant])),
    used: Object.fromEntries((save.seen ?? []).map(id => [id, true])),
    dialog: null, nights: save.counters?.nights ?? 0, finished: !!save.finished && !resumable(save, game), n: save.counters?.n ?? 0, entered: true,
    hints: Object.fromEntries(Object.entries(save.hints ?? {}).filter(([g]) => game.goals?.[g])), hintCount: save.counters?.hintCount ?? 0,
    chapter: save.chapter ?? 0, book: (save.book ?? []).filter(p => game.plants[p]), hintLog: save.hintLog ?? {},
  };
  // Besuchte Orte für die Karte; null: Stand von vor 0.13.0
  const visited = Array.isArray(save.visited) ? save.visited.filter(x => typeof x === 'string' && Object.hasOwn(game.scenes, x)) : null;
  return { state, visited, facing: save.facing ?? 'right', playtime: save.playtime ?? 0, log: (Array.isArray(save.log) ? save.log : []).filter(l => Array.isArray(l) && l.length === 2 && l.every(x => typeof x === 'string')).slice(-LOG_MAX) };
}

export class SaveStore {
  constructor(storage) { this.st = storage; }
  write(slot, save) {
    const text = JSON.stringify(save);
    if (text.length > MAX_BYTES) throw new Error('Spielstand zu groß');
    this.st.setItem(PREFIX + 'slot.' + slot, text);
  }
  read(slot) {
    try { return JSON.parse(this.st.getItem(PREFIX + 'slot.' + slot) ?? 'null'); } catch { return null; }
  }
  // Gespeicherter Text eines Platzes. Daran erkennt ein Fenster, dass ein anderes inzwischen gespeichert hat.
  raw(slot) { return this.st.getItem(PREFIX + 'slot.' + slot); }
  // Automatischen Stand sichern, bevor ein anderes Spiel ihn ersetzt. Ein Stand ganz am Anfang
  // (Prolog, leeres Gepäck) verdrängt keine vorhandene Sicherung.
  backupAuto() {
    const auto = this.read('auto');
    if (!auto || (!auto.chapter && !auto.inventory?.length)) return false;
    this.write(BACKUP, auto);
    return true;
  }
  list() { return SLOTS.map(slot => ({ slot, save: this.read(slot) })); }
  remove(slot) { this.st.removeItem(PREFIX + 'slot.' + slot); }
  settings() { try { return JSON.parse(this.st.getItem(PREFIX + 'settings') ?? '{}'); } catch { return {}; } }
  saveSettings(s) { this.st.setItem(PREFIX + 'settings', JSON.stringify(s)); }
  // Alles, was das Spiel gespeichert hat, auch die Kopie des Fortschritts für die TrueGames-App
  clearAll() {
    const keys = [];
    for (let i = 0; i < this.st.length; i++) { const k = this.st.key(i); if (k.startsWith(PREFIX)) keys.push(k); }
    [...keys, PROGRESS_KEY].forEach(k => this.st.removeItem(k));
  }
}

// Fallback, wenn localStorage gesperrt ist (privates Fenster)
export class MemoryStorage {
  constructor() { this.m = new Map(); }
  get length() { return this.m.size; }
  key(i) { return [...this.m.keys()][i] ?? null; }
  getItem(k) { return this.m.has(k) ? this.m.get(k) : null; }
  setItem(k, v) { this.m.set(k, String(v)); }
  removeItem(k) { this.m.delete(k); }
}
