import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { compile } from '../tools/rk/compile.mjs';
import { readScripts } from '../tools/rk/build.mjs';
import { newState, begin, step } from '../src/engine/engine.mjs';
import { reachable, travel, MAP_FLAG } from '../src/engine/reise.mjs';
import { PLACES, WAYS, MAP_W, MAP_H } from '../src/render/karte.mjs';
import { toSave, fromSave, SaveStore, MemoryStorage } from '../src/save/save.mjs';
import { emptyMeta, updateMeta } from '../src/save/meta.mjs';
import { buildBundle, readBundle, isBundle, mergeMeta, writeSlots } from '../src/save/bundle.mjs';
import { solve } from '../tools/solve/solve.mjs';

const { game } = compile(readScripts());
const first = begin(game, newState(game)).state;
const states = [first];
for (const a of solve(game).path) states.push(step(game, states.at(-1), a).state);
const check = s => fromSave(s, game);

test('Reise ändert auf dem ganzen Lösungsweg nur Ort und Standpunkt, außer beim Betreten passiert etwas', () => {
  let far = 0, news = 0;
  for (const s of states) {
    for (const [to, { known }] of reachable(game, s)) {
      const before = JSON.stringify(s), r = travel(game, s, to);
      assert.equal(JSON.stringify(s), before, 'alter Zustand bleibt unverändert');
      assert.equal(r.state.scene, to);
      const entry = r.events[0].entry;
      assert.equal(r.events[0].t, 'scene');
      assert.deepEqual(r.state.pos, game.scenes[to].entries[entry]);
      if (!known) { news++; assert.ok(r.events.length > 1, to); continue; }
      assert.deepEqual({ ...r.state, scene: 0, pos: 0 }, { ...s, scene: 0, pos: 0 });
      far++;
    }
  }
  assert.ok(far > 500, `${far} Reisen`);
  assert.ok(news > 10, `${news} Reisen mit Ereignis am Ziel`);
});

test('Reise: keine verschlossenen Orte, nicht im Gespräch, Seilbahn erst ab Kapitel 3', () => {
  const SEEN = Object.fromEntries(['hof', 'hof2', 'hof3', 'hof4', 'haus1', 'haus4', 'berg', 'haus5'].map(x => [`${x}_seen`, true]));
  SEEN.seilbahn_seen = true;
  const at = (scene, o) => ({ ...first, scene, pos: [600, 600], ...o, flags: { gate_open: true, entered_station: true, [MAP_FLAG]: true, ...SEEN, ...o?.flags } });
  const k2 = reachable(game, at('hof', { chapter: 2 })), k3 = reachable(game, at('haus1', { chapter: 3 }));
  assert.ok(k2.has('haus4') && k2.has('seilbahn') && !k2.has('bergstation') && !k2.has('haus3') && !k2.has('haus7'));
  assert.ok(k3.has('haus5') && !k3.has('haus6') && !k3.has('stollen'));
  assert.equal(travel(game, at('hof', { chapter: 2 }), 'haus3'), null);
  assert.equal(reachable(game, at('hof', { dialog: { id: 'x', at: 0 } })).size, 0);
  assert.equal(reachable(game, at('hof', { finished: true })).size, 0);
});

test('Karte: jeder Ort hat einen Platz, Knöpfe überlappen nicht und bleiben auf dem Bild', () => {
  assert.deepEqual(Object.keys(PLACES).sort(), Object.keys(game.scenes).sort());
  const p = Object.values(PLACES);
  for (const [x, y] of p) assert.ok(x >= 90 && x <= MAP_W - 90 && y >= 46 && y <= MAP_H - 46);
  p.forEach((a, i) => p.slice(i + 1).forEach(b => assert.ok(Math.abs(a[0] - b[0]) >= 190 || Math.abs(a[1] - b[1]) >= 100, `${a} ${b}`)));
  for (const w of WAYS.flat()) assert.ok(PLACES[w], w);
  assert.ok(!fs.readFileSync(new URL('../public/art/karte.svg', import.meta.url), 'utf8').includes('<text'));
});

test('Besuchte Orte überstehen Speichern und Laden, alte Stände kennen sie nicht', () => {
  const save = toSave(first, { script: 'x', visited: new Set(['hang', 'tor']) });
  assert.deepEqual(check(JSON.parse(JSON.stringify(save))).visited, ['hang', 'tor']);
  assert.deepEqual(check({ ...save, visited: ['hang', 'mond', 7, 'toString'] }).visited, ['hang']);
  const { visited: _, ...old } = save;
  assert.equal(check(old).visited, null);
});

