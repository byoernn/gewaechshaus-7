import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compile } from '../tools/rk/compile.mjs';
import { readScripts } from '../tools/rk/build.mjs';
import { newState, begin, step } from '../src/engine/engine.mjs';
import { toSave, fromSave, SaveStore, MemoryStorage, checksum, PREFIX } from '../src/save/save.mjs';
import { solve } from '../tools/solve/solve.mjs';

const { game } = compile(readScripts());

test('Spielstand: hin und zurück ergibt denselben Fortschritt', () => {
  let s = begin(game, newState(game)).state;
  for (const a of solve(game).path.slice(0, 9)) s = step(game, s, a).state;
  const save = toSave(s, { script: checksum('x'), playtime: 61.4, now: new Date('2026-12-22T18:00:00Z') });
  assert.equal(save.savedAt, '2026-12-22T18:00:00Z');
  assert.equal(save.playtime, 61);
  const back = fromSave(JSON.parse(JSON.stringify(save)), game).state;
  for (const k of ['scene', 'pos', 'inv', 'planters', 'flags', 'used', 'nights']) assert.deepEqual(back[k], s[k], k);
  assert.ok(JSON.stringify(save).length < 20 * 1024);
});

test('Im Dialog kann man nicht speichern', () => {
  let s = begin(game, newState(game)).state;
  s.inv.push('funkgeraet');
  s = step(game, s, { t: 'useInv', item: 'funkgeraet' }).state;
  assert.throws(() => toSave(s, { script: 'x' }), /Dialog/);
});

test('Unbekannte Gegenstände fallen beim Laden weg, falsches Format wird abgelehnt', () => {
  const s = begin(game, newState(game)).state;
  const save = toSave(s, { script: 'x' });
  save.inventory = ['zange', 'gibtsnicht'];
  assert.deepEqual(fromSave(save, game).state.inv, ['zange']);
  assert.throws(() => fromSave({ ...save, v: 99 }, game));
  assert.throws(() => fromSave({ ...save, scene: 'mond' }, game));
});

test('Speicherplätze und „Daten löschen“ betreffen nur das Präfix gw7.v1.', () => {
  const st = new MemoryStorage();
  st.setItem('truegames.progress', '{}');
  const store = new SaveStore(st);
  const save = toSave(begin(game, newState(game)).state, { script: 'x' });
  store.write('1', save); store.write('auto', save);
  assert.equal(store.list().filter(x => x.save).length, 2);
  assert.ok(st.getItem(PREFIX + 'slot.1'));
  store.clearAll();
  assert.equal(store.list().filter(x => x.save).length, 0);
  assert.equal(st.getItem('truegames.progress'), '{}');
});
