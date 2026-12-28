// Lage der Orte auf der Stationskarte (1180 × 580). Das Bild zeichnet tools/art/karte.mjs, die Knöpfe setzt main.mjs.
export const MAP_W = 1180, MAP_H = 580;
export const PLACES = {
  haus5: [688, 60], haus6: [884, 60], stollen: [1080, 60], bergstation: [884, 175],
  dach4: [492, 175], haus4: [492, 290], seilbahn: [688, 290],
  haus1: [100, 290], haus2: [296, 290], tor: [100, 405], hof: [296, 405], haus7: [492, 405],
  hang: [100, 520], haus3: [296, 520], funkraum: [492, 520],
};
export const WAYS = [
  ['hang', 'tor'], ['tor', 'hof'], ['hof', 'haus1'], ['hof', 'haus2'], ['hof', 'haus3'], ['hof', 'haus4'], ['hof', 'haus7'], ['hof', 'funkraum'],
  ['haus4', 'dach4'], ['haus4', 'seilbahn'], ['bergstation', 'haus5'], ['bergstation', 'haus6'], ['bergstation', 'stollen'],
];
