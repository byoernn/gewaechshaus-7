# Hinweise für Claude

- Spiel: `docs/spiel.md`. Architektur: `docs/architektur.md`. Status und offene Punkte: `docs/README.md`.
- Eigenes Spiel: Genre und Mechaniken dürfen bekannt sein. Figuren, Orte, Namen, Witze und Aussehen müssen eigen sein. Kein Nachbau eines bestehenden Adventures.
- Kein Server, kein Konto, kein TrueGames CoreService. Keine Fremd-Hosts, Schriften lokal. Musik und Klänge nur CC0, jede Datei in `docs/lizenzen.md`.
- Committen, pushen und Cloudflare ändern nur auf ausdrückliche Anweisung des Inhabers. Geheimnisse nie ins Repo.
- Nach jeder Änderung an `script/` oder `tools/art/`: `npm run build` (prüft auch den Löser), dann `npm test`. Erzeugte Dateien (`src/gen/`, `public/art/`) gehören ins Repo.
- Syntax des Rankenskripts: `docs/rankenskript.md`.
- Betrieb, Worker, Offline und Diagnose: `docs/betrieb.md`. Versionen nach `truegames-core/docs/versionen.md`; vor einem Release `npm run release:check`. Ein Push mit neuer `version.txt` legt Tag und Release an.
