// Ende-zu-Ende-Test mit echtem Touch: Tafeln bleiben offen, kein Spielstand geht ungefragt verloren.
// Aufruf: node test/e2e/daten.e2e.mjs. Läuft alle Prüfungen durch und meldet am Ende die Fehler.
import { T, save, touchRunner } from './touch-hilfe.mjs';

const { section, check, finish } = await touchRunner(8075);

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

await finish('E2E Daten');
