# Dokumentation

Stand: 25.12.2026 · Status: Design abgenommen (M0), Prototyp abgenommen (M1), Werkzeuge abgenommen (M2). Probefassung mit Prolog und Kapitel 1 abgenommen (M3). Kapitel 2 abgenommen (M4). Kapitel 3 abgenommen (M5). Kapitel 4 mit 4 Enden abgenommen (M6). Englisch und Barrierefreiheit gebaut, Spieltest offen (M7). Katalogreif und seit 23.12.2026 im Katalog (M8)

Bisheriger Arbeitstitel: Pflanzen-Adventure.

| Datei | Inhalt |
| --- | --- |
| [spiel.md](spiel.md) | Prämisse, Figuren, Schauplätze, Kapitel, Rätselgraph, Wachstum, Hinweise, Dialoge, Bedienung, Grafik, Aufwand, Skript, Spielstand, Fortschritt, Katalog, Tests, Meilensteine, Abgrenzung zu bekannten Werken |
| [architektur.md](architektur.md) | Architektur nach arc42 |
| [rankenskript.md](rankenskript.md) | Referenz der Skriptsprache, Stand M2 |
| [graph.md](graph.md) | Rätselgraph, erzeugt mit `npm run graph` |
| [spieltest.md](spieltest.md) | Ablauf und Fragen für den ersten Spieltest |
| [lizenzen.md](lizenzen.md) | Lizenzen aller Fremddateien (Schrift) |
| [stil/](stil/) | Stilproben A Herbarium (gewählt), B Flach, C Tusche |
| [schreibregeln.md](schreibregeln.md) | Verweis auf die Schreibregeln in `truegames-core` |

## Namensprüfung (Stand 22.12.2026, nur Websuche, keine Markenregister)

| Name | Ergebnis | Einschätzung |
| --- | --- | --- |
| Wurzelwerk | Browser-Prototyp „Wurzelwerk“ vom Global Game Jam 2023 auf itch.io (Wurzel-Legespiel); App „Wurzelwerk“ im App Store für Online-Kurse | Belegt, eher meiden |
| Keimzeit | Kein Spiel gefunden. Keimzeit ist der Name einer bekannten deutschen Rockband (prüfen: Marke) | Riskant wegen der Band |
| Ableger | Kein Spiel gefunden; allgemeines Wort, bedeutet auch „Spin-off“ | Frei, aber schwer auffindbar |
| Gewächshaus 7 | Kein Spiel gefunden | Frei laut Websuche; passt zu den 7 Häusern der Station |

