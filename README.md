# Gewächshaus 7

Ein Point-and-Click-Adventure mit Geschichte, Dialogen und Humor, in dem Pflanzen das wichtigste Werkzeug sind. Was Mika heute pflanzt, ist nach der Nacht gewachsen und löst am nächsten Tag ein Rätsel. Schauplatz ist eine verlassene Gewächshaus-Station in den Bergen. Ein Funkgerät ist der einzige Kontakt nach draußen.

Web-Spiel im Querformat, voll offline (PWA), ohne Werbung, ohne Käufe, ohne Tracking. Deutsch und Englisch. Version: siehe `version.txt`.

Status: Design abgenommen (M0). Prototyp abgenommen (M1). Werkzeuge abgenommen (M2). Probefassung mit Prolog und Kapitel 1 abgenommen (M3). Kapitel 2 abgenommen (M4). Kapitel 3 abgenommen (M5). Kapitel 4 mit 4 Enden abgenommen (M6). Englisch und Barrierefreiheit gebaut (M7, Spieltest offen). Katalogreif und im TrueGames-Katalog (M8, 23.12.2026). Live: https://gewaechshaus-7.byoernn.workers.dev/

## Prototyp starten

Voraussetzung: Node 22. Einzige Abhängigkeit ist der Kern `truegames-core` (für die Diagnose): `npm install`.

```
npm run dev        # Grafik und Skript bauen, Server auf http://127.0.0.1:8077/
npm test           # Übersetzer, Engine, Löser, Spielstand, Grafik, Lizenzen
npm run e2e        # Ganzes Spiel im Browser mit Touch durchspielen (Playwright mit Chromium nötig)
npm run e2e:maus   # dasselbe am Desktop mit der Maus
npm run e2e:bedienung  # Rennen, Lupe, Menü, Kalle und Tonpause mit Touch prüfen
npm run e2e:lesbarkeit # Schrift, Ziele, Sprechkasten, Notizzettel und Rückblick prüfen
npm run e2e:leben      # bewegte Szenen, Figuren und Papierbilder prüfen
npm run e2e:komfort    # Stationskarte, Sicherung, Erfolge, Vibration und Fehler prüfen
npm run e2e:fenster    # zwei Fenster mit einem Spielstand prüfen
npm run e2e:daten  # Rückfragen, Sicherung, Import und Löschen mit Touch prüfen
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

## Lizenz

© 2026 byoernn. Der Code und die eigenen Inhalte stehen unter der [GNU General Public License 3.0](LICENSE). Ausgenommen sind fremde Dateien wie die Schriften: siehe [docs/lizenzen.md](docs/lizenzen.md).
