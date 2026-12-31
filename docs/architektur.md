# Gewächshaus 7 – Architektur

Stand: 22.12.2026 · Status: abgenommen (M0) am 22.12.2026 · Gliederung: arc42 · Schreibregeln: [schreibregeln.md](schreibregeln.md)

Gewächshaus 7 ist ein Einzelspieler-Spiel ohne Server. Es nutzt den TrueGames CoreService nicht. Spielinhalt, Bedienung und Formate stehen in [spiel.md](spiel.md).

## 1. Einführung und Ziele

Ein Point-and-Click-Adventure im Browser, voll offline, mit eigener Skriptsprache für Szenen, Dialoge, Rätsel und Pflanzen.

| Priorität | Ziel |
| --- | --- |
| 1 | Man hängt nie fest: Ein Löser prüft jeden Weg durch das Spiel |
| 2 | Sicher ab 13, kein Tracking, keine Fremd-Hosts, keine Käufe |
| 3 | Gute Touch-Bedienung im Querformat, auch in der Android-WebView |
| 4 | Läuft offline als PWA, Spielstand nur auf dem Gerät |
| 5 | Deutsch und Englisch ab Version 1 |

Beteiligte: der Inhaber (Entscheidungen, Freigaben, Abnahme der Grafik), Claude (Design, Code, Textentwürfe, Grafik als SVG), Spieltester.

## 2. Randbedingungen

- Web-Spiel ohne Werbung, ohne Käufe, ohne Tracking. Alle Dateien kommen vom eigenen Host, auch Schriften.
- Unabhängig von der TrueGames-App. Das Spiel läuft auch im normalen Browser.
- Kein Online-Teil, kein Konto, keine Cookies.
- Hosting wie im Vorbild `wichtel-app`: Cloudflare Workers mit statischen Assets, Free-Plan. Der Worker liefert nur Dateien aus.
- Repo `byoernn/gewaechshaus-7`, privat angelegt am 22.12.2026. Der Inhaber schaltet es öffentlich.
- Spielbare Texte stehen nie im Code, sondern in `de.json` und `en.json`.
- Doku nach arc42 auf Deutsch nach `truegames-core/docs/schreibregeln.md`.

## 3. Kontextabgrenzung

| Nachbar | Schnittstelle |
| --- | --- |
| Browser, Android-WebView | Laufzeit, `localStorage`, Service Worker |
| TrueGames-App | Zeigt das Spiel in der WebView, liest `truegames.progress` |
| `truegames-catalog` | Katalog-Eintrag, Format `truegames.progress` v1, `tools/check-progress.mjs` |
| Cloudflare Workers | Auslieferung der statischen Dateien |

Nicht Teil des Systems: Server-Logik, Anmeldung, `truegames-core`, `truegames-id`.

## 4. Lösungsstrategie

- **Inhalt als Daten:** Alle Szenen, Dialoge, Rätsel und Pflanzen stehen im Rankenskript. Die Engine kennt keine einzelne Szene.
- **Übersetzen beim Bau:** Ein Node-Werkzeug übersetzt die `.rk`-Dateien in ein kompaktes JSON (`game.json`) und zieht die Texte in `de.json`. Der Browser parst kein Skript.
- **Reiner Interpreter:** `step(state, action)` liefert neuen Zustand und Ereignisse. Er hat keinen Zugriff auf Grafik, Zeit oder Zufall. Derselbe Interpreter läuft im Browser, im Löser und in den Tests.
- **Löser als Wächter:** Eine Breitensuche über abstrakte Zustände prüft Lösbarkeit, Sackgassen, Ausweichwege und Enden vor jedem Bau.
- **Darstellung getrennt:** Der Renderer zeichnet nur, was der Zustand sagt, und spielt Ereignisse als Animation ab.
- **Grafik als SVG:** Szenen werden als SVG gezeichnet. Beim Laden einer Szene rastert das Spiel jede Ebene einmal in ein Bild passender Größe. Danach zeichnet Canvas 2D nur noch Bilder und Figurenteile.

