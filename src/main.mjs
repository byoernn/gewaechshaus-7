// Einstieg: lädt Skript, Texte und Grafik, verbindet Engine, Darstellung, Eingabe und Oberfläche.
import { newState, begin, step, itemIcon, visibleOptions, findSpot, openGoals, test } from './engine/engine.mjs';
import { Stage, W, H } from './render/stage.mjs';
import { attachPointer, guardGhostClicks, ownTouch } from './input/pointer.mjs';
import { makeT } from './i18n/i18n.mjs';
import { SaveStore, MemoryStorage, toSave, fromSave, checksum, SLOTS, BACKUP, LOG_MAX, resumable } from './save/save.mjs';
import * as ui from './ui/dom.mjs';
import { asset, loadText } from './assets.mjs';
import { drawLife } from './render/leben.mjs';
import { readMeta, updateMeta, writeMeta } from './save/meta.mjs';
import { ACHIEVEMENTS, buildProgress, writeProgress } from './save/progress.mjs';
import { openDev } from './ui/dev.mjs';
import { travel, reachable, MAP_FLAG } from './engine/reise.mjs';
import { PLACES } from './render/karte.mjs';
import { buildBundle, isBundle, readBundle, mergeMeta, writeSlots } from './save/bundle.mjs';
import { buzz, canBuzz, setBuzz } from './ui/haptik.mjs';
import * as sound from './audio/sound.mjs';
import * as music from './audio/music.mjs';
import { VERSION } from './version.mjs';
import { createDiag } from '../vendor/truegames-core/client/diag.js';
// Dateien speichern und öffnen, auch in der TrueGames-App (truegames-core, E23)
import { saveFile, openFile } from '../vendor/truegames-core/client/files.js';
import { createNavigation } from '../vendor/truegames-core/client/navigation.js';

const $ = id => document.getElementById(id);
const el = ui.el;

// Sprache: Einstellung, sonst Sprache des Browsers (Deutsch oder Englisch)
const SETTINGS_KEY = 'gw7.v1.settings';
let early = {};
try { early = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}'); } catch { /* gesperrt */ }
const LANG = early.lang ?? ((navigator.language || 'de').toLowerCase().startsWith('de') ? 'de' : 'en');
const [gameText, de, uiDe, en, uiEn] = await Promise.all([
  loadText('src/gen/game.json'),
  loadText('src/gen/de.json').then(JSON.parse),
  loadText('src/i18n/ui.de.json').then(JSON.parse),
  LANG === 'en' ? loadText('src/i18n/en.json').then(JSON.parse) : {},
  LANG === 'en' ? loadText('src/i18n/ui.en.json').then(JSON.parse) : {},
]);
const game = JSON.parse(gameText);
const SCRIPT = checksum(gameText);
// Fehlt ein englischer Text, steht der deutsche da (der Test verhindert das)
const t = makeT(de, uiDe, en, uiEn);
// Tafel öffnen; der erste Knopf bekommt den Fokus (Tastatur und Screenreader)
const openPanel = (build, o = {}) => {
  ui.panel(build, { closeLabel: t('ui.close'), ...o });
  requestAnimationFrame(() => $('panel').querySelector('.btn')?.focus({ preventScroll: true }));
};
// Zurück-Taste (truegames-core, docs/architektur.md, Kapitel 8.12): schließt die offene Tafel. In der Szene ist der Stapel leer,
// dann verlässt „Zurück“ das Spiel. Der Stand ist dort automatisch gesichert.
createNavigation({ home: '', links: null }).watch($('panel'), { onBack: () => $('panel').querySelector('.close')?.click() });
document.documentElement.lang = LANG;
document.title = t('ui.title');
$('stage').setAttribute('aria-label', t('ui.title'));
$('inv').setAttribute('aria-label', t('ui.inventory'));
$('menuBtn').setAttribute('aria-label', t('ui.menu'));
document.querySelector('#rotate p').textContent = t('ui.rotate');

let storage;
try { localStorage.setItem('gw7.v1.test', '1'); localStorage.removeItem('gw7.v1.test'); storage = localStorage; }
catch { storage = new MemoryStorage(); }
const store = new SaveStore(storage);
guardGhostClicks();

// Schildtexte der Grafik: deutsches Wort → Wort der gewählten Sprache
const signs = LANG === 'de' ? null : new Map(Object.keys(uiDe).filter(k => k.startsWith('sign.')).map(k => [uiDe[k], t(k)]));
const stage = new Stage($('cv'), game, t, { signs });
let state = null, playStart = performance.now(), playBase = 0;
let busy = 0, walkOnly = false;   // busy: Nummer der laufenden Aktion

// ---------- Größe ----------
let k = 1, offX = 0, offY = 0;
function fit() {
  k = Math.min(innerWidth / W, innerHeight / H);
  offX = (innerWidth - W * k) / 2; offY = (innerHeight - H * k) / 2;
  $('stage').style.setProperty('--u', `${1 / k}px`);
  $('stage').style.setProperty('--tap', `${Math.ceil(minHit())}px`);
  $('stage').style.transform = `translate(${offX}px, ${offY}px) scale(${k})`;
  stage.resize(k);
}
addEventListener('resize', fit);
const toLogical = (cx, cy) => [(cx - offX) / k, (cy - offY) / k];
const minHit = () => 44 / k;   // 44 CSS-Pixel in Szenen-Pixeln

