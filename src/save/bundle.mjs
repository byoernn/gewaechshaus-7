// Sicherungsdatei mit allem, was ein anderes Gerät braucht: alle Plätze, Erfolge und Enden.
// Einstellungen (Sprache, Textgröße, Ton) bleiben auf dem Gerät. Einzelne Spielstände aus Dateien vor 0.13.0 liest main.mjs weiter.
import { SLOTS, BACKUP } from './save.mjs';
import { emptyMeta } from './meta.mjs';
import { ACHIEVEMENTS } from './progress.mjs';

export const BUNDLE_KIND = 'gewaechshaus-7-sicherung';
export const BUNDLE_SLOTS = [...SLOTS, 'kapitel4', BACKUP];
const ENDINGS = ['abflug', 'gaertnerin', 'wildwuchs', 'urlaub'];

export function buildBundle(store, meta, { version, now = new Date() } = {}) {
  const slots = {};
  for (const slot of BUNDLE_SLOTS) { const save = store.read(slot); if (save) slots[slot] = save; }
  return { kind: BUNDLE_KIND, v: 1, version, savedAt: now.toISOString(), slots, meta };
}

export const isBundle = data => data?.kind === BUNDLE_KIND;

// Nur bekannte Einträge mit gültiger Form übernehmen: Die Datei kann von Hand geändert sein
const words = (a, ok = () => true) => [...new Set((Array.isArray(a) ? a : []).filter(x => typeof x === 'string' && ok(x)))];
const numbers = a => [...new Set((Array.isArray(a) ? a : []).filter(x => Number.isInteger(x) && x >= 0 && x < 100))];
export function cleanMeta(m) {
  const out = emptyMeta();
  if (!m || typeof m !== 'object') return out;
  for (const [id] of ACHIEVEMENTS) if (typeof m.achievements?.[id] === 'string' && !Number.isNaN(Date.parse(m.achievements[id]))) out.achievements[id] = m.achievements[id];
  out.endings = words(m.endings, e => ENDINGS.includes(e));
  out.chapters = numbers(m.chapters).sort((a, b) => a - b);
  for (const [k, n] of Object.entries(m.hints ?? {})) if (/^\d\d?$/.test(k) && Number.isInteger(n) && n >= 0) out.hints[k] = n;
  out.playtime = Number.isFinite(m.playtime) && m.playtime > 0 ? Math.round(m.playtime) : 0;
  out.goalsDone = words(m.goalsDone); out.grown = words(m.grown);
  return out;
}

// check(save) wirft bei einem unlesbaren Stand. Solche Plätze fallen weg. Bleibt nichts übrig, wirft readBundle.
export function readBundle(data, check) {
  if (!isBundle(data) || data.v !== 1) throw new Error('Unbekanntes Format');
  const slots = {};
  for (const slot of BUNDLE_SLOTS) {
    const save = data.slots?.[slot];
    if (!save) continue;
    try { check(save); slots[slot] = save; } catch (e) { console.warn(slot, e); }
  }
  const meta = cleanMeta(data.meta);
  if (!Object.keys(slots).length && !Object.keys(meta.achievements).length) throw new Error('Leere Sicherung');
  return { slots, meta };
}

// Erfolge und Enden beider Geräte zusammenlegen: Nichts Erreichtes geht verloren, der frühere Zeitpunkt gilt
export function mergeMeta(a, b) {
  const both = k => [...new Set([...a[k], ...b[k]])];
  const m = { ...a, achievements: { ...a.achievements }, hints: { ...a.hints }, endings: both('endings'), chapters: both('chapters').sort((x, y) => x - y), goalsDone: both('goalsDone'), grown: both('grown'), playtime: Math.max(a.playtime, b.playtime) };
  for (const [id, at] of Object.entries(b.achievements)) if (!m.achievements[id] || at < m.achievements[id]) m.achievements[id] = at;
  for (const [k, n] of Object.entries(b.hints)) m.hints[k] = Math.min(m.hints[k] ?? Infinity, n);
  return m;
}

// Plätze schreiben. Scheitert einer (Speicher voll), stehen danach alle wieder wie vorher.
export function writeSlots(store, slots) {
  const old = Object.keys(slots).map(slot => [slot, store.read(slot)]);
  try { for (const [slot, save] of Object.entries(slots)) store.write(slot, save); } catch (e) {
    for (const [slot] of old) store.remove(slot);
    for (const [slot, save] of old) if (save) store.write(slot, save);
    throw e;
  }
}
