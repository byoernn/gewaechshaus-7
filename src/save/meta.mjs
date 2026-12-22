import { test } from '../engine/engine.mjs';
// Spielübergreifende Daten in gw7.v1.meta: Erfolge mit Zeitpunkt, Enden, Hinweise je Kapitel, Spielzeit.
// Daraus entsteht die Kopie truegames.progress für die TrueGames-App (src/save/progress.mjs).
export const META_KEY = 'gw7.v1.meta';

export function emptyMeta() {
  return { v: 1, achievements: {}, endings: [], chapters: [], hints: {}, playtime: 0, goalsDone: [], grown: [] };
}

export function readMeta(storage) {
  try { return { ...emptyMeta(), ...JSON.parse(storage.getItem(META_KEY) ?? '{}') }; } catch { return emptyMeta(); }
}

// Aus dem Spielzustand nachtragen, was neu erreicht ist. Ein Kapitel gilt als beendet,
// wenn das nächste beginnt (hintLog) oder das Spiel zu Ende ist. now: Zeitpunkt als ISO-Text.
export function updateMeta(meta, state, { now = new Date().toISOString(), playtime = 0, game = null } = {}) {
  const m = structuredClone(meta);
  now = now.replace(/\.\d+Z$/, 'Z');
  const cur = state.chapter ?? 0;
  const ended = { ...(state.hintLog ?? {}) };
  // Spielende schließt das laufende Kapitel ab, aber nur, wenn es Ziele hat
  // (die Probefassung endet direkt nach der Titelkarte von Kapitel 2)
  const hasGoals = !game || Object.values(game.goals ?? {}).some(g => (g.chapter ?? 0) === cur);
  if (state.finished && hasGoals) ended[cur] = state.hintCount ?? 0;
  for (const [k, n] of Object.entries(ended)) {
    const c = +k;
    if (!m.chapters.includes(c)) m.chapters.push(c);
    m.hints[c] = Math.min(m.hints[c] ?? Infinity, n);
    if (c > 0 && n === 0) m.achievements.ohne_kalle ??= now;
    if (c > 0) m.achievements[`kapitel_${c}`] ??= now;
  }
  m.chapters.sort((a, b) => a - b);
  // Erledigte Ziele und gewachsene Pflanzen (für die Zahlen in truegames.progress)
  if (game) {
    const done = Object.entries(game.goals ?? {}).filter(([, g]) => test(game, state, g.done)).map(([id]) => id);
    m.goalsDone = [...new Set([...m.goalsDone, ...done])];
  }
  const grown = Object.values(state.planters ?? {}).filter(p => p.stage >= 1).map(p => p.plant);
  m.grown = [...new Set([...m.grown, ...grown])];
  m.playtime = Math.max(m.playtime, Math.round(playtime));
  return m;
}

export function writeMeta(storage, meta) {
  try { storage.setItem(META_KEY, JSON.stringify(meta)); } catch { /* Speicher voll oder gesperrt */ }
}
