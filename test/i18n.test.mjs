// Sprachen: gleiche Schlüssel in Deutsch und Englisch, Länge, Platzhalter (spiel.md, Kapitel 12)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const load = p => JSON.parse(readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf8'));
const pairs = [['gen/de.json', 'i18n/en.json'], ['i18n/ui.de.json', 'i18n/ui.en.json']];
const vars = s => (s.match(/\{\w+\}/g) ?? []).sort().join();

for (const [dePath, enPath] of pairs) {
  const de = load(dePath), en = load(enPath);
  test(`${enPath}: gleiche Schlüssel wie ${dePath}`, () => {
    assert.deepEqual(Object.keys(en).filter(k => !(k in de)), [], 'überzählig');
    assert.deepEqual(Object.keys(de).filter(k => !(k in en)), [], 'fehlt auf Englisch');
  });
  test(`${enPath}: Platzhalter gleich, Text nicht leer, höchstens 140 Zeichen`, () => {
    for (const [k, s] of Object.entries(en)) {
      assert.ok(s.trim(), `${k} ist leer`);
      assert.ok(s.length <= 140 || k.startsWith('ui.end.') || k === 'ui.diag.privacy', `${k} hat ${s.length} Zeichen`);
      assert.equal(vars(s), vars(de[k]), `${k}: Platzhalter`);
    }
  });
}

test('Englische Texte haben keine deutschen Anführungszeichen', () => {
  for (const [k, s] of Object.entries(load('i18n/en.json'))) assert.ok(!s.includes('„'), k);
});

test('Jedes Schild mit Wörtern in der Grafik hat einen Eintrag sign.*', async () => {
  const { readdirSync } = await import('node:fs');
  const de = load('i18n/ui.de.json');
  const known = new Set(Object.keys(de).filter(k => k.startsWith('sign.')).map(k => de[k]));
  const dir = new URL('../public/art/', import.meta.url);
  const missing = new Set();
  for (const f of readdirSync(dir).filter(f => f.endsWith('.svg'))) {
    for (const [, s] of readFileSync(new URL(f, dir), 'utf8').matchAll(/>([^<]+)<\/text>/g)) {
      if (/[a-zäöü]{2}/i.test(s) && s !== 'D-KLMA' && !known.has(s)) missing.add(`${f}: ${s}`);
    }
  }
  assert.deepEqual([...missing], []);
});