// ---------- Inventar ----------
const itemName = id => t(`item.${id}`);
// Leiste einklappbar (Einstellung bleibt gespeichert)
// Einstellungen für Barrierefreiheit (spiel.md, Kapitel 8)
const SPEEDS = [30, 55, 110, 999];
const opts = () => store.settings();
const setOpt = (k, v) => { store.saveSettings({ ...store.settings(), [k]: v }); applyOpts(); };
function applyOpts() {
  const o = opts();
  document.body.classList.remove('ts-0', 'ts-1', 'ts-2');
  document.body.classList.add(`ts-${o.textSize ?? 1}`);
  setBuzz(o.buzz !== false);
}
// Ansage für Screenreader (eine Zeile, nicht Buchstabe für Buchstabe)
function announceSpot(id) { if (id && state) announce(t(`spot.${state.scene}.${id}`)); }
function announce(text) { const l = $('live'); if (l) { l.textContent = ''; l.textContent = text; } }
let invCollapsed = !!store.settings().invCollapsed;
// Ton: Einstellung lesen, Freigabe beim ersten Tippen oder Tastendruck
sound.setEnabled(store.settings().sound !== false);
for (const evName of ['pointerdown', 'keydown']) addEventListener(evName, () => { sound.unlock(); if (state) music.setScene(state.scene); }, { capture: true });
const INV_PAGE = 8;
let invPage = 0;
function renderInv(highlight, keep = null) {
  const bar = $('inv');
  if (highlight) invCollapsed = false;
  bar.classList.toggle('collapsed', invCollapsed);
  const toggle = el('button', { type: 'button', class: 'toggle', 'aria-expanded': String(!invCollapsed), 'aria-label': t('ui.inventory'),
    onclick: () => { invCollapsed = !invCollapsed; store.saveSettings({ ...store.settings(), invCollapsed }); renderInv(); } },
    invCollapsed || !state.inv.length ? `${t('ui.inventory')}${state.inv.length ? ` (${state.inv.length})` : ''}` : '‹');
  // Höchstens INV_PAGE Gegenstände sichtbar, sonst verdeckt die Leiste Hotspots unten rechts
  const pages = Math.max(1, Math.ceil(state.inv.length / INV_PAGE));
  if (highlight && state.inv.includes(highlight)) invPage = Math.floor(state.inv.indexOf(highlight) / INV_PAGE);
  invPage = ((invPage % pages) + pages) % pages;
  const shown = invCollapsed ? [] : state.inv.slice(invPage * INV_PAGE, (invPage + 1) * INV_PAGE);
  const pager = (dir, label) => el('button', { type: 'button', class: 'toggle pager', 'aria-label': t(dir < 0 ? 'ui.inv.prev' : 'ui.inv.next'),
    onclick: () => { invPage = (invPage + dir + pages) % pages; renderInv(); } }, label);
  const more = !invCollapsed && pages > 1 ? [pager(1, `${invPage + 1}/${pages} ›`)] : [];
  // keep: der Gegenstand, der gerade gezogen wird. Er bleibt im DOM, sonst endet das Ziehen.
  const kept = keep && !shown.includes(keep.dataset.item) ? [keep] : [];
  if (keep) Object.assign(keep.style, kept.length ? { visibility: 'hidden', position: 'absolute' } : { visibility: '', position: '' });
  bar.replaceChildren(toggle, ...more, ...kept, ...shown.map(id => {
    if (keep && keep.dataset.item === id) return keep;
    const b = el('button', { type: 'button', class: 'item' + (id === highlight ? ' new' : ''), 'data-item': id, 'aria-label': itemName(id), title: itemName(id) },
      el('img', { src: asset(`art/items/${itemIcon(game, state, id)}.svg`), alt: '', draggable: 'false' }));
    attachItem(b, id);
    return b;
  }));
}

function mikaHit(x, y) {
  const m = stage.mika, s = stage.depthScale(m.y);
  return Math.abs(x - m.x) < 60 * s && y < m.y + 10 && y > m.y - 390 * s;
}

// Steht Mika vor einem Hotspot, gewinnt sie nur bei Gegenständen, die sie selbst benutzen kann (Funkgerät),
// und nur, wenn der Finger näher an ihr ist als an der Mitte des Hotspots
function mikaFirst(item, sp, x, y) {
  if (!sp) return true;
  if (!game.items[item].use) return false;
  const m = stage.mika, [rx, ry, rw, rh] = sp.rect;
  return Math.hypot(x - m.x, y - (m.y - 195 * stage.depthScale(m.y))) <= Math.hypot(x - rx - rw / 2, y - ry - rh / 2);
}

// Ziehen aus der Leiste: auf Hotspot benutzen, auf Gegenstand kombinieren, auf Mika benutzen
function attachItem(btn, id) {
  let d = null;
  ownTouch(btn);
  btn.addEventListener('pointerdown', e => {
    if (e.button !== 0 || busy || state.dialog) return;
    btn.setPointerCapture(e.pointerId);
    d = { x: e.clientX, y: e.clientY, drag: false, target: null };
  });
  btn.addEventListener('pointermove', e => {
    if (!d) return;
    if (!d.drag && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) {
      d.drag = true;
      const g = $('ghost'); g.src = btn.querySelector('img').src; g.hidden = false;
    }
    if (!d.drag) return;
    const [x, y] = toLogical(e.clientX, e.clientY);
    const g = $('ghost'); g.style.left = `${x - 48}px`; g.style.top = `${y - 80}px`;
    document.querySelectorAll('#inv .item.drop').forEach(n => n.classList.remove('drop'));
    stage.hover = null; stage.dragLabel = null; d.target = null;
    // Über dem Blätterknopf kurz warten: nächste Seite (zum Kombinieren über Seiten hinweg)
    const pg = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('#inv .pager');
    if (pg && !d.pgT) d.pgT = setTimeout(() => { if (!d) return; d.pgT = null; d.flipped = true; invPage++; renderInv(null, btn); }, 450);
    if (!pg && d.pgT) { clearTimeout(d.pgT); d.pgT = null; }
    const under = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('#inv .item');
    if (under && under.dataset.item !== id) {
      under.classList.add('drop');
      d.target = { combine: under.dataset.item };
      ui.toast(t('ui.drag.combine', { item: itemName(id), target: itemName(under.dataset.item) }), 900);
    } else if (!under) {
      const sp = stage.spotAt(x, y, minHit());
      const self = mikaHit(x, y) && mikaFirst(id, sp, x, y);
      if (sp && !self) {
        d.target = { spot: sp.id };
        stage.hover = sp.id;
        stage.dragLabel = t('ui.drag.use', { item: itemName(id), target: t(`spot.${state.scene}.${sp.id}`) });
      } else if (self) {
        d.target = { self: true };
        ui.toast(t('ui.drag.self', { item: itemName(id) }), 900);
      }
    }
  });
  const end = (e, cancel) => {
    if (!d) return;
    const dd = d; d = null;
    if (dd.pgT) clearTimeout(dd.pgT);
    $('ghost').hidden = true;
    if (dd.flipped) renderInv();
    document.querySelectorAll('#inv .item.drop').forEach(n => n.classList.remove('drop'));
    stage.hover = null; stage.dragLabel = null;
    if (dd.drag) $('toast').hidden = true;
    if (cancel) return;
    if (!dd.drag) { viewItem(id); return; }
    if (dd.target?.combine) act({ t: 'combine', a: id, b: dd.target.combine });
    else if (dd.target?.spot) act({ t: 'useItem', item: id, spot: dd.target.spot });
    else if (dd.target?.self) act({ t: 'useInv', item: id });
  };
  btn.addEventListener('pointerup', e => end(e, false));
  btn.addEventListener('pointercancel', e => end(e, true));
}

// Gegenstand ansehen: großes Bild, Name, Mikas Beschreibung
function viewItem(id) {
  const r = step(game, state, { t: 'lookItem', item: id });
  const lines = r.events.filter(e => e.t === 'say').map(e => t(e.id));
  state = r.state;
  const hasUse = !!game.items[id].use;
  openPanel(p => p.set(
    el('div', { class: 'item-view' },
      el('img', { src: asset(`art/items/${itemIcon(game, state, id)}.svg`), alt: '' }),
      el('div', {},
        el('h2', {}, itemName(id)),
        ...lines.map(l => el('p', {}, l)),
        hasUse ? el('div', { class: 'row' }, el('button', { type: 'button', class: 'btn main', onclick: () => { p.close(); act({ t: 'useInv', item: id }); } }, t('ui.use'))) : null)),
  ));
}

