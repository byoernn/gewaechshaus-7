// Rätselgraph: zeichnet die Ziele und ihre Reihenfolge als Mermaid.
// Die Kanten kommen aus dem Löser: A → B, wenn B in keinem erreichbaren Zustand ohne A erledigt ist.
// Aufruf: node tools/graph/graph.mjs   → schreibt docs/graph.md
import fs from 'node:fs';
import { solve } from '../solve/solve.mjs';

export function graph(game, texts) {
  const { before } = solve(game);
  const ids = Object.keys(game.goals);
  // Transitive Reduktion: A → B nur, wenn es kein C mit A → C → B gibt
  const edges = [];
  for (const b of ids) for (const a of before[b]) if (!before[b].some(c => c !== a && before[c].includes(a))) edges.push([a, b]);
  const label = id => texts[`goal.${id}`].replace(/"/g, "'");
  const lines = ['flowchart TD', ...ids.map(id => `  ${id}["${label(id)}"]`), ...edges.map(([a, b]) => `  ${a} --> ${b}`)];
  return { mermaid: lines.join('\n'), edges };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const game = JSON.parse(fs.readFileSync(new URL('../../src/gen/game.json', import.meta.url)));
  const texts = JSON.parse(fs.readFileSync(new URL('../../src/gen/de.json', import.meta.url)));
  const { mermaid, edges } = graph(game, texts);
  const md = `# Rätselgraph (erzeugt)

Diese Datei erzeugt \`npm run graph\` aus dem Skript. Nicht von Hand ändern.

Ein Pfeil von A nach B heißt: B ist in keinem erreichbaren Zustand ohne A erledigt. Ziele ohne Pfeil zueinander kann man in beliebiger Reihenfolge lösen.

\`\`\`mermaid
${mermaid}
\`\`\`
`;
  fs.writeFileSync(new URL('../../docs/graph.md', import.meta.url), md);
  console.log(`docs/graph.md: ${Object.keys(game.goals).length} Ziele, ${edges.length} Kanten`);
}
