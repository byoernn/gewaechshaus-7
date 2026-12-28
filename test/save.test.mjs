import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compile } from '../tools/rk/compile.mjs';
import { readScripts } from '../tools/rk/build.mjs';
import { newState, begin, step } from '../src/engine/engine.mjs';
import { toSave, fromSave, SaveStore, MemoryStorage, checksum, PREFIX, LOG_MAX } from '../src/save/save.mjs';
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

test('„Daten löschen“ entfernt alle Daten des Spiels, auch truegames.progress, sonst nichts', () => {
  const st = new MemoryStorage();
  st.setItem('truegames.progress', '{}');
  st.setItem('fremd', 'x');
  const store = new SaveStore(st);
  const save = toSave(begin(game, newState(game)).state, { script: 'x' });
  store.write('1', save); store.write('auto', save);
  assert.equal(store.list().filter(x => x.save).length, 2);
  assert.ok(st.getItem(PREFIX + 'slot.1'));
  store.clearAll();
  assert.equal(store.list().filter(x => x.save).length, 0);
  assert.equal(st.getItem('truegames.progress'), null);
  assert.equal(st.getItem('fremd'), 'x');
  assert.equal(st.length, 1);
});

test('Sicherung: behält den alten Stand, ein Stand am Anfang verdrängt sie nicht', () => {
  const store = new SaveStore(new MemoryStorage());
  assert.equal(store.backupAuto(), false);
  const fresh = toSave(begin(game, newState(game)).state, { script: 'x' });
  store.write('auto', { ...fresh, chapter: 3 });
  assert.equal(store.backupAuto(), true);
  store.write('auto', fresh);
  assert.equal(store.backupAuto(), false);
  assert.equal(store.read('backup').chapter, 3);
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
  let m = updateMeta(emptyMeta(), { chapter: 1, hintLog: { 0: 0 }, hintCount: 3 }, { now: 'T', playtime: 90 });
  assert.deepEqual(m.chapters, [0]);
  assert.equal(m.achievements.ohne_kalle, undefined, 'Prolog zählt nicht');
  m = updateMeta(m, { chapter: 2, hintLog: { 0: 0, 1: 0 }, hintCount: 0 }, { now: 'T2' });
  assert.deepEqual(m.chapters, [0, 1]);
  assert.equal(m.achievements.ohne_kalle, 'T2');
  writeMeta(st, m);
  assert.equal(readMeta(st).playtime, 90);
});

test('truegames.progress v1: alle Erfolge, gültige Texte und Zahlen', async () => {
  const { emptyMeta, updateMeta } = await import('../src/save/meta.mjs');
  const { buildProgress, ACHIEVEMENTS } = await import('../src/save/progress.mjs');
  const s = begin(game, newState(game)).state;
  Object.assign(s, { chapter: 2, hintLog: { 0: 2, 1: 0 }, planters: { topf: { plant: 'saemling', stage: 2, water: 0 } } });
  s.flags.crate_open = true;
  const meta = updateMeta(emptyMeta(), s, { now: '2026-12-22T10:00:00.123Z', playtime: 4000, game });
  const p = buildProgress(meta, s, game, { now: '2026-12-22T10:00:00.456Z' });
  assert.equal(p.v, 1);
  assert.match(p.updatedAt, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/);
  assert.equal(p.achievements.length, ACHIEVEMENTS.length);
  const ids = p.achievements.map(a => a.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const a of p.achievements) {
    assert.match(a.id, /^[a-z0-9_]{1,40}$/);
    assert.ok(a.title.de.length >= 1 && a.title.de.length <= 60 && a.title.en.length <= 60);
  }
  const un = Object.fromEntries(p.achievements.map(a => [a.id, a.unlockedAt]));
  assert.equal(un.kapitel_1, '2026-12-22T10:00:00Z');
  assert.equal(un.ohne_kalle, '2026-12-22T10:00:00Z');
  assert.equal(un.kapitel_2, null);
  const fin = updateMeta(emptyMeta(), { ...s, chapter: 4, hintLog: { ...s.hintLog, 2: 1, 3: 1 }, finished: true, flags: { ...s.flags, ende_urlaub: true, paragraph_412: true } }, { game });
  assert.ok(fin.achievements.kapitel_4, 'Kapitel 4 ist mit dem Ende abgeschlossen');
  assert.ok(fin.achievements.ende_urlaub && fin.achievements.paragraf_412, 'Ende und Paragraf 412');
  assert.deepEqual(fin.endings, ['urlaub']);
  assert.equal(fin.achievements.gruener_daumen, undefined, 'Grüner Daumen braucht alle 4 Wachstumswege');
  assert.ok(fin.achievements.kapitel_3, 'Kapitel 3 ist abgeschlossen');
  assert.ok(fin.achievements.kapitel_2, 'Kapitel 2 ist abgeschlossen');
  assert.ok(Object.keys(p.stats).length <= 10);
  for (const [k, v] of Object.entries(p.stats)) { assert.match(k, /^[A-Za-z0-9_]{1,40}$/); assert.ok(Number.isInteger(v.value)); }
  assert.equal(p.stats.kapitel.value, 1);
  assert.equal(p.stats.pflanzen.value, 1);
  assert.equal(p.stats.spielzeit_h.value, 1);
  assert.ok(p.stats.raetsel_prozent.value > 0);
  assert.ok(JSON.stringify(p).length < 64 * 1024);
});

test('Protokoll: höchstens 50 Zeilen, alte und kaputte Stände laden weiter', () => {
  const s = begin(game, newState(game)).state;
  const log = Array.from({ length: 70 }, (_, i) => ['mika', `x.${i}`]);
  const save = toSave(s, { script: 'x', log });
  assert.equal(save.log.length, LOG_MAX);
  assert.deepEqual(fromSave(save, game).log.at(-1), ['mika', 'x.69']);
  const { log: _, ...ohne } = save;
  assert.deepEqual(fromSave(ohne, game).log, []);
  assert.deepEqual(fromSave({ ...save, log: 'kaputt' }, game).log, []);
  assert.deepEqual(fromSave({ ...save, log: [null, ['mika'], [1, 2], ['mika', 'a']] }, game).log, [['mika', 'a']]);
});
