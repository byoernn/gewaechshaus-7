# Gewächshaus 7

Ein Point-and-Click-Adventure mit Geschichte, Dialogen und Humor, in dem Pflanzen das wichtigste Werkzeug sind. Was Mika heute pflanzt, ist nach der Nacht gewachsen und löst am nächsten Tag ein Rätsel. Schauplatz ist eine verlassene Gewächshaus-Station in den Bergen. Ein Funkgerät ist der einzige Kontakt nach draußen.

Web-Spiel im Querformat, voll offline, ohne Werbung, ohne Käufe, ohne Tracking, ohne Server. Deutsch und Englisch.

Status: Design abgenommen (M0). Prototyp abgenommen (M1). Werkzeuge abgenommen (M2). Probefassung mit Prolog und Kapitel 1 abgenommen (M3). Kapitel 2 abgenommen (M4). Kapitel 3 abgenommen (M5). Kapitel 4 mit 4 Enden abgenommen (M6). M7 in Arbeit: Englisch und Einstellungen für Barrierefreiheit gebaut.

## Prototyp starten

Voraussetzung: Node 22. Es gibt keine Abhängigkeiten.

```
npm run dev        # Grafik und Skript bauen, Server auf http://127.0.0.1:8077/
npm test           # Übersetzer, Engine, Löser, Spielstand, Grafik, Lizenzen
npm run e2e        # Prolog im Browser durchspielen (Playwright mit Chromium nötig)
npm run solve      # Löser: Sackgassen, Ausweichweg, Ziele, Hinweise, Texte
npm run graph      # Rätselgraph nach docs/graph.md
node tools/rk/ids.mjs        # fehlende Text-IDs vergeben
```

Entwickleransicht: `http://127.0.0.1:8077/?dev`

- Doku: [docs/README.md](docs/README.md)
- Spielbeschreibung: [docs/spiel.md](docs/spiel.md)
- Architektur: [docs/architektur.md](docs/architektur.md)