Quellen (abgerufen 22.12.2026): [itch.io wurzelwerkteam](https://wurzelwerkteam.itch.io/wurzelwerk), [RAWG Wurzelwerk](https://rawg.io/games/wurzelwerk), [App Store Wurzelwerk](https://apps.apple.com/ae/app/wurzelwerk/id1633428263). Vor der Entscheidung muss der Inhaber DPMA, EUIPO und den Play Store prüfen.

## Entschieden am 22.12.2026

- Name: **Gewächshaus 7**. Repo `gewaechshaus-7`, Präfix `gw7`. Die Prüfung in den Markenregistern steht noch aus (offener Punkt 1).
- Ausgangslage und Kern der Geschichte: wie im Entwurf.
- Umfang: Prolog und 4 Kapitel, rund 4,5 h, 4 Enden.
- Grafik: Claude zeichnet als SVG-Code im Stil „Herbarium“. Probe A in `docs/stil/` ist die Vorlage.
- Veröffentlichung: Katalog-Eintrag erst mit der ganzen Geschichte, keine Episoden.
- Hinweise: kommen von Kalle.
- Bedienung: Tippen führt die Standardaktion aus. Ansehen per langem Drücken und Loslassen auf dem Hotspot. Alles geht mit einem Finger (`spiel.md`, Kapitel 8).
- Altersempfehlung: ab 6, eigene Einschätzung nach USK-Kriterien (keine amtliche Prüfung). Der Katalog nennt keine eigene Altersstufe; jedes Spiel nennt seine Empfehlung selbst (Katalogregel, Entscheidung des Inhabers vom 22.12.2026).
- Spielfigur: fest Mika Lorbeer.
- Musik und Klänge: aus CC0-Sammlungen, Quellen in `docs/lizenzen.md`.
- Katalog: neue Kategorie `abenteuer`, eingetragen in `truegames-catalog` am 22.12.2026. Das Spiel steht seit dem 23.12.2026 im Katalog (PR #7).
- Ablage: eigenes Repo `gewaechshaus-7`, privat.
- Figuren und Namen gegen bekannte Werke geprüft, Ergebnis und Regeln in `spiel.md`, Kapitel 14.
- M6 abgenommen am 22.12.2026: Kapitel 4, 4 Enden, Musik im Browser (P29), Leiste mit Seiten.
- M5 abgenommen am 22.12.2026: Kapitel 3, Geschichte der Mutterpflanze, P28.
- M4 abgenommen am 22.12.2026: Kapitel 2, Frau Pfiff am Erdloch, P26 (Pflanzen wachsen in einer Nacht aus), schnellerer Löser (P27).
- M3 abgenommen am 22.12.2026: Prolog und Kapitel 1, Pflanzenbuch, Klänge, `truegames.progress` v1.
- M2 abgenommen am 22.12.2026: Hinweise, Löser, Rätselgraph, Wegfindung, Spielstand, Entwickleransicht.
- M1 abgenommen: Grafik der beiden Szenen, Gliederpuppe Mika und Bedienung. Knopf „Benutzen“ in der Gegenstandsansicht und Ziehen auf Mika bestätigt (`spiel.md`, Kapitel 8).
- Bestätigt: Enden und Pflanzen (`spiel.md` 4 und 5), Rankenskript (`spiel.md` 10), Entscheidungen P1 bis P6 (`architektur.md` 9).

## Offene Punkte

- [ ] Name: DPMA, EUIPO und Play Store auf „Gewächshaus 7“ und „Greenhouse 7“ prüfen (Inhaber).
- [ ] Musik: Quelle entscheiden (Inhaber). Möglich: CC0-Schleifen aus Sammlungen wie entschieden, oder eigene Musik, die das Spiel im Browser erzeugt wie die Klänge (P25).
- [ ] Ersten Spieltest durchführen ([spieltest.md](spieltest.md)).
- [x] Englische Texte (`en.json`, `ui.en.json`, Schilder), zweite Prüfung durch einen eigenen Agenten. Offen: Lesen durch einen Menschen mit gutem Englisch.
- [x] Diagnosemodus über `truegames-core` v0.8.0 eingebunden ([betrieb.md](betrieb.md), Kapitel 6).
- [x] Kern: `truegames-diag` nimmt Einträge von `gewaechshaus-7` an (22.12.2026).
- [x] Kern: Diag-Route `handleDiag()` aus `truegames-core/server` (v0.6.1) eingebunden (P33).
- [x] Erster Deploy nach `https://gewaechshaus-7.byoernn.workers.dev/` (22.12.2026, über Workers Builds, Secret `TG_SALT` gesetzt). Live geprüft: Health, CSP, Offline-Neustart, Diagnose bis zum Collector.
- [x] Export und Import der Spielstände in der TrueGames-App: `saveFile` und `openFile` aus `truegames-core` v0.8.0 eingebunden (Version 0.8.1). In der App ab TrueGames 0.7.0; Test auf dem Gerät steht aus.
- [x] Eintrag im Katalog: `truegames-catalog`, PR #7, gemergt am 23.12.2026 auf Anweisung des Inhabers (`iapCheckedVersion` v0.8.1, `iapCheckedAt` 2026-12-22).
- [ ] Gegenstand antippen auf echtem Android und iPhone prüfen: Bleibt die Ansicht offen? Bisher nur in Chromium mit Touch getestet (0.10.0).
- [ ] Lesbarkeit auf einem echten Handy prüfen: Schrift, Sprechkasten oben, Auswahl in 2 Spalten, Rückblick. Bisher nur in Chromium gemessen (0.11.0).
- [ ] Bewegung auf einem echten Handy prüfen: Läuft alles flüssig, wird das Gerät warm? Im Container kostet ein Bild 2 bis 6 ms (0.12.0).
- [ ] Vibration auf einem echten Android-Handy prüfen, im Browser und in der TrueGames-App (0.13.0).
- [ ] Bilder im Katalog (`docs/katalog/`) zeigen noch den Stand vor 0.12.0.
- [ ] Test in der TrueGames-App (ab 0.7.0) auf Android, auch Export und Import der Spielstände.
- [ ] Markenrecherche des Inhabers zum Titel ([katalog/checkliste.md](katalog/checkliste.md)).
- [ ] Spieltest zu M7 (Englisch, Barrierefreiheit).
- [ ] Re-Check für den Katalog spätestens 90 Tage nach `iapCheckedAt` und bei jedem Release (`iapCheckedVersion` anheben).
- [ ] Laufzeit des Lösers beobachten: rund 9 s je Suche, die Tests brauchen rund 80 s.

