# Betrieb

Stand: 28.12.2026, Version 0.11.0. Dieses Dokument beschreibt Zusammenbau, Hosting, Offline-Betrieb und Diagnose. Deploy und jede Änderung an Cloudflare nur auf ausdrückliche Anweisung des Inhabers.

## 1. Überblick

| Teil | Ort | Aufgabe |
| --- | --- | --- |
| Worker `gewaechshaus-7` | `src/worker-entry.mjs` (Einstieg), `src/worker.mjs`, `wrangler.toml` | liefert `dist/` aus (Assets) und leitet die Diagnose an `handleDiag()` aus dem Kern weiter |
| Statische Dateien | `dist/` aus `tools/assemble.mjs` | `public/` als Wurzel, `src/` unter `/src`, Teile des Kerns unter `/vendor/truegames-core` |
| Service Worker | `public/sw.js` | Offline-Betrieb, Cache `gw7-v<Version>` |
| Diagnose | Kern `truegames-core` v0.14.0 | `createDiag()` im Browser, Collector `truegames-diag` |

Das Spiel selbst braucht keinen Server. Es gibt keine Datenbank, keine Durable Objects und keine Anmeldung.

## 2. Zusammenbau

```
npm install                 # Kern über den Tag v0.8.0 (package.json)
npm run build               # Grafik, Skript, Löser, Rätselgraph
node tools/assemble.mjs     # dist/ für Cloudflare
npm run e2e:pwa             # dist/ hinter dem echten Worker testen: CSP, offline, Diagnose
```

`tools/assemble.mjs` bündelt nichts. Es kopiert die Dateien und schreibt die Liste aller Dateien in `dist/sw.js`. Aus dem Kern kopiert es nur `client/diag.js` und die nötigen Teile aus `shared/`.

## 3. Cloudflare

| Punkt | Festlegung |
| --- | --- |
| Name | `gewaechshaus-7`, Adresse `gewaechshaus-7.byoernn.workers.dev` |
| Plan | Free |
| Assets | `dist/`, Binding `ASSETS`, der Worker läuft nur für `/api/*` |
| Service Binding | `DIAG` → `truegames-diag`, Einstiegspunkt `DiagService` |
| Secret | `TG_SALT` (Salz für den Hash der IP-Adresse). Steht nie im Repo |
| Header | `public/_headers`: Content-Security-Policy nur mit `'self'`, dazu `data:` und `blob:` für Bilder (übersetzte Schilder) |

Deploy über Cloudflare Workers Builds, wie bei Käsekästchen: Jeder Push auf `main` baut und deployt mit `npx wrangler deploy`. Der Build-Befehl in `wrangler.toml` ruft `tools/assemble.mjs` auf. Erster Deploy: 22.12.2026, Version 0.8.0.

Ein direkter `wrangler deploy` aus einer Cloud-Session scheitert beim Hochladen der Dateien (401), weil der Proxy den Upload-Schlüssel ersetzt. Deshalb läuft der Deploy nur über Workers Builds.

`truegames-diag` kennt die Spiel-ID `gewaechshaus-7` seit dem 22.12.2026. Das Secret `TG_SALT` ist gesetzt (Zufallswert, nur in Cloudflare).

## 4. API

| Route | Antwort |
| --- | --- |
| `GET /api/v1/health` | `{ ok, game, version }` |
| `POST /api/v1/diag` | OTLP/HTTP JSON bis 64 KB → `DIAG.ingest` → `{ run, accepted, rejected }`. Ohne Binding `404 diag_disabled`; das Spiel bietet dann nur die Datei an |

Die Route ist `handleDiag()` aus `truegames-core/server` (Vertrag: `truegames-core/docs/diagnose.md`, Kapitel 6.1). Der Worker setzt `service` selbst. Die IP-Adresse verlässt den Worker nur als Hash mit täglich neuem Salz.

## 5. Offline-Betrieb

- Der Service Worker legt bei der Installation alle Dateien aus `dist/` in den Cache (rund 170 Dateien, unter 2 MB).
- Danach gilt Cache-first für alle eigenen Dateien. `/api/` geht nie über den Cache.
- Der Service Worker übernimmt eine Version nur, wenn jede Datei zu ihrem Fingerabdruck passt (gekürzte SHA-256-Prüfsumme, `HASHES` in `dist/sw.js`, geschrieben von `tools/assemble.mjs`). Kurz nach einem Deploy liefert Cloudflare einzelne Dateien noch in der alten Fassung. Dann bleibt die bisherige Version. Regel: `truegames-core/docs/versionen.md`.
- Eine neue Version hat einen neuen Cache-Namen. Beim Aktivieren löscht der Service Worker alte Caches.
- Im Entwicklungsserver bleibt die Liste leer. Dann greift der Service Worker nicht ein.
- `?nosw` in der Adresse schaltet die Registrierung ab (zur Fehlersuche).

## 6. Diagnose

- Schalter „Diagnose“ auf der Info-Seite, zusätzlich `?diag=1` mit einer Rückfrage.
- Solange sie läuft, zeigt das Spiel oben ein Band mit Lauf-ID, „Datei speichern“ und „Beenden“.
- Das Spiel übergibt an `diag.log()` keine Spielinhalte und keine Spielstände.
- In der TrueGames-App (ab 0.5.0) gibt `createDiag()` die Einträge über `window.TrueGames` an die App. „Datei speichern“ meldet dann, dass die App die Einträge hat.
- Datenschutztext: Info-Seite (`ui.diag.privacy`), wörtlich aus `truegames-core/docs/diagnose.md`, Kapitel 10.
- Auswertung durch eine Cloud-Session: Workers Logs von `truegames-diag`, Filter nach der Lauf-ID.

## 7. Dateien

- Die Zurück-Taste schließt die offene Tafel über `createNavigation()` aus `truegames-core/client/navigation.js` (Kern, E28). Test: `npm run e2e:pwa`.
- Export und Import der Spielstände nutzen `saveFile` und `openFile` aus `truegames-core/client/files.js` (Kern, E23).
- Im Browser speichert `saveFile` per Download. In der TrueGames-App (ab 0.7.0, `window.TrueGames.apiVersion >= 2`) übergibt es die Datei an die App. Grenze: 5 MB.

## 8. Versionen

Schema aus `truegames-core/docs/versionen.md`: `version.txt`, `CHANGELOG.md`, `src/version.mjs`, Cache-Name in `public/sw.js`, `package.json`. `npm run release:check` prüft alles. Ein Push mit neuer Version in `version.txt` legt per Action Tag und Release an.