## 5. Bausteinsicht

| Baustein | Ordner | Aufgabe | Stand M8 |
| --- | --- | --- | --- |
| Skript | `script/` | `.rk`-Dateien, eine pro Szene oder Dialog, nach Kapiteln geordnet | `script/prolog/`, `script/station/` (Hof), `script/kapitel1/` bis `script/kapitel4/` |
| Übersetzer | `tools/rk/` | Parser, Prüfungen, Ausgabe `game.json` und `de.json`, Vergabe fehlender Text-IDs | Syntax in [rankenskript.md](rankenskript.md); erzeugt `src/gen/`; `ids.mjs` vergibt Text-IDs |
| Löser | `tools/solve/` | Breitensuche über Zustände, Berichte zu Sackgassen, Ausweichwegen, Enden | Lösbarkeit, Sackgassen, Ausweichweg ohne Wachstum, Ziele, Hinweise, Texte ohne Auftritt; erkennt Textschalter; schneidet an Kapitelgrenzen (P24); Szenengruppen, Dialogschritte und Nebensachen ohne Wirkung (P27) |
| Graph | `tools/graph/` | Zeichnet den Rätselgraphen als Mermaid aus `game.json` | aus den Zuständen des Lösers, Ausgabe `docs/graph.md` |
| Interpreter | `src/engine/` | `step(state, action)`, Bedingungen, Wachstum, Ziele, Hinweise | vorhanden, dazu Kapitel, Zeitlampe (`grow`), Ausgraben, Pflanzenbuch |
| Darstellung | `src/render/` | Canvas 2D, Szenenebenen, Gliederpuppen, Wachstums-Morph, Partikel | Szenen, Ebenen (auch vor Mika), Gliederpuppe, Hotspot-Anzeige, Ansicht der Lauffläche. `figuren.mjs` bewegt die Puppen, `leben.mjs` die Details je Szene und Papierbild. Beides folgt nur aus der Zeit, ohne Zustand |
| Eingabe | `src/input/` | Pointer Events, Tippen, langes Drücken, Ziehen, Tastatur | Tippen, Doppeltippen, langes Drücken, Rechtsklick, Leertaste; Ziehen in `src/main.mjs` |
| Wegfindung | `src/walk/` | Laufflächen als Polygone, kürzester Weg (A* auf Sichtgraph) | kürzester Weg (Dijkstra) auf dem Sichtgraphen der inneren Ecken |
| Oberfläche | `src/ui/`, `src/main.mjs` | Textfeld, Auswahlknöpfe, Inventarleiste, Menü, Notizzettel, Pflanzenbuch, Protokoll, Rückblick | einklappbare Leiste, Entwickleransicht (`?dev`, `src/ui/dev.mjs`), Pflanzenbuch, Protokoll, Titelkarte je Kapitel, Schalter für Ton, Einstellungen (Sprache, Textgröße, Textgeschwindigkeit, Aktion bestätigen), Ansage für Screenreader (`#live`) |
| Ton | `src/audio/` | Web Audio: Musikschleifen, Klänge, Silbenlaute | Silbenlaute, Klänge und Musik, im Browser erzeugt (P25, P29); `music.mjs` mit Stimmung je Szene |
| Speicher | `src/save/` | Speicherplätze, Migration, Export und Import, `truegames.progress` | Migration (`migrate.mjs`), Meta (`meta.mjs`), `truegames.progress` v1 (`progress.mjs`) |
| Texte | `src/i18n/` | `de.json` (erzeugt), `en.json` (übersetzt), `ui.de.json` (Oberfläche) | Deutsch und Englisch; `ui.en.json`, Schildtexte `sign.*` (P31) |
| Grafik | `tools/art/` | Bibliothek Herbarium und alle Zeichnungen als Code; erzeugt `public/art/` | vorhanden |
| Stilproben | `tools/stilproben/` | Erzeugt die Probebilder in `docs/stil/` | vorhanden |
| Assets | `public/` | SVG-Szenen, Figurenteile, Musik (Opus), Schriften (WOFF2), Icons, Service Worker | Service Worker, Manifest, Icon, `_headers`; Musik im Browser (P29) |
| Worker | `src/worker.mjs`, `src/worker-entry.mjs` | Assets ausliefern, Diagnose an `handleDiag()` des Kerns weiterleiten | vorhanden (P33) |
| Entwicklungsserver | `tools/serve.mjs` | Liefert `public/` und `src/` lokal aus | vorhanden |
| Worker | `src/worker.js` | Liefert Assets aus, setzt Sicherheits-Header | fehlt (M8) |

