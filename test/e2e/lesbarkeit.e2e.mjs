// Ende-zu-Ende-Test der Lesbarkeit auf dem Handy: Schrift ab 14 px, Ziele ab 44 px, Sprechkasten frei von Köpfen,
// Notizzettel, Rückblick, gespeichertes Protokoll. Aufruf: node test/e2e/lesbarkeit.e2e.mjs
import fs from 'node:fs';
import { T, save, touchRunner } from './touch-hilfe.mjs';

const json = f => JSON.parse(fs.readFileSync(new URL(`../../src/${f}`, import.meta.url), 'utf8'));
const game = json('gen/game.json'), texts = { de: { ...json('gen/de.json'), ...T }, en: { ...json('i18n/en.json'), ...json('i18n/ui.en.json') } };
const { section, check, finish } = await touchRunner(8077);
const old = save({ chapter: 2, book: ['leiterling', 'brummbovist', 'duftfahne'], savedAt: '2026-12-22T18:00:00Z', flags: ['gate_open', 'staff', 'strom', 'gernot_met', 'entered_station', 'knows_kalle'], log: [['gernot', 'gh.0'], ['kalle', 'gibt.es.nicht'], ['niemand', 'gh.0']] });

// Oberster Kopf aller Standpunkte (Figur 390 hoch, Maßstab nach Tiefe)
let head = 720;
for (const sc of Object.values(game.scenes)) {
  const [y1, s1, y2, s2] = sc.depth;
  for (const { stand: [, y] } of sc.spots) head = Math.min(head, y - 390 * (s1 + (s2 - s1) * Math.max(0, Math.min(1, (y - y1) / (y2 - y1)))));
}
// Alle Auswahlen des Spiels
const groups = [];
(function walk(o) { if (o && typeof o === 'object') { if (Array.isArray(o.opts)) groups.push(o.opts.map(x => x.id)); Object.values(o).forEach(walk); } })(game.dialogs);

// Sichtbare Texte unter 14 und Knöpfe unter 44 CSS-Pixeln
const tooSmall = page => page.evaluate(() => {
  const k = document.getElementById('stage').getBoundingClientRect().width / 1280, bad = new Set();
  for (const e of document.querySelectorAll('#stage *')) {
    const q = e.getBoundingClientRect();
    if (!q.width || !q.height || getComputedStyle(e).visibility === 'hidden' || e.closest('.sr')) continue;
    const own = [...e.childNodes].some(c => c.nodeType === 3 && c.textContent.trim());
    if (own && parseFloat(getComputedStyle(e).fontSize) * k < 13.95) bad.add(`Schrift: ${e.textContent.slice(0, 25)}`);
    if (e.tagName === 'BUTTON' && Math.min(q.width, q.height) < 43.9) bad.add(`Ziel: ${e.id || e.textContent.slice(0, 25)}`);
  }
  return [...bad];
});

const run = (w, h) => section(`${w} × ${h}`, { auto: old, 1: old }, async t => {
  const { page, card, panel, spot, settle, shown } = t;
  await page.setViewportSize({ width: w, height: h });
  await page.waitForTimeout(200);
  const size = async name => { const bad = await tooSmall(page); check(!bad.length, `${name}: Schrift und Ziele groß genug${bad.length ? ` (${bad.join(', ')})` : ''}`); };
  await size('Titel');
  await card(T['ui.continue']);
  await page.waitForFunction(() => window.gw7.stage.sceneId && !document.getElementById('panel').hidden);
  const recap = await page.locator('#panel').innerText();
  check(recap.includes(T['ui.recap']) && await page.locator('#panel .notes li').count() > 0 && !recap.includes('null'), 'Nach einer Pause zeigt „Weiter“ den Rückblick');
  check(await page.locator('#panel .log p').count() === 1 && recap.includes(texts.de['gh.0']), 'Gespeichertes Protokoll ist da, unbekannte Zeilen fallen weg');
  await size('Rückblick');
  await panel(T['ui.recap.go']);
  await size('Szene');
  await spot('gernot');
  await page.waitForSelector('#say:not([hidden])');
  await size('Sprechkasten');
  const colour = who => page.evaluate(who => { const s = document.getElementById('say'); if (who) s.dataset.who = who; return [s.dataset.who, getComputedStyle(s.querySelector('.who')).color]; }, who);
  check((await colour())[0] === 'gernot', 'Der Kasten kennt die sprechende Figur');
  const all = []; for (const who of ['mika', 'gernot', 'sporn', 'kalle', 'ottokar', 'pfiff']) all.push((await colour(who))[1]);
  check(new Set(all).size === 6, 'Jede Figur hat eine eigene Farbe');
  await settle();
  check(await shown('choices'), 'Auswahl ist offen');
  await size('Auswahl');
  await page.locator('#menuBtn').tap();
  await size('Menü');
  for (const key of ['ui.notes', 'ui.book', 'ui.log', 'ui.settings', 'ui.load', 'ui.data', 'ui.info']) {
    await page.locator('#panel button', { hasText: T[key] }).first().tap();
    await size(T[key]);
    await panel(T['ui.back']);
  }
  // Alle Texte des Spiels in Schriftgröße „Groß“ einsetzen und messen
  const m = await page.evaluate(({ texts, groups }) => {
    document.body.className = 'ts-2';
    const say = document.getElementById('say'), ch = document.getElementById('choices'), r = { say: 0, choice: 720 };
    say.hidden = false; ch.hidden = false;
    for (const T of Object.values(texts)) {
      for (const text of Object.values(T)) if (text.length <= 140) { say.querySelector('.text').textContent = text; r.say = Math.max(r.say, say.offsetTop + say.offsetHeight); }
      for (const g of groups) {
        ch.replaceChildren(...g.map((id, i) => { const b = document.createElement('button'), n = document.createElement('span'); n.className = 'n'; n.textContent = i + 1; b.append(n, T[id]); return b; }));
        r.choice = Math.min(r.choice, ch.offsetTop);
      }
    }
    return r;
  }, { texts, groups });
  check(m.say < head, `Sprechkasten endet über jedem Kopf (${m.say} < ${Math.round(head)})`);
  check(m.choice > m.say, `Auch die größte Auswahl passt unter den Kasten (${m.choice} > ${m.say})`);
});

await Promise.all([
  run(844, 390),
  run(640, 360),
  section('Protokoll speichern', { auto: save() }, async t => {
    const { page, card, spot, settle } = t;
    await card(T['ui.continue']);
    await page.waitForFunction(() => window.gw7.stage.sceneId && document.querySelector('#inv .item'));
    check(!await t.shown('panel'), 'Ohne Pause kommt kein Rückblick');
    await spot('gernot');
    await settle();
    for (let i = 0; i < 12 && await t.shown('choices'); i++) { await page.locator('#choices button').last().tap(); await settle(); }
    // App in den Hintergrund: Das Spiel speichert
    await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange', { bubbles: true })); });
    const n = (await t.read('auto')).log?.length;
    check(n > 1, 'Beim Verlassen der App steht das Protokoll im Spielstand');
    await page.reload();
    await card(T['ui.continue']);
    await page.waitForFunction(() => window.gw7.stage.sceneId);
    await page.locator('#menuBtn').tap();
    await t.panel(T['ui.log']);
    check(await page.locator('#panel .log p').count() === n, `Das Protokoll übersteht das Neuladen (${n} Zeilen)`);
  }),
]);
await finish('E2E Lesbarkeit');
