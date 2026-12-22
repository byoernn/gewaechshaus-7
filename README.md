# Gewächshaus 7

Ein Point-and-Click-Adventure mit Geschichte, Dialogen und Humor, in dem Pflanzen das wichtigste Werkzeug sind. Was Mika heute pflanzt, ist nach der Nacht gewachsen und löst am nächsten Tag ein Rätsel. Schauplatz ist eine verlassene Gewächshaus-Station in den Bergen. Ein Funkgerät ist der einzige Kontakt nach draußen.

Web-Spiel im Querformat, voll offline (PWA), ohne Werbung, ohne Käufe, ohne Tracking. Deutsch und Englisch. Version: siehe `version.txt`.

Status: Design abgenommen (M0). Prototyp abgenommen (M1). Werkzeuge abgenommen (M2). Probefassung mit Prolog und Kapitel 1 abgenommen (M3). Kapitel 2 abgenommen (M4). Kapitel 3 abgenommen (M5). Kapitel 4 mit 4 Enden abgenommen (M6). Englisch und Barrierefreiheit gebaut (M7, Spieltest offen). Live: https://gewaechshaus-7.byoernn.workers.dev/ (M8: offen sind Test in der App und Eintrag im Katalog).

## Prototyp starten

Voraussetzung: Node 22. Einzige Abhängigkeit ist der Kern `truegames-core` (für die Diagnose): `npm install`.

```
npm run dev        # Grafik und Skript bauen, Server auf http://127.0.0.1:8077/
npm test           # Übersetzer, Engine, Löser, Spielstand, Grafik, Lizenzen
npm run e2e        # Prolog im Browser durchspielen (Playwright mit Chromium nötig)
npm run solve      # Löser: Sackgassen, Ausweichweg, Ziele, Hinweise, Texte
npm run graph      # Rätselgraph nach docs/graph.md
node tools/rk/ids.mjs        # fehlende Text-IDs vergeben
npm run e2e:pwa    # dist/ zusammenbauen, offline und Diagnose prüfen
npm run release:check        # Versionsschema und Tests
```

Entwickleransicht: `http://127.0.0.1:8077/?dev`

- Doku: [docs/README.md](docs/README.md)
- Spielbeschreibung: [docs/spiel.md](docs/spiel.md)
- Architektur: [docs/architektur.md](docs/architektur.md)
- Betrieb: [docs/betrieb.md](docs/betrieb.md)
