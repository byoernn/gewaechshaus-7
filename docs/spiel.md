# Gewächshaus 7 – Spielbeschreibung

Stand: 22.12.2026 · Status: abgenommen (M0) am 22.12.2026 · Schreibregeln: [schreibregeln.md](schreibregeln.md)

Gewächshaus 7 (bisher „Pflanzen-Adventure“) ist ein Point-and-Click-Adventure mit Geschichte, Dialogen und Humor. Pflanzen sind das wichtigste Werkzeug: Was man früh pflanzt, ist später gewachsen und löst ein Rätsel. Das Spiel läuft als Web-Spiel voll offline, ohne Server und ohne Konto. Diese Datei beschreibt das Spiel. Die Architektur steht in [architektur.md](architektur.md).

Quellen: Ideen-Dokument „TrueGames Spielideen“ (Abschnitt E. Pflanzen-Adventure, Stand 21.12.2026), Wünsche des Inhabers vom 22.12.2026, Repo `truegames-catalog` (`CONTRIBUTING.md`, `schema/catalog.v1.schema.json`), Vorbild für Aufbau: Repo `kaesekaestchen`.

Alle Namen von Figuren, Orten und Pflanzen in dieser Datei sind eigene Erfindungen und Vorschläge. Das Spiel darf kein bestehendes Adventure nachbauen. Genre und Mechaniken dürfen bekannt sein, Figuren, Orte, Namen, Witze und Aussehen müssen eigen sein.

## 1. Prämisse und Ton

### Ausgangslage (entschieden am 22.12.2026)

Mika Lorbeer fliegt Fracht mit einem Lastensegler in die Berge. Ihr Auftrag: eine versiegelte Kiste zur Forschungsstation Moosgrat bringen. Ein Sturm zwingt sie zur Bruchlandung auf dem Gletscherhang über der Station. Der Segler ist kaputt, das Tal ist 3 Tage Fußmarsch entfernt.

Die Station hat 7 Gewächshäuser und ist seit 3 Jahren verlassen. Nur der Hauswart-Roboter Gernot ist geblieben und hält die Hausordnung ein. Der einzige Kontakt nach draußen ist ein altes Funkgerät. Am anderen Ende meldet sich Dr. Agathe Sporn, die frühere Leiterin der Station. Sie hilft gern, weiß aber mehr, als sie sagt.

In der Kiste liegt ein einzelner Samen. Sporn bittet Mika, ihn einzupflanzen. Daraus wächst über die Kapitel eine Pflanze, die zu sprechen beginnt. Haus 7 ist versiegelt. Was dort vor 3 Jahren passiert ist, ist das Rätsel der Geschichte.

### Der Kern der Geschichte (entschieden am 22.12.2026)

- In Haus 7 wächst die Mutterpflanze, eine Art, die es sonst nirgends gibt. Sie ist vor 3 Jahren aus ihrem Haus gewuchert. Die Station wurde geräumt.
- Der Samen in der Kiste ist ein Ableger der Mutterpflanze. Sporn hat ihn im Tal gezogen und will damit die Mutterpflanze beruhigen oder ernten. Was sie wirklich will, erfährt Mika in Kapitel 3.
- Gernot hat Sporn damals nach Paragraf 212 der Hausordnung („Gießen nach 22 Uhr ist untersagt“) des Geländes verwiesen. Seitdem darf sie nicht zurück. Das ist der Grund für ihre Heimlichkeit.
- Am Ende entscheidet Mika, was aus der sprechenden Pflanze, aus Haus 7 und aus ihr selbst wird.

### Ton

- **Warmherzig und schräg.** Der Humor kommt aus den Figuren, aus Wortwitz rund um Pflanzen und aus Gernots Vorschriften. Niemand wird ausgelacht.
- **Kein Spott über echte Personen, Marken oder Spiele.** Keine Anspielungen, die nur mit Kenntnis eines bestimmten Adventures funktionieren.
- **Ab 13 und darunter harmlos:** keine Gewalt, kein Tod auf dem Bildschirm, keine Kraftausdrücke. Die Bruchlandung ist die gefährlichste Szene.
- **Man kann nicht sterben und nicht festhängen.** Jede Sackgasse ist ein Fehler im Spiel (Kapitel 4).
- **Einsamkeit als leiser Unterton:** Das Funkgerät ist der einzige Kontakt. Die Stimmen kommen nur als Text und Rauschen.

## 2. Figuren

| Figur | Rolle | Eigenart | Wo |
| --- | --- | --- | --- |
| Mika Lorbeer | Spielfigur, Kurierin | Pragmatisch, trockener Humor. „Hat bisher jeden Kaktus überlebt, aber keiner hat sie überlebt.“ Lernt im Spiel Pflanzen kennen. | überall |
| Gernot (HW-2) | Hauswart-Roboter | Mürrisch, liebt die Hausordnung mit 412 Paragrafen, fegt ständig. Mag insgeheim Gesellschaft. Wird vom Hindernis zum Verbündeten. | Pförtnerhaus, überall |
| Dr. Agathe Sporn | Botanikerin, nur über Funk | Freundlich, gebildet, ausweichend. Wechselt bei heiklen Fragen das Thema zu Bodenwerten. | Funk |
| Der Sämling, später „Ottokar“ | sprechende Pflanze | Kapitel 1 raschelt er nur. Kapitel 2 sagt er einzelne Wörter. Ab Kapitel 3 spricht er in Sätzen mit eigener Grammatik. Seinen Namen sucht er sich aus einem Saatgutkatalog aus. | Topf, den Mika trägt |
| Frau Pfiff | Murmeltier, Tauschhändlerin | Tauscht nur nach eigenen, wechselnden Regeln. Hortet Dinge, die glänzen oder rascheln. | Murmeltierbau |
| Kalle | Funkamateur im Tal | Redselig, hilfsbereit, betreibt ein „Rätseltelefon“. Gibt die Hinweise (Kapitel 6). | Funk |

**Stimmen:** Das Spiel ist nicht vertont. Jede Figur hat einen eigenen Ton für die Textanzeige (kurze Silbenlaute) und eine eigene Farbe im Textfeld.

**Spielfigur (entschieden am 22.12.2026):** Mika ist fest vorgegeben. So passen Dialoge und Witze genau.

## 3. Schauplätze

Die Station Moosgrat liegt auf einem Felssattel unter einem Gletscher. Die Gewächshäuser sind über Gänge und eine Seilbahn verbunden. Jedes Haus hat eine eigene Farbpalette.

| Nr. | Schauplatz | Inhalt | ab Kapitel |
| --- | --- | --- | --- |
| S1 | Gletscherhang mit Wrack | Lastensegler, Funkgerät, erste Pflanzstelle in einer Felsspalte | Prolog |
| S2 | Pförtnerhaus | Gernots Reich, Hausordnung an der Wand, Besucherbuch | Prolog |
| S3 | Hof | Verbindet alle Häuser, Brunnen, Wetterstation | Prolog |
| S4 | Haus 1 – Anzucht | Beete, Töpfe, Wärmelampen, Saatgutschrank | 1 |
| S5 | Haus 2 – Tropen | Heizung kaputt, beschlagene Scheiben, Kletterwand | 1 |
| S6 | Funkraum | Großes Funkgerät, Antenne auf dem Dach | 1 |
| S7 | Haus 3 – Pilzkeller | Dunkel, feucht, Sporenkammern | 2 |
| S8 | Haus 4 – Wasserwerk | Zisterne, Pumpen, Rohrsystem | 2 |
| S9 | Murmeltierbau | Frau Pfiffs Tauschlager. In Kapitel 2 nur das Erdloch im Hof (Rätselliste Kapitel 2). | 2 |
| S10 | Seilbahn und Bergstation | Kabine hängt fest, Blick über das Tal | 2 |
| S11 | Haus 5 – Wüste | Kakteen, Sand, Glasdach mit Sprung | 3 |
| S12 | Haus 6 – Archiv | Saatgutbank, Laborbücher, Sporns altes Büro | 3 |
| S13 | Stollen | Wurzeln der Mutterpflanze unter der Station | 3 |
| S14 | Haus 7 | Die Mutterpflanze, Finale | 4 |

Umfang: 14 Schauplätze mit zusammen rund 24 Szenen (manche Schauplätze haben 2 oder 3 Ansichten).

## 4. Kapitel und Rätsel-Abhängigkeiten

### Kapitelfolge

Ein Kapitel ist ein Tag auf der Station. Zwischen 2 Kapiteln vergeht eine Nacht, und die Pflanzen wachsen (Kapitel 5).

| Kapitel | Titel | Ziel | Neue Orte | Dauer |
| --- | --- | --- | --- | --- |
| Prolog | Bruchlandung | In die Station kommen, Funkkontakt, Samen pflanzen | S1–S3 | 15 min |
| 1 | Anzucht | Strom wieder an, Funkraum öffnen, Gernot überzeugen | S4–S6 | 60 min |
| 2 | Wasser | Wasser für die Station, Seilbahn frei machen, Ottokar spricht | S7–S10 | 75 min |
| 3 | Wurzeln | Die Wahrheit über Sporn und Haus 7 | S11–S13 | 75 min |
| 4 | Haus 7 | Haus 7 öffnen, Entscheidungen, Ende | S14 | 45 min |

Der Umfang mit Prolog und 4 Kapiteln ist am 22.12.2026 entschieden. Gesamte Spielzeit beim ersten Durchspielen: rund 4,5 h. Mit allen Nebenrätseln und Enden: rund 7 h.

### Rätsel-Abhängigkeiten über die Kapitel

Das Diagramm zeigt die Hauptziele und wie Pflanzen über Nächte hinweg wirken. Gestrichelte Pfeile sind Wachstum über eine Nacht. Jedes Ziel mit einer Pflanze hat einen Ausweichweg (grau), damit man nie festhängt.

