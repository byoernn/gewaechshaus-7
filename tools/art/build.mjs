// Erzeugt alle Grafiken des Spiels nach public/art/.
// Aufruf: node tools/art/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S from './scenes.mjs';
import * as K from './kapitel1.mjs';
import * as K2 from './kapitel2.mjs';
import * as K3 from './kapitel3.mjs';
import * as K4 from './kapitel4.mjs';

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

// Hof und Kapitel 1: Szenen mit Titel, Ebenen (Name in Kleinbuchstaben mit Bindestrich)
const kebab = n => n.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const SCENES1 = { hof: 'Hof', haus1: 'Haus 1', haus2: 'Haus 2', funkraum: 'Funkraum' };
for (const [name, fn] of Object.entries(K)) {
  if (typeof fn !== 'function') continue;
  if (SCENES1[name]) total += write(`${name}.svg`, fn().svg({ title: SCENES1[name] }));
  else total += write(`${kebab(name)}.svg`, fn().svg({ texture: 'clip' }));
}
for (const [name, fn] of Object.entries(K.ICONS1)) total += write(`items/${name}.svg`, fn().svg({ texture: 'clip', scale: 1 }));
// Kapitel 2
const SCENES2 = { haus3: 'Haus 3', haus4: 'Haus 4', dach4: 'Dach von Haus 4', seilbahn: 'Seilbahn' };
for (const [name, fn] of Object.entries(K2)) {
  if (typeof fn !== 'function') continue;
  if (SCENES2[name]) total += write(`${name}.svg`, fn().svg({ title: SCENES2[name] }));
  else total += write(`${kebab(name)}.svg`, fn().svg({ texture: 'clip' }));
}
for (const [name, fn] of Object.entries(K2.ICONS2)) total += write(`items/${name}.svg`, fn().svg({ texture: 'clip', scale: 1 }));
// Kapitel 3
const SCENES3 = { bergstation: 'Bergstation', haus5: 'Haus 5', haus6: 'Haus 6', stollen: 'Stollen' };
for (const [name, fn] of Object.entries(K3)) {
  if (typeof fn !== 'function') continue;
  if (SCENES3[name]) total += write(`${name}.svg`, fn().svg({ title: SCENES3[name] }));
  else total += write(`${kebab(name)}.svg`, fn().svg({ texture: 'clip' }));
}
for (const [name, fn] of Object.entries(K3.ICONS3)) total += write(`items/${name}.svg`, fn().svg({ texture: 'clip', scale: 1 }));
// Kapitel 4
for (const [name, fn] of Object.entries(K4)) {
  if (typeof fn !== 'function') continue;
  if (name === 'haus7') total += write('haus7.svg', fn().svg({ title: 'Haus 7' }));
  else total += write(`${kebab(name)}.svg`, fn().svg({ texture: 'clip' }));
}
for (const [name, fn] of Object.entries(K4.ICONS4)) total += write(`items/${name}.svg`, fn().svg({ texture: 'clip', scale: 1 }));

const parts = [];
for (const name of S.MIKA_ORDER) {
  const { art, vb, pivot } = S.mikaPart(name);
  total += write(`mika-${name}.svg`, art.svg({ texture: 'clip', scale: 2 }));
  parts.push({ name, file: `art/mika-${name}.svg`, x: vb[0], y: vb[1], w: vb[2], h: vb[3], pivot });
}
write('mika.json', JSON.stringify({ height: 390, parts }, null, 1));

for (const [name, fn] of Object.entries(S.ICONS)) total += write(`items/${name}.svg`, fn().svg({ texture: 'clip', scale: 1 }));
console.log(`Grafik: ${Math.round(total / 1024)} KB in public/art`);
