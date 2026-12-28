// Ende-zu-Ende-Test mit echtem Touch: Stationskarte, Sicherung mit allen Plätzen, Erfolge, Vibration, Verhalten bei Fehlern.
// Aufruf: node test/e2e/komfort.e2e.mjs [Ordner für Bilder]
import fs from 'node:fs';
import { T, save, tooSmall, touchRunner } from './touch-hilfe.mjs';

const { section, check, finish } = await touchRunner(8080);
const dir = process.argv[2];
const shot = (page, name) => (dir ? page.screenshot({ path: `${dir}/${name}.png` }) : null);
const small = page => page.setViewportSize({ width: 640, height: 360 });
const ready = page => page.waitForFunction(() => window.gw7.stage.sceneId && !window.gw7.busy);
const FLAGS = ['gate_open', 'staff', 'strom', 'gernot_met', 'entered_station', 'knows_kalle', 'wasser', 'got_echo', ...['hof', 'hof2', 'hof3', 'hof4', 'haus1', 'haus2', 'haus3', 'haus4', 'haus5', 'haus6', 'haus7', 'dach4', 'funk', 'tor', 'berg', 'stollen', 'seilbahn'].map(x => `${x}_seen`), 'intro_done'];
const k3 = (o = {}) => save({ chapter: 3, flags: [...FLAGS, 'seilbahn'], inventory: ['funkgeraet', 'zange', 'dienstausweis'], scene: 'funkraum', pos: [400, 640], ...o });
const buzzes = page => page.addInitScript(() => { window.buzzes = []; Object.defineProperty(navigator, 'vibrate', { value: p => { window.buzzes.push(p); return true; }, configurable: true }); });
const menu = async (h, name) => { await h.page.locator('#menuBtn').tap(); await h.panel(name); };
const good = async (page, name) => { const bad = await tooSmall(page); check(!bad.length, `${name}: Schrift und Ziele groß genug${bad.length ? ` (${bad.join(', ')})` : ''}`); };
// Knöpfe der Karte, die über den Rand ragen oder sich überdecken
const clash = page => page.evaluate(() => {
  const m = document.querySelector('#panel .map').getBoundingClientRect(), b = [...document.querySelectorAll('#panel .map button')].map(e => [e.dataset.place, e.getBoundingClientRect()]), bad = [];
  b.forEach(([n, r], i) => {
    if (r.left < m.left || r.right > m.right || r.top < m.top || r.bottom > m.bottom) bad.push(n);
    b.slice(i + 1).forEach(([o, q]) => { if (r.left < q.right && q.left < r.right && r.top < q.bottom && q.top < r.bottom) bad.push(`${n}/${o}`); });
  });
  return bad;
});
const upload = async (h, data) => {
  const wait = h.page.waitForEvent('filechooser');
  await h.panel(T['ui.import']);
  await (await wait).setFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(data)) });
};