```mermaid
flowchart TD
  subgraph P[Prolog]
    P1[Funkgerät aus dem Wrack] --> P2[Funkkontakt mit Sporn]
    P2 --> P3[Kiste öffnen]
    P3 --> P4[Sämling in Topf pflanzen]
    P5[Besucherausweis basteln] --> P6[Gernot lässt Mika herein]
  end
  subgraph K1[Kapitel 1: Anzucht]
    A1[Sicherung im Saatgutschrank] --> A2[Strom an]
    A2 --> A3[Funkraum offen]
    A4[Leiterling säen] -.Nacht.-> B1
    A5[Brummbovist-Sporen in Mauerritze] -.Nacht.-> B3
    A6[Duftfahne pflanzen] -.Nacht.-> B5
  end
  subgraph K2[Kapitel 2: Wasser]
    B1[Leiterling ist Leiter] --> B2[Dach von Haus 4]
    B1x[Ausweich: Leiter aus Rohren bauen] --> B2
    B3[Bovist sprengt Mauer] --> B4[Abkürzung zum Pilzkeller]
    B3x[Ausweich: Gernot schließt auf nach Paragraf 88] --> B4
    B5[Duftfahne lockt Frau Pfiff] --> B6[Tausch: Seilbahnkurbel]
    B5x[Ausweich: Tausch gegen Glitzerfolie] --> B6
    B2 --> B7[Zisterne läuft]
    B4 --> B7
    B6 --> B8[Seilbahn frei]
    B9[Echolilie pflanzen] -.Nacht.-> C3
  end
  subgraph K3[Kapitel 3: Wurzeln]
    B8 --> C1[Haus 5 und Archiv]
    C1 --> C2[Laborbücher: Sporns Geheimnis]
    C3[Echolilie spricht Gernots Kennwort] --> C4[Stollentür]
    C3x[Ausweich: Gernot das Kennwort entlocken] --> C4
    C4 --> C5[Wurzeln der Mutterpflanze]
  end
  subgraph K4[Kapitel 4: Haus 7]
    C2 --> D1[Siegel von Haus 7]
    C5 --> D1
    D1 --> D2[Ottokar trifft die Mutterpflanze]
    D2 --> D3{Entscheidung}
    D3 --> E1[Ende: Abflug]
    D3 --> E2[Ende: Neue Gärtnerin]
    D3 --> E3[Ende: Wildwuchs]
    D3 --> E4[Ende: Gernots Urlaub]
  end
  P4 -.Nacht.-> K1
  P6 --> A1
  A3 --> B7
  B7 --> C1
  classDef alt fill:#eee,stroke:#999,color:#555
  class B1x,B3x,B5x,C3x alt
```

Die genaue Rätselliste je Kapitel entsteht in Meilenstein M3 bis M6 im Skript. Das Werkzeug `tools/graph` zeichnet den Abhängigkeitsgraphen dann aus dem Skript (Kapitel 9). Dieses Diagramm ist der Plan, das Skript ist die Wahrheit.

### Rätselliste Prolog und Kapitel 1 (Entwurf M3, 22.12.2026)

**Prolog, Rest.** Das Tor führt in den Hof (S3). Gernot fegt dort und weist Mika nach Paragraf 7 das Gästezimmer zu. Mika stellt den Topf auf die Fensterbank. Es folgt die Nacht, dann beginnt Kapitel 1.

**Kapitel 1: Anzucht.** Am Morgen ist der Sämling ein Keimling und raschelt. Sporn meldet sich schwach über das Handfunkgerät: Für ein klares Gespräch braucht Mika das große Funkgerät im Funkraum. Der Funkraum braucht Strom und einen Dienstausweis.

| Ziel | Lösung | Szenen |
| --- | --- | --- |
| Strom wieder anschalten | Der Saatgutschrank in Haus 1 ist zugefroren. Warmer Tee aus der Thermoskanne taut ihn auf. Darin liegt die Hauptsicherung. Mika setzt sie in den Sicherungskasten in Haus 2. | Haus 1, Haus 2 |
| Gernot überzeugen | Gernot lässt nur Personal in den Funkraum (Paragraf 60). Personal wird man nach Paragraf 77: Formular A-77 ausfüllen und eine selbst gezogene Pflanze vorzeigen. Das Formular gibt Gernot. Den Bleistift findet Mika in Haus 2 bei den Pflanzschildern. Ausgefülltes Formular und Topf mit Keimling zeigen, Besucherausweis abgeben: Mika bekommt den Dienstausweis. | Hof, Haus 2 |
| Den Funkraum öffnen | Erst wenn Strom und Dienstausweis da sind, öffnet der Kartenleser die Tür. Am großen Funkgerät spricht Sporn klar. Sie erklärt die leere Zisterne (Kapitel 2) und erinnert an leere Pflanzstellen. Danach kommt die Nacht. | Hof, Funkraum |

Die 3 Ziele sind teilweise unabhängig: Strom und Gernot in beliebiger Reihenfolge, der Funkraum zuletzt.

**Pflanzen für Kapitel 2 (freiwillig).** Kapitel 1 verteilt 3 Pflanzgut-Stücke. Die richtigen Pflanzstellen liegen im Hof. Das Pflanzenbuch nennt die Wirkung, die Bedingungen und einen Hinweis auf den Ort.

| Pflanzgut | Fundort | Richtige Pflanzstelle | Wirkung in Kapitel 2 |
| --- | --- | --- | --- |
| Leiterling-Samen | Saatgutschrank, Haus 1 | Rankgitter an Haus 4 (Licht 1) | Leiter aufs Dach von Haus 4 |
| Brummbovist-Sporen | Pilzpolster an der nassen Wand, Haus 2 | Mauerritze unter dem tropfenden Rohr (Licht 0) | sprengt die Mauer zum Pilzkeller |
| Duftfahne-Knolle | Korb unter der Kletterwand, Haus 2 | Sonnenbeet am Erdloch (Licht 2, Wärme 1) | lockt Frau Pfiff an |

Die Beete in Haus 1 (Licht 1, Wärme 1) nehmen jedes Pflanzgut an. Dort wächst eine Pflanze, nützt aber am falschen Ort nichts. Mit der Schaufel aus Haus 1 gräbt Mika Pflanzgut wieder aus.

**Nebenrätsel: Zeitlampe.** Die Zeitlampe in Haus 1 braucht Strom und eine Batterie. Die Batterie steckt in der Wetterstation im Hof. Die Klappe öffnet Mika mit der Zange. Stellt sie den Topf unter die Zeitlampe, wächst der Sämling sofort um 1 Stufe und summt eine Melodie. Die Zeitlampe zählt als einer der Wachstumswege für den Erfolg `gruener_daumen` (Kapitel 11).

**Nachtruhe im Prolog.** Am Abend des Prologs sind die Gewächshäuser zu (Gernot, Paragraf 12). So beginnt jedes Rätsel von Kapitel 1 erst am Morgen.

**Der Sämling** wächst jede Nacht, auch ohne Wasser (`fixed`). Das Gießen im Prolog gehört zur Geschichte. Darum braucht er keinen Ausweichweg.

**Übergang zu Kapitel 2.** Nach dem Gespräch im Funkraum kommt die Nacht. Am Morgen sagt der Sämling sein erstes Wort, und Kapitel 2 beginnt im Funkraum.

### Rätselliste Kapitel 2 (Entwurf M4, 22.12.2026)

Kapitel 2 beginnt am Morgen nach dem Gespräch im Funkraum. Die Zisterne ist leer, die Seilbahn hängt fest, und der Sämling sagt sein erstes Wort. Neue Szenen: Haus 3 (Pilzkeller), Haus 4 (Wasserwerk), Dach von Haus 4, Talstation der Seilbahn. Haus 4 ist in Kapitel 1 noch zu (Gernot, Paragraf 31).

| Ziel | Lösung mit Pflanze | Ausweichweg | Orte |
| --- | --- | --- | --- |
| Wasser für die Station | Die Zisterne füllt sich, wenn 2 Dinge stimmen: Der Schieber der Schmelzwasser-Rinne auf dem Dach ist offen (Zange), und das Handrad sitzt an der Pumpe. Aufs Dach führt der Leiterling am Rankgitter. Das Handrad liegt im Pilzkeller. Der Brummbovist sprengt die Mauer zum Pilzkeller auf. | Dach: Leiter aus Rohren (Wasserwerk) und Kabelbindern (Haus 2), aufgestellt unter der Dachluke. Pilzkeller: Gernot schließt die Kellertür auf, wenn Mika Gummistiefel hat (Paragraf 88). Die Stiefel stehen im Spind im Wasserwerk. | Hof, Haus 3, Haus 4, Dach |
| Die Seilbahn frei machen | Die Kurbel der Seilbahn-Winde hat Frau Pfiff. Die blühende Duftfahne lockt sie aus dem Erdloch. Sie tauscht die Kurbel gegen eine Blüte der Duftfahne. | Bonbonpapier (Glitzerfolie) aus dem Pilzkeller am Erdloch rascheln lassen. Frau Pfiff kommt heraus und tauscht die Kurbel gegen die Folie. | Hof, Haus 3, Talstation |
| Dem Sämling einen Namen geben | Kein Pflanzenweg. Der Sämling sagt einzelne Wörter. Mit dem Saatgutkatalog aus dem Funkraum sucht er sich seinen Namen aus: Ottokar. | entfällt | Funkraum |
| Sporn berichten | Wenn die 3 Ziele erledigt sind, berichtet Mika am großen Funkgerät. Danach kommt die Nacht. | entfällt | Funkraum |

**Pflanzen für Kapitel 3 (freiwillig).**

