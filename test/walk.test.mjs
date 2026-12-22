import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findPath, segmentInside, cornerNodes } from '../src/walk/walk.mjs';
import { compile } from '../tools/rk/compile.mjs';
import { readScripts } from '../tools/rk/build.mjs';

// U-förmige Fläche: der direkte Weg von links oben nach rechts oben geht durch die Lücke
const U = [[0, 0], [100, 0], [100, 200], [200, 200], [200, 0], [300, 0], [300, 300], [0, 300]];

test('Gerader Weg, wenn frei', () => {
  assert.deepEqual(findPath(U, [50, 250], [250, 250]), [[250, 250]]);
});

test('Umweg um die Lücke herum', () => {
  const p = findPath(U, [50, 50], [250, 50]);
  assert.ok(p.length >= 3, JSON.stringify(p));
  assert.deepEqual(p.at(-1), [250, 50]);
  let prev = [50, 50];
  for (const q of p) { assert.ok(segmentInside(U, prev, q), `${prev} → ${q}`); prev = q; }
});

test('U hat 2 nach innen zeigende Ecken', () => {
  assert.equal(cornerNodes(U).length, 2);
  assert.equal(cornerNodes([...U].reverse()).length, 2);
});

test('In den Szenen sind alle Standpunkte vom Eingang aus erreichbar', () => {
  const { game } = compile(readScripts());
  for (const sc of Object.values(game.scenes)) for (const e of Object.values(sc.entries)) for (const sp of sc.spots) {
    let prev = e;
    for (const q of findPath(sc.walk, e, sp.stand)) { assert.ok(segmentInside(sc.walk, prev, q), `${sp.id}: ${prev} → ${q}`); prev = q; }
  }
});
