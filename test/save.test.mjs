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

test('Migration benennt Merker, Gegenstände und Szenen um', async () => {
  const { migrate } = await import('../src/save/migrate.mjs');
  const old = { v: 1, script: 'alt', scene: 'wrack', flags: ['kiste_auf'], inventory: ['kneifzange'] };
  const m = migrate(old, { flags: { kiste_auf: 'crate_open' }, items: { kneifzange: 'zange' }, scenes: { wrack: 'hang' } });
  assert.deepEqual([m.scene, m.flags, m.inventory], ['hang', ['crate_open'], ['zange']]);
  assert.equal(old.scene, 'wrack', 'Original bleibt unverändert');
});

test('Hinweise und Hinweiszähler überstehen Speichern und Laden', () => {
  const s = begin(game, newState(game)).state;
  s.hints = { kiste: 2 }; s.hintCount = 2;
  const back = fromSave(JSON.parse(JSON.stringify(toSave(s, { script: 'x' }))), game).state;
  assert.deepEqual(back.hints, { kiste: 2 });
  assert.equal(back.hintCount, 2);
});

test('Meta: Kapitel, Hinweise und Spielzeit, ohne_kalle erst ab Kapitel 1', async () => {
  const { emptyMeta, updateMeta, readMeta, writeMeta } = await import('../src/save/meta.mjs');
  const st = new MemoryStorage();
  let m = updateMeta(emptyMeta(), { finished: true, hintCount: 0 }, { chapter: 0, now: 'T', playtime: 90 });
  assert.deepEqual(m.chapters, [0]);
  assert.equal(m.achievements.ohne_kalle, undefined);
  m = updateMeta(m, { finished: true, hintCount: 0 }, { chapter: 1, now: 'T2' });
  assert.equal(m.achievements.ohne_kalle, 'T2');
  writeMeta(st, m);
  assert.equal(readMeta(st).playtime, 90);
  assert.equal(st.getItem('truegames.progress'), null, 'truegames.progress wird noch nicht geschrieben');
});