| Pflanzgut | Fundort | Richtige Pflanzstelle | Wirkung in Kapitel 3 |
| --- | --- | --- | --- |
| Echolilie-Samen | Kabine der Seilbahn | Beete in Haus 1 (Licht 1, Wärme 1), gießen | spricht Gernots Kennwort an der Stollentür nach |
| Leuchtflechte-Sporen | Wand im Pilzkeller | Moosbank im Pilzkeller (Licht 0), gießen | leuchtet im dunklen Stollen |

**Nebenrätsel: zweite Batterie.** In der Kabine der Seilbahn liegt eine Batterie für die Zeitlampe. Mit ihr wächst Ottokar ein weiteres Mal.

**Wachstum in einer Nacht.** Leiterling, Brummbovist und Duftfahne wachsen in einer Nacht aus (`stages 1`). Nur so wirken sie am nächsten Tag. Kapitel 5 nennt Stufe 3 als „ausgewachsen“. Für Pflanzen mit nur 1 Stufe ist Stufe 1 ausgewachsen (Entscheidung P26 in `architektur.md`).

**Frau Pfiff** wohnt im Erdloch im Hof. Der Murmeltierbau (S9) bekommt in Kapitel 2 noch keine eigene Szene. Frau Pfiff kommt zum Tauschen heraus.

**Übergang zu Kapitel 3.** Nach dem Bericht an Sporn kommt die Nacht. Am Morgen spricht Ottokar in ganzen Sätzen, und Kapitel 3 beginnt im Funkraum.

### Rätselliste Kapitel 3 (Entwurf M5, 22.12.2026)

Kapitel 3 beginnt am Morgen im Funkraum. Mit der Seilbahn fährt Mika zur Bergstation. Dort liegen Haus 5 (Wüste), Haus 6 (Archiv) und die Stollentür. Ottokar spricht jetzt in ganzen Sätzen.

| Ziel | Lösung mit Pflanze | Ausweichweg | Orte |
| --- | --- | --- | --- |
| Sporns Laborbuch finden | Kein Pflanzenweg. Im Kaktus in Haus 5 steckt der Archivschlüssel (Zange). Im Archiv liegt Sporns Laborbuch auf dem Schreibtisch. | entfällt | Bergstation, Haus 5, Haus 6 |
| Die Stollentür öffnen | Das Sprachschloss braucht das Kennwort mit Gernots Stimme. Die Echolilie im Beet von Haus 1 hat Gernot beim Fegen gehört. Mika pflückt ihre Blüte und hält sie ans Schloss. | Formular K-1 („Antrag auf Änderung des Kennworts“) aus dem Archiv. Gernot füllt es aus und schreibt das alte Kennwort hinein. Kalle macht über Funk Gernots Stimme nach. | Haus 1, Hof, Haus 6, Bergstation |
| Zu den Wurzeln | Im Stollen ist es dunkel. Die Leuchtflechte aus der Moosbank leuchtet in einem Glas. | Taschenlampe aus Lampengehäuse (Archiv) und Glühbirne (Haus 5) | Haus 3, Stollen |
| Sporn zur Rede stellen | Wenn Laborbuch und Wurzeln bekannt sind, spricht Mika am großen Funkgerät mit Sporn. Danach kommt die Nacht. | entfällt | Funkraum |

**Was Mika erfährt.** Sporn hat in Haus 7 eine Mutterpflanze gezogen, die die ganze Station versorgen sollte. Sie wuchs zu schnell, und Gernot sperrte Haus 7 (Paragraf 399). Die Mutterpflanze schläft seitdem. Ottokar ist ihr einziger Samen. Sporn hat ihn im Tal gezogen und schickt ihn jetzt mit Mika zurück. Im Stollen sagt Ottokar, was die Mutterpflanze will: ihn sehen.

**Pflanzen für Kapitel 4 (freiwillig).**

| Pflanzgut | Fundort | Richtige Pflanzstelle | Wirkung in Kapitel 4 (Entwurf) |
| --- | --- | --- | --- |
| Funkenkraut-Samen | Samenkapsel in Haus 5 | Wüstenbeet in Haus 5 (Licht 2, Wärme 2) | taut das vereiste Siegel von Haus 7 |
| Seilgras-Ableger | Saatgutbank im Archiv | Felsbeet an der Bergstation (Licht 1), gießen | Seil für den Segler |

**Nebenrätsel: dritte Batterie.** In einer Nische im Stollen liegt eine Batterie. Man sieht sie erst mit Licht.

**Neue Paragrafen von Gernot.** Paragraf 66 (Pflanzen grüßen nicht), Paragraf 300 (Kennwörter sind geheim), Paragraf 301 (ein Antrag wirkt erst nach Prüfung).

**Übergang zu Kapitel 4.** Nach dem Gespräch mit Sporn kommt die Nacht. Am Morgen zeigt das Spiel die Titelkarte „Haus 7“ und den Hinweis „Fortsetzung folgt“, bis M6 fertig ist.

### Rätselliste Kapitel 4 (M6, 22.12.2026, überarbeitet nach Prüfung, vom Inhaber bestätigt)

Kapitel 4 beginnt am Morgen im Funkraum. Ottokar ist aufgeregt. Haus 7 ist doppelt verschlossen: Die Tür ist vereist, und Gernots Siegel hängt davor (Paragraf 399). Mika will zur Mutterpflanze und will sich den Heimflug offen halten.

| Ziel | Lösung mit Pflanze | Ausweichweg | Orte |
| --- | --- | --- | --- |
| Das Eis an Haus 7 tauen | Mika pflückt eine Blüte vom Funkenkraut im Wüstenbeet. Die Blüte ist heiß und taut das Eis. Mika kann jederzeit eine neue Blüte pflücken. | Ventil „Heizung Haus 7“ im Wasserwerk aufdrehen. Das Ventil ist seit Kapitel 2 sichtbar und klemmt. Den Entlüftungsschlüssel holt Mika von der Werkzeugwand im Pförtnerhaus. | Haus 5, Hof, Haus 4, Pförtnerhaus |
| Gernots Siegel lösen | kein Pflanzenweg. Mika hält das Funkgerät an Gernot. Sporn entschuldigt sich selbst und erklärt Paragraf 212: Die Mutterpflanze trank nur nachts. Als Sporn nicht mehr gießen durfte, wachte sie auf und wucherte. Gernot hebt das Hausverbot und das Siegel auf. Mika bekommt das Messingsiegel. Merker `gernot_friend`. | entfällt (kein Pflanzenweg) | Hof, Funk |
| Den Segler flugbereit machen | Seilgras aus dem Felsbeet an der Bergstation ersetzt das gerissene Steuerseil. | Kletterseil aus Haus 2. Gernot gibt es heraus, weil Mika jetzt nicht mehr klettert (Paragraf 133, das Seil war die Sicherung). | Bergstation, Haus 2, Gletscherhang |
| Die Mutterpflanze wecken | Hinter den Ranken schläft die Mutterpflanze. Ottokar „erzählt“ ihr von Mikas Pflanzen. Mika zeigt dazu ein Ding aus eigenen Pflanzen: Echolilien-Blüte, Funkenkraut-Blüte, Glas mit Leuchtflechte oder Seilgras. | Mika liest das Laborbuch vor. Sporns letzte Seite weckt sie auch. | Haus 7 |

**Vorher anlegen (kleine Änderungen in Prolog bis Kapitel 2).**
- Gletscherhang: Der Segler ist heil bis auf das gerissene Steuerseil. Der Text „in drei Teilen“ wird geändert.
- Wasserwerk: Spot „Ventil Haus 7“ mit Text „Eingefroren. Ohne Entlüftungsschlüssel geht da nichts.“
- Haus 2: Das Seil an der Kletterwand ist sichtbar.
- Ottokar summt seine Melodie auch ohne Zeitlampe. In Haus 7 öffnet sie die Ranken.

**Sporns Plan.** Im Gespräch mit Gernot sagt Sporn auch, was sie wollte: Ottokar sollte die Mutterpflanze in den Schlaf singen und dann mit Mika ins Tal fliegen. Ottokar will das nicht. Er will, dass seine Mutter wach ist.

**Neue Szene S14 Haus 7.** Ein Raum. Vorn liegen die Ranken, hinten schläft die Mutterpflanze unter dem kaputten Glasdach. Der Hof bekommt Ebenen für Eis, Siegel und die offene Tür.

**Entscheidung.** Die Mutterpflanze wacht auf und antwortet nur mit Blüten und Rascheln, Ottokar übersetzt. Dann wählt Mika:

| Auswahl | Bedingung | Ende |
| --- | --- | --- |
| „Ottokar, bleib bei deiner Mutter. Ich fliege heim.“ | Segler flugbereit | Abflug: Die Mutterpflanze ist ruhig, weil ihr Samen da ist. Mika fliegt allein ins Tal. |
| „Ich bleibe. Jemand muss hier nachts gießen.“ | `gernot_friend` | Neue Gärtnerin: Mika bleibt mit Gernot und Ottokar. Sporn kommt zurück. |
| „Mach alle Fenster auf. Wachs, so viel du willst.“ | Segler flugbereit | Wildwuchs: Die Mutterpflanze wuchs nur aus Sehnsucht nach ihrem Samen. Jetzt wächst sie fröhlich über die Station. Ottokar winkt von oben, Mika schaut vom Segler zu. |
| „Gernot, nimm Urlaub. Paragraf 412.“ | `gernot_friend` und `paragraph_412` | Gernots Urlaub: Gernot fährt nach 3 Jahren ins Tal und besucht Sporn. Mika und Ottokar hüten die Station. |

**Paragraf 412 (geheim).** Die letzte Seite der Hausordnung fehlt. Frau Pfiff hat sie in ihrem Tauschlager. Sie tauscht sie gegen das Messingsiegel, denn es glänzt. Darauf steht: „Paragraf 412. Der Hauswart darf Urlaub nehmen, wenn jemand die Station hütet.“ Merker `paragraph_412`.