Daten des Spielstands: siehe [spiel.md](spiel.md), Kapitel 10.

## 6. Laufzeitsicht

### Tippen auf einen Hotspot

1. Die Eingabe erkennt ein Tippen auf `cabinet` und erzeugt die Aktion `{ t: "use", spot: "cabinet" }`.
2. Das Spiel ruft sofort `step(game, state, action)` auf.
3. Der Interpreter liefert den neuen Zustand und Ereignisse. Das erste Ereignis ist `walk` zum Standpunkt, danach folgen zum Beispiel `say` und `take`.
4. Die Oberfläche spielt die Ereignisse nacheinander ab: Mika läuft, dreht sich zum Hotspot, dann erscheinen Text und Gegenstand.
5. Während Mika nur läuft, darf ein neues Tippen den Weg ändern. Bei Text und Dialog nimmt die Oberfläche erst danach neue Eingaben an.
6. Nach einem Szenenwechsel, einem erledigten Ziel und am Ende speichert das Spiel automatisch, außerdem beim Verlassen der Seite.

### Nacht zwischen 2 Kapiteln

1. Das letzte Ziel eines Kapitels löst das Ereignis `night` aus.
2. Der Interpreter prüft jede Pflanze: Wenn alle Bedingungen erfüllt sind, steigt die Stufe um 1.
3. Die Oberfläche zeigt eine kurze Nachtszene mit Funkgespräch und den gewachsenen Pflanzen.
4. Das Spiel speichert automatisch und startet das nächste Kapitel.

### Hinweis anfordern

1. Die Aktion `hint` geht an den Interpreter.
2. Der Interpreter sammelt alle offenen Ziele, deren Voraussetzungen erfüllt sind.
3. Wenn es mehrere gibt, erzeugt er eine Auswahl. Sonst nimmt er das eine Ziel.
4. Er wählt den Weg: zuerst den Pflanzenweg, wenn er offen ist, sonst den Ausweichweg.
5. Er erhöht die Hinweisstufe des Ziels und liefert den Text der neuen Stufe.

Zwei Fenster: `known` in `src/main.mjs` hält den gespeicherten Text des automatischen Stands, den dieses Fenster zuletzt gelesen oder geschrieben hat. Weicht der Speicher davon ab, hat ein anderes Fenster gespeichert. Dann schreibt dieses Fenster nicht. Es lädt den neueren Stand und sagt es. Prüfung: `npm run e2e:fenster`.

## 7. Verteilungssicht

- Worker `gewaechshaus-7` unter `gewaechshaus-7.byoernn.workers.dev` mit statischen Assets, wie `wichtel-app` und Käsekästchen.
- Ein Binding: `DIAG` zu `truegames-diag` für die freiwillige Diagnose. Keine Durable Objects, keine Datenbank.
- Der Service Worker legt beim ersten Besuch alle Dateien in den Cache (rund 170 Dateien, unter 2 MB).
- Zusammenbau mit `tools/assemble.mjs` nach `dist/`, ohne Bündeln (P32).
- Einzelheiten: [betrieb.md](betrieb.md). Deploy nur auf ausdrückliche Anweisung des Inhabers.

