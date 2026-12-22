// Erzeugt alle Grafiken des Spiels nach public/art/.
// Aufruf: node tools/art/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S from './scenes.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const out = path.join(root, 'public/art');
fs.mkdirSync(path.join(out, 'items'), { recursive: true });
const write = (rel, text) => { fs.writeFileSync(path.join(out, rel), text); return text.length; };

let total = 0;
total += write('hang.svg', S.hang().svg({ title: 'Gletscherhang' }));
total += write('hang-kiste-zu.svg', S.hangKisteZu().svg({ texture: 'clip' }));
total += write('hang-kiste-offen.svg', S.hangKisteOffen().svg({ texture: 'clip' }));
total += write('tor.svg', S.tor().svg({ title: 'Pförtnerhaus' }));
total += write('tor-zu.svg', S.torZu().svg({ texture: 'clip' }));
total += write('tor-offen.svg', S.torOffen().svg({ texture: 'clip' }));

const parts = [];
for (const name of S.MIKA_ORDER) {
  const { art, vb, pivot } = S.mikaPart(name);
  total += write(`mika-${name}.svg`, art.svg({ texture: 'clip', scale: 2 }));
  parts.push({ name, file: `art/mika-${name}.svg`, x: vb[0], y: vb[1], w: vb[2], h: vb[3], pivot });
}
write('mika.json', JSON.stringify({ height: 390, parts }, null, 1));

for (const [name, fn] of Object.entries(S.ICONS)) total += write(`items/${name}.svg`, fn().svg({ texture: 'clip', scale: 1 }));
console.log(`Grafik: ${Math.round(total / 1024)} KB in public/art`);