**Erfolg `gruener_daumen`.** Die 4 Wachstumswege sind: ein Pflanzenweg in Kapitel 2, einer in Kapitel 3, einer in Kapitel 4 und die Zeitlampe. Das ist nur ein Erfolg und keine Bedingung für ein Ende.

**Nach dem Ende.** Nach dem Abspann zeigt das Spiel „Anderes Ende ansehen“. Das lädt den Stand vom Beginn von Kapitel 4.

**Nicht mehr im Spiel:** Schirmblatt und Wasserkürbis. Für sie gibt es kein Kapitel mehr, in dem sie wachsen könnten. In Kapitel 4 gibt es keine Batterie, weil nach Kapitel 4 keine Nacht mehr kommt.

### Regeln für Rätsel

1. Jedes Rätsel hat einen Grund in der Geschichte. Mika weiß immer, was sie gerade will.
2. Jedes Kapitel hat 2 bis 3 Ziele, die man in beliebiger Reihenfolge lösen kann.
3. Jedes Rätsel, das eine gewachsene Pflanze braucht, hat einen Ausweichweg im selben Kapitel ohne diese Pflanze. Der Ausweichweg ist länger, aber nie schwerer zu finden.
4. Kein Rätsel mit Zeitdruck, keine Reaktionsspiele, kein Pixelsuchen. Hotspots sind mindestens 44 × 44 CSS-Pixel groß.
5. Kein Gegenstand geht unwiderruflich verloren, solange er noch gebraucht wird.
6. Kombinationen müssen in der Welt Sinn ergeben. Absurde Lösungen sind erlaubt, wenn eine Figur sie vorher andeutet.
7. Am Ende jedes Kapitels sind alle Rätsel des Kapitels erledigt oder übersprungen. Ein Kapitel nimmt keine offenen Rätsel ins nächste mit, nur Pflanzen.

### Enden (entschieden am 22.12.2026)

Das Ende hängt von der Entscheidung in Haus 7 und von Merkern aus dem ganzen Spiel ab.

| Ende | Bedingung | Inhalt |
| --- | --- | --- |
| Abflug | Segler repariert, Ottokar bleibt bei der Mutterpflanze | Mika fliegt allein ins Tal. Die Mutterpflanze ist ruhig, weil ihr Samen da ist. |
| Neue Gärtnerin | Gernot ist Freund (Merker, in Kapitel 4 immer gesetzt), Mika bleibt | Mika übernimmt die Station mit Gernot und Ottokar. Sporn darf zurück. |
| Wildwuchs | Segler repariert, Mika öffnet Haus 7 ganz, gegen Sporns Plan | Die Mutterpflanze überwächst die Station, fröhlich und friedlich. Ottokar winkt von oben, Mika schaut vom Segler zu. |
| Gernots Urlaub | Geheim: Gernot ist Freund und Paragraf 412 gefunden (geändert am 22.12.2026) | Gernot nimmt nach 3 Jahren den ersten Urlaub und besucht Sporn im Tal. Mika und Ottokar hüten die Station. |

Nach dem ersten Ende kann man ab dem Beginn von Kapitel 4 neu spielen, um andere Enden zu sehen.

## 5. Wachstum als Zeit

Wachstum ist die eigene Mechanik des Spiels. Man pflanzt heute für morgen.

### Begriffe

| Begriff | Bedeutung |
| --- | --- |
| Pflanzgut | Samen, Ableger, Sporen oder Knolle im Inventar |
| Pflanzstelle | Ort in einer Szene, an dem man Pflanzgut einsetzen kann: Beet, Topf, Ritze, Spalte |
| Bedingung | Licht, Wasser, Wärme an der Pflanzstelle, je 0 bis 2 |
| Stufe | Wachstumsstand einer Pflanze: 0 Pflanzgut, 1 Keimling, 2 Jungpflanze, 3 ausgewachsen |
| Nacht | Zeitsprung zwischen 2 Kapiteln. Jede Pflanze prüft dann ihre Bedingungen. |
| Zeitlampe | Gerät in Haus 1, das eine Pflanze innerhalb eines Kapitels um 1 Stufe wachsen lässt |
| Ausweichweg | Lösung eines Rätsels ohne die Pflanze |

### Regeln

1. Man pflanzt, indem man Pflanzgut aus dem Inventar auf eine Pflanzstelle zieht.
2. Jede Pflanzstelle hat feste Werte für Licht und Wärme. Wasser gibt man mit der Gießkanne dazu oder es kommt von selbst (Regen, Leck, Zisterne).
3. In jeder Nacht prüft jede Pflanze ihre Bedingungen. Wenn alle erfüllt sind, wächst sie um 1 Stufe. Sonst bleibt sie auf ihrer Stufe.
4. Eine Pflanze stirbt nie. Wenn eine Bedingung fehlt, „schmollt“ sie: Die Blätter hängen, und Mika macht eine Bemerkung dazu.
5. Man kann eine Pflanze mit der Schaufel wieder ausgraben. Sie kommt als Pflanzgut ins Inventar zurück und verliert ihre Stufe.
6. Die Zeitlampe lässt eine Pflanze sofort um 1 Stufe wachsen. Sie braucht pro Benutzung eine geladene Batterie. Batterien gibt es in jedem Kapitel durch ein Nebenrätsel. So gibt es auch innerhalb eines Kapitels einen Pflanzenweg.
7. Die Wirkung einer Pflanze steht vorher im Pflanzenbuch, sobald man das Pflanzgut gefunden hat. Mika liest es beim ersten Fund vor.

### Pflanzen (entschieden am 22.12.2026)

| Pflanze | Pflanzgut | Bedingungen | Stufe 3 bewirkt | Ausweichweg |
| --- | --- | --- | --- | --- |
| Leiterling | Samen | Licht 1, Wasser 1 | Ranke mit Sprossen wie eine Leiter | Leiter aus Rohren bauen |
| Brummbovist | Sporen | Licht 0, Wasser 2 | Pilz quillt in einer Ritze auf und sprengt die Mauer | Gernot schließt nach Paragraf 88 auf |
| Duftfahne | Knolle | Licht 2, Wärme 1 | Blüte lockt Tiere an | Tausch gegen Glitzerfolie |
| Echolilie | Samen | Licht 1, Wasser 1, Wärme 1 | Blüte spricht das zuletzt gehörte Wort nach | Gernot das Kennwort entlocken |
| Leuchtflechte | Sporen | Licht 0, Wasser 1 | Leuchtet im Dunkeln | Taschenlampe aus Einzelteilen |
| Funkenkraut | Samen | Licht 2, Wärme 2 | Wärmt seine Umgebung, taut Eis | Heizungsventil im Wasserwerk |
| Seilgras | Ableger | Licht 1, Wasser 1 | Zähe Halme als Seil | Kletterseil aus Haus 2 |
| Der Sämling (Ottokar) | Samen aus der Kiste | wächst immer | Spricht, hilft im Finale | keiner nötig, wächst sicher |

Das Spiel hat 7 Pflanzen plus den Sämling (Schirmblatt und Wasserkürbis gestrichen am 22.12.2026). Von jeder Pflanze gibt es 1 bis 2 Pflanzgut-Stücke. Mehr Pflanzgut gibt es nicht, damit die Entscheidung zählt: Wohin pflanze ich den einzigen Leiterling?

### Was frühes Pflanzen bringt

- Kürzere Wege und eigene Szenen mit Humor, zum Beispiel Gernot, der sich über den gesprengten Paragrafen 88 beschwert.
- Erfolge (Kapitel 11) und das geheime Ende „Gernots Urlaub“.
- Ottokar kommentiert jede Pflanze, die man gezogen hat, und erzählt im Finale davon.

### Was bei Vergessen passiert

- Am Ende eines Kapitels erinnert Sporn über Funk an leere Pflanzstellen. Sie nennt keine Lösung, nur den Hinweis „Die Beete in Haus 1 sehen traurig aus“.
- Der Ausweichweg ist in jedem Fall verfügbar. Ein automatischer Test prüft das (Kapitel 12).

## 6. Hinweise über Funk

Kalle im Tal betreibt ein „Rätseltelefon“ (entschieden am 22.12.2026: Hinweise kommen von Kalle, nicht von Sporn). Man ruft ihn über das Funkgerät an, das Mika immer dabeihat. Hinweise sind nie Pflicht, nie kostenpflichtig und nie zeitlich gesperrt.

### Stufen

| Stufe | Name | Beispiel |
| --- | --- | --- |
| 1 | Stups | „Was willst du gerade? Ach ja, aufs Dach von Haus 4.“ |
| 2 | Richtung | „Für hohe Dächer braucht man was Langes. Schau mal in Haus 1.“ |
| 3 | Deutlich | „Der Leiterling von gestern ist inzwischen ziemlich lang.“ |
| 4 | Lösung | „Zieh die Leiterling-Ranke an die Wand von Haus 4.“ |

### Ablauf

1. Mika tippt auf das Funkgerät in der Inventarleiste und wählt „Kalle anrufen“.
2. Das Spiel sucht das nächste offene Ziel, das man von hier aus erreichen kann.
3. Kalle gibt den Hinweis der nächsten Stufe zu diesem Ziel.
4. Kalle bietet „Noch deutlicher?“ an. Ein Tipp gibt die nächste Stufe im selben Anruf. Ein weiterer Anruf macht bei der nächsten Stufe weiter. Nach Stufe 4 wiederholt Kalle die Lösung.
5. Wenn es mehrere offene Ziele gibt, fragt Kalle, worum es geht, mit Auswahlknöpfen.

Wenn der Pflanzenweg offen ist, führt der Hinweis zuerst zum Pflanzenweg. Sonst führt er zum Ausweichweg. Kalle berücksichtigt auch, was Mika schon hat oder erledigt hat. Dafür hat ein Ziel eigene Fassungen je Stand (`rankenskript.md`, `goal`).

