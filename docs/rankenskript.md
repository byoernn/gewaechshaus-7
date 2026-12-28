# Rankenskript: Referenz (Stand M7)

Stand: 22.12.2026 · Gilt für den Übersetzer in `tools/rk/compile.mjs`.

Dieses Dokument beschreibt den Teil des Rankenskripts, den der Übersetzer heute kann. Die Beispiele in `spiel.md`, Kapitel 10, zeigen das Ziel. Wo M1 davon abweicht, steht es unten unter „Abweichungen“.

## Grundregeln

- Eine Datei endet auf `.rk` und liegt unter `script/`. Der Übersetzer liest alle Dateien in alphabetischer Reihenfolge.
- Die Einrückung zeigt die Struktur. Eine Stufe sind genau 2 Leerzeichen. Tabulatoren sind ein Fehler.
- `# ` am Zeilenanfang oder nach einem Leerzeichen leitet einen Kommentar ein. `#id` direkt hinter einem Text ist eine Text-ID, kein Kommentar.
- Jede Textzeile braucht eine Text-ID. Eine Text-ID darf nur einmal vorkommen.
- Texte haben höchstens 140 Zeichen. Ein Test prüft das.
- IDs bestehen aus Kleinbuchstaben, Ziffern und `_`. Text-IDs dürfen zusätzlich `.` enthalten.

## Blöcke auf oberster Ebene

| Block | Bedeutung |
| --- | --- |
| `start SZENE.EINGANG` | Startpunkt des Spiels |
| `lines NAME` | Liste von Ersatzzeilen. Pflicht: `nope`, `nolook`, `occupied`, `wet`; mit Zielen auch `nohint` |
| `goal ID "Name"` | Ziel mit Hinweisen von Kalle |
| `chapter N "Titel"` | Titel von Kapitel N für die Titelkarte (0 = Prolog) |
| `item ID "Name"` | Gegenstand |
| `plant ID "Name"` | Pflanze |
| `combine A B:` | Was passiert, wenn man A und B kombiniert (Reihenfolge egal) |
| `dialog ID` | Dialog |
| `scene ID "Name"` | Szene |

### item

```
item topf "Anzuchttopf"
  icon topf            # Symbol in public/art/items/ (Standard: die ID)
  planter light 1 heat 1   # tragbare Pflanzstelle
  waters               # dieser Gegenstand gießt
  digs                 # dieser Gegenstand gräbt aus (Schaufel)
  look:
    mika "…" #id
  use:                 # Knopf „Benutzen“ in der Ansicht, oder auf Mika ziehen
    dialog funk
```

Eine tragbare Pflanzstelle zeigt im Inventar das Symbol `ICON-sSTUFE`, sobald etwas darin wächst.

### plant

```
plant saemling "Sämling"
  seed samen               # Pflanzgut
  needs water 1            # Bedingungen, je 0 bis 2 (water, light, heat)
  stages 3                 # höchste Stufe
  fixed                    # wächst jede Nacht ohne Bedingung, kann nicht ausgegraben werden
  book "Text" #book.saemling   # Eintrag im Pflanzenbuch
  on plant:
    mika "…" #id
  on water:
    mika "…" #id
```

### scene

```
scene hang "Gletscherhang"
  art hang                         # public/art/hang.svg
  walk 30,600 260,614 … 20,712     # Lauffläche als Polygon
  depth 560 0.56 712 0.74          # Maßstab der Figur: y1 s1 y2 s2
  entry start 470,660              # Eingang mit Name und Punkt
  layer hang-kiste-offen when crate_open   # Ebene über dem Hintergrund
  layer zaun when not gate_open front 600   # liegt vor Mika, wenn sie hinter y 600 steht
  on enter:
    …
  spot kiste "Frachtkiste" at 598,528 size 122,90 stand 790,640
    look:
      …
    use:
      …
    use zange:
      …
    planter light 1 heat 1         # feste Pflanzstelle in der Szene
  exit weg "Weg zur Station" at 1180,500 size 100,220 stand 1236,632 to tor.from_hang
```

- `at` und `size` beschreiben die Trefferfläche. Das Spiel vergrößert sie auf mindestens 44 × 44 CSS-Pixel.
- `stand` ist der Standpunkt. Er muss in der Lauffläche liegen. Ein Test prüft das.
- Ein `exit` ohne `use:` führt beim Tippen durch den Ausgang. Mit `use:` entscheidet das Skript.
- Ohne `use:` sieht Mika einen Hotspot beim Tippen an.

### goal

```
goal kiste "Die Kiste öffnen"
  open when sporn_called       # ab wann das Ziel zählt (ohne Zeile: sofort)
  done when crate_open         # wann es erledigt ist; muss danach erledigt bleiben
  hints:
    1 "Stups" #h.kiste.1
    2 "Richtung" #h.kiste.2
    3 "Deutlich" #h.kiste.3
    4 "Lösung" #h.kiste.4
    2-3 if has zange: "Fassung, wenn Mika die Zange schon hat" #h.kiste.3a
```

- Jedes Ziel hat genau 4 Hinweise, gesprochen von Kalle.
- Eine Zeile `STUFE if BEDINGUNG:` oder `VON-BIS if BEDINGUNG:` ist eine Fassung für einen bestimmten Stand. Sie ersetzt den Hinweis dieser Stufen, solange die Bedingung gilt. Passen mehrere, gilt die erste. Deshalb stehen weit fortgeschrittene Stände oben.
- Nach jedem Hinweis fragt Kalle „Noch deutlicher?“, solange es einen deutlicheren Text gibt.
- Die Anweisung `hint` gibt die nächste Stufe zum offenen Ziel. Sind mehrere Ziele offen, fragt Kalle mit Auswahlknöpfen (höchstens 4, Reihenfolge wie im Skript). Ist keines offen, kommt eine Zeile aus `nohint`.
- Der Löser prüft: Jedes Ziel ist erreichbar und irgendwann offen, kein erledigtes Ziel wird wieder offen, und wenn Kalle erreichbar ist, gibt es immer ein offenes Ziel.
- `npm run graph` zeichnet aus den Zielen den Rätselgraphen in `docs/graph.md`.

