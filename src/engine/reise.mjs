// Schnellreise über die Stationskarte. Reine Funktionen, kein DOM.
// Eine Reise ist nichts als eine Kette offener Türen. Türen, bei denen noch etwas passiert (Merker, Fund, Gespräch),
// zählen nicht. So überspringt die Karte nie einen Teil der Geschichte, und der Löser bleibt gültig.
import { step } from './engine.mjs';

// Ab diesem Merker gibt es die Karte
export const MAP_FLAG = 'seilbahn';

const doors = new WeakMap();
const doorsOf = scene => {
  if (!doors.has(scene)) doors.set(scene, scene.spots.filter(sp => sp.kind === 'exit' || /"op":"go"/.test(JSON.stringify(sp.use ?? ''))));
  return doors.get(scene);
};
// Alles außer Ort und Standpunkt
const rest = ({ scene, pos, ...o }) => JSON.stringify(o);
// Dasselbe Spiel ohne „on enter“: So zeigt sich, ob schon die Tür selbst etwas verändert
const quiet = new WeakMap();
const quietGame = game => {
  if (!quiet.has(game)) quiet.set(game, { ...game, scenes: Object.fromEntries(Object.entries(game.scenes).map(([id, sc]) => [id, { ...sc, onEnter: [] }])) });
  return quiet.get(game);
};

// Offene Orte: Map Szene → { state, events, known } nach einem Weg nur durch offene Türen. Der eigene Ort gehört nicht dazu.
// Passiert beim Betreten etwas (erster Besuch, neues Kapitel), endet der Weg dort: Die Karte läuft nicht daran vorbei.
// known: Beim Betreten passiert nichts Neues, Mika war also schon dort.
export function reachable(game, state) {
  const found = new Map();
  if (!state || state.dialog || state.finished) return found;
  const same = rest(state), queue = [state], silent = quietGame(game);
  while (queue.length) {
    const s = queue.shift();
    for (const sp of doorsOf(game.scenes[s.scene])) {
      const use = { t: 'use', spot: sp.id }, door = step(silent, s, use).state;
      if (door.scene === s.scene || door.scene === state.scene || found.get(door.scene)?.known || rest(door) !== same) continue;
      const r = step(game, s, use), known = rest(r.state) === same;
      if (!known && found.has(door.scene)) continue;
      found.set(door.scene, { state: r.state, events: r.events.slice(r.events.findIndex(e => e.t === 'scene')), known });
      if (known) queue.push(r.state);
    }
  }
  return found;
}

// Reise antreten: gleiche Form wie step(), die Ereignisse beginnen mit dem letzten Szenenwechsel. null: kein offener Weg.
export function travel(game, state, scene) {
  const goal = reachable(game, state).get(scene);
  return goal ? { state: goal.state, events: goal.events } : null;
}