**Stand M2:** Ablauf, Stufen und Auswahl sind gebaut. Im Prolog nennt Sporn am Ende des ersten Funkgesprächs Kalles Kanal. Danach fragt das Funkgerät, wen Mika anruft. Getrennte Hinweise für Pflanzenweg und Ausweichweg kommen mit dem ersten Pflanzenrätsel in M3.

**Zählung:** Das Spiel zählt Hinweise pro Kapitel. Es gibt keine Strafe. Nur der Erfolg „Ohne Kalle“ verlangt ein Kapitel ohne Hinweis.

**Hotspot-Anzeige:** Langes Drücken zeigt immer alle Stellen, mit denen man etwas machen kann (Kapitel 8). Das zählt nicht als Hinweis.

## 7. Dialoge

- Dialoge laufen über Auswahlknöpfe, höchstens 4 gleichzeitig.
- Eine schon benutzte Auswahl erscheint grau, bleibt aber wählbar. Neue Auswahlen haben einen Punkt.
- Auswahlen können an Bedingungen hängen: Gegenstand im Inventar, Merker gesetzt, Pflanze auf Stufe 3.
- Manche Auswahlen setzen Merker, die spätere Szenen und das Ende ändern. Beispiele: `gernot_friend`, `sporn_trust`, `paragraph_412`.
- Jeder Dialog hat eine Auswahl zum Beenden, zum Beispiel „Ich muss weiter.“
- Text erscheint Zeichen für Zeichen. Tippen zeigt die ganze Zeile, weiteres Tippen die nächste Zeile.
- Das Gesprächsprotokoll zeigt die letzten 50 Zeilen. Man öffnet es im Menü. Es liegt mit im Spielstand.
- Funkgespräche haben einen eigenen Rahmen mit Rauschen am Rand. Mika steht dabei in der Szene und hält das Funkgerät.

**Textlänge:** Eine Zeile im Textfeld hat höchstens 140 Zeichen auf Deutsch. Englisch ist meist kürzer. Ein Test prüft die Länge in beiden Sprachen.

## 8. Bedienung

Das Spiel läuft im Querformat. Im Hochformat zeigt es die Bitte, das Gerät zu drehen.

### Touch

| Geste | Wirkung |
| --- | --- |
| Tippen auf freie Fläche | Mika läuft dorthin |
| Doppeltippen auf freie Fläche | Mika rennt dorthin |
| Noch einmal tippen, während Mika zu einem Hotspot geht | Mika rennt den Rest. Auf dieselbe Tür oder denselben Ausgang: sofort durchgehen |
| Tippen auf Hotspot | Mika geht hin und führt die Standardaktion aus: nehmen, benutzen, reden oder durchgehen. Hat der Hotspot keine solche Aktion, sieht sie ihn an. Beim ersten Mal sagt sie etwas dazu. |
| Langes Drücken (0,4 s) irgendwo | Alle Hotspots der Szene leuchten mit Namen auf, solange der Finger liegt |
| Langes Drücken, dann Loslassen auf einem Hotspot | Mika sieht den Hotspot an, ohne hinzugehen. Loslassen neben einem Hotspot tut nichts. |
| Gegenstand aus der Inventarleiste ziehen | Auf Hotspot: benutzen. Auf Pflanzstelle: pflanzen. Auf anderen Gegenstand: kombinieren. Loslassen außerhalb: zurück in die Leiste |
| Gegenstand auf den Blätterknopf ziehen und kurz halten | Die Leiste zeigt die nächste Seite. So kann man auch Gegenstände von verschiedenen Seiten kombinieren. |
| Tippen auf Gegenstand in der Leiste | Ansehen mit großem Bild und Beschreibung. Hat der Gegenstand eine eigene Aktion (zum Beispiel das Funkgerät), zeigt die Ansicht den Knopf „Benutzen“. |
| Gegenstand auf Mika ziehen | Gegenstand benutzen, wie der Knopf „Benutzen“. Steht Mika vor einem Hotspot, gewinnt sie nur bei Gegenständen mit eigener Aktion, und nur, wenn der Finger näher an ihr ist |
| Tippen auf die Lupe | Alle Hotspots leuchten mit Namen auf, höchstens 6 s oder bis zur nächsten Aktion |
| Tippen während Mika spricht | Ganze Zeile zeigen, dann nächste Zeile |

**Standardaktion (entschieden am 22.12.2026):** Ein Tippen genügt für fast alles. Es gibt kein Verbmenü. Alle Aktionen sind mit einem Finger möglich, ohne Maus und ohne Tastatur:

| Aktion | Touch | Maus |
| --- | --- | --- |
| Laufen | Tippen auf freie Fläche | Klick |
| Nehmen, benutzen, reden, durchgehen | Tippen auf Hotspot | Klick |
| Hotspot ansehen | Langes Drücken, auf dem Hotspot loslassen | Rechtsklick |
| Alle Hotspots zeigen | Langes Drücken | Leertaste halten |
| Gegenstand ansehen | Tippen in der Inventarleiste | Klick in der Leiste |
| Gegenstand benutzen, pflanzen, kombinieren | Ziehen aus der Leiste | Ziehen aus der Leiste |

Hotspots haben auf dem Handy eine Trefferfläche von mindestens 44 × 44 CSS-Pixel, auch wenn das Bild kleiner ist. Liegen zwei Hotspots näher als 44 px beieinander, wählt das Spiel den näheren zur Fingermitte und zeigt seinen Namen kurz an.

- Beim Ziehen zeigt der Hotspot unter dem Finger seinen Namen und die Aktion, zum Beispiel „Leiterling auf Beet A pflanzen“. Erst das Loslassen führt sie aus.
- Die Inventarleiste liegt unten, ist einklappbar und blättert ab 8 Gegenständen (gebaut in M6). Sonst verdeckt sie Hotspots unten rechts.
- Oben rechts: Menü (Speichern, Laden, Einstellungen, Notizzettel, Pflanzenbuch, Gesprächsprotokoll), daneben die Lupe. Beide sind mindestens 44 × 44 CSS-Pixel groß. Das Menü geht auch auf, während jemand spricht. Speichern ist dann gesperrt.
- Der Sprechkasten steht oben, neben Lupe und Menü. Er endet in jeder Textgröße über den Köpfen der Figuren. Streifen und Name haben die Farbe der Figur. Die Auswahl steht unten in 2 Spalten, solange ist die Inventarleiste ausgeblendet.
- Auf dem Handy ist jeder Text mindestens 14 CSS-Pixel und jeder Knopf mindestens 44 × 44 CSS-Pixel groß.
- Der Notizzettel zeigt die offenen Ziele und die erledigten des Kapitels. Es sind dieselben Ziele, zu denen Kalle Hinweise gibt.
- „Weiter“ zeigt nach mehr als 30 Minuten Pause einen Rückblick: Ort, offene Ziele und die letzten 3 Zeilen.
- Ausgänge zeigen einen Pfeil, wenn man sie aufleuchten lässt. Doppeltippen auf einen Ausgang wechselt sofort die Szene.

### Maus und Tastatur

| Eingabe | Wirkung |
| --- | --- |
| Klick | wie Tippen |
| Rechtsklick auf Hotspot | Ansehen |
| Leertaste gedrückt halten | Hotspot-Anzeige |
| Tab, Enter | Hotspots der Reihe nach wählen und benutzen |
| I | Inventar, dann Pfeiltasten und Enter |
| 1 bis 4 | Auswahl im Dialog |
| Esc | Menü |

### Barrierefreiheit

- Kein Rätsel hängt nur an Farbe oder nur an Ton.
- Textgröße in 3 Stufen (für Sprechkasten, Auswahl, Pflanzenbuch und Protokoll), Textgeschwindigkeit in 3 Stufen oder sofort.
- Option „Aktion bestätigen“: Tippen wählt, ein Haken führt aus.
- Vibration beim Nehmen, Pflanzen, Wachsen, bei gelösten Zielen, Kapiteln, Erfolgen und langem Drücken. Schalter in den Einstellungen, nur auf Geräten mit `navigator.vibrate`.
- `prefers-reduced-motion` schaltet Kamerafahrten und Partikel ab.
- Screenreader: Hotspot-Namen, Szenennamen, Meldungen und Dialoge in einer Live-Region. Eine Dialogzeile kommt als Ganzes, nicht Buchstabe für Buchstabe. Vollständige Bedienbarkeit per Screenreader ist kein Ziel von Version 1.
- Alle Einstellungen stehen im Menü unter „Einstellungen“: Sprache, Textgröße, Textgeschwindigkeit, Vibration, Aktion bestätigen. Die Sprache folgt ohne Einstellung dem Browser.

### Stationskarte

- Ab dem Merker `seilbahn` steht oben rechts ein Knopf für die Karte. Sie zeigt alle besuchten Orte. Ein Tipp bringt Mika dorthin.
- Eine Reise ist eine Kette offener Türen (`src/engine/reise.mjs`). Türen, an denen noch etwas passiert, zählen nicht. Passiert beim Betreten eines Orts etwas Neues, endet der Weg dort. So überspringt die Karte keinen Teil der Geschichte, und der Löser braucht keine neue Aktion.
- Orte ohne offenen Weg sind grau.

## 9. Grafikstil und Produktionsaufwand

### Stil „Herbarium“ (entschieden am 22.12.2026)

Die Welt sieht aus wie eine Collage aus einem Herbarium und Notizbuch. Das ist eigen und hält den Aufwand klein.

