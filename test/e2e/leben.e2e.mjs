// Ende-zu-Ende-Test für Leben und Bilder: bewegte Szene, Sprechen, Greifen, Funkgerät am Ohr, Nacht und Enden als Papierbild,
// Stillstand bei „weniger Bewegung“. Aufruf: node test/e2e/leben.e2e.mjs [Ordner für Bilder]
import { T, save, tooSmall, touchRunner } from './touch-hilfe.mjs';

const { section, check, finish } = await touchRunner(8079);
const dir = process.argv[2];
const shot = (page, name) => (dir ? page.screenshot({ path: `${dir}/${name}.png` }) : null);
const start = async ({ page, card }) => { await card(T['ui.continue']); await page.waitForFunction(() => window.gw7.stage.sceneId && document.querySelector('#inv .item')); };
// Anteil der Bildpunkte, die sich in ms ändern
const moved = (page, ms) => page.evaluate(async ms => {
  const c = document.getElementById('cv'), x = c.getContext('2d'), grab = () => x.getImageData(0, 0, c.width, c.height).data;
  const a = grab(); await new Promise(r => setTimeout(r, ms)); const b = grab();
  let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 12) n++;
  return n / (a.length / 4);
}, ms);
const picture = async (page, name) => {
  await page.waitForFunction(() => { const i = document.querySelector('#card img.pic'); return i?.complete && i.naturalWidth > 0; });
  const src = await page.locator('#card img.pic').getAttribute('src'), bad = await tooSmall(page);
  check(src.includes(name) || src.startsWith('data:'), `Bild ${name} ist geladen`);
  check(!bad.length, `${name}: Schrift und Ziele groß genug${bad.length ? ` (${bad.join(', ')})` : ''}`);
  check(await page.evaluate(() => { const s = document.querySelector('#card .sheet'); return s.scrollHeight <= s.clientHeight + 1; }), `${name}: Der Text passt ohne Rollen auf das Blatt`);
};
const small = page => page.setViewportSize({ width: 640, height: 360 });

await Promise.all([
  section('Hof', { auto: save({ pos: [330, 660], inventory: ['funkgeraet', 'zange', 'topf'] }) }, async h => {
    const { page, spot, settle } = h;
    await small(page); await picture(page, 'bild-titel'); await shot(page, 'titel');
    await start(h);
    const share = await moved(page, 900);
    check(share > .002, `Ohne Eingabe bewegt sich die Szene (${(share * 100).toFixed(1)} % der Bildpunkte)`);
    // Je Bild mitschreiben: offener Mund und was Mika in der Hand hält
    await page.evaluate(() => { const s = window.gw7.stage, old = s.onFrame; s.seen = new Set(); s.onFrame = () => { old?.(); if (s.prop) s.seen.add(s.prop); if (s.speaker === 'gernot' && s.face('gernot').mouth > 0) s.seen.add('mund'); }; });
    await spot('gernot');
    await page.waitForFunction(() => window.gw7.stage.speaker === 'gernot');
    await page.waitForTimeout(300);
    check(await page.evaluate(() => window.gw7.stage.seen.has('mund')), 'Gernot bewegt beim Sprechen den Lichtmund');
    await settle();
    for (let i = 0; i < 12 && await h.shown('choices'); i++) { await page.locator('#choices button').last().tap(); await settle(); }
    await page.waitForFunction(() => !window.gw7.busy);
    check(await page.evaluate(() => window.gw7.stage.speaker) === null, 'Nach dem Gespräch spricht niemand mehr');
    await h.drag('funkgeraet', await page.evaluate(() => { const s = window.gw7.stage, m = s.mika, r = document.getElementById('stage').getBoundingClientRect(); return [r.left + m.x * r.width / 1280, r.top + (m.y - 195 * s.depthScale(m.y)) * r.height / 720]; }));
    await page.waitForTimeout(200); await settle();
    check(await page.evaluate(() => window.gw7.stage.seen.has('funk')), 'Beim Funkruf hält Mika das Gerät ans Ohr');
  }),
  section('Nacht', { auto: save({ chapter: 0, flags: ['gate_open'], pos: [120, 612], inventory: ['funkgeraet', 'topf'], plants: { topf: { plant: 'saemling', stage: 0, water: 1 } }, counters: { n: 1, nights: 0 } }) }, async h => {
    const { page, spot } = h;
    await small(page); await start(h);
    await spot('gaeste');
    for (let i = 0; i < 200 && !(await h.shown('card')); i++) { if (await h.shown('say')) await page.locator('#say').tap().catch(() => {}); await page.waitForTimeout(40); }
    await picture(page, 'bild-nacht');
    check(await page.locator('#card .plant.grow .new').count() === 1, 'Der Sämling wächst im Bild');
    await page.waitForTimeout(2400); await shot(page, 'nacht');
    await page.locator('#card button').tap();
    for (let i = 0; i < 200 && !(await h.shown('card')); i++) { if (await h.shown('say')) await page.locator('#say').tap().catch(() => {}); await page.waitForTimeout(40); }
    await picture(page, 'haus1'); await shot(page, 'kapitel1');
  }),
  ...['abflug', 'gaertnerin', 'wildwuchs', 'urlaub'].map(e => section(`Ende ${e}`, { 1: save({ finished: true, flags: ['gate_open', `ende_${e}`] }), kapitel4: save() }, async h => {
    await small(h.page);
    await h.card(T['ui.load']);
    await h.page.locator('#panel button', { hasText: T['ui.slot'].replace('{n}', 1) }).tap();
    await h.page.waitForFunction(e => document.querySelector('#card img.pic')?.src.includes(e), e);
    await picture(h.page, `bild-ende-${e}`); await h.page.waitForTimeout(500); await shot(h.page, `ende-${e}`);
  })),
  section('Weniger Bewegung', { auto: save() }, async h => {
    await start(h);
    await h.page.waitForTimeout(400);
    check(await moved(h.page, 700) === 0, 'Die Szene steht still');
  }, { reducedMotion: 'reduce' }),
]);
await finish('E2E Leben');
