// Vergibt fehlende Text-IDs in .rk-Dateien: Textzeilen, Auswahlen und Hinweise ohne #id
// bekommen „#DATEINAME.N“ mit der nächsten freien Nummer.
// Aufruf: node tools/rk/ids.mjs        (ändert die Dateien unter script/)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SPEAKERS } from './compile.mjs';
import { readScripts } from './build.mjs';

const STR = '"(?:[^"\\\\]|\\\\.)*"';
const NEEDS_ID = [
  new RegExp(`^\\s*(?:${SPEAKERS.join('|')}) ${STR}$`),         // Textzeile
  new RegExp(`^\\s*- (?:once )?(?:if .+?: )?${STR}$`),            // Auswahl
  new RegExp(`^\\s*[1-4] ${STR}$`),                               // Hinweis
];

export function addIds(src, prefix, used) {
  let n = 1, added = 0;
  const next = () => { while (used.has(`${prefix}.${n}`)) n++; const id = `${prefix}.${n}`; used.add(id); return id; };
  const out = src.split('\n').map(line => {
    if (!NEEDS_ID.some(r => r.test(line))) return line;
    added++;
    return `${line} #${next()}`;
  });
  return { text: out.join('\n'), added };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const files = readScripts();
  const used = new Set(Object.values(files).flatMap(src => [...src.matchAll(/#([a-z0-9_.]+)\s*$/gm)].map(m => m[1])));
  let total = 0;
  for (const [rel, src] of Object.entries(files)) {
    const { text, added } = addIds(src, path.basename(rel, '.rk'), used);
    if (added) { fs.writeFileSync(path.join(root, rel), text); console.log(`${rel}: ${added} IDs vergeben`); total += added; }
  }
  console.log(`Fertig: ${total} IDs vergeben`);
}
