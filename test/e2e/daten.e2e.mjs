// Ende-zu-Ende-Test mit echtem Touch: Tafeln bleiben offen, kein Spielstand geht ungefragt verloren.
// Aufruf: node test/e2e/daten.e2e.mjs. Läuft alle Prüfungen durch und meldet am Ende die Fehler.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { start } from '../../tools/serve.mjs';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const T = JSON.parse(fs.readFileSync(new URL('../../src/i18n/ui.de.json', import.meta.url), 'utf8'));
const PORT = 8075, P = 'gw7.v1.slot.';
const server = await start(PORT);
const browser = await chromium.launch();
const failed = [];
const check = (ok, msg) => { console.log(`  ${ok ? '✓' : '✗'} ${msg}`); if (!ok) failed.push(msg); };

// Spielstand im Format der Version 0.8.1 (Szene, Merker und Kapitel nach Bedarf)
const save = (o = {}) => ({
  v: 1, script: 'alt', savedAt: '2026-12-22T18:00:00Z', chapter: 4, book: [], hintLog: {}, scene: 'hof', pos: [600, 600], facing: 'right',
  inventory: ['funkgeraet', 'zange'], flags: ['gate_open'], counters: { n: 1, nights: 1, hintCount: 0 }, plants: {}, seen: [], hints: {}, playtime: 5000, finished: false, ...o,
});

// Jeder Abschnitt startet mit frischem Browser-Speicher und den angegebenen Plätzen
async function section(name, slots, fn) {
  console.log(name);
  const ctx = await browser.newContext({ ...devices['iPhone 13 landscape'], locale: 'de-DE' });
  const page = await ctx.newPage();
  page.setDefaultTimeout(4000);
  page.on('pageerror', e => check(false, `${name}: Fehler auf der Seite: ${e.message}`));
  const h = {
    page,
    read: slot => page.evaluate(k => JSON.parse(localStorage.getItem(k)), P + slot),
    st: () => page.evaluate(() => ({ busy: window.gw7.busy, scene: window.gw7.state?.scene, chapter: window.gw7.state?.chapter })),
    shown: id => page.evaluate(id => !document.getElementById(id).hidden, id),
    card: text => page.locator('#card button', { hasText: text }).tap(),
    panel: text => page.locator('#panel button', { hasText: text }).tap(),
    async spot(id) {
      const [x, y] = await page.evaluate(id => {
        const r = window.gw7.findSpot(id).rect, s = document.getElementById('stage').getBoundingClientRect();
        return [s.left + (r[0] + r[2] / 2) * s.width / 1280, s.top + (r[1] + r[3] / 2) * s.height / 720];
      }, id);
      await page.touchscreen.tap(x, y);
    },
    // Zeilen mit dem Finger wegtippen, bis Auswahl, Karte oder Ruhe erreicht ist
    async settle() {
      for (let i = 0; i < 250; i++) {
        if (await h.shown('choices') || await h.shown('card')) return;
        if (await h.shown('say')) { const b = await page.locator('#say').boundingBox(); if (b) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); }
        else if (!(await h.st()).busy) return;
        await page.waitForTimeout(30);
      }
      throw new Error('Spiel hängt');
    },
  };
  try {
    await page.goto(`http://127.0.0.1:${PORT}/?nosw`);
    await page.waitForSelector('#card:not([hidden]) button');
    await page.evaluate(([P, slots]) => { for (const [k, v] of Object.entries(slots)) localStorage.setItem(P + k, JSON.stringify(v)); }, [P, slots]);
    await page.reload();
    await page.waitForSelector('#card:not([hidden]) button');
    await fn(h);
  } catch (e) { check(false, `${name}: ${e.message.split('\n')[0]}`); }
  await ctx.close();
}