## 8. Querschnittliche Konzepte

- **Datenschutz:** Keine Anfragen nach außen, keine Cookies, kein Tracking. Spielstand nur im `localStorage`.
- **Ab 13 und Altersempfehlung:** Kein Chat, keine Eingabe von Namen. Der Inhalt hat die Altersempfehlung ab 6 (P12). „Ab 13“ ist die Grenze der Plattform, keine Aussage über den Inhalt.
- **Sprachen:** Deutsch ist die Quellsprache im Skript. Englisch kommt aus `en.json` und `ui.en.json`. Ohne Einstellung wählt das Spiel die Sprache des Browsers. Fehlt ein englischer Text, schlägt der Test `test/i18n.test.mjs` fehl. Schilder in der Grafik tauscht das Spiel beim Laden aus (P31).
- **Fehler:** Ein Fehler beim Zeichnen kostet nur dieses eine Bild, die Schleife läuft weiter. Bricht eine Aktion ab, zum Beispiel weil ein Bild nicht lädt, gilt wieder der Stand vor der Aktion, und das Spiel zeigt eine Meldung (`recover` in `main.mjs`). Jeden Fehler meldet das Spiel einmal über `reportError`, so sieht ihn die Diagnose.
- **Barrierefreiheit und Touch:** [spiel.md](spiel.md), Kapitel 8.
- **Sicherheit:** Content Security Policy nur mit `'self'`. Import eines Spielstands prüft das Format, bevor er gelesen wird.

## 9. Architekturentscheidungen

