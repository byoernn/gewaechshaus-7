import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { LIFE, drawLife } from '../src/render/leben.mjs';
import { ARM, pose } from '../src/render/figuren.mjs';

const read = p => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const game = JSON.parse(read('src/gen/game.json'));

// Zeichenfläche, die nur mitschreibt. Jede Zahl muss endlich sein.
function recorder() {
  const log = [];
  return { log, ctx: new Proxy({}, {
    get: (_, k) => (...a) => { for (const v of a) if (typeof v === 'number') assert.ok(Number.isFinite(v), `${String(k)}: ${a}`); log.push([k, ...a.filter(v => typeof v !== 'object')]); },
    set: (_, k, v) => { log.push([k, v]); return true; },
  }) };
}
const frame = (id, t, opts) => { const r = recorder(); drawLife(r.ctx, id, t, opts); drawLife(r.ctx, id, t, opts, 'front'); return JSON.stringify(r.log); };

test('In jeder Szene bewegt sich etwas, auch ganz ohne Merker', () => {
  for (const id of Object.keys(game.scenes)) {
    assert.ok(LIFE[id], `${id} fehlt in leben.mjs`);
    assert.notEqual(frame(id, 1, {}), frame(id, 1.5, {}), `${id} steht still`);
    assert.equal(frame(id, 1, {}), frame(id, 1, {}), `${id}: gleiche Zeit, gleiches Bild`);
  }
});

test('Bewegung bleibt über lange Zeit und mit allen Merkern gültig', () => {
  const flags = new Proxy({}, { get: () => true });
  for (const id of Object.keys(LIFE)) for (const t of [0, .3, 7, 61.7, 3600, 90000]) for (const o of [{}, { flags, cloud: {} }]) frame(id, t, o);
});

test('Merker in leben.mjs gibt es im Spiel', () => {
  const src = read('src/gen/game.json');
  for (const [, f] of read('src/render/leben.mjs').matchAll(/flag\('([^']+)'\)/g)) assert.ok(src.includes(`"${f}"`), f);
});

test('Puppen: Winkel gehören zu Teilen, die es gibt, und bleiben klein', () => {
  const parts = JSON.parse(read('public/art/puppen.json'));
  for (const who of Object.keys(parts)) {
    const names = parts[who].map(p => p.name);
    let blinks = 0, open = 0;
    for (let i = 0; i < 1000; i++) {
      const p = pose(who, i * .02, { talking: i % 2 === 0, speaking: i > 500, walking: i % 5 === 0, phase: i * .2 });
      for (const k of [...Object.keys(p.rot), ...Object.keys(p.dy)]) assert.ok(k === 'all' || names.includes(k), `${who}.${k}`);
      for (const r of Object.values(p.rot)) assert.ok(Math.abs(r) < .7, `${who}: ${r}`);
      blinks += p.blink; open += p.mouth > 0;
    }
    assert.ok(blinks > 10 && blinks < 120, `${who} blinzelt ${blinks} von 1000`);
    assert.equal(open, 500);
  }
  for (const a of Object.values(ARM)) assert.equal(pose('mika', 1, { arm: a }).rot.armR, a);
});

test('Titel, Nacht und jedes Ende haben ein Bild ohne Schrift', () => {
  const ends = [...new Set([...read('src/gen/game.json').matchAll(/"ende_([a-z]+)"/g)].map(m => m[1]))];
  assert.equal(ends.length, 4);
  for (const n of ['bild-titel', 'bild-nacht', ...ends.map(e => `bild-ende-${e}`)]) { assert.ok(!read(`public/art/${n}.svg`).includes('<text'), n); assert.ok(LIFE[n], n); }
});
