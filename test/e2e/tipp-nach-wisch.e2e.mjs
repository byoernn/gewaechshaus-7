// Nach einem schnellen Wisch deutet der Browser die Bewegung als eigene Geste und verschluckt den nächsten Klick.
// Der Test wischt darum ohne Pausen (Gegenstand ziehen, Wisch über die Szene) und tippt sofort auf das Menü.
// Aufruf: node test/e2e/tipp-nach-wisch.e2e.mjs
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { start } from '../../tools/serve.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const PORT = 8079, N = 8;
const server = await start(PORT);
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, locale: 'de-DE' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(`http://127.0.0.1:${PORT}/`);
  await page.locator('#card button', { hasText: 'Neues Spiel' }).click();
  await page.waitForSelector('#say:not([hidden])');

  const mid = async sel => { const b = await page.locator(sel).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  // Warten, bis Mika fertig ist; Textzeilen wegtippen
  const settle = async () => {
    for (let i = 0; i < 400; i++) {
      const s = await page.evaluate(() => ({ say: !document.getElementById('say').hidden, busy: window.gw7.busy }));
      if (s.say) { const b = await page.locator('#say').boundingBox(); if (b) await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(30); }
      else if (!s.busy) return;
      else await page.waitForTimeout(50);
    }
    throw new Error('Spiel hängt');
  };
  const spot = id => page.evaluate(id => {
    const r = window.gw7.findSpot(id).rect, q = document.getElementById('stage').getBoundingClientRect();
    return [q.left + (r[0] + r[2] / 2) * q.width / 1280, q.top + (r[1] + r[3] / 2) * q.height / 720];
  }, id);
  const inv = () => page.evaluate(() => [...window.gw7.state.inv]);
  await settle();
  await page.touchscreen.tap(...await spot('cockpit')); await page.waitForTimeout(200); await settle();
  assert.ok((await inv()).includes('funkgeraet'), 'Tippen auf die Szene nimmt das Funkgerät');

  const cdp = await ctx.newCDPSession(page);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 7 }] });
  const panel = '#panel:not([hidden])';
  async function menuAfterSwipe(from, dx, dy) {
    let ok = 0;
    for (let i = 0; i < N; i++) {
      const [x, y] = typeof from === 'string' ? await mid(from) : from;
      const at = await mid('#menuBtn');
      await touch('touchStart', x, y);
      for (let j = 1; j <= 5; j++) await touch('touchMove', x + dx * j, y + dy * j);
      if (typeof from === 'string') assert.equal(await page.locator('#ghost').isVisible(), true, 'Gegenstand hängt am Finger');
      await touch('touchEnd');
      await page.touchscreen.tap(...at);
      await page.waitForTimeout(300);
      if (await page.locator(panel).count()) { ok++; await page.keyboard.press('Escape'); await page.waitForSelector(panel, { state: 'detached' }); }
      await page.waitForTimeout(600);
      await settle();
    }
    return ok;
  }
  const scene = await menuAfterSwipe([420, 120], 14, 3);
  // Seitwärts ziehen: Dort liegt kein Ziel. Sonst antwortet Mika, und solange sie spricht, bleibt das Menü zu.
  const item = await menuAfterSwipe('#inv .item[data-item="funkgeraet"]', 14, 0);
  assert.deepEqual({ scene, item }, { scene: N, item: N }, 'Menü direkt nach dem Wisch');

  // Antippen zeigt den Gegenstand weiter an, langes Drücken die Hotspots
  await page.touchscreen.tap(...await mid('#inv .item[data-item="funkgeraet"]'));
  await page.waitForSelector(`${panel} .item-view`, { timeout: 3000 });
  await page.keyboard.press('Escape');
  await page.waitForSelector(panel, { state: 'detached' });
  await touch('touchStart', 420, 120); await page.waitForTimeout(600);
  assert.equal(await page.evaluate(() => window.gw7.stage.showSpots), true, 'langes Drücken zeigt die Hotspots');
  await touch('touchEnd');
  assert.deepEqual(errors, []);
  console.log(`Tipp nach Wisch: Szene ${scene} von ${N}, Gegenstand ${item} von ${N}`);
} finally {
  await browser.close();
  server.close?.();
}
process.exit(0);
