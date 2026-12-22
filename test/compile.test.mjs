import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compile } from '../tools/rk/compile.mjs';
import { readScripts } from '../tools/rk/build.mjs';

const BASE = `start a.s
lines nope
  mika "Nein." #n1
lines nolook
  mika "Nichts." #n2
lines occupied
  mika "Besetzt." #n3
lines wet
  mika "Nass." #n4
scene a "A"
  walk 0,0 100,0 100,100
  entry s 50,50
`;
const errs = src => compile({ 't.rk': BASE + src }).errors;

test('Das Skript des Prologs übersetzt ohne Fehler', () => {
  const r = compile(readScripts());
  assert.deepEqual(r.errors, []);
  assert.ok(r.game.scenes.hang && r.game.scenes.tor);
  assert.equal(r.texts['hang.intro1'], 'Gelandet. Mehr oder weniger. Eher weniger.');
});

test('Texte haben höchstens 140 Zeichen', () => {
  const { texts } = compile(readScripts());
  for (const [id, s] of Object.entries(texts)) assert.ok(s.length <= 140, `${id} hat ${s.length} Zeichen`);
});

test('Text ohne ID ist ein Fehler', () => {
  assert.match(errs('  on enter:\n    mika "Hallo"\n').join(), /Text-ID/);
});

test('Doppelte Text-ID ist ein Fehler', () => {
  assert.match(errs('  on enter:\n    mika "A" #x\n    mika "B" #x\n').join(), /doppelt: x/);
});

test('Unbekannter Gegenstand und unbekannter Ausgang werden gemeldet', () => {
  const e = errs('  spot k "K" at 1,1 size 5,5 stand 50,50\n    use:\n      take nichts\n  exit e "E" at 1,1 size 5,5 stand 50,50 to b.x\n').join('\n');
  assert.match(e, /Unbekannter Gegenstand: nichts/);
  assert.match(e, /Unbekannte Szene: b/);
});

test('choose nur direkt im Dialog, again nur in einer Auswahl', () => {
  assert.match(errs('dialog d\n  if x:\n    choose:\n      - "A" #o1\n').join(), /direkt im Dialog/);
  assert.match(errs('  on enter:\n    again\n').join(), /again/);
});

test('Einrückung mit Tabulator wird abgelehnt', () => {
  assert.match(errs('dialog d\n\tend\n').join(), /Tabulator/);
});

test('Auswahl mit once und Bedingung wird richtig gelesen', () => {
  const r = compile({ 't.rk': BASE + 'dialog d\n  choose:\n    - once if has_x: "Frage" #o1\n      end\n' });
  assert.deepEqual(r.errors, []);
  const o = r.game.dialogs.d[0].opts[0];
  assert.equal(o.once, true);
  assert.deepEqual(o.cond, { t: 'flag', f: 'has_x' });
  assert.equal(r.texts.o1, 'Frage');
});

test('Werkzeug vergibt fehlende Text-IDs, vorhandene bleiben', async () => {
  const { addIds } = await import('../tools/rk/ids.mjs');
  const src = 'dialog d\n  mika "Hallo"\n  choose:\n    - once "Frage" #d.1\n    - "Weiter"\n      end\ngoal g "G"\n  hints:\n    1 "Stups"';
  const { text, added } = addIds(src, 'd', new Set(['d.1']));
  assert.equal(added, 3);
  assert.match(text, /mika "Hallo" #d\.2/);
  assert.match(text, /- once "Frage" #d\.1\n/);
  assert.match(text, /- "Weiter" #d\.3/);
  assert.match(text, /1 "Stups" #d\.4/);
});