### dialog

```
dialog gernot_tor
  gernot "Besucherausweis?" #gt.1
  choose:
    - "Ich bin die Kurierin." #gt.c1
      gernot "…" #gt.c1a
      again
    - once "Wer sind Sie?" #gt.c3
      …
      again
    - if has ausweis: "Hier ist mein Ausweis." #gt.c4
      goto gernot_ausweis
    - "Ich muss weiter." #gt.c5
      end
```

- `choose:` muss direkt im Dialog stehen, nicht in `if`.
- Höchstens 4 Auswahlen sollen gleichzeitig sichtbar sein (`spiel.md`, Kapitel 7).
- `once`: Die Auswahl verschwindet nach dem ersten Mal. Ohne `once` bleibt sie und wird grau.
- `if BEDINGUNG:` vor dem Text: Die Auswahl erscheint nur, wenn die Bedingung gilt.
- Endet eine Auswahl ohne `again`, `goto` oder `end`, endet der Dialog.

## Anweisungen

| Anweisung | Wirkung |
| --- | --- |
| `SPRECHER "Text" #id` | Zeile sagen. Sprecher: `mika`, `gernot`, `sporn`, `kalle`, `ottokar`, `pfiff` |
| `if BEDINGUNG:` … `else:` … | Verzweigung |
| `set MERKER` / `clear MERKER` | Merker setzen oder löschen |
| `take ID` / `drop ID` | Gegenstand ins Inventar oder heraus |
| `plant SAMEN in STELLE` | Pflanzen; Stelle ist ein Gegenstand oder `szene.spot` |
| `water STELLE` | Gießen (Wasserstand höchstens 2) |
| `dialog ID` | Dialog starten |
| `goto ID` | Im Dialog: zu einem anderen Dialog wechseln |
| `go SZENE.EINGANG` | Szene wechseln |
| `night` | Nacht: Pflanzen wachsen oder schmollen, die Erde trocknet |
| `grow STELLE` | Pflanze wächst sofort um 1 Stufe (Zeitlampe) |
| `chapter N` | Kapitel N beginnt: Titelkarte, Hinweiszähler für das neue Kapitel |
| `hint` | Hinweis von Kalle (siehe `goal`) |
| `finish` | Ende (in der Probefassung: Ende von Kapitel 1) |
| `again` | In einer Auswahl: Auswahl erneut zeigen |
| `end` | Dialog beenden |

## Bedingungen

| Bedingung | Gilt, wenn |
| --- | --- |
| `MERKER` | der Merker gesetzt ist |
| `not X` | X nicht gilt |
| `X and Y` | beide gelten |
| `X or Y` | mindestens eine gilt (`and` bindet stärker) |
| `has ID` | der Gegenstand im Inventar ist |
| `planted STELLE` | in der Pflanzstelle etwas wächst |
| `watered STELLE` | der Wasserstand mindestens 1 ist |
| `stage STELLE >= N` | die Pflanze mindestens Stufe N hat |
| `holds STELLE PFLANZE` | genau diese Pflanze in der Stelle wächst |
| `chapter >= N` | das Spiel mindestens in Kapitel N ist |

## Feste Regeln der Engine

- Gegenstand auf Pflanzstelle: Ist er Pflanzgut, pflanzt Mika. Gießt er, gießt Mika. Sonst kommt eine Zeile aus `nope`.
- Pflanzgut auf belegte Stelle: Zeile aus `occupied`. Gießen bei Wasserstand 2: Zeile aus `wet`.
- Nacht: Eine Pflanze wächst um 1 Stufe, wenn Wasser, Licht und Wärme jeweils mindestens den Bedarf erreichen. Sonst schmollt sie. Danach ist der Wasserstand 0.
- Gegenstand mit `digs` auf Pflanzstelle: Mika gräbt aus. Das Pflanzgut kommt zurück ins Gepäck, die Stufe geht verloren. Pflanzen mit `fixed` gräbt sie nicht aus.
- Nimmt Mika Pflanzgut, kommt die Pflanze ins Pflanzenbuch.
- Ein Ziel mit `chapter N` gibt erst ab Kapitel N Hinweise.
- Ersatzzeilen wechseln der Reihe nach. Es gibt keinen Zufall.
- `layer ART` ohne `when` ist immer sichtbar.

## Abweichungen vom Beispiel in spiel.md

| Beispiel in spiel.md | Stand M6 |
| --- | --- |
| `art gh1.svg`, `walk gh1.walk` | `art gh1` ohne Endung, Lauffläche als Punktliste direkt im Skript |
| `spot … at X,Y size B,H` | zusätzlich `stand X,Y` (Standpunkt) |
| `exit yard "Zum Hof" at 40,500 to …` | `exit` braucht `size` und `stand` wie ein Hotspot |
| `music` | noch nicht umgesetzt: wartet auf die Entscheidung zur Musik (docs/README.md) |
| `goal … via plant …`, `via alt …` | noch nicht umgesetzt: Der Löser prüft den Ausweichweg für das ganze Spiel ohne Wachstum (M3: je Ziel) |
| `hint goal` im Hotspot | ersetzt durch die Anweisung `hint` und `open when` im Ziel |
| fehlende Text-IDs vergibt `tools/rk-ids` | Werkzeug heißt `tools/rk/ids.mjs`; der Übersetzer meldet fehlende IDs als Fehler |
