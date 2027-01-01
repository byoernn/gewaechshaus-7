# Änderungen

## 0.14.3 – 01.01.2027

- Behoben: Am Tor hängen die Nummern 1, 2, 3 und 7 jetzt an den Gewächshäusern statt vor dem Zaun und im Durchgang.

## 0.14.2 – 31.12.2026

- Behoben: Schilder im Hof, am Hang und am Tor standen doppelt da, das der Zisterne lag auf einem leeren Schild. Auf Englisch steht die Übersetzung jetzt auf dem gemalten Schild.

## 0.14.1 – 31.12.2026

- Behoben: Mit zwei offenen Fenstern konnte ein altes Fenster das laufende Spiel mit seinem älteren Stand überschreiben. Jetzt übernimmt das Fenster den neueren Stand und sagt es.

## 0.14.0 – 31.12.2026

- Gemalte Schauplätze von der Bruchlandung bis zum letzten Gewächshaus, neue Posen für Mika und Gernot sowie eine neue Titelillustration.

## 0.13.0 – 28.12.2026

- Stationskarte: Sobald die Seilbahn frei ist, bringt ein Tipp auf die Karte Mika an jeden schon besuchten Ort, zu dem ein offener Weg führt.
- „Alles exportieren“ schreibt alle Spielstände, Erfolge und Enden in eine Datei. Beim Import fragt das Spiel nach, sichert das laufende Spiel und behält alle Erfolge. Alte Dateien mit einem einzelnen Spielstand gehen weiter.
- Erfolge stehen im Menü und melden sich im Spiel.
- Der Erfolg für das Pflanzenbuch war nie erreichbar. Jetzt zählt jede Pflanze, die einmal gewachsen ist.
- Vibration beim Nehmen, Pflanzen, Lösen und langen Drücken, abschaltbar in den Einstellungen. iPhones bieten das im Browser nicht an, dort fehlt der Schalter.
- Ein Fehler hält das Spiel nicht mehr an. Lädt ein Bild nicht, bleibt Mika am alten Ort, und ein neuer Versuch ist möglich.
- Nach dem Drehen des Handys lädt die laufende Szene in passender Schärfe nach.
- Neuer Test im Browser: `npm run e2e:komfort`.

## 0.12.0 – 28.12.2026

- Figuren leben: Mika, Gernot und Frau Pfiff atmen, blinzeln und sprechen sichtbar. Mika greift, hält am Funk das Gerät ans Ohr und trägt Ottokar beim Gespräch in der Hand. Gernot fegt.
- Szenen leben: In jeder Szene bewegt sich etwas, zum Beispiel Wolken, Schnee, Rauch, Wasser, Blätter, die Welle am Funkgerät oder eine Eidechse.
- Haus 4, Haus 5 und Haus 7 sind eingerichtet: Leitungen, Regale, Töpfe, Ranken, Pfützen und Schatten.
- Titel, Nacht und die 4 Enden sind Papierbilder. Auch die Kapitelkarten zeigen ein Bild. In der Nacht wachsen die Pflanzen vor den Augen.
- „Weniger Bewegung“ im Gerät hält alles an.
- Neuer Test im Browser: `npm run e2e:leben`.

## 0.11.0 – 28.12.2026

- Lesbarkeit: Auf dem Handy ist jeder Text mindestens 14 px und jeder Knopf mindestens 44 px groß. Die Einstellung „Textgröße“ gilt auch für Auswahl, Pflanzenbuch und Protokoll.
- Der Sprechkasten steht oben und verdeckt keine Figur mehr. Jede Figur hat eine eigene Farbe. Die Auswahl steht unten in 2 Spalten.
- Notizzettel im Menü: offene Ziele, dazu die erledigten des Kapitels.
- Rückblick: „Weiter“ zeigt nach mehr als 30 Minuten Pause Ort, offene Ziele und die letzten 3 Zeilen.
- Das Protokoll liegt im Spielstand und übersteht das Neuladen. Alte Spielstände laden weiter.
- Neuer Test im Browser: `npm run e2e:lesbarkeit`.

