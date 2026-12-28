// Ende-zu-Ende-Test der Bedienung mit echtem Touch: Rennen, Ziehen auf Mika, Menü beim Sprechen, Lupe, Kalle, Ton.
// Aufruf: node test/e2e/bedienung.e2e.mjs
import { T, save, touchRunner } from './touch-hilfe.mjs';

const { section, check, finish } = await touchRunner(8073);
const start = async ({ page, card }) => { await card(T['ui.continue']); await page.waitForFunction(() => window.gw7.stage.sceneId && document.querySelector('#inv .item')); };
const sceneId = page => page.evaluate(() => window.gw7.stage.sceneId);

await Promise.all([
  section('Rennen', { auto: save({ pos: [1150, 640] }) }, async h => {
    const { page, spot, settle, at } = h;
    await start(h);
    // Ein Tipp: Mika geht
    let t0 = Date.now();
    await spot('haus1');
    await page.waitForFunction(() => window.gw7.stage.sceneId === 'haus1', null, { timeout: 15000 });
    const walk = Date.now() - t0;
    await settle();
    // Zurück an dieselbe Stelle, dann Doppeltippen auf den Ausgang
    // (erst neu laden: Auf dem Titel läuft kein automatisches Speichern)
    await page.reload();
    await page.waitForSelector('#card:not([hidden]) button');
    await page.evaluate(s => localStorage.setItem('gw7.v1.slot.auto', JSON.stringify(s)), save({ pos: [1150, 640] }));
    await page.reload();
    await page.waitForSelector('#card:not([hidden]) button');
    await start(h);
    const p = await at('haus1');
    t0 = Date.now();
    await page.touchscreen.tap(...p);
    await page.touchscreen.tap(...p);
    await page.waitForFunction(() => window.gw7.stage.sceneId === 'haus1', null, { timeout: 15000 });
    const dbl = Date.now() - t0;
    check(dbl < 1200 && dbl < walk / 2, `Doppeltippen auf eine Tür geht sofort durch (${dbl} ms statt ${walk} ms)`);
  }),

  section('Rennen zu einer Aktion', { auto: save({ pos: [1150, 640] }) }, async h => {
    const { page, spot, point } = h;
    await start(h);
    await spot('gernot');
    await page.waitForTimeout(150);
    check(await page.evaluate(() => window.gw7.stage.mika.speed) === 1, 'Erster Tipp: Mika geht');
    await page.touchscreen.tap(...await point(640, 660));
    await page.waitForTimeout(50);
    check(await page.evaluate(() => window.gw7.stage.mika.speed) === 1.9 && await sceneId(page) === 'hof', 'Zweiter Tipp: Mika rennt');
    await h.settle();
    check(await h.shown('choices'), 'Die Aktion läuft danach normal weiter');
  }),

  section('Funkgerät auf Mika ziehen', { auto: save({ chapter: 0, scene: 'hang', flags: [] }) }, async h => {
    const { page, spot, settle, point, drag, shown } = h;
    await start(h);
    await spot('cockpit');
    await settle();
    const body = await page.evaluate(() => { const s = window.gw7.stage, m = s.mika; return [m.x, m.y - 195 * s.depthScale(m.y)]; });
    check(await page.evaluate(([x, y]) => !!window.gw7.stage.spotAt(x, y, 80), body), 'Mika steht vor einem Hotspot');
    await drag('funkgeraet', await point(...body));
    await page.waitForTimeout(200);
    await settle();
    check(await shown('choices'), 'Loslassen auf Mika startet den Funkruf');
  }),

  section('Funkgerät auf Gernot ziehen', { auto: save({ flags: ['gate_open', 'staff', 'gernot_met'] }) }, async h => {
    await start(h);
    // Mika steht direkt neben Gernot
    await h.spot('gernot');
    await h.settle();
    await h.page.locator('#choices button').last().tap();
    await h.settle();
    await h.drag('funkgeraet', await h.at('gernot'));
    await h.page.waitForTimeout(200);
    await h.settle();
    check(await h.page.evaluate(() => !!window.gw7.state.flags.siegel_weg), 'Neben Gernot trifft das Ziehen weiter Gernot');
  }),

  section('Menü während des Sprechens', { auto: save(), 1: save({ scene: 'haus2', chapter: 2 }) }, async h => {
    const { page, spot, panel, shown, st } = h;
    await start(h);
    await spot('brunnen');
    await page.waitForSelector('#say:not([hidden])', { timeout: 15000 });
    await page.locator('#menuBtn').tap();
    await page.waitForTimeout(100);
    check(await shown('panel') && await shown('say'), 'Menü öffnet sich, die Zeile bleibt stehen');
    await page.goBack();
    await page.waitForTimeout(200);
    check(!(await shown('panel')) && await shown('say'), 'Zurück-Taste führt zur Zeile zurück');
    await page.locator('#menuBtn').tap();
    await panel(T['ui.load']);
    await panel(T['ui.slot'].replace('{n}', '1'));
    await page.waitForFunction(() => window.gw7.stage.sceneId === 'haus2');
    const s = await st();
    check(s.scene === 'haus2' && s.busy === 0 && !(await shown('say')), 'Laden bricht das Gespräch ab');
    await spot('hof');
    await h.settle();
    check(await sceneId(page) === 'hof' && await page.evaluate(() => window.gw7.stage.fade) === 0, 'Danach ist das Spiel bedienbar');
  }),

  section('Neues Spiel während des Sprechens', { auto: save({ scene: 'haus1', chapter: 1, flags: ['gate_open', 'schrank_open'] }) }, async h => {
    const { page, spot, panel, read } = h;
    await start(h);
    await spot('schrank');
    await page.waitForSelector('#say:not([hidden])', { timeout: 15000 });
    await page.locator('#menuBtn').tap();
    await panel(T['ui.new']);
    await panel(T['ui.yes']);
    await page.waitForFunction(() => window.gw7.stage.sceneId === 'hang');
    check((await read('backup'))?.inventory.includes('sicherung'), 'Die Sicherung enthält den gerade genommenen Gegenstand');
    await h.settle();
    check((await h.st()).busy === 0 && (await read('auto')).chapter === 0, 'Das neue Spiel läuft normal');
  }),

  section('Laden mitten im Szenenwechsel', { auto: save({ pos: [1150, 640] }), 1: save({ scene: 'haus2', chapter: 2 }) }, async h => {
    const { page, at, panel, st } = h;
    await start(h);
    await page.touchscreen.tap(...await at('haus1'));
    await page.locator('#menuBtn').tap();
    await panel(T['ui.load']);
    await panel(T['ui.slot'].replace('{n}', '1'));
    await page.waitForFunction(() => window.gw7.stage.sceneId === 'haus2');
    await page.waitForTimeout(2500);
    check(await sceneId(page) === 'haus2' && (await st()).scene === 'haus2' && await page.evaluate(() => window.gw7.stage.fade) === 0, 'Der alte Weg läuft nach dem Laden nicht weiter');
  }),

  section('Lupe', { auto: save() }, async h => {
    const { page, spot, settle, shown } = h;
    await start(h);
    const lens = () => page.evaluate(() => window.gw7.stage.showSpots);
    const size = await page.evaluate(() => ['menuBtn', 'lensBtn'].map(id => { const r = document.getElementById(id).getBoundingClientRect(); return Math.min(r.width, r.height); }));
    check(size.every(x => x >= 44), `Menü und Lupe sind mindestens 44 px groß (${size.map(x => x.toFixed(1)).join(', ')})`);
    await page.locator('#lensBtn').tap();
    check(await lens(), 'Lupe zeigt alle Stellen');
    if (process.argv.includes('--shots')) await page.screenshot({ path: new URL('./out/lupe.png', import.meta.url).pathname });
    await page.locator('#lensBtn').tap();
    check(!(await lens()), 'Zweiter Tipp blendet sie aus');
    await page.locator('#lensBtn').tap();
    await spot('brunnen');
    check(!(await lens()), 'Eine Aktion blendet sie aus');
    await settle();
    await page.locator('#lensBtn').tap();
    await page.waitForTimeout(6300);
    check(!(await lens()) && !(await shown('say')), 'Nach 6 s verschwindet sie von selbst');
  }),

  section('Kalle', { auto: save({ chapter: 1, scene: 'haus1', flags: ['gate_open', 'entered_station', 'knows_kalle', 'kalle_met', 'schrank_open', 'got_sicherung'], inventory: ['funkgeraet', 'sicherung'] }) }, async h => {
    const { page, settle, panel, shown } = h;
    await start(h);
    const pick = async text => { await page.locator('#choices button', { hasText: text }).tap(); };
    const line = () => page.locator('#say .text').textContent();
    await page.locator('#inv .item[data-item="funkgeraet"]').tap();
    await panel(T['ui.use']);
    await settle();
    await pick('Kalle');
    await settle();
    await pick('Strom');
    await settle();
    check(await page.locator('#choices button', { hasText: T['ui.hint.more'] }).count() === 1, 'Kalle bietet „Noch deutlicher?“ an');
    await pick(T['ui.hint.more']);
    await page.waitForTimeout(1500);
    check((await line()).includes('Zieh die Sicherung'), 'Ein Tipp weiter: Lösung passend zum Gepäck');
    await settle();
    check(!(await shown('choices')) && await page.evaluate(() => !window.gw7.state.dialog), 'Nach der Lösung legt Kalle auf');
  }),

  section('Ton im Hintergrund', { auto: save() }, async h => {
    const { page } = h;
    await page.evaluate(() => {
      window.__n = 0;
      const o = AudioContext.prototype.createOscillator;
      AudioContext.prototype.createOscillator = function () { window.__n++; window.__ctx = this; return o.call(this); };
    });
    await start(h);
    await page.touchscreen.tap(...await h.point(640, 660));
    await page.waitForFunction(() => window.__n > 0);
    const hide = on => page.evaluate(on => { Object.defineProperty(document, 'visibilityState', { value: on ? 'hidden' : 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange', { bubbles: true })); }, on);
    await hide(true);
    await page.waitForTimeout(200);
    const n = await page.evaluate(() => window.__n);
    await page.waitForTimeout(6000);
    check(await page.evaluate(() => window.__n) === n && await page.evaluate(() => window.__ctx.state) === 'suspended', 'Im Hintergrund entstehen keine Töne');
    await hide(false);
    await page.waitForTimeout(5000);
    check(await page.evaluate(() => window.__n) > n && await page.evaluate(() => window.__ctx.state) === 'running', 'Zurück im Spiel läuft die Musik weiter');
  }),
]);

await finish('E2E Bedienung');
