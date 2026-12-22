# Rätselgraph (erzeugt)

Diese Datei erzeugt `npm run graph` aus dem Skript. Nicht von Hand ändern.

Ein Pfeil von A nach B heißt: B ist in keinem erreichbaren Zustand ohne A erledigt. Ziele ohne Pfeil zueinander kann man in beliebiger Reihenfolge lösen.

```mermaid
flowchart TD
  gaeste["Schlafen gehen"]
  strom["Strom wieder anschalten"]
  gernot["Gernot überzeugen"]
  funkraum["Mit Sporn im Funkraum sprechen"]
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
  kiste --> saat
  saat --> giessen
  weg --> pfoertner
  giessen --> station
  pfoertner --> station
```
