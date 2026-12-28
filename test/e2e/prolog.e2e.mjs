// Ende-zu-Ende-Test: spielt den Prolog im Browser mit echten Gesten durch.
// Aufruf: node test/e2e/prolog.e2e.mjs [--maus] [--shots] [--en] [--port=8078]
// Standard ist echter Touch im Handy-Format (Tippen und Ziehen als Touch-Ereignisse), --maus prüft Desktop mit Maus.
// Braucht Playwright mit Chromium (in der Cloud-Umgebung vorinstalliert).
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { start } from '../../tools/serve.mjs';

const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
const mobile = !process.argv.includes('--maus');
const port = +(process.argv.find(a => a.startsWith('--port='))?.slice(7) ?? 8078);
const shots = process.argv.includes('--shots');
const en = process.argv.includes('--en');
// Knopftexte: im Test deutsch geschrieben, mit --en über die Sprachkataloge übersetzt
const cat = p => JSON.parse(fs.readFileSync(new URL(`../../src/${p}`, import.meta.url), 'utf8'));
const DE = { ...cat('gen/de.json'), ...cat('i18n/ui.de.json') };
const EN = en ? { ...cat('i18n/en.json'), ...cat('i18n/ui.en.json') } : {};
const UI = { 'Neues Spiel': 'ui.new', Benutzen: 'ui.use', Speichern: 'ui.save', Laden: 'ui.load', 'Anderes Ende': 'ui.end.again', 'Noch deutlicher': 'ui.hint.more', 'Danke, das reicht': 'ui.hint.enough' };
// Genauer Text (z. B. Kapiteltitel) in der Testsprache
const L = s => en ? EN[Object.keys(DE).find(k => DE[k] === s)] : s;
function tx(s) {
  if (!en) return s;
  if (s === 'Platz 1') return EN['ui.slot'].replace('{n}', '1');
  // Gleicher deutscher Text kann an mehreren Stellen stehen: alle englischen Fassungen erlauben
  const keys = UI[s] ? [UI[s]] : Object.keys(DE).filter(k => !k.startsWith('ui.') && DE[k].includes(s));
  if (!keys.length) throw new Error(`Kein Text für ${s}`);
  const part = k => EN[k].split(/[“”]/).sort((a, b) => b.length - a.length)[0].slice(0, 40);
  return new RegExp([...new Set(keys.map(part))].map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'));
}
const outDir = new URL('./out/', import.meta.url).pathname;
fs.mkdirSync(outDir, { recursive: true });

const server = await start(port);
const browser = await chromium.launch();
const ctx = await browser.newContext(mobile ? { ...devices['iPhone 13 landscape'], locale: en ? 'en-US' : 'de-DE' } : { viewport: { width: 1280, height: 720 }, locale: en ? 'en-US' : 'de-DE' });
const page = await ctx.newPage();
// Ein Finger über das Protokoll des Browsers: löst dieselben Ereignisse aus wie echter Touch
const cdp = mobile ? await ctx.newCDPSession(page) : null;
const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
let last = [0, 0];
const press = async (x, y) => { last = [x, y]; if (mobile) await touch('touchStart', x, y); else { await page.mouse.move(x, y); await page.mouse.down(); } };
const move = async (x, y) => { last = [x, y]; if (mobile) await touch('touchMove', x, y); else await page.mouse.move(x, y); };
const release = async () => { if (mobile) await touch('touchEnd', ...last); else await page.mouse.up(); };
const click = loc => mobile ? loc.tap() : loc.click();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

let n = 0;
const shot = async name => { if (shots) await page.screenshot({ path: `${outDir}${String(++n).padStart(2, '0')}-${name}${mobile ? '' : '-maus'}.png` }); };

// Szenen-Koordinaten → Bildschirm
async function toClient(x, y) {
  return page.evaluate(([x, y]) => {
    const r = document.getElementById('stage').getBoundingClientRect();
    return [r.left + x * r.width / 1280, r.top + y * r.height / 720];
  }, [x, y]);
}
async function tap(x, y) {
  const [cx, cy] = await toClient(x, y);
  if (mobile) await page.touchscreen.tap(cx, cy); else await page.mouse.click(cx, cy);
}
const spotCenter = id => page.evaluate(id => { const r = window.gw7.findSpot(id).rect; return [r[0] + r[2] / 2, r[1] + r[3] / 2]; }, id);
const state = () => page.evaluate(() => window.gw7.state);

// Warten, bis Mika fertig ist; Textzeilen wegtippen; Auswahl zurückgeben, falls offen
async function settle(maxLines = 80) {
  for (let i = 0; i < 400; i++) {
    const st = await page.evaluate(() => ({
      say: !document.getElementById('say').hidden, choices: !document.getElementById('choices').hidden,
      card: !document.getElementById('card').hidden, busy: window.gw7?.busy ?? 0,
    }));
    if (st.choices || st.card) return st;
    if (st.say) {
      if (--maxLines < 0) throw new Error('Zu viele Zeilen');
      const b = await page.locator('#say').boundingBox();
      if (b) { if (mobile) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); else await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); }
      await page.waitForTimeout(30);
      continue;
    }
    if (!st.busy) return st;
    await page.waitForTimeout(50);
  }
  throw new Error('Spiel hängt');
}
async function useSpot(id) { const [x, y] = await spotCenter(id); await tap(x, y); return settle(); }
async function choose(textPart) {
  await click(page.locator('#choices button', { hasText: tx(textPart) }));
  return settle();
}
// Gegenstand aus der Leiste ziehen
// Gegenstand auf die sichtbare Seite der Leiste holen (höchstens 8 je Seite)
async function showItem(item) {
  for (let i = 0; i < 4 && !(await page.locator(`#inv .item[data-item="${item}"]`).count()); i++) await click(page.locator('#inv .pager'));
}
async function drag(item, target) {
  await showItem(item);
  if (target.item) {
    // Kombinieren über Seiten: beide auf eine Seite bringen geht nicht immer, dann über den Blätterknopf ziehen
    await showItem(target.item);
    if (!(await page.locator(`#inv .item[data-item="${item}"]`).count())) await showItem(item);
  }
  const from = await page.locator(`#inv .item[data-item="${item}"]`).boundingBox();
  let tx, ty;
  if (target.item) { const b = await page.locator(`#inv .item[data-item="${target.item}"]`).boundingBox(); tx = b.x + b.width / 2; ty = b.y + b.height / 2; }
  else { const [x, y] = await spotCenter(target.spot); [tx, ty] = await toClient(x, y); }
  await press(from.x + from.width / 2, from.y + from.height / 2);
  for (let i = 1; i <= 12; i++) await move(from.x + from.width / 2 + (tx - from.x - from.width / 2) * i / 12, from.y + from.height / 2 + (ty - from.y - from.height / 2) * i / 12);
  if (target.shot) await shot(target.shot);
  await release();
  return settle();
}
const has = async item => (await state()).inv.includes(item);
function check(cond, msg) { if (!cond) throw new Error('Prüfung fehlgeschlagen: ' + msg); console.log('  ✓ ' + msg); }

