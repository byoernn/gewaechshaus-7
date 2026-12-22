# Dokumentation

Stand: 22.12.2026 · Status: Entwurf, nicht abgenommen

Bisheriger Arbeitstitel: Pflanzen-Adventure.

| Datei | Inhalt |
| --- | --- |
| [spiel.md](spiel.md) | Prämisse, Figuren, Schauplätze, Kapitel, Rätselgraph, Wachstum, Hinweise, Dialoge, Bedienung, Grafik, Aufwand, Skript, Spielstand, Fortschritt, Katalog, Tests, Meilensteine |
| [architektur.md](architektur.md) | Architektur nach arc42 |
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
- Altersfreigabe: USK 6.
- Spielfigur: fest Mika Lorbeer.
- Musik und Klänge: aus CC0-Sammlungen, Quellen in `docs/lizenzen.md`.
- Katalog: neue Kategorie `abenteuer`.
- Ablage: eigenes Repo `gewaechshaus-7`, privat.

## Offene Punkte

- [ ] Name: DPMA, EUIPO und Play Store auf „Gewächshaus 7“ und „Greenhouse 7“ prüfen (Inhaber).
- [ ] Figuren: Passen Gernot, Sporn, Ottokar, Frau Pfiff und Kalle in Eigenart und Namen? Prüfung gegen bekannte Adventures vor M3.
- [ ] Kategorie `abenteuer` in `truegames-catalog/catalog.meta.json` eintragen (vor dem Katalog-Eintrag, auf Anweisung des Inhabers).
- [ ] Vorschläge bestätigen: Enden und Pflanzen (`spiel.md` 4 und 5), Rankenskript (`spiel.md` 10), Entscheidungen P1 bis P6 (`architektur.md` 9).
- [ ] Design abnehmen (M0).