// ---------- Aktionen und Wiedergabe der Ereignisse ----------
// Lauf der Wiedergabe. Laden oder ein neues Spiel erhöht die Nummer, dann endet die alte Wiedergabe.
let epoch = 0;
function resetRun() {
  epoch++;
  busy = 0; walkOnly = false; needsSave = false; pendingK4 = false;
  ui.cancelTalk(); stage.stopWalk(); stage.setSpeaker(null); hideLens(); select(null);
}

async function act(action, { run = false } = {}) {
  if (!state || state.finished || following) return;
  if (busy && !walkOnly) return;
  if (follow()) return;
  const r = step(game, state, action);
  if (r.events.length === 1 && r.events[0].t === 'error') return;
  walkTarget = action.t === 'use' ? action.spot : null;
  await perform(r, { run });
}

// Ergebnis der Engine übernehmen und abspielen
async function perform(r, { run = false } = {}) {
  const id = ++busy, before = state, mine = epoch;
  hideLens();
  walkOnly = r.events.every(e => e.t === 'walk');
  state = r.state;
  try { await play(r.events, { run }); }
  catch (e) { report(e); if (mine === epoch) recover(before); }
  finally {
    if (busy === id) { busy = 0; walkOnly = false; stage.setSpeaker(null); if (needsSave) autosave(); if (!document.hidden) follow(); }
  }
}

// Fehler melden, jeden nur einmal. Die Diagnose sieht ihn über das error-Ereignis.
const reported = new Set();
function report(e) {
  const text = String(e?.message ?? e);
  if (reported.has(text)) return;
  reported.add(text);
  if (globalThis.reportError) reportError(e); else console.error(e);
}

// Die Wiedergabe ist abgebrochen, zum Beispiel weil ein Bild nicht lädt: Das Spiel bleibt bedienbar.
// Fehlt die neue Szene oder steckt Mika in einem Gespräch, gilt wieder der Stand vor der Aktion.
function recover(before) {
  ui.cancelTalk(); stage.stopWalk();
  if (stage.sceneId !== state.scene || state.dialog) { state = before; needsSave = false; }
  stage.setState(state);
  stage.fadeTo(0);
  music.setScene(state.scene);
  renderInv();
  ui.toast(t('ui.oops'), 2600);
}

async function play(events, { run = false } = {}) {
  // Nach jedem Warten: Ist die Wiedergabe veraltet, kommt sie nicht zurück
  const mine = epoch;
  const live = async p => { const v = await p; return mine === epoch ? v : new Promise(() => {}); };
  let applied = false;
  const apply = () => { if (!applied) { applied = true; stage.setState(state); renderInv(); } };
  if (events.some(e => e.t === 'scene' || e.t === 'goal' || e.t === 'finish')) needsSave = true;
  for (let i = 0; i < events.length; i++) {
    const ev = events[i];
    switch (ev.t) {
      case 'walk': {
        await live(stage.walkPath(ev.to, { run }));
        // Am Ziel zum Hotspot drehen
        const sp = ev.spot && findSpot(game, state.scene, ev.spot);
        if (sp) { const cx = sp.rect[0] + sp.rect[2] / 2; if (Math.abs(cx - stage.mika.x) > 20) stage.mika.face = cx < stage.mika.x ? -1 : 1; }
        break;
      }
      case 'say': {
        apply();
        const speaker = ev.choice ? 'mika' : ev.who, who = t(`name.${speaker}`);
        logLine(speaker, ev.id);
        stage.setSpeaker(speaker);
        announce(`${who}: ${t(ev.id)}`);
        await live(ui.say(who, t(ev.id), { speaker, cps: SPEEDS[opts().speed ?? 1], onChar: ch => { sound.blip(speaker, ch); if (/\S/.test(ch)) stage.voiceOf(speaker); } }));
        break;
      }
      case 'chapter': apply(); ui.hideSay(); sound.sfx.chapter(); buzz('chapter'); await live(chapterCard(ev.n)); if (ev.n === 4) pendingK4 = true; break;
      case 'book': ui.toast(t('ui.book.new', { plant: t(`plant.${ev.plant}`) }), 2200); break;
      case 'grow': apply(); renderInv(); sound.sfx.grow(); buzz('grow'); break;
      case 'dig': stage.reach(); apply(); renderInv(); break;
      case 'take': stage.reach(); apply(); renderInv(ev.item); sound.sfx.take(); buzz('take'); break;
      case 'drop': stage.reach(); apply(); renderInv(); break;
      case 'plant': case 'water': stage.reach(); apply(); renderInv(); sound.sfx[ev.t](); buzz('plant'); break;
      case 'goal': sound.sfx.goal(); buzz('goal'); break;
      case 'scene': {
        apply(); ui.hideSay();
        sound.sfx.scene();
        await live(stage.fadeTo(1));
        music.setScene(ev.scene);
        announce(t(`scene.${ev.scene}`));
        await live(stage.setScene(ev.scene, game.scenes[ev.scene].entries[ev.entry], state));
        visited.add(ev.scene);
        renderMapBtn();
        await live(stage.fadeTo(0));
        break;
      }
      case 'night': {
        apply(); ui.hideSay();
        const rest = [];
        while (events[i + 1] && (events[i + 1].t === 'grow' || events[i + 1].t === 'sulk')) rest.push(events[++i]);
        sound.sfx.night();
        await live(nightCard(ev.n, rest));
        break;
      }
      case 'choices': {
        apply();
        const id = await live(ui.choices(ev.opts.map(o => ({ ...o, text: t(o.id) }))));
        const r = step(game, state, { t: 'choose', id });
        state = r.state;
        applied = false;
        await live(play(r.events));
        break;
      }
      case 'dialogEnd': ui.hideSay(); break;
      case 'finish': apply(); ui.hideSay(); autosave(); await endCard(); break;
    }
  }
  apply();
  ui.hideSay();
  renderMapBtn({ news: true });
}

