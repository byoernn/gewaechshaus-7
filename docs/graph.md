# Rätselgraph (erzeugt)

Diese Datei erzeugt `npm run graph` aus dem Skript. Nicht von Hand ändern.

Ein Pfeil von A nach B heißt: B ist in keinem erreichbaren Zustand ohne A erledigt. Ziele ohne Pfeil zueinander kann man in beliebiger Reihenfolge lösen.

```mermaid
flowchart TD
  gaeste["Schlafen gehen"]
  strom["Strom wieder anschalten"]
  gernot["Gernot überzeugen"]
  funkraum["Mit Sporn im Funkraum sprechen"]
  wasser["Wasser für die Station"]
  seilbahn["Die Seilbahn frei machen"]
  ottokar["Dem Sämling einen Namen geben"]
  bericht["Sporn berichten"]
  archiv["Sporns Laborbuch finden"]
  stollentuer["Die Stollentür öffnen"]
  wurzeln["Zu den Wurzeln"]
  rede["Sporn zur Rede stellen"]
  eis["Das Eis an Haus 7 tauen"]
  siegel["Gernots Siegel lösen"]
  segler["Den Segler flugbereit machen"]
  mutter["Die Mutterpflanze wecken"]
  wahl["Entscheiden"]
  kiste["Die Kiste öffnen"]
  saat["Den Samen einpflanzen"]
  giessen["Den Samen gießen"]
  pfoertner["Am Pförtner vorbeikommen"]
  station["In die Station gehen"]
  weg["Den Weg zur Station finden"]
  station --> gaeste
  gaeste --> strom
  gaeste --> gernot
  strom --> funkraum
  gernot --> funkraum
  funkraum --> wasser
  funkraum --> seilbahn
  funkraum --> ottokar
  wasser --> bericht
  seilbahn --> bericht
  ottokar --> bericht
  bericht --> archiv
  bericht --> stollentuer
  stollentuer --> wurzeln
  archiv --> rede
  wurzeln --> rede
  rede --> eis
  rede --> siegel
  rede --> segler
  eis --> mutter
  siegel --> mutter
  mutter --> wahl
  kiste --> saat
  saat --> giessen
  weg --> pfoertner
  giessen --> station
  pfoertner --> station
```
