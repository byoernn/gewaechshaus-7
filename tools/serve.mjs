// Statischer Entwicklungsserver: / → public/, /src/ → src/. Nur lokal, keine Abhängigkeiten.
// Aufruf: node tools/serve.mjs [port]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const TYPES = { '.webp': 'image/webp', '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.mjs': 'text/javascript', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

export function start(port = 8077) {
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    // /src/ aus dem Repo, /vendor/truegames-core/ aus dem Kern (node_modules), alles andere aus public/
    const vendor = '/vendor/truegames-core/';
    const base = url.startsWith('/src/') ? root : url.startsWith(vendor) ? path.join(root, 'node_modules/truegames-core/src') : path.join(root, 'public');
    const rel = url.startsWith(vendor) ? url.slice(vendor.length - 1) : url;
    let file = path.normalize(path.join(base, rel === '/' ? 'index.html' : rel));
    if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404).end('Nicht gefunden'); return; }
      res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(data);
    });
  });
  return new Promise(ok => server.listen(port, '127.0.0.1', () => ok(server)));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = +(process.argv[2] ?? 8077);
  await start(port);
  console.log(`Gewächshaus 7 läuft auf http://127.0.0.1:${port}/`);
}