- Szenen bestehen aus flachen Formen wie ausgeschnittenes Papier, in 3 Ebenen (hinten, Mitte, vorn).
- Leichte Papierstruktur und feine Bleistiftlinien für Details. Beschriftungen in Handschrift wie Etiketten.
- Jedes Gewächshaus hat eine Palette aus 5 Farben. Pflanzen sind die farbigsten Dinge im Bild.
- Figuren sind Gliederpuppen aus 2 bis 6 Papierteilen (Kopf, Rumpf, Arme, Beine). Code bewegt die Teile. Es gibt keine Einzelbild-Animation.
- Figuren atmen, blinzeln und bewegen beim Sprechen den Mund. Mika greift beim Nehmen, Pflanzen und Gießen. Am Funk hält sie das Gerät ans Ohr, beim Gespräch mit Ottokar den Topf in der Hand.
- In jeder Szene bewegt sich mindestens ein Detail, zum Beispiel Wolken, Wasser oder Staub im Licht. Kein bewegtes Detail ist für ein Rätsel nötig. Bei „weniger Bewegung“ im Gerät steht alles still.
- Titel, Nacht, Kapitelkarten und Enden sind Papierbilder über die ganze Bühne. Der Text steht links auf einem Blatt.
- Gesichter haben wenige Formen: Augen, Brauen, Mund in je 4 bis 6 Varianten. Daraus entstehen die Gefühle.
- Pflanzen wachsen sichtbar: Jede Stufe ist eine eigene Zeichnung, der Übergang ist eine kurze Morph-Animation.
- Szenen werden als SVG gezeichnet. Das Spiel zeigt sie scharf in jeder Auflösung.

**Wer zeichnet (entschieden am 22.12.2026):** Claude zeichnet Szenen, Figuren, Gegenstände und Pflanzen als SVG-Code. So gibt es keine Lizenzfragen, und jede Grafik liegt als Text im Repo. Der Stil muss so schlicht sein, dass er sich gut als Code schreiben lässt: klare Pfade, wenige Verläufe, Papierstruktur als ein gemeinsames Muster.

Das Aussehen darf sich nicht an ein bestehendes Adventure anlehnen. Die 3 Probebilder liegen in `docs/stil/`: A Herbarium, B Flach, C Tusche. Das Skript `tools/stilproben/gen.mjs` erzeugt sie aus derselben Geometrie. Der Inhaber hat am 22.12.2026 Probe A gewählt. Probe A ist die Vorlage für Paletten, Papierstruktur, Schatten und Figuren.

### Ton und Musik

- Pro Gewächshaus eine ruhige Musikschleife von 1 bis 2 min, dazu Wind, Tropfen und Rascheln.
- Silbenlaute je Figur für die Textanzeige.
- Musik und Klänge erzeugt der Browser (Web Audio), entschieden am 22.12.2026 (P25, P29). Das Spiel hat keine Audiodateien.
- Musik: ruhige Flächen und eine Spieluhr. Jede Szene gehört zu einer Stimmung (draußen, Station, Haus, Wüste, dunkel, Funk, Finale). Ottokars Melodie kommt in jeder Stimmung vor.
- Kommen später doch Dateien dazu, gilt: nur CC0, nicht CC BY. Jede Datei steht dann mit Quelle, Link, Abrufdatum und Lizenz in `docs/lizenzen.md`.

### Produktionsaufwand (Schätzung)

| Teil | Menge | Aufwand je Stück | Summe |
| --- | --- | --- | --- |
| Szenen | 24 | 6–10 h | 150–240 h |
| Figuren (Gliederpuppen) | 6 | 8–14 h | 50–85 h |
| Gegenstände (Szene und Inventar) | 60 | 0,5–1 h | 30–60 h |
| Pflanzen mit 3 Stufen | 10 | 2–3 h | 20–30 h |
| Geschichte, Rätselplan | 5 Kapitel | 10–20 h | 50–100 h |
| Dialoge Deutsch | rund 2.500 Zeilen | 1–2 min | 40–80 h |
| Übersetzung Englisch und Prüfung | rund 2.500 Zeilen | 0,5–1 min | 20–40 h |
| Musik und Klänge (CC0 suchen, schneiden, abmischen) | 8 Schleifen, 80 Klänge | – | 20–40 h |
| Engine, Skriptsprache, Werkzeuge | – | – | 150–250 h |
| Tests, Spieltests, Feinschliff | – | – | 80–150 h |
| **Summe** | | | **rund 610–1.080 h** |

Die Grafik ist der größte Posten. Weil Claude die SVG-Grafik schreibt, sinkt der Aufwand des Inhabers für Grafik auf Auswahl und Abnahme. Meilenstein M1 misst den echten Aufwand an 2 Szenen. Danach wird die Schätzung neu gerechnet.

### Messung in M1 (22.12.2026)

Gemessen an den Zeitstempeln der Dateien, in einer Claude-Sitzung:

| Teil | Ergebnis | Zeit (Claude) |
| --- | --- | --- |
| Bibliothek Herbarium (`tools/art/herbarium.mjs`) | 119 Zeilen, aus der Stilprobe abgeleitet | rund 5 min |
| 2 Szenen mit 4 Ebenen, Gliederpuppe Mika (5 Teile), 11 Symbole (`tools/art/scenes.mjs`) | 344 Zeilen; Szene „hang“ 66 Zeilen, Szene „tor“ 77 Zeilen | rund 5 min |
| Korrekturen nach Bildschirmfotos | 3 Runden: Maßstab der Figur, Standpunkte, Verdecken von Gernot und Kiste | rund 5 min |
| Skript des Prologs (4 Dateien `.rk`) | 299 Zeilen, 131 Texte | rund 5 min |
| Engine, Übersetzer, Löser, Oberfläche, Tests | rund 1.900 Zeilen | rund 10 min |
| **Ganzer Prototyp** | rund 2.800 Zeilen, 26 Tests, Durchlauf im Browser auf Desktop und Handy | **rund 30 min** |

Folgerungen:

- Für Claude ist eine Szene in Minuten gezeichnet. Der Engpass ist die Abnahme durch den Inhaber, nicht das Zeichnen.
- Die beiden Szenen sind Außenszenen mit wenig Kleinteilen. Innenräume der Gewächshäuser haben mehr Pflanzen und Geräte. Deshalb rechnet die neue Schätzung mit dem Dreifachen.
- Neue Schätzung für den Inhaber: Abnahme je Szene 0,5 bis 1 h, also 12 bis 24 h für 24 Szenen, dazu Figuren und Pflanzen rund 10 h. Die alte Schätzung von 250 bis 415 h für Grafik gilt nur, wenn Menschen zeichnen.
- Der Inhaber hat die beiden Szenen am 22.12.2026 abgenommen. Die Schätzung gilt damit als Planungsgrundlage.

## 10. Skript und Spielstand

### Skriptsprache „Rankenskript“ (entschieden am 22.12.2026)

Das Spiel beschreibt Szenen, Hotspots, Dialoge, Rätsel und Pflanzen in einer eigenen Skriptsprache. Dateien enden auf `.rk`, eine Datei pro Szene oder Dialog. Schlüsselwörter sind Englisch, Texte stehen auf Deutsch direkt im Skript. Der Übersetzer des Skripts zieht die Texte beim Bau in `de.json` heraus. Zur Laufzeit liest das Spiel alle Texte aus den Sprachkatalogen.

**Szene mit Hotspots:**

```
scene gh1 "Haus 1 – Anzucht"
  art gh1.svg
  music gh1_loop
  walk gh1.walk

  spot bed_a "Beet A" at 412,520 size 120,60
    planter light 1 heat 1
    look:
      mika "Ein leeres Beet. Wartet auf bessere Zeiten." #gh1.1
    use watering_can:
      water bed_a
      mika "Prost." #gh1.2

  spot cabinet "Saatgutschrank" at 820,300 size 90,160
    use:
      if not cabinet_open:
        mika "Abgeschlossen. Natürlich." #gh1.3
        hint goal power_on
      else:
        take fuse
        mika "Eine Sicherung. Zwischen den Tütchen. Klar." #gh1.4

  exit yard "Zum Hof" at 40,500 to yard.from_gh1
```

**Dialog mit Auswahl:**

```
dialog gernot_gate
  gernot "Besucherausweis?" #gg.1
  choose:
    - "Ich bin die Kurierin." #gg.2
      gernot "Paragraf 14: Kuriere melden sich 48 Stunden vorher an." #gg.3
      again
    - if has visitor_badge: "Hier, bitte." #gg.4
      gernot "Laminiert. Ordentlich. Treten Sie ein." #gg.5
      set gate_open
      end
    - once "Wie viele Paragrafen hat die Hausordnung?" #gg.6
      gernot "412. Und einen geheimen." #gg.7
      set heard_paragraph_412
      again
    - "Ich muss weiter." #gg.8
      end
```

**Pflanze und Ziel für Hinweise:**

```
plant ladderling "Leiterling"
  seed ladderling_seed
  needs light 1 water 1
  stages sprout vine ladder

goal roof_gh4 "Aufs Dach von Haus 4"
  done when roof_gh4_reached
  via plant ladderling at stage 3 on wall_gh4
  via alt pipes_ladder
  hints:
    1 "Was willst du gerade? Ach ja, aufs Dach von Haus 4." #h.r4.1
    2 "Für hohe Dächer braucht man was Langes. Schau mal in Haus 1." #h.r4.2
    3 "Der Leiterling von gestern ist inzwischen ziemlich lang." #h.r4.3
    4 "Zieh die Leiterling-Ranke an die Wand von Haus 4." #h.r4.4
```

**Bausteine der Sprache:**

| Baustein | Bedeutung |
| --- | --- |
| `scene`, `spot`, `exit`, `planter` | Szene, Hotspot, Ausgang, Pflanzstelle |
| `look:`, `use:`, `use ITEM:`, `talk:` | Reaktionen eines Hotspots |
| `dialog`, `choose`, `once`, `again`, `end`, `goto` | Dialoge und Sprünge |
| `if`, `else`, `has`, `stage`, `chapter` | Bedingungen |
| `set`, `clear`, `take`, `drop`, `give`, `combine` | Zustand ändern |
| `plant`, `water`, `dig`, `grow` | Pflanzen |
| `goal`, `via`, `via alt`, `hints` | Ziele, Lösungswege, Hinweise |
| `mika`, `gernot`, `sporn`, `kalle`, `ottokar`, `pfiff` | Wer spricht |
| `#id` | Feste Text-ID. Das Werkzeug `tools/rk-ids` vergibt fehlende IDs. |

