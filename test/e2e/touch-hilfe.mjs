// Gemeinsame Hilfen der Browser-Tests mit echtem Touch (daten, bedienung, lesbarkeit, leben)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { start } from '../../tools/serve.mjs';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
export const T = JSON.parse(fs.readFileSync(new URL('../../src/i18n/ui.de.json', import.meta.url), 'utf8'));
const P = 'gw7.v1.slot.';

// Spielstand im Format der Version 0.8.1, gerade gespeichert, also ohne Rückblick (Szene, Merker und Kapitel nach Bedarf)
export const save = (o = {}) => ({
  v: 1, script: 'alt', savedAt: new Date().toISOString(), chapter: 4, book: [], hintLog: {}, scene: 'hof', pos: [600, 600], facing: 'right',
  inventory: ['funkgeraet', 'zange'], flags: ['gate_open'], counters: { n: 1, nights: 1, hintCount: 0 }, plants: {}, seen: [], hints: {}, playtime: 5000, finished: false, ...o,
});

// Sichtbare Texte unter 14 und Knöpfe unter 44 CSS-Pixeln
export const tooSmall = page => page.evaluate(() => {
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

export async function touchRunner(port) {
  const server = await start(port);
  const browser = await chromium.launch();
  const failed = [];
  const check = (ok, msg) => { console.log(`  ${ok ? '✓' : '✗'} ${msg}`); if (!ok) failed.push(msg); };
  // Jeder Abschnitt startet mit frischem Browser-Speicher und den angegebenen Plätzen
  async function section(name, slots, fn, options = {}) {
    console.log(name);
    const ctx = await browser.newContext({ ...devices['iPhone 13 landscape'], locale: 'de-DE', ...options });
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
      // Mitte eines Hotspots und Punkt der Szene in Bildschirm-Koordinaten
      at: id => page.evaluate(id => {
        const r = window.gw7.findSpot(id).rect, s = document.getElementById('stage').getBoundingClientRect();
        return [s.left + (r[0] + r[2] / 2) * s.width / 1280, s.top + (r[1] + r[3] / 2) * s.height / 720];
      }, id),
      point: (x, y) => page.evaluate(([x, y]) => {
        const s = document.getElementById('stage').getBoundingClientRect();
        return [s.left + x * s.width / 1280, s.top + y * s.height / 720];
      }, [x, y]),
      spot: async id => page.touchscreen.tap(...await h.at(id)),
      // Gegenstand mit dem Finger aus der Leiste ziehen
      async drag(item, [x, y]) {
        const cdp = await ctx.newCDPSession(page);
        const b = await page.locator(`#inv .item[data-item="${item}"]`).boundingBox();
        const fx = b.x + b.width / 2, fy = b.y + b.height / 2;
        const touch = (type, tx, ty) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: tx, y: ty }] });
        await touch('touchStart', fx, fy);
        for (let i = 1; i <= 8; i++) await touch('touchMove', fx + (x - fx) * i / 8, fy + (y - fy) * i / 8);
        await touch('touchEnd');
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
      await page.goto(`http://127.0.0.1:${port}/?nosw`);
      await page.waitForSelector('#card:not([hidden]) button');
      await page.evaluate(([P, slots]) => { for (const [k, v] of Object.entries(slots)) localStorage.setItem(P + k, JSON.stringify(v)); }, [P, slots]);
      await page.reload();
      await page.waitForSelector('#card:not([hidden]) button');
      await fn(h);
    } catch (e) { check(false, `${name}: ${e.message.split('\n')[0]}`); }
    await ctx.close();
  }
  async function finish(name) {
    await browser.close();
    server.close();
    if (failed.length) { console.error(`${name}: ${failed.length} Prüfungen fehlgeschlagen`); process.exitCode = 1; }
    else console.log(`${name}: bestanden`);
  }
  return { section, check, finish };
}