| Nr. | Datum | Entscheidung | Begründung | Verworfen |
| --- | --- | --- | --- | --- |
| P1 | 22.12.2026 | Eigene Skriptsprache, Übersetzen beim Bau | Löser kann alle Wege prüfen; kein Parser im Browser | ink, Yarn Spinner: beschreiben keine Szenen und Pflanzstellen |
| P2 | 22.12.2026 | Canvas 2D mit SVG als Quelle, einmal gerastert pro Szene | Scharf in jeder Auflösung, flüssig auf Handys | Reines SVG im DOM: langsam bei vielen Ebenen und Partikeln |
| P3 | 22.12.2026 | Wachstum nur in der Nacht zwischen Kapiteln, plus Zeitlampe | Einfach zu verstehen und zu prüfen | Echtzeit-Wachstum: schwer zu prüfen, verleitet zum Warten |
| P4 | 22.12.2026 | `localStorage` statt IndexedDB | Spielstand unter 20 KB, einfacher | IndexedDB: unnötig für die Datenmenge |
| P5 | 22.12.2026 | Keine Vertonung | Aufwand, zwei Sprachen | Sprachaufnahmen |
| P6 | 22.12.2026 | Kein TrueGames CoreService | Reines Einzelspieler-Spiel | – |
| P7 | 22.12.2026 | Name „Gewächshaus 7“, Repo `gewaechshaus-7`, Präfix `gw7` | Passt zu den 7 Häusern und zum Geheimnis in Haus 7; Websuche fand kein gleichnamiges Spiel | Wurzelwerk (Jam-Spiel und App), Keimzeit (Bandname), Ableger |
| P8 | 22.12.2026 | Prolog und 4 Kapitel, 4 Enden | Volle Geschichte; M1 prüft den Aufwand früh | 3 Kapitel; Episoden |
| P9 | 22.12.2026 | Claude zeichnet die Grafik als SVG-Code | Keine Lizenzfragen, Grafik als Text im Repo prüfbar | Inhaber zeichnet; Grafik im Auftrag |
| P10 | 22.12.2026 | Katalog-Eintrag erst mit der ganzen Geschichte | Kuratierung verlangt ein vollständiges Spiel | Episoden |
| P11 | 22.12.2026 | Tippen führt die Standardaktion aus; Ansehen per langem Drücken auf dem Hotspot | Ein Finger reicht für alles, kein Verbmenü | Aktionsmenü bei jedem Tippen |
| P12 | 22.12.2026 | Altersempfehlung ab 6 nach USK-Kriterien, Hinweis unter Info. Der Katalog nennt keine eigene Stufe. | Bruchlandung als gefährlichste Szene | USK 0 |
| P13 | 22.12.2026 | Spielfigur fest: Mika Lorbeer | Dialoge und Witze passen genau, weniger Grafik | Wählbare Spielfigur |
| P14 | 22.12.2026 | Musik und Klänge aus CC0-Sammlungen | Mehr Auswahl als selbst erzeugte Töne, keine Lizenzpflichten | Töne im Code erzeugen; Musik im Auftrag |
| P15 | 22.12.2026 | Neue Katalog-Kategorie `abenteuer` | Passt zum Genre | Kategorie `denken` |
| P16 | 22.12.2026 | Eigenes Repo `gewaechshaus-7`, privat | Ein Repo pro Spiel | Ablage in `truegames-core` |
| P17 | 22.12.2026 | Grafikstil Herbarium (Probe A in `docs/stil/`) | Am eigensten, passt zur Station, trägt die stille Stimmung | B Flach, C Tusche |
| P18 | 22.12.2026 | ES-Module ohne Bündler und ohne Abhängigkeiten; Node 22 für Werkzeuge und Tests (`node --test`) | Einfach zu prüfen, nichts zu aktualisieren; Bündeln erst in M8, falls nötig | Vite, esbuild |
| P19 | 22.12.2026 | Der Löser lässt Textschalter im Zustand weg | Ohne das hatte der Prolog über 200.000 Zustände, mit dem Weglassen 367 | Merker von Hand markieren |
| P20 | 22.12.2026 | Schrift Caveat (OFL) lokal; in SVG-Grafiken eingebettet | SVG als Bild darf keine fremden Dateien laden | Text als Pfade (später möglich, siehe Kapitel 11) |
| P21 | 22.12.2026 | Der Rätselgraph entsteht aus den Zuständen des Lösers, nicht aus Angaben im Skript | Graph und Spiel können nicht auseinanderlaufen | Abhängigkeiten von Hand (`after`) |
| P22 | 22.12.2026 | Hinweistexte gelten als erreichbar, wenn ihr Ziel irgendwann offen ist; andere Texte prüfen feste Zufallsläufe | Die Breitensuche fasst zweite Besuche zusammen und sieht spätere Stufen nicht | Volle Suche mit allen Textschaltern: zu viele Zustände |
| P23 | 22.12.2026 | `truegames.progress` erst schreiben, wenn das Format v1 im Katalog liegt. Erledigt: Format in `truegames-catalog` auf `main` (Commit a8fbcef); Schreiber `src/save/progress.mjs` | Die App liest den Schlüssel; ein geratenes Format kann sie stören | Vorläufiges eigenes Format |
| P24 | 22.12.2026 | Der Löser sucht ab jedem Kapitelbeginn nur von einem Zustand aus weiter. Freiwilliges Pflanzgut und die Schaufel zählen nicht zum Zustand; Pflanzen an Szenen-Pflanzstellen prüfen Zufallsläufe. | Kapitel 1 hatte sonst über 60.000 Zustände und 45 s Laufzeit, jetzt rund 4.500 und gut 1 s. Ein Kapitel nimmt nach Regel 7 nur Gegenstände und Pflanzen mit. | Volle Suche über alle Kapitel |
| P25 | 22.12.2026 | Silbenlaute und Klänge erzeugt der Browser (Web Audio), keine Audiodateien | Eigene Arbeit, keine Lizenzfragen, kein Download | CC0-Klänge aus Sammlungen |
| P26 | 22.12.2026 | Pflanzen für das nächste Kapitel haben nur 1 Stufe (`stages 1`) und wachsen in einer Nacht aus | Zwischen 2 Kapiteln liegt nur 1 Nacht. Mit 3 Stufen wäre die Wirkung erst 2 Kapitel später da. | 3 Stufen mit mehreren Nächten; Wirkung schon ab Stufe 1 |
| P27 | 22.12.2026 | Der Löser fasst zusammen: Szenen, zwischen denen Mika ohne Änderung hin und her gehen kann (Szenengruppe); jeden Dialog als einen Schritt; Dinge, die nur Texte und das Wachstum des Sämlings ändern (Batterie, Zeitlampe). Texte mit Pflanzgut und gewachsenen Pflanzen prüft eine zweite, begrenzte Suche je Kapitel. | Kapitel 2 hatte sonst über 140.000 Zustände und 45 s Laufzeit, jetzt rund 1.300 Zustände und 5 s. Die Prüfung der Texte hängt nicht mehr vom Zufall ab. | Ziele einzeln prüfen; mehr Zufallsläufe |
| P28 | 22.12.2026 | Die zweite Suche für Texte (P27) startet je Kapitel zusätzlich mit allen Nebensachen und gesetzten Textschaltern. Prüft das Skript eine Pflanze an mehreren Stellen, gibt es je Stelle eine Variante. Jede Suche endet nach 300 Zuständen. | Texte „danach“ (schon genommen) hingen sonst vom Zufall ab. Mit 1.500 Zuständen dauerte die Prüfung über 50 s, mit 300 rund 8 s. | Mehr Zufallsläufe; längere Suche |
| P29 | 22.12.2026 | Musik erzeugt der Browser (Web Audio): Flächen, Spieluhr, Ottokars Melodie, eine Stimmung je Szene | Gleiche Technik wie P25, keine Lizenzprüfung, kein Download, offline. Risiko: eintönig. Dann zurück zu CC0-Dateien. | Musik aus CC0-Sammlungen |
| P33 | 22.12.2026 | Eigener kleiner Worker statt `createGameWorker()` aus dem Kern. Die Route `/api/v1/diag` kommt als `handleDiag()` aus `truegames-core/server` (ab v0.6.1). | `createGameWorker()` braucht Durable Objects (Gate), die das Spiel nicht hat. `src/worker.mjs` bekommt `handleDiag()` übergeben; so laufen die Tests ohne `node_modules`. | `createGameWorker()` mit leeren Durable Objects |
| P32 | 22.12.2026 | `tools/assemble.mjs` kopiert nach `dist/` und schreibt die Dateiliste in den Service Worker. Kein Bündeln. | Gleiche Pfade wie im Entwicklungsserver, wie bei Käsekästchen. Der Service Worker kennt jede Datei. | Bündeln mit esbuild |
| P31 | 22.12.2026 | Schilder in der Grafik bleiben deutsch in den SVG-Dateien. In einer anderen Sprache ersetzt das Spiel beim Laden den Text der Schilder mit den Einträgen `sign.*`. | Eine Grafik für alle Sprachen, kein zweiter Bau. Ein Test findet Schilder ohne Eintrag. | Eigene SVG-Dateien je Sprache |
| P30 | 22.12.2026 | Enden als Merker `ende_*` im Skript. Die Endkarte liest sie. Ein Stand vom Beginn von Kapitel 4 liegt im Platz `kapitel4` für „Anderes Ende ansehen“. | Keine neue Anweisung im Rankenskript nötig. Ein Test prüft, dass alle 4 Enden erreichbar sind. | Eigene Anweisung `ending` |