## 0.10.0 – 28.12.2026

- Rennen: Ein zweiter Tipp unterwegs lässt Mika rennen, auch auf dem Weg zu einer Aktion. Doppeltippen auf eine Tür oder einen Ausgang wechselt sofort die Szene.
- Lupe neben dem Menü: zeigt alle Stellen der Szene. Die Namen überlappen nicht mehr. Lupe und Menü sind auf dem Handy mindestens 44 px groß.
- Das Menü öffnet sich auch, während jemand spricht. Laden und „Neues Spiel“ brechen das Gespräch ab.
- Funkgerät auf Mika ziehen klappt auch, wenn sie vor einer anderen Stelle steht.
- Kalle fragt nach jedem Hinweis „Noch deutlicher?“. Seine Hinweise berücksichtigen, was Mika schon hat und was schon gewachsen ist.
- Musik und Klänge pausieren, wenn das Spiel im Hintergrund ist.
- Touch: Die Ansicht eines Gegenstands bleibt nach dem Antippen offen. Vorher schloss derselbe Fingertipp sie sofort wieder.
- „Neues Spiel“ fragt auf dem Titel und auf der Endkarte nach, wenn es einen automatischen Spielstand gibt. Der bisherige Stand bleibt als „Sicherung“ unter „Laden“.
- Import: Man wählt den Platz. Ein belegter Platz wird erst nach einer Rückfrage überschrieben.
- „Weiter“ mit einem nicht lesbaren Spielstand zeigt eine Meldung. Vorher begann ein neues Spiel und überschrieb den Stand.
- „Alle Daten löschen“ entfernt auch `truegames.progress` und die Einträge der Diagnose. Danach lädt das Spiel neu, damit das automatische Speichern nichts wieder anlegt.
- „Anderes Ende ansehen“: Das Spiel reagiert danach wieder auf Eingaben.
- Tests im Browser laufen mit echtem Touch, dazu neu `npm run e2e:daten`.

## 0.9.2 – 28.12.2026

- Fehler behoben: Direkt nach dem schnellen Ziehen eines Gegenstands oder einem Wisch über die Szene reagierte der nächste Tipp nicht, zum Beispiel auf das Menü.

## 0.9.1 – 28.12.2026

- Kern auf truegames-core 0.14.0 angehoben.

## 0.9.0 – 26.12.2026

- Zurück-Taste des Handys: Sie schließt zuerst das Menü oder den angesehenen Gegenstand. Erst in der Szene verlässt sie das Spiel.
- Sicherer aktualisieren: Das Spiel übernimmt eine neue Version nur, wenn alle Dateien zusammenpassen.
- Kern auf v0.13.0 angehoben.

## 0.8.1 – 23.12.2026

- Export und Import der Spielstände über `saveFile` und `openFile` aus truegames-core 0.8.0 (E23). In der TrueGames-App ab Version 0.7.0 geht der Export an die App statt als Download. Meldung nach dem Speichern in der App.
- Kern auf v0.8.0 angehoben.

## 0.8.0 – 22.12.2026

Erste Version mit Versionsnummer (Meilenstein M8, in Arbeit). Enthält alles aus M0 bis M7:

- Die ganze Geschichte: Prolog und 4 Kapitel, 4 Enden mit „Anderes Ende ansehen“.
- Pflanzen als Rätselwerkzeug, jedes Ziel mit Pflanzenweg und Ausweichweg, Hinweise von Kalle.
- Deutsch und Englisch, Schilder in der Grafik übersetzt.
- Einstellungen: Sprache, Textgröße, Textgeschwindigkeit, Aktion bestätigen; Ansagen für Screenreader.
- Musik und Klänge im Browser erzeugt.
- Neu in M8: Offline-Betrieb als PWA (Service Worker), Worker für Cloudflare, freiwillige Diagnose über truegames-core 0.6.1.
