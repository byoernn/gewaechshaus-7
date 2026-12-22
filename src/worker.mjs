// Worker von Gewächshaus 7 auf Cloudflare (docs/betrieb.md).
// Das Spiel läuft ganz im Browser. Der Worker liefert nur die statischen Dateien (ASSETS)
// und leitet die freiwillige Diagnose an truegames-diag weiter (truegames-core/docs/diagnose.md, 6.1).
//   POST /api/v1/diag    handleDiag() aus dem Kern → Service Binding DIAG → { run, accepted, rejected }
//   GET  /api/v1/health  { ok, game, version }
// Diese Datei importiert den Kern nicht, damit die Tests ohne node_modules laufen.
// Den Einstieg für Cloudflare mit handleDiag() aus truegames-core/server bildet src/worker-entry.mjs.
import { VERSION } from './version.mjs';

export const SERVICE = 'gewaechshaus-7';

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
});

export function createWorker(handleDiag) {
  return {
    async fetch(request, env) {
      const url = new URL(request.url);
      if (!url.pathname.startsWith('/api/')) {
        return env.ASSETS ? env.ASSETS.fetch(request) : new Response('not_found', { status: 404 });
      }
      try {
        // service setzt der Worker selbst: ein Client kann sich nicht als anderes Spiel ausgeben
        if (url.pathname === '/api/v1/diag') return await handleDiag(request, env, { service: SERVICE });
        if (url.pathname === '/api/v1/health') return json({ ok: true, game: SERVICE, version: VERSION });
        return json({ error: 'not_found' }, 404);
      } catch {
        return json({ error: 'server_error' }, 500);
      }
    },
  };
}
