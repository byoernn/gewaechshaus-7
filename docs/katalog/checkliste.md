# Kuratierungs-Checkliste für den Katalog

Stand: 23.12.2026, Version 0.8.1. Vorlage: `truegames-catalog/CONTRIBUTING.md`. Der Eintrag im Katalog kommt erst nach dem ersten Deploy, weil er die Adresse braucht. Entwurf des Eintrags: [gewaechshaus-7.json](gewaechshaus-7.json). Bilder: dieser Ordner, Erzeugung mit `node tools/catalog-assets.mjs`.

Zeichen: ✓ geprüft, ○ offen (Grund in der Spalte Nachweis).

## Aufnahmekriterien

| Punkt | Stand | Nachweis |
| --- | --- | --- |
| Kein Echtgeld, keine Abos, keine kaufbare Währung, keine Spenden-Wall | ✓ | Das Spiel hat keine Käufe und keine Währung |
| Spielwährung nur erspielbar | ✓ | Keine Spielwährung |
| Vollständiges Spiel, nichts gesperrt, kein Zeitlimit | ✓ | Prolog, 4 Kapitel, 4 Enden; E2E spielt bis zum Ende |
| `hasDemoOrLite: false` | ✓ | Entwurf des Eintrags |
| Keine Werbung | ✓ | `inGameAds: false` |
| Kein Analytics oder Tracking | ✓ | CSP `connect-src 'self'`; einzige Anfrage nach außen ist die freiwillige Diagnose an die eigene Origin, standardmäßig aus |
| Keine Schriften oder Skripte von Fremd-Hosts | ✓ | Schrift Caveat lokal (`public/fonts/`), CSP nur `'self'`; E2E prüft Verstöße |
| Läuft in der WebView mit Touch | ✓ / ○ | E2E in Chrome-Geräteemulation (iPhone 13 quer) bis zum Ende. Test auf einem Android-Gerät in der TrueGames-App steht aus |
| `offline: true` nur mit Service Worker | ✓ | `npm run e2e:pwa`: Neustart ohne Netz lädt und startet ein Spiel |
| `orientation` und `durationMin` stimmen | ✓ | `landscape` (Hinweis zum Drehen im Hochformat); 30 min pro Sitzung, erstes Durchspielen rund 4,5 h |
| `saveInfo` ehrlich | ✓ | 3 Plätze und automatisch im `localStorage`, Export und Import als Datei |
| `truegamesProgress: true` | ✓ | `npm run check-progress` im Katalog mit `test/e2e/out/progress.json`: gültig (8/12 Erfolge, 5 Werte) |

## Inhalt und Recht

| Punkt | Stand | Nachweis |
| --- | --- | --- |
| Altersempfehlung gesetzt (`ageRating.usk`) | ✓ | `usk: 6`, eigene Einschätzung nach USK-Kriterien |
| Hinweis im Spiel ab `usk: 6` | ✓ | Info-Seite: „Altersempfehlung: ab 6 Jahren …“ |
| Eigener Titel | ✓ | `isOwnTitle: true`; Grafik als Code (`tools/art/`), Texte und Musik eigene Arbeit |
| Keine fremden Marken | ✓ | Abgrenzung zu bekannten Werken: `docs/spiel.md`, Kapitel 14 |
| Kein HTML5-Portal mit Ad-SDK | ✓ | Eigener Worker |
| Markenrecherche zum Titel | ○ | Vorprüfung am 23.12.2026 (siehe unten). Recherche des Inhabers in DPMAregister und EUIPO steht aus |

## Prüfung dokumentieren

| Punkt | Stand | Nachweis |
| --- | --- | --- |
| `iapCheckedAt`, `iapCheckedVersion` | ○ | Durchspielen der veröffentlichten Version durch den Inhaber, dann Datum und `v0.8.1` (oder höher) eintragen (Katalog-PR #7) |

## Bilder

| Bild | Vorgabe | Datei |
| --- | --- | --- |
| Icon | WebP, 512 × 512, höchstens 100 KB | `icon-512.webp` |
| Cover | WebP, 16:9, mindestens 960 px breit, höchstens 300 KB | `cover.webp` |
| Screenshots | WebP, 1 bis 8, kurze Seite ≥ 720 px, lange Seite ≤ 2400 px, je höchstens 400 KB | `1.webp` bis `5.webp` |

## Vorprüfung des Titels

Stand: 23.12.2026. Websuche und US-Markendatenbank (Justia). Keine Rechtsberatung, kein Ersatz für die Recherche in den Registern.

| Titel | Ergebnis |
| --- | --- |
| „Gewächshaus 7“ | Kein Spiel und keine Marke mit diesem Namen gefunden. Treffer: Experimentierkästen („Mein neues Gewächshaus“) und Gewächshäuser als Element in anderen Spielen. |
| „Greenhouse 7“ | Kein Spiel und keine Marke mit diesem Namen gefunden. Ähnliche Spieltitel ohne Zahl („Greenhouse“, „Deadly Greenhouse“). Mehrere US-Marken „GREENHOUSE“; nahe am Thema: Greenhouse Interactive Inc. für einen Online-Shop für Computer- und Videospiele. |

Einschätzung: Der deutsche Titel wirkt unbedenklich. Der englische Titel liegt näher an der Marke „GREENHOUSE“ für den Spiele-Shop. Ausweg bei Zweifeln: auch im Englischen „Gewächshaus 7“.

Offen beim Inhaber: DPMAregister und EUIPO eSearch oder TMview, Klassen 9 (Software, Spiele) und 41 (Unterhaltung).
