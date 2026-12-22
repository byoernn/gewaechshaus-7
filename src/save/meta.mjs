// Spielübergreifende Daten in gw7.v1.meta: Erfolge mit Zeitpunkt, Enden, Hinweise je Kapitel, Spielzeit.
// truegames.progress (Fortschritt für die TrueGames-App) schreibt das Spiel erst, wenn das Format v1
// in truegames-catalog veröffentlicht ist (offener Punkt in docs/README.md).
export const META_KEY = 'gw7.v1.meta';

export function emptyMeta() {
  return { v: 1, achievements: {}, endings: [], chapters: [], hints: {}, playtime: 0 };
}

export function readMeta(storage) {
  try { return { ...emptyMeta(), ...JSON.parse(storage.getItem(META_KEY) ?? '{}') }; } catch { return emptyMeta(); }
}

// Aus dem Spielzustand nachtragen, was neu erreicht ist. now: Zeitpunkt als ISO-Text.
export function updateMeta(meta, state, { chapter = 0, now = new Date().toISOString(), playtime = 0 } = {}) {
  const m = structuredClone(meta);
  if (state.finished && !m.chapters.includes(chapter)) m.chapters.push(chapter);
  m.hints[chapter] = Math.max(m.hints[chapter] ?? 0, state.hintCount ?? 0);
  if (state.finished && (m.hints[chapter] ?? 0) === 0 && chapter > 0) m.achievements.ohne_kalle ??= now;
  m.playtime = Math.max(m.playtime, Math.round(playtime));
  return m;
}

export function writeMeta(storage, meta) {
  try { storage.setItem(META_KEY, JSON.stringify(meta)); } catch { /* Speicher voll oder gesperrt */ }
}