try {
  await page.goto(`http://127.0.0.1:${port}/`);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForSelector('#card:not([hidden]) button');
  await shot('titel');
  await click(page.locator('#card button', { hasText: tx('Neues Spiel') }));
  await page.waitForSelector('#say:not([hidden])');
  await page.waitForTimeout(1200);
  await shot('intro');
  await settle();
  check((await state()).scene === 'hang', 'Start am Gletscherhang');

  // Langes Drücken: alle Hotspots
  const [lx, ly] = await toClient(900, 300);
  await press(lx, ly); await page.waitForTimeout(600);
  await shot('hotspots');
  await release();
  check(!(await page.evaluate(() => window.gw7.stage.showSpots)), 'Hotspot-Anzeige endet beim Loslassen');

  await useSpot('cockpit'); check(await has('funkgeraet'), 'Funkgerät genommen');
  await useSpot('cockpit'); check(await has('frachtbrief'), 'Frachtbrief genommen');
  await useSpot('tasche'); check(await has('thermoskanne'), 'Thermoskanne genommen');
  await useSpot('erstehilfe'); check(await has('rettungsdecke'), 'Rettungsdecke genommen');
  await useSpot('werkzeug'); check(await has('zange'), 'Zange genommen');

  // Zange auf Kiste vor dem Funkspruch: Mika will erst fragen
  await drag('zange', { spot: 'kiste' });
  check(!(await state()).flags.crate_open, 'Kiste bleibt zu, bis Sporn gefunkt hat');

  // Funkgerät ansehen und benutzen
  await showItem('funkgeraet'); await click(page.locator('#inv .item[data-item="funkgeraet"]'));
  await page.waitForSelector('#panel:not([hidden])');
  await shot('gegenstand');
  await click(page.locator('#panel button', { hasText: tx('Benutzen') }));
  let st = await settle();
  check(st.choices, 'Funkdialog zeigt Auswahl');
  await shot('auswahl');
  st = await choose('Wer sind Sie');
  check(st.choices, 'Auswahl kommt wieder (again)');
  check(!(await page.locator('#choices button', { hasText: tx('Wer sind Sie') }).count()), 'once-Auswahl verschwindet');
  await choose('Kilo-Lima, Ende');
  check((await state()).flags.knows_kalle, 'Sporn nennt Kalles Rätseltelefon');

  // Hinweis von Kalle: Funkgerät benutzen, Kalle wählen, Ziel wählen
  await showItem('funkgeraet'); await click(page.locator('#inv .item[data-item="funkgeraet"]'));
  await click(page.locator('#panel button', { hasText: tx('Benutzen') }));
  st = await settle();
  await choose('Kalles Rätseltelefon');
  check(!!(await page.locator('#choices button', { hasText: tx('Die Kiste öffnen') }).count()), 'Kalle fragt, worum es geht');
  await shot('kalle');
  st = await choose('Die Kiste öffnen');
  check((await state()).hints.kiste === 1 && st.choices, 'Hinweis Stufe 1 zur Kiste, Kalle bietet mehr an');
  await choose('Noch deutlicher');
  check((await state()).hints.kiste === 2, 'Stufe 2 im selben Anruf');
  await choose('Danke, das reicht');

  await drag('zange', { spot: 'kiste', shot: 'ziehen' });
  check(await has('samen') && await has('topf'), 'Kiste offen: Samen und Topf');
  await shot('kiste-offen');

  await useSpot('weg');
  check((await state()).scene === 'tor', 'Szenenwechsel zum Pförtnerhaus');
  await shot('tor');

  // Speichern über das Menü
  await click(page.locator('#menuBtn'));
  await click(page.locator('#panel button', { hasText: tx('Speichern') }));
  await click(page.locator('#panel .slot button', { hasText: tx('Platz 1') }));
  await shot('speichern');
  await page.keyboard.press('Escape');
  check(await page.evaluate(() => !!localStorage.getItem('gw7.v1.slot.1')), 'Platz 1 gespeichert');

  st = await useSpot('fenster');
  check(st.choices, 'Gernot fragt nach dem Ausweis');
  await choose('Ich muss weiter');

  await useSpot('tor');
  check(!(await state()).flags.gate_open, 'Tor ist zu');

  await drag('frachtbrief', { item: 'rettungsdecke' });
  check(await has('ausweis'), 'Ausweis gebastelt');
  await drag('ausweis', { spot: 'fenster' });
  check((await state()).flags.gate_open, 'Gernot öffnet das Tor');
  await shot('tor-offen');

  await useSpot('tor');
  check(!(await state()).finished, 'Ohne Samen im Topf geht Mika nicht rein');
  await drag('samen', { item: 'topf' });
  check((await state()).planters.topf?.plant === 'saemling', 'Samen eingepflanzt');
  await drag('thermoskanne', { item: 'topf' });
  check((await state()).planters.topf.water === 1, 'Topf gegossen');

  st = await useSpot('tor');
  check((await state()).scene === 'hof', 'Mika ist im Hof');
  await shot('hof');
  st = await useSpot('gaeste');
  check(st.card, 'Nacht-Karte erscheint');
  await page.waitForTimeout(700);
  await shot('nacht');
  check((await state()).planters.topf.stage === 1, 'Sämling ist über Nacht gewachsen');
  await click(page.locator('#card button'));
  st = await settle();
  check(st.card && (await page.locator('#card h2').textContent()) === L('Anzucht'), 'Titelkarte Kapitel 1');
  await click(page.locator('#card button'));
  st = await settle();
  check((await state()).chapter === 1, 'Kapitel 1 beginnt');

  // Kapitel 1: Strom
  await useSpot('haus1');
  check((await state()).scene === 'haus1', 'In Haus 1');
  await drag('thermoskanne', { spot: 'schrank' });
  check((await state()).flags.schrank_open, 'Tee taut den Schrank auf');
  await useSpot('schrank'); await useSpot('schrank'); await useSpot('werkbank');
  check(await has('sicherung') && await has('leiterling_samen') && await has('schaufel'), 'Sicherung, Samen und Schaufel');
  await shot('haus1');
  await useSpot('hof'); await useSpot('haus2');
  await useSpot('pilz'); await useSpot('korb'); await useSpot('schilder');
  check(await has('sporen') && await has('knolle') && await has('bleistift'), 'Sporen, Knolle und Bleistift');
  await drag('sicherung', { spot: 'kasten' });
  check((await state()).flags.strom, 'Strom ist an');
  await shot('haus2');
  await useSpot('hof');

  // Gernot überzeugen
  st = await useSpot('gernot');
  st = await choose('Ich muss in den Funkraum');
  st = await choose('Wie wird man Personal');
  st = await choose('Ich muss weiter');
  check(await has('formular'), 'Formular von Gernot');
  await drag('formular', { item: 'bleistift' });
  check(await has('formular_voll'), 'Formular ausgefüllt');
  await drag('formular_voll', { spot: 'gernot' });
  check((await state()).flags.staff && await has('dienstausweis'), 'Dienstausweis erhalten');

  // Pflanzen für Kapitel 2, Batterie und Zeitlampe
  await drag('leiterling_samen', { spot: 'gitter' });
  await drag('thermoskanne', { spot: 'gitter' });
  await drag('sporen', { spot: 'ritze' });
  await drag('thermoskanne', { spot: 'ritze' });
  await drag('thermoskanne', { spot: 'ritze' });
  await drag('knolle', { spot: 'beet' });
  const pl = (await state()).planters;
  check(pl['hof.gitter']?.plant === 'leiterling' && pl['hof.ritze']?.water === 2 && pl['hof.beet']?.plant === 'duftfahne', 'Drei Pflanzen im Hof');
  await drag('zange', { spot: 'wetter' });
  check(await has('batterie'), 'Batterie aus der Wetterstation');
  await shot('hof-gepflanzt');
  await useSpot('haus1');
  await drag('batterie', { spot: 'zeitlampe' });
  await drag('topf', { spot: 'zeitlampe' });
  check((await state()).planters.topf.stage === 2, 'Zeitlampe lässt den Sämling wachsen');
  await useSpot('hof');

  // Funkraum und Ende von Kapitel 1
  await drag('dienstausweis', { spot: 'funktuer' });
  check((await state()).scene === 'funkraum', 'Im Funkraum');
  st = await useSpot('geraet');
  st = await choose('Was steht morgen an');
  await shot('funkraum');
  st = await choose('Ich gehe schlafen');
  check(st.card, 'Nacht nach Kapitel 1');
  const grown = (await state()).planters;
  check(grown['hof.gitter'].stage === 1 && grown['hof.ritze'].stage === 1 && grown['hof.beet'].stage === 1, 'Alle drei Pflanzen gewachsen');
  await click(page.locator('#card button'));
  st = await settle();
  check(st.card && (await page.locator('#card h2').textContent()) === L('Wasser'), 'Titelkarte Kapitel 2');
  await click(page.locator('#card button'));
  st = await settle();
  check((await state()).chapter === 2 && !(await state()).finished, 'Kapitel 2 beginnt');

  // Kapitel 2: Ottokar
  await useSpot('regal');
  check(await has('saatgutkatalog'), 'Saatgutkatalog aus dem Funkraum');
  await drag('saatgutkatalog', { item: 'topf' });
  check((await state()).flags.named, 'Der Sämling heißt Ottokar');
  await useSpot('tuer');
  check((await state()).flags.wall_burst && (await state()).flags.pfiff_da, 'Bovist hat die Mauer gesprengt, Frau Pfiff ist da');
  await shot('hof-kapitel2');

  // Seilbahn: Blüte gegen Kurbel
  await useSpot('beet');
  check(await has('bluete'), 'Blüte gepflückt');
  st = await useSpot('erdloch');
  check(st.choices, 'Frau Pfiff tauscht');
  st = await choose('Diese Blüte');
  check(await has('kurbel'), 'Kurbel von Frau Pfiff');

  // Wasser: Pilzkeller durch das Loch, Dach über den Leiterling
  await useSpot('ritze');
  check((await state()).scene === 'haus3', 'Durch das Loch in den Pilzkeller');
  await useSpot('regal'); await useSpot('flechte');
  check(await has('handrad') && await has('flechten_sporen'), 'Handrad und Leuchtflechte-Sporen');
  await drag('flechten_sporen', { spot: 'moosbank' });
  await drag('thermoskanne', { spot: 'moosbank' });
  await shot('haus3');
  await useSpot('wand');
  check((await state()).scene === 'hof', 'Zurück durch das Loch');
  await useSpot('gitter');
  check((await state()).scene === 'dach4', 'Über den Leiterling aufs Dach');
  await drag('zange', { spot: 'schieber' });
  check((await state()).flags.rinne_offen, 'Schieber offen');
  await shot('dach');
  await useSpot('gitter');
  await useSpot('haus4');
  check((await state()).scene === 'haus4', 'Im Wasserwerk');
  await drag('handrad', { spot: 'pumpe' });
  check((await state()).flags.wasser, 'Die Zisterne füllt sich');
  await shot('haus4');
  await useSpot('seilbahn');
  await drag('kurbel', { spot: 'winde' });
  check((await state()).flags.seilbahn, 'Seilbahn frei');
  await useSpot('kabine'); await useSpot('kabine');
  check(await has('echolilie_samen') && await has('batterie'), 'Echolilie-Samen und Batterie aus der Kabine');
  await shot('seilbahn');
  await useSpot('tuer'); await useSpot('hof'); await useSpot('haus1');
  await drag('echolilie_samen', { spot: 'beet_a' });
  await drag('thermoskanne', { spot: 'beet_a' });
  await drag('batterie', { spot: 'zeitlampe' });
  await drag('topf', { spot: 'zeitlampe' });
  check((await state()).planters['haus1.beet_a']?.plant === 'echolilie' && (await state()).flags.lamp_used, 'Echolilie gepflanzt, Zeitlampe benutzt');
  await useSpot('hof');
  await useSpot('funktuer');
  st = await useSpot('geraet');
  st = await choose('Alles erledigt');
  st = await choose('Ich gehe schlafen');
  check(st.card, 'Nacht nach Kapitel 2');
  await click(page.locator('#card button'));
  st = await settle();
  check(st.card && (await page.locator('#card h2').textContent()) === L('Wurzeln'), 'Titelkarte Kapitel 3');
  await click(page.locator('#card button'));
  st = await settle();
  check((await state()).chapter === 3 && !(await state()).finished, 'Kapitel 3 beginnt');

  // Kapitel 3: Blüte der Echolilie und Glas mit Leuchtflechte
  await useSpot('tuer'); await useSpot('haus1');
  await useSpot('beet_a');
  check(await has('echobluete'), 'Blüte der Echolilie mit Gernots Stimme');
  await useSpot('hof'); await useSpot('ritze');
  await useSpot('moosbank');
  check(await has('leuchtglas'), 'Glas mit Leuchtflechte');
  await useSpot('wand'); await useSpot('haus4'); await useSpot('seilbahn');
  await useSpot('kabine');
  check((await state()).scene === 'bergstation', 'Mit der Seilbahn zur Bergstation');
  await shot('bergstation');
  // Archiv: Schlüssel im Kaktus
  await useSpot('haus5');
  await drag('zange', { spot: 'kaktus' });
  await useSpot('kapsel');
  check(await has('archivschluessel') && await has('funkenkraut_samen'), 'Archivschlüssel und Funkenkraut-Samen');
  await drag('funkenkraut_samen', { spot: 'wuestenbeet' });
  await shot('haus5');
  await useSpot('bergstation');
  await drag('archivschluessel', { spot: 'haus6' });
  await useSpot('haus6');
  check((await state()).scene === 'haus6', 'Im Archiv');
  await useSpot('schreibtisch'); await useSpot('saatgutbank');
  check((await state()).flags.read_labor && await has('seilgras_ableger'), 'Laborbuch gelesen, Seilgras-Ableger');
  await shot('haus6');
  await useSpot('bergstation');
  await drag('seilgras_ableger', { spot: 'felsbeet' });
  await drag('thermoskanne', { spot: 'felsbeet' });
  // Stollen: Echolilie öffnet das Sprachschloss
  await drag('echobluete', { spot: 'schloss' });
  check((await state()).flags.stollen_offen, 'Sprachschloss erkennt Gernots Stimme');
  await useSpot('stollentuer');
  check((await state()).scene === 'stollen', 'Im Stollen');
  await useSpot('wurzeln'); await useSpot('nische');
  check((await state()).flags.roots_seen && await has('batterie'), 'Wurzeln gesehen, dritte Batterie');
  await shot('stollen');
  await useSpot('eingang'); await useSpot('kabine');
  await useSpot('tuer'); await useSpot('hof'); await useSpot('funktuer');
  st = await useSpot('geraet');
  st = await choose('Was passiert morgen');
  st = await choose('Ich gehe schlafen');
  check(st.card, 'Nacht nach Kapitel 3');
  const grown3 = (await state()).planters;
  check(grown3['haus5.wuestenbeet']?.stage === 1 && grown3['bergstation.felsbeet']?.stage === 1, 'Funkenkraut und Seilgras gewachsen');
  await click(page.locator('#card button'));
  st = await settle();
  check(st.card && (await page.locator('#card h2').textContent()) === L('Haus 7'), 'Titelkarte Kapitel 4');
  await click(page.locator('#card button'));
  st = await settle();
  check((await state()).chapter === 4 && !(await state()).finished, 'Kapitel 4 beginnt');

  // Leiste mit Seiten: beim Ziehen über den Blätterknopf blättert sie weiter
  {
    const n = (await state()).inv.length;
    check(n > 8 && (await page.locator('#inv .item').count()) <= 8, `Leiste zeigt höchstens 8 von ${n} Gegenständen`);
    while ((await page.locator('#inv .pager').textContent()).trim().startsWith('1/') === false) await click(page.locator('#inv .pager'));
    const first = await page.locator('#inv .item').first().getAttribute('data-item');
    const a = await page.locator('#inv .item').first().boundingBox(), p = await page.locator('#inv .pager').boundingBox();
    await press(a.x + a.width / 2, a.y + a.height / 2);
    for (let i = 1; i <= 8; i++) await move(a.x + a.width / 2 + (p.x + p.width / 2 - a.x - a.width / 2) * i / 8, a.y + a.height / 2);
    await page.waitForTimeout(700);
    const label = (await page.locator('#inv .pager').textContent()).trim();
    await move(...await toClient(640, 200)); await release(); await settle();
    check(label.startsWith('2/') && (await has(first)), 'Ziehen über den Blätterknopf zeigt Seite 2');
  }

  // Kapitel 4: Sporn spricht mit Gernot, Frau Pfiff tauscht das Siegel
  await useSpot('tuer');
  await drag('funkgeraet', { spot: 'gernot' });
  check((await state()).flags.siegel_weg && await has('messingsiegel'), 'Gernot löst das Siegel');
  st = await drag('messingsiegel', { spot: 'erdloch' });
  st = await choose('Dieses Siegel');
  check((await state()).flags.paragraph_412, 'Paragraf 412 von Frau Pfiff');
  // Funkenkraut-Blüte und Seilgras von oben
  await useSpot('haus4'); await useSpot('seilbahn'); await useSpot('kabine');
  await useSpot('haus5'); await useSpot('wuestenbeet');
  check(await has('funkenbluete'), 'Funkenkraut-Blüte gepflückt');
  await useSpot('bergstation'); await useSpot('felsbeet');
  check(await has('seilgras'), 'Seilgras geschnitten');
  await useSpot('kabine'); await useSpot('tuer'); await useSpot('hof');
  await drag('funkenbluete', { spot: 'haus7' });
  check((await state()).flags.eis_weg, 'Die heiße Blüte taut das Eis');
  await shot('hof-kapitel4');
  // Segler am Hang
  await useSpot('tor'); await useSpot('zurueck');
  await drag('seilgras', { spot: 'cockpit' });
  check((await state()).flags.segler_ok, 'Segler flugbereit');
  await useSpot('weg'); await useSpot('tor');
  // Haus 7
  await useSpot('haus7');
  check((await state()).scene === 'haus7', 'In Haus 7');
  await drag('topf', { spot: 'ranken' });
  check((await state()).flags.ranken_offen, 'Ottokar singt, die Ranken weichen');
  await drag('leuchtglas', { spot: 'mutter' });
  check((await state()).flags.mutter_wach, 'Die Mutterpflanze ist wach');
  await shot('haus7');
  st = await useSpot('mutter');
  check(st.choices, 'Entscheidung');
  st = await choose('bleib bei deiner Mutter');
  check(st.card && (await state()).finished && (await state()).flags.ende_abflug, 'Ende: Abflug');
  check((await page.locator('#card h2').textContent()) === L('Abflug'), 'Endkarte Abflug');
  await page.waitForTimeout(400);
  await shot('ende');
  const meta = await page.evaluate(() => JSON.parse(localStorage.getItem('gw7.v1.meta')));
  check(meta.endings.includes('abflug') && meta.achievements.ende_abflug && meta.achievements.paragraf_412, 'Ende und Paragraf 412 im Fortschritt');
  // Anderes Ende ansehen: zurück an den Beginn von Kapitel 4
  await click(page.locator('#card button', { hasText: tx('Anderes Ende') }));
  await page.waitForTimeout(600);
  const again = await state();
  check(again.chapter === 4 && !again.finished && !again.flags.siegel_weg, 'Anderes Ende: Beginn von Kapitel 4');
  await page.evaluate(() => { const a = JSON.parse(localStorage.getItem('gw7.v1.slot.auto')); return a; });
  await page.waitForTimeout(500);
  await shot('ende');

  const auto = await page.evaluate(() => JSON.parse(localStorage.getItem('gw7.v1.slot.auto')));
  check(auto && auto.v === 1 && auto.chapter === 4 && auto.book.length === 8, 'Automatischer Spielstand liegt vor');
  check(JSON.stringify(auto).length < 20480, 'Spielstand kleiner als 20 KB');
  const prog = await page.evaluate(() => localStorage.getItem('truegames.progress'));
  const pj = JSON.parse(prog ?? 'null');
  check(pj?.v === 1 && pj.achievements.find(x => x.id === 'kapitel_4')?.unlockedAt && pj.achievements.find(x => x.id === 'ende_abflug')?.unlockedAt, 'truegames.progress mit kapitel_4 und ende_abflug');
  (await import('node:fs')).writeFileSync(`${outDir}progress${mobile ? '' : '-maus'}.json`, prog);
  // Neu laden und Platz 1 laden
  await page.reload();
  await page.waitForSelector('#card:not([hidden]) button');
  await click(page.locator('#card button', { hasText: tx('Laden') }));
  await click(page.locator('#panel .slot button', { hasText: tx('Platz 1') }));
  await page.waitForTimeout(300);
  const loaded = await state();
  check(loaded.scene === 'tor' && loaded.inv.includes('samen') && !loaded.flags.gate_open, 'Platz 1 lädt den Stand vor Gernot');
  check(errors.length === 0, `keine Fehler in der Konsole ${errors.join(' | ')}`);
  console.log(`E2E${mobile ? ' (Touch)' : ' (Maus)'}: bestanden`);
} catch (e) {
  await page.screenshot({ path: `${outDir}fehler${mobile ? '' : '-maus'}.png` });
  console.error(e.message, errors);
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
