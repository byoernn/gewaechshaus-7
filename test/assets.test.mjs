import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compile } from '../tools/rk/compile.mjs';
import { readScripts } from '../tools/rk/build.mjs';
import * as S from '../tools/art/scenes.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const { game } = compile(readScripts());

test('Jede Szene und Ebene hat eine Grafik, jeder Gegenstand ein Symbol', () => {
  for (const sc of Object.values(game.scenes)) {
    for (const a of [sc.art, ...sc.layers.map(l => l.art)]) assert.ok(fs.existsSync(path.join(root, 'public/art', `${a}.svg`)), a);
  }
  for (const [id, it] of Object.entries(game.items)) {
    assert.ok(fs.existsSync(path.join(root, 'public/art/items', `${it.icon}.svg`)), id);
    if (it.planter) for (let st = 0; st <= 2; st++) assert.ok(fs.existsSync(path.join(root, 'public/art/items', `${it.icon}-s${st}.svg`)), `${id} Stufe ${st}`);
  }
});

test('Grafiken laden nichts von fremden Hosts und sind gleich wie der Generator', () => {
  const dir = path.join(root, 'public/art');
  const files = fs.readdirSync(dir, { recursive: true }).filter(f => f.endsWith('.svg'));
  assert.ok(files.length > 10);
  for (const f of files) {
    const svg = fs.readFileSync(path.join(dir, f), 'utf8');
    assert.ok(!/https?:\/\/(?!www\.w3\.org\/2000\/svg)/.test(svg), `${f} enthält eine fremde Adresse`);
  }
  // Der Generator ist deterministisch: gleiche Eingabe, gleiche Datei
  assert.equal(S.hang().svg({ title: 'Gletscherhang' }), fs.readFileSync(path.join(dir, 'hang.svg'), 'utf8'), 'hang.svg ist aktuell (npm run art)');
});

test('Jede Fremddatei steht in docs/lizenzen.md, CC BY kommt nicht vor', () => {
  const doc = fs.readFileSync(path.join(root, 'docs/lizenzen.md'), 'utf8');
  for (const d of ['public/fonts', 'public/audio', 'public/vendor']) {
    const abs = path.join(root, d);
    if (!fs.existsSync(abs)) continue;
    for (const f of fs.readdirSync(abs)) assert.ok(doc.includes(`${d}/${f}`), `${d}/${f} fehlt in docs/lizenzen.md`);
  }
  const rows = doc.split('\n').filter(l => l.startsWith('| `public/'));
  for (const r of rows) assert.ok(!/CC BY/.test(r), r);
});

test('Seite lädt nichts von fremden Hosts', () => {
  for (const f of ['public/index.html', 'public/style.css']) {
    const s = fs.readFileSync(path.join(root, f), 'utf8');
    assert.ok(!/https?:\/\//.test(s), `${f} enthält eine fremde Adresse`);
  }
  for (const f of fs.readdirSync(path.join(root, 'src'), { recursive: true }).filter(f => f.endsWith('.mjs'))) {
    const s = fs.readFileSync(path.join(root, 'src', f), 'utf8');
    assert.ok(!/fetch\(['"`]https?:/.test(s) && !/from ['"]https?:/.test(s), `${f} lädt von fremdem Host`);
  }
});