## 10. Qualitätsanforderungen

| Szenario | Messung |
| --- | --- |
| Eine Person vergisst jede Pflanzung und kommt trotzdem ans Ende | Löser-Test „Ausweichweg“ für jedes Ziel |
| Eine Person spielt auf einem Mittelklasse-Handy | 60 Bilder pro Sekunde, Szenenwechsel unter 300 ms |
| Eine Person startet ohne Netz | Playwright-Test Offline |
| Eine Person lädt einen Spielstand einer älteren Version | Migrationstest |

Alle Tests: [spiel.md](spiel.md), Kapitel 12.

## 11. Risiken und technische Schulden

| Risiko | Gegenmaßnahme |
| --- | --- |
| Grafikaufwand sprengt den Plan | M1 misst den Aufwand an 2 Szenen; schlichter Herbarium-Stil; Gliederpuppen statt Einzelbilder |
| SVG-Grafik von Claude wirkt zu einfach oder uneinheitlich | Probe A als Vorlage; gemeinsame Bausteine (Paletten, Papiermuster, Figurenteile) in einer SVG-Bibliothek; Inhaber nimmt jede Szene ab |
| Zustandsraum zu groß für den Löser | Löser schneidet an Kapitelgrenzen; Positionen, reine Texte, freiwilliges Pflanzgut und Kalles Auswahl zählen nicht zum Zustand (P24); Szenengruppen und Dialogschritte (P27). Kapitel 3 und 4 können trotzdem mehr Zeit brauchen. |
| Humor wirkt in der Übersetzung nicht | Wortwitze je Sprache neu schreiben statt übersetzen; Spieltest auf Englisch |
| Nähe zu bekannten Adventures in Figuren oder Witzen | Prüfung jeder Figur und jedes Ortes vor M3 gegen bekannte Werke; nur eigene Namen |
| Name ist schon vergeben | Prüfung in DPMA, EUIPO und Play Store vor M0 |
| CC0-Musik passt nicht zum Ton des Spiels | Noch offen: Entscheidung des Inhabers zur Musik (docs/README.md) |
| Geschichte ist lang, Motivation sinkt | Kapitel einzeln fertigstellen und spieltesten |
| Die Schrift steckt in jeder SVG mit Text (je rund 68 KB) | M2: Text beim Bau in Pfade umwandeln oder Beschriftungen auf Canvas zeichnen |
| Inventarleiste verdeckt den unteren Rand der Szene | Leiste wird durchscheinend, wenn Mika dahinter steht, und lässt sich einklappen. Hotspots und Ausgänge nicht in die linke untere Ecke legen (in M3 an Sonnenbeet und Ausgang von Haus 1 gefunden) |