// Karte als Papierbild: Bild und bewegte Details füllen die Bühne, der Text steht links auf einem Blatt
function pictureCard(name, ...kids) {
  const img = el('img', { class: 'pic', alt: '' }), cv = el('canvas', { class: 'pic', width: 1280, height: 720 });
  stage.picture(name).then(src => { img.src = src; });
  const close = ui.card(img, cv, el('div', { class: 'sheet' }, ...kids.filter(k => k != null)));
  const ctx = cv.getContext('2d'), t0 = performance.now();
  const frame = now => {
    if (!cv.isConnected) return;
    // Bricht das Zeichnen ab, bleibt das Bild ohne Bewegung stehen
    ctx.clearRect(0, 0, 1280, 720);
    if (img.complete && img.naturalWidth) drawLife(ctx, name, stage.reduced ? 0 : (now - t0) / 1000, { cloud: stage.cloud });
    if (!stage.reduced) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  if (stage.reduced) img.onload = () => requestAnimationFrame(frame);
  return close;
}

// Pflanze der Nacht: wächst vor den Augen vom alten zum neuen Bild, eine schmollende lässt den Kopf hängen
function plantView(r) {
  const pot = game.items[r.p], view = el('div', { class: `plant ${r.t === 'grow' ? 'grow' : 'sulk'}` });
  const pic = (icon, cls) => el('img', { src: asset(`art/${icon}.svg`), alt: '', class: cls });
  if (pot && r.t === 'grow') view.append(pic(`items/${pot.icon}-s0`, 'old'));
  view.append(pic(pot ? `items/${itemIcon(game, state, r.p)}` : 'spross', 'new'));
  return view;
}

function nightCard(n, results) {
  return new Promise(done => {
    const lines = results.map(r => {
      const plant = t(`plant.${state.planters[r.p].plant}`);
      return r.t === 'grow' ? t('ui.night.grow', { plant }) : t('ui.night.sulk', { plant, missing: r.missing.map(m => t(`ui.need.${m}`)).join(', ') });
    });
    const close = pictureCard('bild-nacht', el('h2', {}, t('ui.night', { n })), results.length ? el('div', { class: 'plants' }, ...results.map(plantView)) : null, ...lines.map(l => el('p', {}, l)),
      el('button', { type: 'button', class: 'btn', onclick: () => { close(); done(); } }, t('ui.continue')));
  });
}

// Gesprächsprotokoll: die letzten 50 Zeilen (spiel.md, Kapitel 7), liegt mit im Spielstand
let log = [];
function logLine(who, id) { log.push([who, id]); if (log.length > LOG_MAX) log.shift(); }
const logLines = list => el('div', { class: 'log' }, ...list.map(([who, id]) => el('p', { 'data-who': who }, el('b', {}, `${t(`name.${who}`)}: `), t(id))));

// Notizzettel: offene Ziele, dazu die erledigten des laufenden Kapitels
function notes({ done = false } = {}) {
  const open = openGoals(game, state);
  const ready = done ? Object.entries(game.goals).filter(([, g]) => (g.chapter ?? 0) === state.chapter && test(game, state, g.done)).map(([id]) => id) : [];
  if (!open.length && !ready.length) return el('p', {}, t('ui.notes.empty'));
  return el('ul', { class: 'notes' }, ...open.map(id => el('li', {}, t(`goal.${id}`))), ...ready.map(id => el('li', { class: 'done' }, t(`goal.${id}`))));
}

// Rückblick nach einer Pause: Ort, offene Ziele, letzte Zeilen
const RECAP_AFTER = 30 * 60 * 1000;
function recap(save) {
  if (!state || state.finished || !(Date.now() - Date.parse(save.savedAt) > RECAP_AFTER)) return;
  if (!openGoals(game, state).length && !log.length) return;
  openPanel(p => p.set(
    el('h2', {}, t('ui.recap')),
    el('p', {}, `${state.chapter ? t('ui.chapter', { n: state.chapter }) : t('ui.prolog')} · ${t(`scene.${state.scene}`)}`),
    notes(),
    log.length ? logLines(log.slice(-3)) : null,
    el('div', { class: 'row' }, el('button', { type: 'button', class: 'btn main', onclick: () => p.close() }, t('ui.recap.go')))));
}

const CHAPTER_ART = ['hang', 'haus1', 'haus4', 'bergstation', 'bild-titel'];
function chapterCard(n) {
  return new Promise(done => {
    const close = pictureCard(CHAPTER_ART[n], el('p', { class: 'kicker' }, n === 0 ? t('ui.prolog') : t('ui.chapter', { n })), el('h2', {}, t(`chapter.${n}`)),
      el('button', { type: 'button', class: 'btn', onclick: () => { close(); done(); } }, t('ui.continue')));
  });
}

// Ende: welches der 4 Enden, dazu „Anderes Ende ansehen“ ab dem Beginn von Kapitel 4 (spiel.md, Kapitel 4)
const ENDINGS = ['abflug', 'gaertnerin', 'wildwuchs', 'urlaub'];
function endCard() {
  return new Promise(() => {
    const e = ENDINGS.find(x => state.flags[`ende_${x}`]);
    const k4 = store.read('kapitel4');
    const close = pictureCard(e ? `bild-ende-${e}` : 'bild-titel',
      e ? el('p', { class: 'kicker' }, t('ui.end.kicker')) : null,
      el('h2', {}, e ? t(`ui.end.${e}`) : t('ui.end.title')),
      el('p', {}, e ? t(`ui.end.${e}.text`) : t('ui.end.text')),
      e ? el('p', {}, t('ui.end.count', { n: readMeta(storage).endings.length })) : null,
      el('div', {},
        e && k4 ? el('button', { type: 'button', class: 'btn', onclick: async () => { close(); await loadSave(k4); } }, t('ui.end.again')) : null,
        el('button', { type: 'button', class: 'btn', onclick: () => askNewGame(close) }, t('ui.new'))));
  });
}

// ---------- Spielstände ----------
const playtime = () => playBase + (performance.now() - playStart) / 1000;
function makeSave() { return toSave(state, { script: SCRIPT, playtime: playtime(), facing: stage.mika.face < 0 ? 'left' : 'right', log, visited }); }
// Automatisch speichern nach Szenenwechsel, erledigtem Ziel und Ende (spiel.md, Kapitel 10)
let needsSave = false;
let pendingK4 = false;
// Zwei Fenster teilen sich einen Speicher (Muster aus Letzter Befehl). known: Text des automatischen Stands,
// den dieses Fenster zuletzt gelesen oder geschrieben hat. Der neuere Stand gilt, ein alter überschreibt ihn nie.
let known = null, following = false;
function elsewhere() {
  const raw = store.raw('auto');
  if (raw === null) known = null;   // gelöscht: hier weiterspielen
  return raw !== known;
}
// Hat ein anderes Fenster gespeichert, dessen Stand laden und es sagen. Liefert, ob der Stand wechselt.
// Am Ende läuft die Wiedergabe der Endkarte weiter, deshalb zählt busy dort nicht.
function follow() {
  if (!state || following || (busy && !walkOnly && !state.finished) || !elsewhere()) return false;
  const card = $('card').hidden;
  following = true;
  known = store.raw('auto');
  $('card').hidden = true;
  loadSave(store.read('auto')).then(() => ui.toast(t('ui.other'), 5000), e => {
    console.warn(e); known = ''; $('card').hidden = card; ui.toast(t('ui.load.bad'), 2600);
  }).finally(() => { following = false; });
  return true;
}
addEventListener('focus', () => { if (!document.hidden) follow(); });

function autosave() {
  if (!state || state.dialog || elsewhere()) return;
  try {
    store.write('auto', makeSave());
    known = store.raw('auto');
    // Stand vom Beginn von Kapitel 4 für „Anderes Ende ansehen“
    if (pendingK4 && state.chapter === 4) { store.write('kapitel4', makeSave()); pendingK4 = false; }
    const old = readMeta(storage), meta = updateMeta(old, state, { playtime: playtime(), game });
    showAwards(old, meta);
    writeMeta(storage, meta);
    writeProgress(storage, buildProgress(meta, state, game));
    needsSave = false;
  } catch (e) { console.warn(e); }
}
addEventListener('visibilitychange', () => {
  const hidden = document.visibilityState === 'hidden';
  sound.setPaused(hidden);
  if (!hidden) follow(); else if (!busy) autosave();
});

async function loadSave(save) {
  const r = fromSave(save, game, { script: SCRIPT });
  // Erst laden, dann wechseln: Fehlt ein Bild, bleibt das laufende Spiel stehen
  await stage.prepare(r.state.scene);
  // Bewusst geladen, während ein anderes Fenster gespeichert hat: dessen Stand als Sicherung behalten
  if (state && elsewhere()) { try { store.backupAuto(); } catch (e) { console.warn(e); } }
  known = store.raw('auto');
  // Laufende Wiedergabe beenden, auch die Endkarte. Sonst reagiert das Spiel danach nicht.
  resetRun();
  // Zeilen, deren Text es nicht mehr gibt, fallen weg
  log = r.log.filter(([who, id]) => (id in de) && (`name.${who}` in uiDe));
  state = r.state; playBase = r.playtime; playStart = performance.now();
  visited = new Set([state.scene, ...(r.visited ?? [...reachable(game, state)].filter(([, x]) => x.known).map(([id]) => id))]);
  music.setScene(state.scene);
  await stage.setScene(state.scene, state.pos, state);
  stage.fadeTo(0);
  stage.mika.face = r.facing === 'left' ? -1 : 1;
  renderInv(); renderMapBtn();
  if (state.finished) endCard();
}

// Rückfrage in der Tafel, wenn ein automatischer Stand ersetzt würde
function askNewGame(start) {
  const go = () => { start(); newGame(); };
  if (!store.read('auto')) { go(); return; }
  openPanel(p => p.set(el('p', {}, t('ui.new.confirm')), el('div', { class: 'row' },
    el('button', { type: 'button', class: 'btn main', onclick: () => { p.close(); go(); } }, t('ui.yes')),
    el('button', { type: 'button', class: 'btn', onclick: p.close }, t('ui.no')))));
}

// Laufendes Spiel speichern und als Sicherung ablegen
function backupGame() {
  // Auch mitten in einer Zeile: Der Zustand steht schon fest, nur im Dialog speichert autosave() nicht
  if (state && !state.finished) autosave();
  try { return store.backupAuto(); } catch (e) { console.warn(e); return false; }
}

async function newGame() {
  backupGame();
  known = store.raw('auto');
  resetRun();
  const mine = epoch;
  busy = -1;
  log = [];
  state = newState(game); visited = new Set([state.scene]); playBase = 0; playStart = performance.now();
  music.setScene(state.scene);
  await stage.setScene(state.scene, state.pos, state);
  if (mine !== epoch) return;
  stage.fadeTo(0);
  renderInv(); renderMapBtn();
  const r = begin(game, state);
  state = r.state;
  try { await play(r.events); } catch (e) { report(e); if (mine === epoch) recover(state); } finally { if (mine === epoch) busy = 0; stage.setSpeaker(null); autosave(); }
}

function slotLabel(slot, save) {
  const name = slot === 'auto' ? t('ui.slot.auto') : slot === BACKUP ? t('ui.slot.backup') : t('ui.slot', { n: slot });
  if (!save) return [name, t('ui.slot.empty')];
  const d = new Date(save.savedAt);
  return [name, `${t(`scene.${save.scene}`) ?? save.scene} · ${d.toLocaleDateString(LANG === 'en' ? 'en-GB' : 'de-DE')} ${d.toLocaleTimeString(LANG === 'en' ? 'en-GB' : 'de-DE', { hour: '2-digit', minute: '2-digit' })} · ${Math.round(save.playtime / 60)} min`];
}

// ---------- Stationskarte (Schnellreise ab freier Seilbahn) ----------
let visited = new Set();   // besuchte Orte, liegt mit im Spielstand
function renderMapBtn({ news = false } = {}) {
  const b = $('mapBtn'), on = !!state?.flags[MAP_FLAG] && !state.finished;
  if (on && b.hidden && news) { ui.toast(t('ui.map.new'), 3600); b.classList.add('new'); }
  b.hidden = !on;
}
function openMap() {
  if (!state || busy || state.dialog || !state.flags[MAP_FLAG]) return;
  const open = reachable(game, state);
  const places = Object.keys(PLACES).filter(id => visited.has(id));
  $('mapBtn').classList.remove('new');
  openPanel(p => p.set(
    el('h2', {}, t('ui.map')),
    el('div', { class: 'map' }, el('img', { src: asset('art/karte.svg'), alt: '' }),
      ...places.map(id => {
        const here = id === state.scene, place = t(`scene.${id}`);
        const b = el('button', { type: 'button', 'data-place': id, class: here ? 'here' : '', disabled: here || !open.has(id),
          'aria-label': here ? t('ui.map.here', { place }) : open.has(id) ? place : t('ui.map.closed', { place }),
          onclick: () => { p.close(); if (follow()) return; const r = !busy && travel(game, state, id); if (r) perform(r); } }, place.replace(' – ', '\n').replace(/ (\d)$/, '\u00a0$1'));
        [b.style.left, b.style.top] = PLACES[id].map(v => `${v}px`);
        return b;
      }),
      places.some(id => open.has(id)) ? null : el('p', { class: 'none' }, t('ui.map.none')))));
}

// ---------- Erfolge ----------
const awardName = id => ACHIEVEMENTS.find(a => a[0] === id)[LANG === 'en' ? 2 : 1];
let awardAt = 0;
function showAwards(old, meta) {
  const fresh = Object.keys(meta.achievements).filter(id => !old.achievements[id] && ACHIEVEMENTS.some(a => a[0] === id));
  for (const id of fresh) {
    // Mehrere nacheinander zeigen
    const wait = Math.max(0, awardAt - performance.now());
    awardAt = performance.now() + wait + 2600;
    setTimeout(() => { ui.toast(t('ui.awards.new', { name: awardName(id) }), 2500); buzz('award'); }, wait);
  }
}

function menu(start = 'main') {
  openPanel(p => {
    const btn = (label, onclick, cls = '') => el('button', { type: 'button', class: `btn ${cls}`, onclick }, label);
    // Rückfrage in der Tafel (kein confirm(): wirkt nicht überall)
    const ask = (question, yes, back) => p.set(el('p', {}, question), el('div', { class: 'row' }, btn(t('ui.yes'), yes, 'main'), btn(t('ui.no'), back)));
    const choice = (label, value, cur, on) => btn(label, () => { on(value); settingsView(); }, value === cur ? 'main' : '');
    const settingsView = () => {
      const o = opts();
      const row = (label, ...buttons) => el('div', { class: 'setrow' }, el('span', {}, label), ...buttons);
      p.set(el('h2', {}, t('ui.settings')),
        row(t('ui.set.lang'),
          btn('Deutsch', () => { if (LANG !== 'de') { autosave(); setOpt('lang', 'de'); location.reload(); } }, LANG === 'de' ? 'main' : ''),
          btn('English', () => { if (LANG !== 'en') { autosave(); setOpt('lang', 'en'); location.reload(); } }, LANG === 'en' ? 'main' : '')),
        row(t('ui.set.size'), ...[0, 1, 2].map(v => choice(t(`ui.set.size.${v}`), v, o.textSize ?? 1, x => setOpt('textSize', x)))),
        row(t('ui.set.speed'), ...[0, 1, 2, 3].map(v => choice(t(`ui.set.speed.${v}`), v, o.speed ?? 1, x => setOpt('speed', x)))),
        canBuzz() ? row(t('ui.set.buzz'), choice(t('ui.off'), false, o.buzz !== false, x => setOpt('buzz', x)), choice(t('ui.on'), true, o.buzz !== false, x => { setOpt('buzz', x); buzz('goal'); })) : null,
        row(t('ui.set.confirm'), choice(t('ui.off'), false, !!o.confirm, x => setOpt('confirm', x)), choice(t('ui.on'), true, !!o.confirm, x => setOpt('confirm', x))),
        el('small', {}, t('ui.set.confirm.hint')),
        el('div', { class: 'row' }, btn(t('ui.back'), main)));
    };
    const main = () => p.set(
      el('h2', {}, t('ui.menu')),
      el('div', { class: 'row' },
        btn(t('ui.continue'), p.close, 'main'),
        btn(t('ui.save'), saveView, ''),
        btn(t('ui.load'), loadView),
        btn(t('ui.new'), () => ask(t('ui.new.confirm'), () => { p.close(); $('card').hidden = true; newGame(); }, main))),
      el('div', { class: 'row' }, btn(t('ui.notes'), notesView), btn(t('ui.book'), bookView), btn(t('ui.log'), logView), btn(t('ui.awards'), awardsView)),
      el('div', { class: 'row' }, btn(t('ui.settings'), settingsView), btn(t('ui.data'), dataView), btn(t('ui.info'), infoView),
        btn(sound.isEnabled() ? t('ui.sound.on') : t('ui.sound.off'), () => { sound.setEnabled(!sound.isEnabled()); store.saveSettings({ ...store.settings(), sound: sound.isEnabled() }); main(); })));
    // Pflanzenbuch: jede Pflanze, deren Pflanzgut Mika gefunden hat
    const bookView = () => p.set(el('h2', {}, t('ui.book')),
      ...(state?.book?.length ? state.book.map(id => el('div', { class: 'book' },
        el('img', { src: asset(`art/items/${game.items[game.plants[id].seed].icon}.svg`), alt: '', width: 64, height: 64 }),
        el('div', {}, el('h3', {}, t(`plant.${id}`)), el('p', {}, game.plants[id].book ? t(game.plants[id].book) : '')))) : [el('p', {}, t('ui.book.empty'))]),
      el('div', { class: 'row' }, btn(t('ui.back'), main)));
    const notesView = () => p.set(el('h2', {}, t('ui.notes')),
      state ? notes({ done: true }) : el('p', {}, t('ui.notes.empty')),
      el('div', { class: 'row' }, btn(t('ui.back'), main)));
    const awardsView = () => {
      if (state && !busy) autosave();
      const m = readMeta(storage), day = iso => new Date(iso).toLocaleDateString(LANG === 'en' ? 'en-GB' : 'de-DE');
      const done = ACHIEVEMENTS.filter(([id]) => m.achievements[id]);
      p.set(el('h2', {}, t('ui.awards')),
        el('p', {}, t('ui.awards.count', { n: done.length, all: ACHIEVEMENTS.length, e: m.endings.length, p: m.grown.length })),
        el('ul', { class: 'awards' }, ...ACHIEVEMENTS.map(([id]) => el('li', { class: m.achievements[id] ? 'done' : '' }, el('span', {}, awardName(id)), el('small', {}, m.achievements[id] ? day(m.achievements[id]) : t('ui.awards.open'))))),
        el('div', { class: 'row' }, btn(t('ui.back'), main)));
    };
    const logView = () => {
      p.set(el('h2', {}, t('ui.log')),
        log.length ? logLines(log) : el('p', {}, t('ui.log.empty')),
        el('div', { class: 'row' }, btn(t('ui.back'), main)));
      p.content.scrollTop = p.content.scrollHeight;   // die neuesten Zeilen stehen unten
    };
    const saveView = () => {
      if (!state || state.dialog || busy) { ui.toast(t('ui.saveBlocked')); return; }
      p.set(el('h2', {}, t('ui.save')), ...['1', '2', '3'].map(slot => {
        const [name, meta] = slotLabel(slot, store.read(slot));
        return el('div', { class: 'slot' }, btn(name, () => { store.write(slot, makeSave()); ui.toast(t('ui.saved')); saveView(); }, 'main'), el('span', { class: 'meta' }, meta));
      }), el('div', { class: 'row' }, btn(t('ui.back'), main)));
    };
    const loadView = () => p.set(el('h2', {}, t('ui.load')), ...[...SLOTS, ...(store.read(BACKUP) ? [BACKUP] : [])].map(slot => {
      const save = store.read(slot);
      const [name, meta] = slotLabel(slot, save);
      const b = btn(name, async () => {
        const card = $('card').hidden;
        p.close(); $('card').hidden = true;
        try { await loadSave(save); ui.toast(t('ui.loaded')); } catch (e) { console.warn(e); $('card').hidden = card; ui.toast(t('ui.load.bad'), 2600); }
      }, 'main');
      b.disabled = !save;
      return el('div', { class: 'slot' }, b, el('span', { class: 'meta' }, meta));
    }), el('div', { class: 'row' }, btn(t('ui.back'), main)));
    const dataView = () => {
      const importSave = async () => {
        const f = await openFile({ accept: '.json,application/json', as: 'text' });
        if (!f) return;
        try {
          const save = JSON.parse(f.data);
          if (isBundle(save)) { importAll(readBundle(save, s => fromSave(s, game, { script: SCRIPT }))); return; }
          fromSave(save, game, { script: SCRIPT });
          importView(save);
        } catch { ui.toast(t('ui.import.bad'), 2600); }
      };
      // Sicherung mit allen Plätzen: nach der Rückfrage übernehmen, danach steht der Titel mit „Weiter“ da
      const importAll = ({ slots, meta }) => ask(
        t('ui.import.all', { n: Object.keys(slots).length, a: Object.keys(meta.achievements).length, e: meta.endings.length }), () => {
          try {
            // Das laufende Spiel ist wichtiger als die Sicherung aus der Datei
            if (backupGame() && slots.auto) delete slots[BACKUP];
            writeSlots(store, slots);
            const merged = mergeMeta(readMeta(storage), meta);
            writeMeta(storage, merged);
            writeProgress(storage, buildProgress(merged, state, game));
            resetRun(); state = null; log = [];
            p.close(); titleCard(); ui.toast(t('ui.import.done'), 2600);
          } catch (e) { console.warn(e); ui.toast(t('ui.import.fail'), 2600); }
        }, dataView);
      // Platz wählen; ein belegter Platz wird erst nach einer Rückfrage überschrieben
      const importView = save => {
        const put = async slot => {
          try {
            backupGame();
            store.write(slot, save);
            await loadSave(save);
            p.close(); $('card').hidden = !state.finished; ui.toast(t('ui.loaded'));
          } catch (e) { console.warn(e); ui.toast(t('ui.import.fail'), 2600); }
        };
        p.set(el('h2', {}, t('ui.import.slot')), ...['1', '2', '3'].map(slot => {
          const old = store.read(slot);
          const [name, meta] = slotLabel(slot, old);
          return el('div', { class: 'slot' }, btn(name, () => old ? ask(t('ui.import.confirm', { n: slot }), () => put(slot), () => importView(save)) : put(slot), 'main'), el('span', { class: 'meta' }, meta));
        }), el('div', { class: 'row' }, btn(t('ui.back'), dataView)));
      };
      p.set(el('h2', {}, t('ui.data')),
        el('div', { class: 'row' },
          btn(t('ui.export'), async () => {
            if (state && !state.finished) autosave();
            const all = buildBundle(store, readMeta(storage), { version: VERSION });
            if (!Object.keys(all.slots).length && !Object.keys(all.meta.achievements).length) { ui.toast(t('ui.export.empty')); return; }
            const r = await saveFile({ name: 'gewaechshaus-7-sicherung.json', mime: 'application/json', data: JSON.stringify(all, null, 1) });
            // 'download' und 'cancelled' brauchen keine Meldung
            if (r === 'saved' || r === 'sent') ui.toast(t('ui.export.ok'));
            else if (r !== 'download' && r !== 'cancelled') ui.toast(t('ui.export.fail'), 2600);
          }),
          btn(t('ui.import'), importSave)),
        el('small', {}, t('ui.export.hint')),
        el('div', { class: 'row' }, btn(t('ui.clear'), () => ask(t('ui.clear.confirm'), () => {
          // Zustand verwerfen und neu laden, sonst legt das automatische Speichern die Daten wieder an
          resetRun(); state = null; diag.stop(); store.clearAll();
          p.set(el('p', {}, t('ui.cleared')));
          setTimeout(() => location.reload(), 900);
        }, dataView))),
        el('div', { class: 'row' }, btn(t('ui.back'), main)));
    };
    const infoView = () => p.set(el('h2', {}, t('ui.info')),
      el('p', {}, t('ui.info.text', { v: VERSION })), el('p', {}, t('ui.info.age')),
      // Diagnose (truegames-core/docs/diagnose.md): freiwillig, standardmäßig aus
      el('div', { class: 'setrow' }, el('span', {}, t('ui.diag')),
        btn(t('ui.off'), () => { diag.stop(); infoView(); }, diag.active ? '' : 'main'),
        btn(t('ui.on'), () => { diag.start(); infoView(); }, diag.active ? 'main' : '')),
      el('p', {}, el('small', {}, t('ui.diag.privacy'))),
      el('p', {}, el('small', {}, t('ui.info.licenses'))),
      el('div', { class: 'row' }, btn(t('ui.back'), main)));
    ({ main, save: saveView, load: loadView })[start]();
  });
}

function titleCard() {
  const auto = store.read('auto');
  const close = pictureCard('bild-titel',
    el('h2', {}, t('ui.title')),
    el('p', { class: 'kicker' }, t('ui.title.slogan')),
    el('p', {}, t('ui.title.sub')),
    el('p', {}, el('small', {}, t('ui.title.hint'))),
    el('div', {},
      auto && (!auto.finished || resumable(auto, game)) ? el('button', { type: 'button', class: 'btn', onclick: async () => {
        // Nicht lesbar: melden und auf dem Titel bleiben, den Stand nicht überschreiben
        // Ein anderes Fenster kann inzwischen weitergespielt haben
        const last = store.read('auto') ?? auto;
        try { await loadSave(last); close(); recap(last); } catch (e) { console.warn(e); ui.toast(t('ui.load.bad'), 2600); }
      } }, t('ui.continue')) : null,
      ' ',
      el('button', { type: 'button', class: 'btn', onclick: () => askNewGame(close) }, t('ui.new')),
      ' ',
      el('button', { type: 'button', class: 'btn', onclick: () => menu('load') }, t('ui.load'))));
}

// ---------- Eingabe auf der Szene ----------
$('stage').addEventListener('pointerdown', e => {
  // Während Mika spricht: jedes Tippen zeigt die ganze Zeile oder die nächste
  if (ui.sayActive() && !e.target.closest('#panel,#menuBtn') && !ui.panelOpen()) { e.stopPropagation(); e.preventDefault(); ui.advance(); }
}, true);
addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.code === 'Space') && ui.sayActive() && !ui.panelOpen() && e.target !== $('menuBtn')) { e.preventDefault(); e.stopImmediatePropagation(); ui.advance(); }
  else if (e.key === 'Escape' && !ui.panelOpen() && $('card').hidden) menu();
}, true);

