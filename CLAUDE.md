# Hinweise für Claude

- Antworte auf Deutsch.
- Doku nach arc42 auf Deutsch, Schreibregeln in `truegames-core/docs/schreibregeln.md`. Neue Fachbegriffe zuerst ins Glossar (`docs/architektur.md`, Kapitel 12).
- Spiel: `docs/spiel.md`. Architektur: `docs/architektur.md`. Offene Punkte: `docs/README.md`.
- Eigenes Spiel: Genre und Mechaniken dürfen bekannt sein. Figuren, Orte, Namen, Witze und Aussehen müssen eigen sein. Kein Nachbau eines bestehenden Adventures.
- Kein Server, kein Konto, kein TrueGames CoreService. Keine Fremd-Hosts, Schriften lokal. Musik und Klänge nur CC0, jede Datei in `docs/lizenzen.md`.
- Committen, pushen und Cloudflare ändern nur auf ausdrückliche Anweisung des Inhabers. Geheimnisse nie ins Repo.
- Status: Design abgenommen (M0), M1 Prototyp abgenommen, M2 Werkzeuge abgenommen, M3 (Prolog und Kapitel 1) abgenommen, M4 (Kapitel 2) abgenommen, M5 (Kapitel 3) abgenommen, M6 (Kapitel 4) abgenommen, M7 (Englisch, Barrierefreiheit) gebaut, Spieltest offen. M8 (katalogreif) abgeschlossen, im Katalog seit 23.12.2026.
- Nach jeder Änderung an `script/` oder `tools/art/`: `npm run build` (prüft auch den Löser), dann `npm test`. Erzeugte Dateien (`src/gen/`, `public/art/`) gehören ins Repo.
- Syntax des Rankenskripts: `docs/rankenskript.md`.
- Betrieb, Worker, Offline und Diagnose: `docs/betrieb.md`. Versionen nach `truegames-core/docs/versionen.md`; vor einem Release `npm run release:check`. Ein Push mit neuer `version.txt` legt Tag und Release an.