## 12. Glossar

| Begriff | Bedeutung |
| --- | --- |
| Szene | Ein Bildschirm mit Hintergrund, Lauffläche und Hotspots |
| Schauplatz | Ein Ort der Geschichte; hat eine oder mehrere Szenen |
| Hotspot | Stelle in einer Szene, mit der man etwas machen kann |
| Hotspot-Anzeige | Alle Hotspots leuchten auf, solange man lange drückt |
| Diagnose | Freiwilliges Erfassen technischer Einträge zur Fehlersuche, aus dem Kern (`truegames-core/docs/diagnose.md`) |
| Lauf-ID | Zufällige Kennung eines Diagnoselaufs, 10 Zeichen; steht im Band oben |
| Offline-Speicher | Cache des Service Workers mit allen Dateien aus `dist/` |
| Schildtext | Wort auf einem Schild in der Grafik, zum Beispiel „Funk“. Hat einen Eintrag `sign.*` in den Sprachkatalogen |
| Aktion bestätigen | Einstellung: Tippen wählt eine Stelle, erst der Haken führt die Aktion aus |
| Lauffläche | Polygon, auf dem die Spielfigur laufen kann |
| Inventarleiste | Leiste mit den Gegenständen, die Mika trägt |
| Gegenstand | Ding im Inventar oder in der Szene |
| Kombinieren | Einen Gegenstand auf einen anderen ziehen |
| Merker | Name, der gesetzt sein kann oder nicht; speichert Fortschritt und Entscheidungen |
| Ziel | Etwas, das Mika in einem Kapitel erreichen will; Grundlage für Hinweise |
| Rätsel | Ein Ziel mit mindestens einem Lösungsweg |
| Lösungsweg | Folge von Aktionen, die ein Ziel erledigt |
| Ausweichweg | Lösungsweg ohne gewachsene Pflanze |
| Kapitel | Ein Tag auf der Station |
| Nacht | Zeitsprung zwischen 2 Kapiteln; Pflanzen wachsen |
| Pflanzgut | Samen, Ableger, Sporen oder Knolle |
| Pflanzstelle | Ort, an dem man Pflanzgut einsetzt |
| Bedingung | Licht, Wasser oder Wärme an einer Pflanzstelle |
| Stufe | Wachstumsstand einer Pflanze, 0 bis 3 |
| Zeitlampe | Gerät, das eine Pflanze innerhalb eines Kapitels um 1 Stufe wachsen lässt |
| Hinweis | Text von Kalle zu einem Ziel, in 4 Stufen |
| Ende | Abschluss der Geschichte, abhängig von Entscheidungen und Merkern |
| Rankenskript | Eigene Skriptsprache des Spiels, Dateien `.rk` |
| Übersetzer | Werkzeug, das Rankenskript in `game.json` und `de.json` umwandelt |
| Interpreter | Funktion `step(state, action)`, die das Spiel ausführt |
| Löser | Werkzeug, das alle Wege durch das Spiel sucht |
| Gliederpuppe | Figur aus Papierteilen, die Code bewegt |
| Speicherplatz | Ein Spielstand; es gibt 3 von Hand und 1 automatischen |
| Sicherung (Spielstand) | Kopie des automatischen Spielstands. Entsteht vor einem neuen Spiel und vor einem Import, steht unter „Laden“ |
| Geisterklick | Klick, den der Browser nach einer Touch-Geste nachreicht und der ein inzwischen geöffnetes Element trifft. `guardGhostClicks()` verwirft ihn |
| Ebene | Bild über dem Hintergrund einer Szene, das nur bei einer Bedingung erscheint, zum Beispiel die offene Kiste |
| Standpunkt | Punkt in der Lauffläche, zu dem Mika vor einer Aktion an einem Hotspot geht |
| Eingang | Benannter Punkt einer Szene, an dem Mika nach einem Szenenwechsel steht |
| Textschalter | Merker, der nur ändert, welcher Text kommt, aber nicht, was man tun kann; der Löser lässt ihn weg |
| Ersatzzeile | Allgemeine Antwort, wenn eine Aktion nichts bewirkt, zum Beispiel „Das klappt so nicht.“ |
| Entwickleransicht | Tafel mit `?dev` in der Adresse: Szene springen, Merker und Gegenstände setzen, Lauffläche zeigen |
| Rätselgraph | Bild der Ziele und ihrer Reihenfolge, erzeugt in `docs/graph.md` |
| Kapitelgrenze | Übergang zum nächsten Kapitel mit `chapter N`. Danach zählen nur Gegenstände und Pflanzen aus dem alten Kapitel. |
| Szenengruppe | Szenen, zwischen denen Mika hin und her gehen kann, ohne dass sich etwas ändert. Der Löser rechnet sie als einen Zustand (P27). |
| Dialogschritt | Der ganze Weg durch einen Dialog, vom Start bis zum Ende. Der Löser rechnet ihn als einen Schritt (P27). |
| Pflanzenbuch | Ansicht im Menü mit allen Pflanzen, deren Pflanzgut Mika gefunden hat |
| Silbenlaut | Kurzer Ton je Buchstabe im Textfeld, eigene Tonhöhe je Figur |
| Probefassung | Spielbarer Stand nach M3: Prolog und Kapitel 1 |
| Lupe | Knopf neben dem Menü, zeigt alle Hotspots der Szene mit Namen |
| Fassung (Hinweis) | Hinweistext von Kalle für einen bestimmten Stand, zum Beispiel wenn Mika den Gegenstand schon hat |