await Promise.all([
  section('Gegenstandstafel', { auto: save() }, async ({ page, card, panel, shown }) => {
    await card(T['ui.continue']);
    await page.waitForTimeout(300);
    let open = 0;
    for (let i = 0; i < 5; i++) {
      await page.locator('#inv .item[data-item="funkgeraet"]').tap();
      await page.waitForTimeout(120);
      if (await shown('panel')) { open++; await page.touchscreen.tap(120, 60); await page.waitForTimeout(60); }
    }
    check(open === 5, `Tafel bleibt nach dem Antippen offen (${open} von 5)`);
    check(!(await shown('panel')), 'Tippen neben die Tafel schließt sie');
    await page.locator('#inv .item[data-item="funkgeraet"]').tap();
    await panel(T['ui.use']);
    await page.waitForTimeout(200);
    check(await shown('say') || await shown('choices'), '„Benutzen“ startet den Funkruf');
  }),

  section('Neues Spiel auf dem Titel', { auto: save() }, async ({ page, card, panel, st, read, settle }) => {
    await card(T['ui.new']);
    await page.waitForTimeout(300);
    check((await st()).scene === undefined && (await read('auto')).chapter === 4, 'Rückfrage statt sofortigem Start');
    await panel(T['ui.no']);
    check((await read('auto')).chapter === 4, '„Nein“ lässt den Stand in Ruhe');
    await card(T['ui.new']);
    await panel(T['ui.yes']);
    await settle();
    check((await read('auto')).chapter === 0 && (await read('backup'))?.chapter === 4, '„Ja“ startet neu, der alte Stand liegt als Sicherung bereit');
    await page.reload();
    await page.waitForSelector('#card:not([hidden]) button');
    await card(T['ui.load']);
    await panel(T['ui.slot.backup']);
    await page.waitForTimeout(300);
    check((await st()).chapter === 4, 'Sicherung lässt sich laden');
  }),

  section('Neues Spiel ohne Spielstand', {}, async ({ page, card, st }) => {
    await card(T['ui.new']);
    await page.waitForTimeout(300);
    check((await st()).scene === 'hang', 'Ohne Spielstand keine Rückfrage');
  }),

  section('Unlesbarer Spielstand', { auto: save({ scene: 'gibtsnicht' }) }, async ({ page, card, read, st }) => {
    await card(T['ui.continue']);
    await page.waitForTimeout(400);
    check((await st()).scene === undefined && (await read('auto')).chapter === 4, '„Weiter“ überschreibt ihn nicht mit einem neuen Spiel');
  }),

  section('Endkarte', { 1: save({ scene: 'haus7', flags: ['gate_open', 'segler_ok', 'eis_weg', 'ranken_offen', 'mutter_wach'] }), kapitel4: save({ scene: 'hof' }) }, async ({ page, card, panel, shown, spot, settle, read, st }) => {
    await card(T['ui.load']);
    await panel(T['ui.slot'].replace('{n}', '1'));
    await page.waitForTimeout(300);
    await spot('mutter');
    await settle();
    await page.waitForTimeout(400);
    check(await shown('choices'), 'Der letzte Fingertipp wählt keine Antwort aus');
    await page.locator('#choices button', { hasText: 'bleib bei deiner Mutter' }).tap();
    await settle();
    check((await read('auto'))?.finished, 'Ende erreicht');
    await card(T['ui.new']);
    await page.waitForTimeout(300);
    check((await read('auto')).finished && await shown('card'), 'Rückfrage auf der Endkarte');
    if (await shown('panel')) await panel(T['ui.no']);
    await card(T['ui.end.again']);
    await page.waitForTimeout(400);
    check((await st()).busy === 0, 'Nach „Anderes Ende ansehen“ ist das Spiel bedienbar');
    await spot('haus1');
    await settle();
    check((await st()).scene === 'haus1', 'Mika geht danach in Haus 1');
  }),

  section('Import', { auto: save(), 1: save({ chapter: 2 }), 2: save({ chapter: 3 }) }, async ({ page, card, panel, read, st, shown }) => {
    const file = o => ({ name: 'stand.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(o)) });
    const choose = async f => {
      await page.locator('#menuBtn').tap();
      await panel(T['ui.data']);
      const wait = page.waitForEvent('filechooser');
      await panel(T['ui.import']);
      await (await wait).setFiles(f);
      await page.waitForTimeout(300);
    };
    await card(T['ui.continue']);
    await page.waitForTimeout(300);
    await choose(file(save({ chapter: 1, scene: 'haus2' })));
    check((await read('1')).chapter === 2, 'Import überschreibt Platz 1 nicht ungefragt');
    if (!(await shown('panel'))) return;
    await panel(T['ui.slot'].replace('{n}', '1'));
    check((await read('1')).chapter === 2, 'Belegter Platz: erst Rückfrage');
    await panel(T['ui.no']);
    await panel(T['ui.slot'].replace('{n}', '3'));
    await page.waitForTimeout(300);
    check((await read('3'))?.chapter === 1 && (await st()).scene === 'haus2', 'Freier Platz: sofort gespeichert und geladen');
    check((await read('backup'))?.chapter === 4, 'Laufendes Spiel liegt als Sicherung bereit');
    await choose(file({ v: 99 }));
    check((await st()).scene === 'haus2' && (await read('1')).chapter === 2, 'Ungültige Datei ändert nichts');
  }),

  section('Alle Daten löschen', { auto: save(), 1: save() }, async ({ page, card, panel }) => {
    await card(T['ui.continue']);
    await page.waitForTimeout(300);
    await page.evaluate(() => { localStorage.setItem('truegames.progress', '{"v":1}'); localStorage.setItem('fremd', 'x'); });
    await page.locator('#menuBtn').tap();
    await panel(T['ui.data']);
    await panel(T['ui.clear']);
    await panel(T['ui.yes']);
    await page.waitForTimeout(1800);
    // Seite verlassen löst automatisches Speichern aus: auch dann darf nichts zurückkommen
    await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange', { bubbles: true })); });
    const keys = await page.evaluate(() => Object.keys(localStorage));
    check(keys.join() === 'fremd', `Nur fremde Schlüssel bleiben (${keys.join(', ')})`);
  }),
]);

await browser.close();
server.close();
if (failed.length) { console.error(`E2E Daten: ${failed.length} Prüfungen fehlgeschlagen`); process.exitCode = 1; }
else console.log('E2E Daten: bestanden');
