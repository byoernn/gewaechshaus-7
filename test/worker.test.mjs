// Worker (src/worker.mjs): Assets, Health und Weiterleitung an handleDiag() aus dem Kern.
// Die Prüfungen der Diag-Route selbst (415, 413, 400, 405, IP-Hash) testet truegames-core.
// Dieser Test braucht keine node_modules; npm run e2e:pwa prüft den echten Kern.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorker, SERVICE } from '../src/worker.mjs';
import { VERSION } from '../src/version.mjs';

const calls = [];
const worker = createWorker(async (request, env, opts) => { calls.push({ request, env, opts }); return new Response('diag', { status: 200 }); });

test('liefert Dateien aus ASSETS', async () => {
  const env = { ASSETS: { fetch: async r => new Response('asset:' + new URL(r.url).pathname) } };
  assert.equal(await (await worker.fetch(new Request('https://gw7.test/index.html'), env)).text(), 'asset:/index.html');
});

test('Health nennt Spiel und Version', async () => {
  const r = await worker.fetch(new Request('https://gw7.test/api/v1/health'), {});
  assert.deepEqual(await r.json(), { ok: true, game: 'gewaechshaus-7', version: VERSION });
});

test('Diagnose geht mit fester Spiel-ID an den Kern', async () => {
  const env = { DIAG: {} };
  const r = await worker.fetch(new Request('https://gw7.test/api/v1/diag', { method: 'POST', body: '{}' }), env);
  assert.equal(await r.text(), 'diag');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].env, env);
  assert.deepEqual(calls[0].opts, { service: SERVICE });
  assert.equal(SERVICE, 'gewaechshaus-7');
});

test('Fehler im Kern werden zu 500 ohne Einzelheiten', async () => {
  const w = createWorker(async () => { throw new Error('geheim'); });
  const r = await w.fetch(new Request('https://gw7.test/api/v1/diag', { method: 'POST' }), {});
  assert.equal(r.status, 500);
  assert.deepEqual(await r.json(), { error: 'server_error' });
});

test('unbekannte API-Route: 404', async () => {
  assert.equal((await worker.fetch(new Request('https://gw7.test/api/v1/games'), {})).status, 404);
});
