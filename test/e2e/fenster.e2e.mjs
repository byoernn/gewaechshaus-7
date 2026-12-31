// Zwei Fenster, ein Spielstand: Ein altes Fenster überschreibt den neueren automatischen Stand nicht, sondern übernimmt ihn.
// Aufruf: npm run e2e:fenster [-- Ordner für Bilder]
import { T, save, touchRunner } from './touch-hilfe.mjs';

const { section, check, finish } = await touchRunner(8086);
const dir = process.argv[2];
const EN = 'Another window has played on';
const start = save({ chapter: 1, scene: 'hof', inventory: ['funkgeraet'] });
const far = save({ chapter: 2, scene: 'haus1', pos: [500, 640], inventory: ['funkgeraet', 'zange', 'kurbel'], playtime: 6000 });
const ended = save({ chapter: 4, flags: ['gate_open', 'ende_urlaub'], finished: true });
const ready = page => page.waitForFunction(() => window.gw7.stage.sceneId && !window.gw7.busy);
// Playwright hält jedes Fenster für vorn. Darum stellen wir Vorder- und Hintergrund selbst.
const front = async (page, on) => {
  await page.evaluate(v => {
    Object.defineProperty(document, 'visibilityState', { value: v ? 'visible' : 'hidden', configurable: true });
    Object.defineProperty(document, 'hidden', { value: !v, configurable: true });
    dispatchEvent(new Event('visibilitychange')); if (v) dispatchEvent(new Event('focus'));
  }, on);
  await page.waitForTimeout(400);
};
// So schreibt das andere Fenster
const write = (page, s) => page.evaluate(x => (x ? localStorage.setItem('gw7.v1.slot.auto', x) : localStorage.removeItem('gw7.v1.slot.auto')), s && JSON.stringify(s));
const same = async (h, s) => JSON.stringify(await h.read('auto')) === JSON.stringify(s);
const note = async (page, text = T['ui.other']) => (await page.locator('#toast:not([hidden])').innerText({ timeout: 3000 }).catch(() => '')).includes(text);
const go = async (h, name = T['ui.continue']) => { await h.card(name); await ready(h.page); };

for (const part of [() => [
  section('Zurückkehren', { auto: start }, async h => {
    const { page } = h; await go(h); await front(page, false); await write(page, far); await front(page, true);
    check(await note(page), 'Meldung nennt das andere Fenster'); await ready(page);
    check((await h.st()).scene === 'haus1' && await same(h, far), 'Der neuere Stand ist da und unverändert gespeichert');
    if (dir) await page.screenshot({ path: `${dir}/gw7-fenster.png` });
    await front(page, false); const s = await h.read('auto'); check(s.scene === 'haus1' && s.inventory.length === 3, 'Danach speichert dieses Fenster wieder selbst'); await front(page, true);
  }),
  section('Alter Stand im Hintergrund', { auto: start }, async h => {
    await go(h); await write(h.page, far); await front(h.page, false); check(await same(h, far), 'Verstecken überschreibt den neueren Stand nicht');
  }),
  section('Tippen auf dem alten Stand', { auto: start }, async h => {
    const { page } = h; await go(h); await write(page, far); await page.touchscreen.tap(...await h.point(700, 640)); check(await note(page), 'Der Tipp zeigt den neueren Stand'); await ready(page);
    check((await h.st()).scene === 'haus1' && await same(h, far), 'Die alte Aktion gilt nicht');
  }),
], () => [
  section('Titel', { auto: start }, async h => {
    await write(h.page, far); await go(h); check((await h.st()).scene === 'haus1', '„Weiter“ nimmt den Stand, der jetzt gespeichert ist');
  }),
  section('Neues Spiel und Laden', { auto: start, 1: save({ chapter: 1, scene: 'haus1' }) }, async h => {
    const { page } = h; await go(h); await write(page, far);
    await page.locator('#menuBtn').tap(); await h.panel(T['ui.load']); await h.panel(T['ui.slot'].replace('{n}', '1')); await page.waitForTimeout(400); await ready(page);
    check((await h.read('backup'))?.playtime === 6000, 'Beim Laden bleibt der Stand des anderen Fensters als Sicherung');
    await front(page, false); check((await h.read('auto')).scene === 'haus1' && (await h.read('auto')).chapter === 1, 'Der geladene Platz gilt weiter'); await front(page, true);
  }),
  section('Ende', { auto: ended }, async h => {
    const { page } = h; await h.page.waitForTimeout(200);
    await page.locator('#card button', { hasText: T['ui.load'] }).tap(); await h.panel(T['ui.slot.auto']); await page.waitForTimeout(500);
    await front(page, false); await write(page, far); await front(page, true); await ready(page);
    check((await h.st()).scene === 'haus1' && !(await h.shown('card')) && await same(h, far), 'Nach dem Ende übernimmt das Fenster das neue Spiel');
  }),
], () => [
  section('Gelöscht', { auto: start }, async h => {
    await go(h); await write(h.page, null); await front(h.page, false); check((await h.read('auto'))?.scene === 'hof', 'Ohne gespeicherten Stand geht das laufende Spiel weiter');
  }),
  section('Nicht lesbar', { auto: start }, async h => {
    const bad = { ...far, v: 99 }; await go(h); await write(h.page, bad); await front(h.page, true); check(await note(h.page, T['ui.load.bad']), 'Meldung bei einem Stand, den diese Version nicht kennt');
    await front(h.page, false); check(await same(h, bad), 'Er bleibt unberührt'); check((await h.st()).scene === 'hof', 'Das Spiel läuft weiter');
  }),
  section('Englisch, klein', { auto: start }, async h => {
    const { page } = h; await page.setViewportSize({ width: 640, height: 360 }); await go(h, 'Continue'); await front(page, false); await write(page, far); await front(page, true);
    check(await note(page, EN), 'Meldung auf Englisch'); const r = await page.locator('#toast').boundingBox(); check(r.x >= 0 && r.x + r.width <= 640 && r.y >= 0 && r.y + r.height <= 360, 'Meldung im Bild');
  }, { locale: 'en-US' }),
]]) await Promise.all(part());
await finish('Zwei Fenster');
