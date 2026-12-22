// Übersetzt alle .rk-Dateien in script/ nach src/gen/game.json und src/gen/de.json.
// Aufruf: node tools/rk/build.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compile } from './compile.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));

export function readScripts(dir = path.join(root, 'script')) {
  const files = {};
  const walk = d => {
    for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.rk')) files[path.relative(root, p)] = fs.readFileSync(p, 'utf8');
    }
  };
  walk(dir);
  return files;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { game, texts, errors } = compile(readScripts());
  if (errors.length) {
    console.error(errors.join('\n'));
    console.error(`${errors.length} Fehler im Rankenskript`);
    process.exit(1);
  }
  if (!process.argv.includes('--check')) {
    const out = path.join(root, 'src/gen');
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, 'game.json'), JSON.stringify(game));
    fs.writeFileSync(path.join(out, 'de.json'), JSON.stringify(texts, null, 1));
  }
  console.log(`Rankenskript: ${Object.keys(game.scenes).length} Szenen, ${Object.keys(game.items).length} Gegenstände, ${Object.keys(game.dialogs).length} Dialoge, ${Object.keys(texts).length} Texte`);
}
