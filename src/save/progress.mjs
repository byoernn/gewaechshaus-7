// Fortschritt für die TrueGames-App: localStorage['truegames.progress'] im Format v1.
// Regeln: truegames-catalog, docs/progress.md. Die Datei ist nur eine Kopie von gw7.v1.meta.
// Alle Erfolge stehen von Anfang an in der Liste, gesperrte mit unlockedAt: null.
export const PROGRESS_KEY = 'truegames.progress';

// Reihenfolge und ids nach spiel.md, Kapitel 11. Eine id nie umbenennen.
export const ACHIEVEMENTS = [
  ['kapitel_1', 'Schließe Kapitel 1 ab', 'Finish chapter 1'],
  ['kapitel_2', 'Schließe Kapitel 2 ab', 'Finish chapter 2'],
  ['kapitel_3', 'Schließe Kapitel 3 ab', 'Finish chapter 3'],
  ['kapitel_4', 'Schließe Kapitel 4 ab', 'Finish chapter 4'],
  ['ende_abflug', 'Ende: Abflug', 'Ending: Take-off'],
  ['ende_gaertnerin', 'Ende: Neue Gärtnerin', 'Ending: The new gardener'],
  ['ende_wildwuchs', 'Ende: Wildwuchs', 'Ending: Overgrown'],
  ['ende_urlaub', 'Geheimes Ende', 'Secret ending'],
  ['gruener_daumen', 'Nutze alle 4 Wachstumswege', 'Use all 4 growth paths'],
  ['pflanzenbuch', 'Ziehe jede Pflanze bis Stufe 3', 'Grow every plant to stage 3'],
  ['ohne_kalle', 'Schließe ein Kapitel ohne Hinweis ab', 'Finish a chapter without a hint'],
  ['paragraf_412', 'Finde den geheimen Paragrafen', 'Find the secret paragraph'],
];

const label = (de, en) => ({ de, en });

// meta: gw7.v1.meta (Zeitpunkte der Erfolge), state: aktueller Spielzustand, game: übersetztes Skript
export function buildProgress(meta, state, game, { now = new Date().toISOString() } = {}) {
  const goals = Object.keys(game.goals ?? {});
  const done = goals.filter(g => meta.goalsDone?.includes(g)).length;
  return {
    v: 1,
    updatedAt: now.replace(/\.\d+Z$/, 'Z'),
    achievements: ACHIEVEMENTS.map(([id, de, en]) => ({ id, title: label(de, en), unlockedAt: meta.achievements?.[id] ?? null })),
    stats: {
      kapitel: { label: label('Kapitel', 'Chapters'), value: meta.chapters.filter(c => c > 0).length },
      enden: { label: label('Gefundene Enden', 'Endings found'), value: meta.endings.length },
      // Anteil an den Zielen der vorhandenen Kapitel (Probefassung: Prolog und Kapitel 1)
      raetsel_prozent: { label: label('Gelöste Rätsel in Prozent', 'Puzzles solved (%)'), value: goals.length ? Math.round(100 * done / goals.length) : 0 },
      pflanzen: { label: label('Gezogene Pflanzen', 'Plants grown'), value: (meta.grown ?? []).length },
      spielzeit_h: { label: label('Spielzeit in Stunden', 'Hours played'), value: Math.floor(meta.playtime / 3600) },
    },
  };
}

export function writeProgress(storage, file) {
  try { storage.setItem(PROGRESS_KEY, JSON.stringify(file)); } catch { /* kein Speicher, kein Problem */ }
}