Ein Merker ist ein Name ohne Wert (gesetzt oder nicht). Zähler gibt es nur, wo nötig, zum Beispiel `count batteries`. Mehr Logik kann die Sprache nicht. Das hält sie prüfbar.

**Warum eine eigene Sprache:** Bestehende Dialogsprachen beschreiben keine Szenen, Pflanzstellen und Ziele. Mit einer eigenen Sprache kann der Löser jeden Weg durch das Spiel prüfen (Kapitel 12).

### Spielstand

Das Spiel speichert lokal im `localStorage`. Ein Spielstand ist kleiner als 20 KB.

| Schlüssel | Inhalt |
| --- | --- |
| `gw7.v1.settings` | Sprache, Textgröße, Textgeschwindigkeit, Lautstärke, Aktion bestätigen |
| `gw7.v1.slot.auto` | Automatischer Spielstand, nach jedem Szenenwechsel und jedem gelösten Rätsel |
| `gw7.v1.slot.1` … `gw7.v1.slot.3` | 3 Speicherplätze von Hand |
| `gw7.v1.slot.kapitel4` | Stand vom Beginn von Kapitel 4 für „Anderes Ende ansehen“ |
| `gw7.v1.slot.backup` | Sicherung des automatischen Spielstands vor einem neuen Spiel oder einem Import |
| `gw7.v1.meta` | Gefundene Enden, Erfolge mit Zeitpunkt, Hinweiszähler, gesamte Spielzeit |
| `truegames.progress` | Fortschritt für die TrueGames-App (Kapitel 11) |

**Format eines Spielstands:**

```js
{
  v: 1,                          // Format des Spielstands
  script: "a1b2c3",              // Prüfsumme der Skriptversion
  savedAt: "2026-12-22T18:00:00Z",
  chapter: 2,
  scene: "gh4", pos: [512, 540], facing: "left",
  inventory: ["watering_can", "fuse", "ladderling_seed"],
  flags: ["gate_open", "heard_paragraph_412"],
  counters: { batteries: 1 },
  plants: { bed_a: { plant: "ladderling", stage: 2, water: 1 } },
  seen: ["gg.6"],                // benutzte Auswahlen (für grau)
  hints: { roof_gh4: 2 },        // höchste Hinweisstufe je Ziel
  playtime: 5400,                // Sekunden
  log: [["gernot", "gh.0"]]       // Protokoll: Figur und Text-ID, höchstens 50 Zeilen; fehlt in alten Ständen
  visited: ["hang", "tor"]        // besuchte Orte für die Stationskarte; fehlt in alten Ständen
}
```

- Wenn sich das Skript ändert, prüft das Spiel beim Laden die Prüfsumme. Eine Migrationstabelle benennt alte Merker und Gegenstände um. Unbekannte Merker ignoriert das Spiel.
- „Alles exportieren“ (Menü „Daten“) schreibt alle Plätze, Erfolge und Enden in eine Datei. So kann man das Gerät wechseln, ohne Server. Einstellungen sind nicht dabei. Format: `kind: "gewaechshaus-7-sicherung"`, `v: 1`, `slots`, `meta` (`src/save/bundle.mjs`).
- Beim Import einer solchen Datei fragt das Spiel nach und ersetzt dann die belegten Plätze. Das laufende Spiel wird zur Sicherung. Erfolge und Enden beider Geräte legt das Spiel zusammen. Unlesbare Plätze lässt es weg.
- Dateien mit einem einzelnen Spielstand (vor 0.13.0) gehen weiter. Dafür wählt man den Platz. Einen belegten Platz überschreibt das Spiel erst nach einer Rückfrage.
- „Neues Spiel“ fragt nach, wenn es einen automatischen Spielstand gibt. Der bisherige Stand bleibt als „Sicherung“ und steht unter „Laden“. Ein Stand ganz am Anfang (Prolog, leeres Gepäck) ersetzt keine Sicherung.
- Kann das Spiel einen Stand nicht lesen, zeigt es eine Meldung und lässt den Stand unverändert.
- „Alle Daten löschen“ im Menü „Daten“ löscht alle Schlüssel mit dem Präfix, `truegames.progress` und die Einträge der Diagnose. Danach lädt das Spiel neu.

## 11. Fortschritt und Katalog

### Fortschritt für die TrueGames-App (`truegames.progress` v1)

Das Spiel schreibt `localStorage['truegames.progress']` im Format v1 nach den Regeln in `truegames-catalog` (`docs/progress.md`, Prüfung mit `tools/check-progress.mjs`). Das Format liegt dort seit dem 22.12.2026 auf `main` (Commit a8fbcef). Gebaut in `src/save/progress.mjs`, eine Datei aus dem Browser-Durchlauf besteht die Prüfung. Es nutzt kein `xp` und kein `level`, nur Erfolge und Zahlen.

| Erfolg (`id`) | Deutsch | Englisch |
| --- | --- | --- |
| `kapitel_1` … `kapitel_4` | Schließe Kapitel 1 … 4 ab | Finish chapter 1 … 4 |
| `ende_abflug` | Ende: Abflug | Ending: Take-off |
| `ende_gaertnerin` | Ende: Neue Gärtnerin | Ending: The new gardener |
| `ende_wildwuchs` | Ende: Wildwuchs | Ending: Overgrown |
| `ende_urlaub` | Geheimes Ende | Secret ending |
| `gruener_daumen` | Nutze alle 4 Wachstumswege | Use all 4 growth paths |
| `pflanzenbuch` | Ziehe jede Pflanze einmal groß | Grow every plant once |
| `ohne_kalle` | Schließe ein Kapitel ohne Hinweis ab | Finish a chapter without a hint |
| `paragraf_412` | Finde den geheimen Paragrafen | Find the secret paragraph |

| Zahl (`stats`) | Bezeichnung de / en |
| --- | --- |
| `kapitel` | Kapitel / Chapters |
| `enden` | Gefundene Enden / Endings found |
| `raetsel_prozent` | Gelöste Rätsel in Prozent / Puzzles solved (%) |
| `pflanzen` | Gezogene Pflanzen / Plants grown |
| `spielzeit_h` | Spielzeit in Stunden / Hours played |

Das Spiel zeigt dieselben Erfolge im Menü unter „Erfolge“ und meldet jeden neuen einmal. `pflanzenbuch` zählt jede Pflanze, die mindestens eine Stufe gewachsen ist, auch über mehrere Spiele.

Das Spiel schreibt die Datei bei jedem automatischen Speichern neu. `raetsel_prozent` bezieht sich auf die Ziele der fertigen Kapitel. Ein Kapitel gilt als abgeschlossen, wenn das nächste beginnt. Den Zeitpunkt des ersten Erreichens merkt es sich in `gw7.v1.meta`.

### Katalog-Eintrag (Entwurf)

- `id: gewaechshaus-7`, Titel „Gewächshaus 7“ (englisch „Greenhouse 7“, prüfen). `type: pwa`, `orientation: landscape`, `durationMin: 30` (typische Sitzung), `offline: true`, `inGameAds: false`, `isOwnTitle: true`, `hasDemoOrLite: false`.
- `ageRating.usk: 6` wegen der Bruchlandung (entschieden am 22.12.2026). Darum muss das Spiel selbst unter „Info“ einen Hinweis zur Altersfreigabe zeigen (`CONTRIBUTING.md`).
- Kategorie: neue Kategorie `abenteuer` (entschieden am 22.12.2026). Sie steht seit dem 22.12.2026 in `catalog.meta.json` von `truegames-catalog`.
- `web.allowedHosts`: nur der eigene Host.
- `saveInfo`: „Spielstand mit 3 Speicherplätzen nur auf diesem Gerät. Export als Datei möglich.“
- `truegamesProgress: true`.
- **Vollständig beim Eintrag:** Das Spiel kommt erst in den Katalog, wenn alle Kapitel und Enden fertig sind. Kein Kapitel darf gesperrt oder als „kommt bald“ angezeigt werden. Episoden gibt es nicht (entschieden am 22.12.2026).

## 12. Tests