test('Sicherung: alle Plätze, Erfolge und Enden kommen auf dem anderen Gerät an', () => {
  const a = new SaveStore(new MemoryStorage()), b = new SaveStore(new MemoryStorage());
  for (const [i, slot] of ['auto', '1', '2', '3', 'kapitel4', 'backup'].entries()) a.write(slot, toSave(first, { script: 'x', playtime: i }));
  const meta = { ...emptyMeta(), achievements: { ende_urlaub: '2026-12-20T10:00:00Z' }, endings: ['urlaub'], playtime: 99 };
  const file = JSON.parse(JSON.stringify(buildBundle(a, meta, { version: '1' })));
  assert.ok(isBundle(file) && !isBundle(toSave(first, { script: 'x' })) && !isBundle(null));
  const got = readBundle(file, check);
  writeSlots(b, got.slots);
  for (const [i, slot] of ['auto', '1', '2', '3', 'kapitel4', 'backup'].entries()) assert.equal(b.read(slot).playtime, i, slot);
  assert.deepEqual(got.meta, meta);
});

test('Sicherung: kaputte Plätze und fremde Einträge fallen weg, leere Dateien sind ungültig', () => {
  const warn = console.warn; console.warn = () => {};
  const save = toSave(first, { script: 'x' }), file = o => ({ kind: 'gewaechshaus-7-sicherung', v: 1, slots: {}, ...o });
  const got = readBundle(file({ slots: { auto: { v: 99 }, 1: save, fremd: save }, meta: { achievements: { xss: '<b>', kapitel_1: 'nie', kapitel_2: '2026-01-01T00:00:00Z' }, endings: ['x', 'abflug', 3], hints: { 1: -2, 2: 4, a: 1 }, playtime: 'viel', chapters: [2, 1, 'x'] } }), check);
  assert.deepEqual(Object.keys(got.slots), ['1']);
  assert.deepEqual([got.meta.achievements, got.meta.endings, got.meta.hints, got.meta.playtime, got.meta.chapters], [{ kapitel_2: '2026-01-01T00:00:00Z' }, ['abflug'], { 2: 4 }, 0, [1, 2]]);
  for (const bad of [file(), file({ v: 2, slots: { 1: save } }), {}, null]) assert.throws(() => readBundle(bad, check));
  console.warn = warn;
});

test('Erfolge zweier Geräte: nichts geht verloren, der frühere Zeitpunkt gilt', () => {
  const m = mergeMeta({ ...emptyMeta(), achievements: { kapitel_1: '2026-02', kapitel_2: '2026-01' }, hints: { 1: 3 }, endings: ['abflug'], playtime: 5 },
    { ...emptyMeta(), achievements: { kapitel_1: '2026-01', ohne_kalle: '2026-03' }, hints: { 1: 1, 2: 0 }, endings: ['urlaub'], playtime: 3 });
  assert.deepEqual(m.achievements, { kapitel_1: '2026-01', kapitel_2: '2026-01', ohne_kalle: '2026-03' });
  assert.deepEqual([m.hints, m.endings, m.playtime], [{ 1: 1, 2: 0 }, ['abflug', 'urlaub'], 5]);
});

test('Speicher voll beim Übernehmen: alle Plätze stehen wieder wie vorher', () => {
  const st = new MemoryStorage(), store = new SaveStore(st), s = n => toSave(first, { script: 'x', playtime: n });
  store.write('auto', s(1));
  const set = st.setItem.bind(st);
  st.setItem = (k, v) => { if (k.endsWith('slot.2')) throw new Error('voll'); set(k, v); };
  assert.throws(() => writeSlots(store, { auto: s(8), 1: s(9), 2: s(9) }), /voll/);
  assert.equal(store.read('auto').playtime, 1);
  assert.equal(store.read('1'), null);
});

test('Erfolg „pflanzenbuch“ ist erreichbar: jede Pflanze einmal gewachsen', () => {
  const grown = Object.keys(game.plants);
  assert.equal(updateMeta({ ...emptyMeta(), grown: grown.slice(1) }, first, { game }).achievements.pflanzenbuch, undefined);
  assert.ok(updateMeta({ ...emptyMeta(), grown }, first, { game }).achievements.pflanzenbuch);
});
