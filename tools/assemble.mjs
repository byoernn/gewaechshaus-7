// Stellt dist/ für Cloudflare zusammen (docs/betrieb.md): public/ als Wurzel, src/ unter /src,
// den Kern unter /vendor/truegames-core (nur client und shared). Gleiche Aufteilung wie der Entwicklungsserver.
// Kein Bündeln. Der Service Worker bekommt die Liste aller Dateien für den Offline-Betrieb.
import { cp, rm, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { readFileSync } from 'node:fs';
import { stamp } from './sw-hashes.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = path.join(root, 'dist');
const core = path.join(root, 'node_modules/truegames-core/src');

await rm(dist, { recursive: true, force: true });
await mkdir(dist);
await cp(path.join(root, 'public'), dist, { recursive: true });
// Laufzeit: nur Module und erzeugte Kataloge, ohne Worker und Entwicklerwerkzeuge des Servers
await cp(path.join(root, 'src'), path.join(dist, 'src'), { recursive: true, filter: f => !/worker(-entry)?\.mjs$/.test(f) });
for (const part of ['client/diag.js', 'client/files.js', 'client/navigation.js', 'shared/diag.js', 'shared/engine.js', 'shared/rng.js', 'shared/names.js']) {
  await cp(path.join(core, part), path.join(dist, 'vendor/truegames-core', part));
}

async function list(dir, base = dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...await list(p, base));
    else out.push(path.relative(base, p).split(path.sep).join('/'));
  }
  return out;
}
const skip = new Set(['sw.js', '_headers']);
const files = (await list(dist)).filter(f => !skip.has(f)).sort();
const swPath = path.join(dist, 'sw.js');
const sw = await readFile(swPath, 'utf8');
if (!sw.includes('const FILES = [];')) throw new Error('sw.js: Platzhalter "const FILES = [];" fehlt');
const filled = sw.replace('const FILES = [];', `const FILES = ['./', ${files.map(f => JSON.stringify(f)).join(', ')}];`);
// Fingerabdrücke zuletzt, wenn alle Dateien feststehen (truegames-core/docs/versionen.md)
await writeFile(swPath, stamp(filled, f => readFileSync(path.join(dist, f))));
console.log(`dist/ bereit: ${files.length} Dateien im Offline-Speicher`);