// Ausgänge und Türen: Hotspots, die in eine andere Szene führen (auch über das Skript)
const isDoor = sp => sp.kind === 'exit' || /"op":"go"/.test(JSON.stringify(sp.use ?? ''));
let walkTarget = null;

attachPointer($('cv'), toLogical, {
  tap(x, y, dbl) {
    if (!state) return;
    const sp = stage.spotAt(x, y, minHit());
    // Mika ist unterwegs zu einer Aktion: Sie rennt. Noch einmal auf denselben Ausgang: sofort durchgehen.
    if (busy && !walkOnly) { stage.hurry({ skip: !!sp && sp.id === walkTarget && isDoor(sp) }); return; }
    if (state.dialog) return;
    // „Aktion bestätigen“: erstes Tippen wählt, der Haken (oder zweites Tippen) führt aus
    if (opts().confirm && !(sp && pending?.spot === sp.id)) { select(sp ? { spot: sp.id, dbl } : { x, y, dbl }); return; }
    select(null);
    if (sp) act({ t: 'use', spot: sp.id }, { run: dbl || sp.kind === 'exit' && dbl });
    else act({ t: 'walk', x, y }, { run: dbl });
  },
  longStart(x, y) { if (!state || busy) return; hideLens(); buzz('hold'); stage.showSpots = true; stage.hover = stage.spotAt(x, y, minHit())?.id ?? null; announceSpot(stage.hover); },
  longMove(x, y) {
    if (!stage.showSpots) return;
    const id = stage.spotAt(x, y, minHit())?.id ?? null;
    if (id !== stage.hover) { stage.hover = id; announceSpot(id); }
  },
  longEnd(x, y, cancel) {
    if (!stage.showSpots) return;
    stage.showSpots = false; stage.hover = null;
    const sp = !cancel && stage.spotAt(x, y, minHit());
    if (sp) act({ t: 'look', spot: sp.id, stay: true });
  },
  look(x, y) { const sp = stage.spotAt(x, y, minHit()); if (sp && state && !state.dialog) act({ t: 'look', spot: sp.id, stay: true }); },
  spaceDown() { if (state && !busy) stage.showSpots = true; },
  spaceUp() { stage.showSpots = false; },
});
// Maus: Name des Hotspots beim Überfahren
$('cv').addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || e.buttons || stage.showSpots || stage.dragLabel) return;
  const [x, y] = toLogical(e.clientX, e.clientY);
  stage.hover = stage.spotAt(x, y, 0)?.id ?? null;
  $('cv').style.cursor = stage.hover ? 'pointer' : 'default';
});
$('menuBtn').addEventListener('click', () => menu());
$('mapBtn').setAttribute('aria-label', t('ui.map'));
$('mapBtn').addEventListener('click', openMap);
// Lupe: alle Stellen zeigen, bis zum nächsten Tipp auf die Lupe oder zur nächsten Aktion, höchstens 6 s
let lensTimer = 0;
function hideLens() {
  if (!lensTimer) return;
  clearTimeout(lensTimer); lensTimer = 0;
  stage.showSpots = false;
  $('lensBtn').setAttribute('aria-pressed', 'false');
}
$('lensBtn').setAttribute('aria-label', t('ui.lens'));
$('lensBtn').setAttribute('aria-pressed', 'false');
$('lensBtn').addEventListener('click', () => {
  if (lensTimer) { hideLens(); return; }
  if (!state || busy) return;
  stage.showSpots = true;
  $('lensBtn').setAttribute('aria-pressed', 'true');
  announce(t('ui.lens.list', { list: game.scenes[state.scene].spots.map(s => t(`spot.${state.scene}.${s.id}`)).join(', ') }));
  lensTimer = setTimeout(hideLens, 6000);
});
let pending = null;
function select(p) {
  pending = p;
  stage.hover = p?.spot ?? null;
  const b = $('confirmBtn');
  b.hidden = !p;
  if (p) { b.setAttribute('aria-label', t('ui.confirm.do')); announce(p.spot ? t(`spot.${state.scene}.${p.spot}`) : t('ui.confirm.walk')); }
}
$('confirmBtn').addEventListener('click', () => {
  const p = pending; select(null);
  if (!p || !state || state.dialog) return;
  if (p.spot) act({ t: 'use', spot: p.spot }, { run: p.dbl });
  else act({ t: 'walk', x: p.x, y: p.y }, { run: p.dbl });
});
applyOpts();