await Promise.all([
  section('Stationskarte', { auto: k3() }, async h => {
    const { page, card, st } = h;
    await small(page); await card(T['ui.continue']); await ready(page);
    await page.locator('#mapBtn').tap();
    check(await page.locator('#panel .here').getAttribute('data-place') === 'funkraum', 'Die Karte zeigt, wo Mika ist');
    check(await page.locator('#panel [data-place="haus6"]').count() === 0, 'Verschlossene Orte stehen nicht auf der Karte');
    await page.waitForTimeout(300); await good(page, 'Karte'); await shot(page, 'karte');
    await page.locator('#panel [data-place="haus5"]').tap();
    await page.waitForFunction(() => window.gw7.stage.sceneId === 'haus5' && !window.gw7.busy);
    check((await h.read('auto')).scene === 'haus5' && (await h.read('auto')).visited.includes('haus5'), 'Ein Tipp bringt Mika vom Funkraum in Haus 5 und speichert');
    await h.spot('bergstation'); await h.settle();
    check((await st()).scene === 'bergstation', 'Danach geht das Spiel normal weiter');
  }),
  section('Karte mit allen Orten', { auto: k3({ chapter: 4, flags: [...FLAGS, 'seilbahn', 'keller_offen', 'leiter_steht', 'archiv_offen', 'stollen_offen', 'eis_weg', 'siegel_weg'] }) }, async h => {
    await small(h.page); await h.card(T['ui.continue']); await ready(h.page);
    await h.page.locator('#mapBtn').tap();
    check(await h.page.locator('#panel .map button').count() === 15, 'Alle 15 Orte stehen auf der Karte');
    const bad = await clash(h.page); check(!bad.length, `Knöpfe überdecken sich nicht (${bad.join(', ')})`);
    await good(h.page, 'Volle Karte'); await h.page.waitForTimeout(300); await shot(h.page, 'karte-voll');
    await h.page.locator('#panel .close').tap();
    await h.page.locator('#mapBtn').tap();
    await h.page.locator('#panel [data-place="stollen"]').tap();
    await h.page.waitForFunction(() => window.gw7.stage.sceneId === 'stollen');
  }),
  section('Volle Karte auf Englisch', { auto: k3({ chapter: 4, flags: [...FLAGS, 'seilbahn', 'keller_offen', 'leiter_steht', 'archiv_offen', 'stollen_offen', 'eis_weg', 'siegel_weg'] }) }, async h => {
    await small(h.page); await h.card('Continue'); await ready(h.page);
    await h.page.locator('#mapBtn').tap();
    const bad = await clash(h.page); check(!bad.length, `Auch englische Namen passen (${bad.join(', ')})`);
    await h.page.waitForTimeout(300); await shot(h.page, 'karte-en');
  }, { locale: 'en-US' }),
  section('Karte erst ab freier Seilbahn', { auto: save({ chapter: 2, flags: FLAGS, inventory: ['funkgeraet', 'kurbel'], scene: 'seilbahn', pos: [600, 640] }) }, async h => {
    await h.card(T['ui.continue']); await ready(h.page);
    check(await h.page.locator('#mapBtn').isHidden(), 'Vorher gibt es keinen Knopf');
    const winde = await h.page.evaluate(() => ['winde', 'kurbel', 'rad'].find(id => window.gw7.findSpot(id)));
    await h.drag('kurbel', await h.at(winde)); await h.page.waitForTimeout(300); await h.settle();
    await h.page.waitForSelector('#mapBtn:not([hidden])');
    check((await h.page.locator('#toast').innerText()).includes(T['ui.map']), 'Mit der Kurbel erscheint der Knopf samt Hinweis');
  }),
  section('Sicherung', { auto: k3(), 1: save({ chapter: 1, scene: 'haus1' }), 2: save({ chapter: 2 }), kapitel4: save() }, async h => {
    const { page, card, panel, read, st } = h;
    await page.evaluate(() => localStorage.setItem('gw7.v1.meta', JSON.stringify({ v: 1, achievements: { ende_urlaub: '2026-12-20T10:00:00Z' }, endings: ['urlaub'], chapters: [], hints: {}, playtime: 9, goalsDone: [], grown: [] })));
    await card(T['ui.continue']); await ready(page);
    await menu(h, T['ui.data']);
    const wait = page.waitForEvent('download');
    await panel(T['ui.export']);
    const file = JSON.parse(fs.readFileSync(await (await wait).path(), 'utf8'));
    check(['auto', '1', '2', 'kapitel4'].every(s => file.slots[s]) && file.meta.endings[0] === 'urlaub', 'Der Export enthält alle Plätze, Erfolge und Enden');
    // Anderes Gerät: eigenes Spiel, eigener Erfolg. Erst neu laden, denn beim Verlassen speichert das laufende Spiel.
    await page.reload(); await page.waitForSelector('#card:not([hidden]) button');
    await page.evaluate(s => { localStorage.clear(); localStorage.setItem('gw7.v1.slot.auto', s); localStorage.setItem('gw7.v1.meta', JSON.stringify({ v: 1, achievements: { ende_abflug: '2026-12-21T10:00:00Z' }, endings: ['abflug'] })); }, JSON.stringify(save({ chapter: 2, scene: 'haus2' })));
    await page.reload(); await page.waitForSelector('#card:not([hidden]) button');
    await card(T['ui.continue']); await ready(page);
    await menu(h, T['ui.data']);
    await upload(h, file);
    await page.locator('#panel p').first().waitFor();
    await page.waitForTimeout(200); await shot(page, 'import');
    check((await read('1')) === null, 'Vor dem „Ja“ ändert sich nichts');
    await panel(T['ui.yes']);
    await page.waitForTimeout(300);
    const meta = await page.evaluate(() => JSON.parse(localStorage.getItem('gw7.v1.meta')));
    check((await read('1')).chapter === 1 && (await read('auto')).chapter === 3 && (await read('backup')).chapter === 2, 'Alle Plätze sind da, das bisherige Spiel liegt als Sicherung bereit');
    check(meta.endings.length === 2 && meta.achievements.ende_urlaub && meta.achievements.ende_abflug, 'Erfolge beider Geräte bleiben');
    await card(T['ui.continue']);
    await page.waitForFunction(() => window.gw7.stage.sceneId === 'funkraum');
    check((await st()).scene === 'funkraum', '„Weiter“ setzt das übernommene Spiel fort');
  }),
  section('Erfolge', { auto: k3({ hintLog: { 0: 0, 1: 0 } }) }, async h => {
    const { page } = h;
    await small(page); await h.card(T['ui.continue']); await ready(page);
    await h.spot('tuer'); await h.settle();
    await page.waitForFunction(p => document.getElementById('toast').textContent.startsWith(p), T['ui.awards.new'].split('{')[0]);
    check(true, 'Ein neuer Erfolg meldet sich im Spiel');
    await menu(h, T['ui.awards']);
    check(await page.locator('#panel .awards li').count() === 12 && await page.locator('#panel .awards li.done').count() === 2, 'Das Menü zeigt 12 Erfolge, 2 davon erreicht');
    await good(page, 'Erfolge'); await page.waitForTimeout(200); await shot(page, 'erfolge');
  }),
  section('Vibration', { auto: k3({ scene: 'hof', pos: [600, 600] }) }, async h => {
    const { page } = h;
    await buzzes(page); await page.reload(); await page.waitForSelector('#card:not([hidden]) button');
    await h.card(T['ui.continue']); await ready(page);
    const hold = async () => { const [x, y] = await h.at('gernot'), cdp = await page.context().newCDPSession(page); await page.evaluate(() => { window.buzzes = []; });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await page.waitForTimeout(700); await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] }); await page.waitForTimeout(150); return page.evaluate(() => window.buzzes.length); };
    check(await hold() === 1, 'Langes Drücken vibriert kurz');
    await menu(h, T['ui.settings']);
    const row = page.locator('#panel .setrow', { hasText: T['ui.set.buzz'] });
    await row.locator('button', { hasText: T['ui.off'] }).tap(); await shot(page, 'einstellungen');
    await page.locator('#panel .close').tap();
    check(await hold() === 0, 'Ausgeschaltet bleibt es still');
    await page.reload(); await page.waitForSelector('#card:not([hidden]) button'); await h.card(T['ui.continue']); await ready(page);
    check(await hold() === 0, 'Der Schalter bleibt nach dem Neuladen aus');
  }),
]);