| Ebene | Was | Werkzeug |
| --- | --- | --- |
| Skript | Übersetzer meldet Syntaxfehler mit Datei und Zeile; jede Text-ID ist eindeutig; jeder Gegenstand, Merker und Ausgang ist definiert | `node --test` |
| Löser | Sucht alle Wege durch jedes Kapitel. Jedes Kapitel ist lösbar. Es gibt keinen Zustand ohne Weg zum Kapitelende (keine Sackgasse). | `tools/solve`, `node --test` |
| Wachstum | Für jedes Ziel mit Pflanze: lösbar ohne diese Pflanze und ohne Zeitlampe (Ausweichweg) | `tools/solve` |
| Enden | Jedes Ende ist erreichbar. Der Löser nennt den kürzesten Weg. | `tools/solve` |
| Hinweise | Jedes Ziel hat 4 Hinweisstufen; in jedem erreichbaren Zustand findet das Hinweissystem ein offenes Ziel | `tools/solve` |
| Laufzeit | Interpreter ohne Grafik: Aktion plus Zustand ergibt denselben neuen Zustand (deterministisch); Speichern und Laden ergeben denselben Zustand | `node --test` |
| Spielstand | Migration aller alten Formate; kaputter Spielstand führt zu Meldung, nicht zum Absturz | `node --test` |
| Lizenzen | jede Ton-, Schrift- und Bilddatei steht in `docs/lizenzen.md` mit CC0 oder eigener Herkunft | `node --test` |
| Sprachen | gleiche Schlüssel in `de.json` und `en.json`, Zeilenlänge passt ins Textfeld, kein Text im Code | `node --test` |
| Durchspielen | Der Löserweg läuft als Klickfolge im Browser durch jedes Kapitel, mit echten Touch-Ereignissen im Handy-Format (`npm run e2e`), dazu mit der Maus (`npm run e2e:maus`) | Playwright |
| Komfort | Rennen, Lupe, Menü beim Sprechen, Ziehen auf Mika, Kalle, Tonpause mit Touch (`npm run e2e:bedienung`) | Playwright |
| Lesbarkeit | Schrift ab 14 px, Ziele ab 44 px, Sprechkasten über den Köpfen, Notizzettel, Rückblick, Protokoll bei 844 × 390 und 640 × 360 (`npm run e2e:lesbarkeit`) | Playwright |
| Komfort | Stationskarte, Sicherung, Erfolge, Vibration, Verhalten bei Fehlern (`test/komfort.test.mjs`, `npm run e2e:komfort`) | `node --test`, Playwright |
| Leben und Bilder | bewegte Szenen und Figuren, Papierbilder, Stillstand bei „weniger Bewegung“ (`test/leben.test.mjs`, `npm run e2e:leben`) | `node --test`, Playwright |
| Datenverlust | Rückfragen, Sicherung, Import, Löschen und Endkarte mit Touch (`npm run e2e:daten`) | Playwright |
| Bedienung | Tippen, langes Drücken, Ziehen aus der Leiste, Querformat-Hinweis, Tastatur | Playwright |
| Leistung | 60 Bilder pro Sekunde in der größten Szene auf einem Mittelklasse-Handy; Szenenwechsel unter 300 ms | Playwright mit CPU-Drosselung |
| Fortschritt | `truegames.progress` besteht `tools/check-progress.mjs` | Node |
| Datenschutz | nur eigener Host, keine Cookies, keine Anfragen nach außen | Playwright-Netzwerkprüfung |
| Offline | Start ohne Netz nach erstem Besuch, alle Szenen im Cache | Playwright, Service Worker |
| Spieltest | Mindestens 5 Personen spielen jedes Kapitel ohne Vorwissen. Gemessen: Hinweise pro Ziel, Stellen ohne Fortschritt über 5 min | Beobachtung, Notizen |

## 13. Meilensteine

1. **M0** Design abgenommen. Erledigt am 22.12.2026. Die Prüfung des Namens in den Markenregistern läuft parallel.
2. **M1** Prototyp im Stil Herbarium (Probebilder erledigt am 22.12.2026): Prolog mit 2 Szenen als Prototyp: Laufen, Hotspots, Inventar, ein Dialog, eine Pflanze über eine Nacht. Misst den echten Aufwand pro Szene. **Gebaut und abgenommen am 22.12.2026.** Ergebnis: Kapitel 9 (Messung), Syntax: [rankenskript.md](rankenskript.md).
3. **M2** Werkzeuge: Rankenskript-Übersetzer, Löser, Graph-Zeichner, Hinweissystem, Spielstand, Entwickleransicht (Merker setzen, Szene springen). **Gebaut und abgenommen am 22.12.2026.** Dazu Wegfindung, Ebenen vor Mika und einklappbare Inventarleiste. Der Schreiber für `truegames.progress` folgte in M3.
4. **M3** Prolog und Kapitel 1 vollständig, mit Grafik, Musik und Tests. Erster Spieltest. **Gebaut und abgenommen am 22.12.2026.** Fertig: 4 neue Szenen (Hof, Haus 1, Haus 2, Funkraum), Rätsel nach der Rätselliste in Kapitel 4, Pflanzenbuch, Protokoll, Silbenlaute und Klänge, Tests bis zum Ende von Kapitel 1. Offen: Musik (Entscheidung des Inhabers) und der Spieltest selbst ([spieltest.md](spieltest.md)).
5. **M4** Kapitel 2. **Gebaut und abgenommen am 22.12.2026.** Fertig: 4 neue Szenen (Pilzkeller, Wasserwerk, Dach, Seilbahn), Frau Pfiff, 4 Ziele mit Pflanzenweg und Ausweichweg nach der Rätselliste in Kapitel 4, Pflanzgut für Kapitel 3, Durchlauf im Browser bis zum Ende von Kapitel 2.
6. **M5** Kapitel 3. **Gebaut und abgenommen am 22.12.2026.** Fertig: 4 neue Szenen (Bergstation, Haus 5, Haus 6, Stollen), 4 Ziele nach der Rätselliste in Kapitel 4, Pflanzgut für Kapitel 4, Durchlauf im Browser bis zum Ende von Kapitel 3.
7. **M6** Kapitel 4. **Gebaut und abgenommen am 22.12.2026.** Fertig: Haus 7, 5 Ziele, 4 Enden mit „Anderes Ende ansehen“, Musik im Browser, Durchlauf im Browser bis zum Ende „Abflug“. Die ganze Geschichte ist auf Deutsch spielbar. Offen: englische Texte, Spieltest.
8. **M7** Englisch, Barrierefreiheit, Feinschliff, Spieltest der ganzen Geschichte. **In Arbeit.** Fertig: englische Texte (1.010 Skripttexte, Oberfläche, Schilder), Sprachwahl, Textgröße, Textgeschwindigkeit, „Aktion bestätigen“, Ansagen für Screenreader. Eine zweite, unabhängige Prüfung der Übersetzung hat 99 Zeilen verbessert (Ortsnamen einheitlich, US-Englisch, Witze). Der Durchlauf im Browser läuft auf Deutsch und Englisch (`npm run e2e -- --en`). Offen: Lesen durch einen Menschen mit gutem Englisch, Spieltest.
9. **M8** Katalogreif: PWA offline, Screenshots, Kuratierungs-Checkliste, Katalog-Eintrag. **Abgeschlossen am 23.12.2026.** Fertig: Version 0.8.0 nach dem Schema des Kerns (live: 0.8.1), Offline-Betrieb mit Service Worker, Worker für Cloudflare, freiwillige Diagnose über `truegames-core` v0.8.0 ([betrieb.md](betrieb.md)), Bilder, Entwurf des Katalog-Eintrags und Kuratierungs-Checkliste ([katalog/checkliste.md](katalog/checkliste.md)). Live seit 22.12.2026 unter `https://gewaechshaus-7.byoernn.workers.dev/`. Im Katalog seit 23.12.2026. Offen: Test in der TrueGames-App, Markenrecherche.

Ein Test-Deploy erfolgt nur nach Freigabe des Inhabers. Der Katalog-Eintrag erfolgt erst nach M8.

## 14. Abgrenzung zu bekannten Werken

Stand der Prüfung: 22.12.2026, Websuche und bekannte Werke. Quellen abgerufen am 22.12.2026.

Gewächshaus 7 nutzt bekannte Genre-Bausteine: Funk als einzige Verbindung, ein Roboter als Mitbewohner, eine Pflanze, die wächst und hilft. Die Prüfung sucht Werke, denen eine Figur oder ein Ort zu nahe kommt.

| Unser Teil | Ähnliches Werk | Ähnlichkeit | Abstand, der gelten muss |
| --- | --- | --- | --- |
| Gernot, Hauswart-Roboter mit Besen | Spielfilm „WALL-E“ (Aufräum-Roboter); Spiel [Rumu](https://rawg.io/games/rumu) (Putzroboter als Spielfigur) | Roboter, der putzt | Gernot hat keine Fernglas-Augen, keine Raupen und keinen Müllwürfel. Seine Eigenart ist die Hausordnung, nicht das Putzen. Er ist nie die Spielfigur. |
| Sporn nur über Funk, mit Geheimnis | Spiel „Firewatch“ (Funk mit der Vorgesetzten in der Wildnis) | Eine Stimme über Funk, die etwas verschweigt | Kein Feuerturm, kein Waldbrand, keine Romanze. Ton humorvoll statt ernst. Funk ist Werkzeug für Hinweise (Kalle) und Geschichte (Sporn). |
| Ottokar, sprechende Pflanze | Musical und Film „Der kleine Horrorladen“ (fleischfressende Pflanze); Spiele mit fleischfressender Pflanze als Running Gag | Pflanze, die spricht und wächst | Ottokar frisst nichts und niemanden, singt nicht und wird nicht bedrohlich. Er ist neugierig und spricht mit eigener Grammatik. |
| Pflanzenwesen, Rettung eines großen Gewächses | Spiel [Botanicula](https://www.pcgamer.com/botanicula-review) (Pflanzenwesen retten einen Baum) | Pflanzen-Thema, Point-and-Click | Menschliche Spielfigur, Forschungsstation, Funk, Wachstum über Nächte. Keine kleinen Samenwesen als Gruppe. |
| Station voller Pflanzen | Spiel [Growbot](https://store.steampowered.com/app/661680/Growbot/) (Raumstation mit Pflanzen) | Station mit Pflanzen als Schauplatz | Bergstation mit Glas und Gletscher, kein Weltall, keine Kristall-Musik-Rätsel. |
| Namen Gernot, Ottokar, Mika Lorbeer, Station Moosgrat | – | Die Websuche fand keine Spielfigur oder Spielwelt mit diesen Namen | – |

**Regeln für die weitere Arbeit**

1. Neue Figuren, Orte und Witze prüft Claude vor dem Schreiben gegen diese Tabelle und gegen bekannte Adventures.
2. Kein Witz darf ein bekanntes Zitat, eine bekannte Szene oder einen bekannten Running Gag nachstellen.
3. Das Aussehen der Figuren folgt nur der Probe A in `docs/stil/`, nicht einer Vorlage aus anderen Werken.
4. Wenn eine Ähnlichkeit auffällt, ändert Claude die Figur und trägt das hier ein.
