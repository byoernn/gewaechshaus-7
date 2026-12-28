// Ende-zu-Ende-Test für M8: dist/ hinter dem echten Worker (src/worker.mjs), mit den Headern aus _headers.
// Prüft: Content-Security-Policy ohne Verstoß, Offline-Betrieb über den Service Worker, Diagnose mit Versand und Datei.
// Aufruf: npm run e2e:pwa (braucht npm install für den Kern)
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createWorker } from '../../src/worker.mjs';
// Echte Diag-Route aus dem Kern (ohne cloudflare:workers, das nur GameRoom und Gate brauchen)
import { handleDiag } from '../../node_modules/truegames-core/src/server/worker.js';
const worker = createWorker(handleDiag);

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const dist = fileURLToPath(new URL('../../dist/', import.meta.url));
if (!fs.existsSync(dist + 'sw.js')) { console.error('dist/ fehlt: erst node tools/assemble.mjs'); process.exit(1); }

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.mjs': 'text/javascript', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const headers = Object.fromEntries(fs.readFileSync(dist + '_headers', 'utf8').split('\n').filter(l => /^\s+\S+:/.test(l)).map(l => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));
const ASSETS = { fetch: async req => {
  let p = decodeURIComponent(new URL(req.url).pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = path.normalize(path.join(dist, p));
  if (!file.startsWith(dist) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return new Response('not found', { status: 404 });
  return new Response(fs.readFileSync(file), { headers: { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream', ...headers } });
} };
const sent = [];
const DIAG = { ingest: async (payload, meta) => { sent.push({ payload, meta }); return { status: 200, body: { run: payload.resourceLogs?.[0]?.resource?.attributes?.find(a => a.key === 'truegames.run')?.value?.stringValue, accepted: 1, rejected: 0 } }; } };

const server = http.createServer(async (req, res) => {
  const body = ['GET', 'HEAD'].includes(req.method) ? undefined : await new Promise(ok => { const c = []; req.on('data', d => c.push(d)); req.on('end', () => ok(Buffer.concat(c))); });
  const r = await worker.fetch(new Request(`http://127.0.0.1:8079${req.url}`, { method: req.method, headers: req.headers, body }), { ASSETS, DIAG, TG_SALT: 'test' });
  res.writeHead(r.status, Object.fromEntries(r.headers));
  res.end(Buffer.from(await r.arrayBuffer()));
});
await new Promise(ok => server.listen(8079, '127.0.0.1', ok));

function check(cond, msg) { if (!cond) throw new Error('Prüfung fehlgeschlagen: ' + msg); console.log('  ✓ ' + msg); }
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, locale: 'de-DE', acceptDownloads: true });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
try {
  await page.goto('http://127.0.0.1:8079/');
  await page.waitForSelector('#card button');
  check(true, 'Spiel lädt aus dist/ hinter dem Worker');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(async () => { const k = (await caches.keys()).find(k => k.startsWith('gw7-')); return k && (await (await caches.open(k)).keys()).length > 150; }, null, { timeout: 30000 });
  const cached = await page.evaluate(async () => { const k = (await caches.keys()).find(k => k.startsWith('gw7-')); return k ? (await (await caches.open(k)).keys()).length : 0; });
  check(cached > 150, `Service Worker hat ${cached} Dateien im Speicher`);

  await ctx.setOffline(true);
  await page.reload();
  await page.waitForSelector('#card button', { timeout: 15000 });
  await page.locator('#card button', { hasText: 'Neues Spiel' }).click();
  await page.waitForSelector('#say:not([hidden])', { timeout: 15000 });
  check(true, 'Offline: Neustart lädt, ein neues Spiel beginnt');
  await ctx.setOffline(false);

  // Sicherung exportieren und importieren über saveFile/openFile aus dem Kern (E23)
  // Dialog des Prologs zu Ende klicken: Menü und Export sind während eines Dialogs gesperrt
  for (let i = 0; i < 40 && await page.locator('#say:not([hidden])').count(); i++) { await page.locator('#say').click().catch(() => {}); await page.waitForTimeout(150); }
  // Zurück-Taste: schließt die Tafel, in der Szene ist der Verlauf leer
  const cdp = await ctx.newCDPSession(page);
  const depth = async () => { await page.waitForTimeout(300); return (await cdp.send('Page.getNavigationHistory')).currentIndex; };
  const base = await depth();
  await page.click('#menuBtn');
  check(await depth() === base + 1, 'Menü liegt im Verlauf');
  await page.goBack();
  check(await depth() === base && await page.locator('#panel').isHidden(), 'Zurück schließt das Menü');
  await page.click('#menuBtn');
  await page.locator('#panel .close').click();
  check(await depth() === base, 'Schließen-Knopf räumt den Verlauf auf');

  await page.click('#menuBtn');
  await page.locator('#panel button', { hasText: 'Daten' }).click();
  const [exp] = await Promise.all([page.waitForEvent('download'), page.locator('#panel button', { hasText: 'Alles exportieren' }).click()]);
  check(exp.suggestedFilename() === 'gewaechshaus-7-sicherung.json', 'Browser: Export als Download');
  const savePath = await exp.path();
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.locator('#panel button', { hasText: 'Datei importieren' }).click()]);
  await chooser.setFiles(savePath);
  await page.locator('#panel button', { hasText: 'Ja' }).click();
  await page.waitForSelector('#panel', { state: 'hidden' });
  await page.locator('#card button', { hasText: 'Weiter' }).click();
  await page.waitForSelector('#card', { state: 'hidden' });
  check(true, 'Browser: Import über die Dateiauswahl übernimmt die Sicherung');
  // TrueGames-App ab apiVersion 2: saveFile geht als Nachricht an die App
  await page.evaluate(() => {
    window.__sent = [];
    window.TrueGames = { apiVersion: 2, postMessage(m) {
      const msg = JSON.parse(m); window.__sent.push(msg);
      if (msg.type === 'saveFile') setTimeout(() => window.TrueGames.onmessage?.({ data: JSON.stringify({ type: 'saveFileResult', id: msg.id, ok: true }) }), 50);
    } };
  });
  await page.click('#menuBtn');
  await page.locator('#panel button', { hasText: 'Daten' }).click();
  await page.locator('#panel button', { hasText: 'Alles exportieren' }).click();
  await page.waitForFunction(() => document.body.textContent.includes('Sicherung gespeichert.'));
  const appMsg = await page.evaluate(() => window.__sent.find(m => m.type === 'saveFile'));
  check(appMsg?.mime === 'application/json' && JSON.parse(appMsg.data).slots.auto, 'App: Export geht als saveFile an die App, Meldung „gespeichert“');
  await page.evaluate(() => { delete window.TrueGames; });
  await page.keyboard.press('Escape');

  // Diagnose über ?diag=1
  await page.goto('http://127.0.0.1:8079/?diag=1');
  await page.locator('#panel button', { hasText: 'Ja' }).click();
  await page.waitForSelector('#diagBand');
  const band = await page.textContent('#diagBand');
  check(/Diagnose aktiv · [2-9A-HJ-NP-Z]{10}/.test(band), 'Band zeigt die Lauf-ID');
  await page.evaluate(() => { console.error('Testfehler https://x.example/?token=geheim'); });
  await page.waitForTimeout(11000);
  check(sent.length > 0, 'Einträge gehen an /api/v1/diag');
  const all = JSON.stringify(sent);
  check(sent.every(s => s.meta.service === 'gewaechshaus-7'), 'Worker setzt service gewaechshaus-7');
  check(!all.includes('geheim') && !all.includes('127.0.0.1'), 'keine Query, keine IP in den Einträgen');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('#diagBand button', { hasText: 'Datei speichern' }).click()]);
  check(/^truegames-diag-gewaechshaus-7-[2-9A-HJ-NP-Z]{10}\.json$/.test(dl.suggestedFilename()), `Datei ${dl.suggestedFilename()}`);
  const file = JSON.parse(fs.readFileSync(await dl.path(), 'utf8'));
  check(file.resourceLogs?.[0]?.scopeLogs?.[0]?.logRecords?.length > 0, 'Datei im OTLP-Format mit Einträgen');
  await page.locator('#diagBand button', { hasText: 'Beenden' }).click();
  check(!(await page.locator('#diagBand').count()), 'Beenden blendet das Band aus');
  check(await page.evaluate(() => localStorage.getItem('truegames.diag.v1') === null), 'Beenden löscht den Puffer');

  const csp = errors.filter(e => /Content Security Policy|Refused to/.test(e));
  check(!csp.length, 'kein Verstoß gegen die Content-Security-Policy' + (csp.length ? ': ' + csp[0] : ''));
  const rest = errors.filter(e => !e.includes('Testfehler') && !/ERR_INTERNET_DISCONNECTED|Failed to load resource/.test(e));
  check(!rest.length, 'keine Fehler in der Konsole' + (rest.length ? ': ' + rest.join(' | ') : ''));
  console.log('E2E (PWA und Diagnose): bestanden');
} catch (e) {
  console.error(e.message, errors);
  await page.screenshot({ path: fileURLToPath(new URL('./out/pwa-fehler.png', import.meta.url)) });
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