// Fehler sind hier gewollt: Seitenfehler zählen in diesen Abschnitten nicht als Fehlschlag
await Promise.all([
  section('Fehler beim Zeichnen', { auto: k3({ scene: 'hof', pos: [600, 600] }) }, async h => {
    const { page } = h;
    await h.card(T['ui.continue']); await ready(page);
    await page.evaluate(() => { window.reportError = e => { window.told = (window.told ?? 0) + 1; }; const s = window.gw7.stage, old = s.drawMika; let n = 0; s.drawMika = function () { if (n++ < 5) { this.ctx.save(); this.ctx.globalAlpha = .1; throw new Error('Test'); } return old.call(this); }; });
    await page.waitForTimeout(400);
    await h.spot('haus1'); await h.settle();
    check((await h.st()).scene === 'haus1', 'Nach 5 kaputten Bildern läuft das Spiel weiter');
    check(await page.evaluate(() => window.told) === 1, 'Derselbe Fehler wird nur einmal gemeldet');
    check(await page.evaluate(() => window.gw7.stage.ctx.globalAlpha) === 1, 'Die Zeichenfläche ist wieder sauber');
  }),
  section('Bild lädt nicht', { auto: k3({ scene: 'hof', pos: [600, 600] }), 1: save({ scene: 'haus2' }) }, async h => {
    const { page } = h;
    await h.card(T['ui.continue']); await ready(page);
    await page.evaluate(() => { window.reportError = () => {}; });
    await page.route('**/art/haus1*.svg', r => r.abort()); await page.route('**/art/haus2*.svg', r => r.abort());
    await h.spot('haus1');
    await page.waitForFunction(m => document.getElementById('toast').textContent === m, T['ui.oops']);
    await page.waitForTimeout(400);
    check((await h.st()).scene === 'hof' && !(await h.st()).busy && await page.evaluate(() => window.gw7.stage.fade) === 0, 'Mika bleibt im Hof, das Spiel ist bedienbar');
    await menu(h, T['ui.load']); await h.panel(T['ui.slot'].replace('{n}', 1));
    await page.waitForFunction(m => document.getElementById('toast').textContent === m, T['ui.load.bad']);
    check((await h.st()).scene === 'hof', 'Ein Stand, dessen Bild fehlt, ersetzt das laufende Spiel nicht');
    await page.unroute('**/art/haus1*.svg');
    await h.spot('haus1'); await h.settle();
    check((await h.st()).scene === 'haus1', 'Ist das Bild wieder da, klappt der zweite Versuch');
  }),
]);
await finish('E2E Komfort');