// ---------- Diagnose (truegames-core/docs/diagnose.md) ----------
// In der Einzeldatei-Fassung (Ansicht) gibt es keinen Worker: dann nur Datei-Export
const diag = createDiag({ service: 'gewaechshaus-7', version: VERSION, lang: LANG, endpoint: globalThis.GW7_ASSETS ? null : '/api/v1/diag' });
function renderDiagBand() {
  let band = $('diagBand');
  if (!diag.active) { band?.remove(); return; }
  if (!band) { band = el('div', { id: 'diagBand', role: 'status' }); $('stage').append(band); }
  band.replaceChildren(
    el('span', {}, t('ui.diag.band', { run: diag.run })),
    el('button', { type: 'button', onclick: () => { if (diag.exportFile() === 'app') ui.toast(t('ui.diag.toApp')); } }, t('ui.diag.save')),
    el('button', { type: 'button', onclick: () => diag.stop() }, t('ui.diag.stop')));
}
diag.on(renderDiagBand);
renderDiagBand();
// ?diag=1: einmal nachfragen (kein confirm(), das wirkt nicht überall)
if (new URLSearchParams(location.search).get('diag') === '1' && !diag.active) {
  openPanel(p => p.set(el('h2', {}, t('ui.diag')), el('p', {}, t('ui.diag.ask')), el('p', {}, el('small', {}, t('ui.diag.privacy'))),
    el('div', { class: 'row' },
      el('button', { type: 'button', class: 'btn main', onclick: () => { diag.start(); p.close(); } }, t('ui.yes')),
      el('button', { type: 'button', class: 'btn', onclick: p.close }, t('ui.no')))));
}

