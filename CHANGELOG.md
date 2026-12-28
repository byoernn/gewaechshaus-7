# Änderungen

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