// ---------- Offline (docs/betrieb.md) ----------
if ('serviceWorker' in navigator && !new URLSearchParams(location.search).has('nosw') && location.protocol !== 'file:' && !globalThis.GW7_ASSETS) {
  // main.mjs wartet oben auf Daten (top-level await): load kann schon vorbei sein
  const reg = () => navigator.serviceWorker.register('sw.js').catch(() => {});
  if (document.readyState === 'complete') reg(); else addEventListener('load', reg);
}

// Entwickleransicht mit ?dev in der Adresse
if (new URLSearchParams(location.search).has('dev')) {
  const b = el('button', { type: 'button', id: 'devBtn', 'aria-label': 'Entwickler' }, 'DEV');
  $('stage').append(b);
  b.addEventListener('click', () => {
    if (!state || busy || state.dialog) return;
    openDev({
      game, t, stage, getState: () => state,
      setState: s => { state = s; stage.setState(s); renderInv(); },
      jump: async (scene, entry) => {
        state = { ...structuredClone(state), scene, pos: [...game.scenes[scene].entries[entry]] };
        $('card').hidden = true;
        await stage.setScene(scene, state.pos, state);
        visited.add(scene);
        renderInv(); renderMapBtn();
      },
    });
  });
}

// Leiste durchscheinend, wenn Mika dahinter steht
stage.onError = report;
stage.onFrame = () => {
  if (!stage.sceneId) return;
  const bar = $('inv'), m = stage.mika, s = stage.depthScale(m.y);
  const x0 = bar.offsetLeft, x1 = x0 + bar.offsetWidth, y0 = bar.offsetTop;
  const behind = m.x + 50 * s > x0 && m.x - 50 * s < x1 && m.y > y0 - 4;
  bar.classList.toggle('behind', behind);
};

// ---------- Start ----------
fit();
await Promise.all([stage.loadPuppets(), document.fonts.load('26px Caveat'), stage.prepare(game.start.scene)]);
$('loading').style.display = 'none';
titleCard();

// Für Tests: Zustand lesen (kein Eingriff ins Spiel)
window.gw7 = { get state() { return state; }, get busy() { return busy; }, visibleOptions: () => visibleOptions(game, state), findSpot: id => findSpot(game, state.scene, id), stage };
