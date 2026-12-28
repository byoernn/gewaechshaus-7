// Interpreter für das übersetzte Rankenskript. Reine Funktionen, kein DOM.
// step(game, state, action) → { state, events }. Der alte Zustand bleibt unverändert.

export const SAVE_VERSION = 1;

export function newState(game) {
  const s = {
    v: SAVE_VERSION, scene: game.start.scene, pos: [...game.scenes[game.start.scene].entries[game.start.entry]],
    flags: {}, inv: [], planters: {}, used: {}, dialog: null, nights: 0, finished: false, n: 0, entered: false,
    hints: {}, hintCount: 0, chapter: 0, book: [], hintLog: {},
  };
  return s;
}

// Erster Aufruf nach dem Start: on enter der Startszene ausführen
export function begin(game, state) {
  return step(game, state, { t: 'enter' });
}

// ---------- Bedingungen ----------
export function test(game, s, c) {
  if (!c) return true;
  switch (c.t) {
    case 'and': return c.a.every(x => test(game, s, x));
    case 'or': return c.a.some(x => test(game, s, x));
    case 'not': return !test(game, s, c.c);
    case 'flag': return !!s.flags[c.f];
    case 'has': return s.inv.includes(c.item);
    case 'planted': return !!s.planters[c.p];
    case 'watered': return (s.planters[c.p]?.water ?? 0) >= 1;
    case 'stage': return (s.planters[c.p]?.stage ?? -1) >= c.n;
    case 'holds': return s.planters[c.p]?.plant === c.plant;
    case 'chapter': return (s.chapter ?? 0) >= c.n;
  }
  throw new Error(`Unbekannte Bedingung ${c.t}`);
}

// ---------- Hilfen für die Oberfläche ----------
export function itemIcon(game, s, id) {
  const it = game.items[id];
  const p = s.planters[id];
  return p ? `${it.icon}-s${p.stage}` : it.icon;
}

// Ziele, die noch nicht erledigt und schon erreichbar sind (Reihenfolge wie im Skript)
export function openGoals(game, s) {
  return Object.entries(game.goals ?? {}).filter(([, g]) => (g.chapter ?? 0) <= (s.chapter ?? 0) && !test(game, s, g.done) && test(game, s, g.open)).map(([id]) => id);
}
export function doneGoals(game, s) {
  return Object.entries(game.goals ?? {}).filter(([, g]) => test(game, s, g.done)).map(([id]) => id);
}

export function visibleOptions(game, s) {
  if (!s.dialog) return [];
  if (s.dialog.more) return [HINT_MORE, HINT_ENOUGH].map(id => ({ id, used: false }));
  if (s.dialog.hint) return s.dialog.hint.map(g => ({ id: `goal.${g}`, used: false }));
  const ch = game.dialogs[s.dialog.id][s.dialog.at];
  return ch.opts.filter(o => test(game, s, o.cond) && !(o.once && s.used[o.id])).map(o => ({ id: o.id, used: !!s.used[o.id] }));
}

export function findSpot(game, sceneId, spotId) {
  return game.scenes[sceneId].spots.find(sp => sp.id === spotId);
}

// ---------- Lauffläche ----------
function inside(poly, x, y) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}
export function clampToWalk(poly, x, y) {
  if (inside(poly, x, y)) return [Math.round(x), Math.round(y)];
  let best = null, bd = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const [ax, ay] = poly[i], [bx, by] = poly[(i + 1) % poly.length];
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    const px = ax + t * dx, py = ay + t * dy, d = (px - x) ** 2 + (py - y) ** 2;
    if (d < bd) { bd = d; best = [px, py]; }
  }
  return [Math.round(best[0]), Math.round(best[1])];
}
export { inside as insideWalk };

// ---------- Ausführung ----------
// Schnelle Kopie des Zustands (der Löser ruft step sehr oft auf). Unbekannte Felder kopiert structuredClone.
const KNOWN = new Set(['v', 'scene', 'pos', 'flags', 'inv', 'planters', 'used', 'dialog', 'nights', 'finished', 'n', 'entered', 'hints', 'hintCount', 'chapter', 'book', 'hintLog']);
const clone = s => {
  const c = { ...s, pos: s.pos && [...s.pos], flags: { ...s.flags }, inv: [...s.inv], used: { ...s.used }, hints: { ...s.hints }, book: [...(s.book ?? [])], hintLog: { ...s.hintLog } };
  c.planters = {};
  for (const k in s.planters) c.planters[k] = { ...s.planters[k] };
  c.dialog = s.dialog && { ...s.dialog };
  for (const k in s) if (!KNOWN.has(k) && typeof s[k] === 'object' && s[k] !== null) c[k] = structuredClone(s[k]);
  return c;
};

function pick(game, s, ev, list) {
  const lines = game.lines[list];
  const l = lines[s.n++ % lines.length];
  ev.push({ t: 'say', who: l.who, id: l.id });
}

function exec(game, s, ev, stmts) {
  for (const st of stmts) {
    const sig = op(game, s, ev, st);
    if (sig) return sig;
  }
  return null;
}

function op(game, s, ev, st) {
  switch (st.op) {
    case 'say': ev.push({ t: 'say', who: st.who, id: st.id }); return null;
    case 'if': return exec(game, s, ev, test(game, s, st.cond) ? st.then : st.else);
    case 'set': s.flags[st.f] = true; return null;
    case 'clear': delete s.flags[st.f]; return null;
    case 'take':
      if (!s.inv.includes(st.item)) { s.inv.push(st.item); ev.push({ t: 'take', item: st.item }); }
      // Pflanzgut: Eintrag ins Pflanzenbuch
      for (const [pid, pl] of Object.entries(game.plants)) if (pl.seed === st.item && !s.book.includes(pid)) { s.book.push(pid); ev.push({ t: 'book', plant: pid }); }
      return null;
    case 'drop':
      if (s.inv.includes(st.item)) { s.inv = s.inv.filter(i => i !== st.item); ev.push({ t: 'drop', item: st.item }); }
      return null;
    case 'plant': plant(game, s, ev, st.seed, st.p); return null;
    case 'water': water(game, s, ev, st.p); return null;
    case 'night': night(game, s, ev); return null;
    case 'grow': grow(game, s, ev, st.p); return null;
    case 'chapter':
      s.hintLog[s.chapter ?? 0] = s.hintCount;
      s.chapter = st.n; s.hintCount = 0;
      ev.push({ t: 'chapter', n: st.n });
      return null;
    case 'finish': s.finished = true; s.dialog = null; ev.push({ t: 'finish' }); return 'stop';
    case 'go': return { go: st };
    case 'dialog': return { dialog: st.dialog };
    case 'goto': return { dialog: st.dialog };
    case 'end': return 'end';
    case 'again': return 'again';
    case 'choose': return { choose: st };
    case 'hint': return { hint: true };
  }
  throw new Error(`Unbekannte Anweisung ${st.op}`);
}

function planterOf(game, p) {
  if (p.includes('.')) { const [sc, sp] = p.split('.'); return findSpot(game, sc, sp).planter; }
  return game.items[p].planter;
}

function plant(game, s, ev, seed, p) {
  if (s.planters[p]) { pick(game, s, ev, 'occupied'); return; }
  const [pid, pl] = Object.entries(game.plants).find(([, x]) => x.seed === seed) ?? [];
  if (!pid) { pick(game, s, ev, 'nope'); return; }
  s.inv = s.inv.filter(i => i !== seed);
  ev.push({ t: 'drop', item: seed });
  s.planters[p] = { plant: pid, stage: 0, water: 0 };
  ev.push({ t: 'plant', p, plant: pid });
  const sig = exec(game, s, ev, pl.onPlant);
  if (sig) throw new Error('„on plant“ darf nicht springen');
}

function water(game, s, ev, p) {
  const pt = s.planters[p];
  if (!pt) { pick(game, s, ev, 'nope'); return; }
  if (pt.water >= 2) { pick(game, s, ev, 'wet'); return; }
  pt.water++;
  ev.push({ t: 'water', p });
  if (pt.water === 1) exec(game, s, ev, game.plants[pt.plant].onWater);
}

// Sofort um 1 Stufe wachsen (Zeitlampe)
function grow(game, s, ev, p) {
  const pt = s.planters[p];
  if (!pt || pt.stage >= game.plants[pt.plant].stages) return;
  pt.stage++;
  ev.push({ t: 'grow', p, stage: pt.stage });
}

// Ausgraben: Pflanzgut zurück ins Gepäck, die Stufe geht verloren
function dig(game, s, ev, p) {
  const pt = s.planters[p];
  if (!pt || game.plants[pt.plant].fixed) { pick(game, s, ev, 'nope'); return; }
  delete s.planters[p];
  const seed = game.plants[pt.plant].seed;
  s.inv.push(seed);
  ev.push({ t: 'dig', p, plant: pt.plant });
  ev.push({ t: 'take', item: seed });
  if (game.lines.dig) pick(game, s, ev, 'dig');
}

// Nacht: Pflanzen wachsen um eine Stufe, wenn Licht, Wasser und Wärme reichen.
// Sonst schmollen sie. Danach trocknet die Erde.
function night(game, s, ev) {
  s.nights++;
  ev.push({ t: 'night', n: s.nights });
  for (const [p, pt] of Object.entries(s.planters)) {
    const pl = game.plants[pt.plant], env = planterOf(game, p);
    const have = { water: pt.water, light: env.light, heat: env.heat };
    // fixed: wächst in jeder Nacht (der Sämling, spiel.md Kapitel 5)
    const ok = pl.fixed || ['water', 'light', 'heat'].every(k => have[k] >= pl.needs[k]);
    if (ok && pt.stage < pl.stages) { pt.stage++; ev.push({ t: 'grow', p, stage: pt.stage }); }
    else if (!ok) ev.push({ t: 'sulk', p, missing: ['water', 'light', 'heat'].filter(k => have[k] < pl.needs[k]) });
    pt.water = 0;
  }
}

// Ein Handler läuft; Sprünge (Szene, Dialog) werden hier aufgelöst
function run(game, s, ev, stmts) {
  handle(game, s, ev, exec(game, s, ev, stmts));
}

function handle(game, s, ev, sig) {
  for (let guard = 0; sig && guard < 50; guard++) {
    if (sig === 'stop' || sig === 'end' || sig === 'again') return; // again außerhalb einer Auswahl: ohne Wirkung
    if (sig.go) { sig = enterScene(game, s, ev, sig.go.scene, sig.go.entry); continue; }
    if (sig.dialog) { sig = startDialog(game, s, ev, sig.dialog); continue; }
    if (sig.hint) { sig = giveHint(game, s, ev); continue; }
    if (sig.choose) throw new Error('choose außerhalb eines Dialogs');
  }
}

function enterScene(game, s, ev, scene, entry) {
  s.scene = scene;
  s.pos = [...game.scenes[scene].entries[entry]];
  s.dialog = null;
  ev.push({ t: 'scene', scene, entry });
  return exec(game, s, ev, game.scenes[scene].onEnter);
}

// Dialog bis zur nächsten Auswahl ausführen
function startDialog(game, s, ev, id) {
  const stmts = game.dialogs[id];
  for (let i = 0; i < stmts.length; i++) {
    const sig = op(game, s, ev, stmts[i]);
    if (!sig) continue;
    if (sig.choose) return offer(game, s, ev, id, i);
    if (sig === 'end' || sig === 'again') { closeDialog(s, ev); return null; }
    if (sig.dialog && stmts[i].op === 'goto') return { dialog: sig.dialog };
    closeDialog(s, ev);
    return sig;
  }
  closeDialog(s, ev);
  return null;
}

function offer(game, s, ev, id, at) {
  s.dialog = { id, at };
  const opts = visibleOptions(game, s);
  if (!opts.length) { closeDialog(s, ev); return null; }
  ev.push({ t: 'choices', opts });
  return null;
}

// Auswahl nach einem Hinweis (Texte in ui.*.json)
export const HINT_MORE = 'ui.hint.more', HINT_ENOUGH = 'ui.hint.enough';

// Hinweistext zu einer Stufe: die erste Fassung, die zum Stand passt (z. B. Gegenstand schon im Gepäck)
export function hintText(game, s, goal, level) {
  const g = game.goals[goal];
  return (g.variants ?? []).find(v => level >= v.from && level <= v.to && test(game, s, v.cond))?.id ?? g.hints[level - 1];
}

// Hinweis von Kalle: nächste Stufe zum offenen Ziel; bei mehreren Zielen fragt Kalle
function giveHint(game, s, ev) {
  const open = openGoals(game, s);
  if (!open.length) { pick(game, s, ev, 'nohint'); return null; }
  if (open.length === 1) { hintFor(game, s, ev, open[0]); return null; }
  s.dialog = { hint: open.slice(0, 4) };
  ev.push({ t: 'choices', opts: visibleOptions(game, s) });
  return null;
}
// more: Mika fragt im selben Anruf nach. Dann überspringt Kalle Stufen mit demselben Text.
function hintFor(game, s, ev, goal, more = false) {
  const last = s.hints[goal] ?? 0;
  const next = l => { while (l < 4 && hintText(game, s, goal, l) === hintText(game, s, goal, l - 1)) l++; return l; };
  const level = more ? next(Math.min(4, last + 1)) : Math.min(4, last + 1);
  s.hints[goal] = level;
  s.hintCount++;
  ev.push({ t: 'hint', goal, level });
  ev.push({ t: 'say', who: 'kalle', id: hintText(game, s, goal, level) });
  // Gibt es noch einen deutlicheren Text, bietet Kalle ihn gleich an
  if (level < 4 && hintText(game, s, goal, next(level + 1)) !== hintText(game, s, goal, level)) {
    s.dialog = { hint: [goal], more: goal };
    ev.push({ t: 'choices', opts: visibleOptions(game, s) });
  } else closeDialog(s, ev);
}

function closeDialog(s, ev) {
  if (s.dialog !== null || ev.at(-1)?.t !== 'dialogEnd') ev.push({ t: 'dialogEnd' });
  s.dialog = null;
}

function choose(game, s, ev, optId) {
  if (s.dialog.more) {
    const goal = s.dialog.more;
    if (optId === HINT_MORE) hintFor(game, s, ev, goal, true);
    else if (optId === HINT_ENOUGH) closeDialog(s, ev);
    else ev.push({ t: 'error', msg: 'Auswahl nicht möglich' });
    return;
  }
  if (s.dialog.hint) {
    const goal = optId.replace(/^goal\./, '');
    if (!s.dialog.hint.includes(goal)) { ev.push({ t: 'error', msg: 'Auswahl nicht möglich' }); return; }
    ev.push({ t: 'say', who: 'mika', id: optId, choice: true });
    closeDialog(s, ev);
    hintFor(game, s, ev, goal);
    return;
  }
  const { id, at } = s.dialog;
  const opt = game.dialogs[id][at].opts.find(o => o.id === optId);
  if (!opt || !visibleOptions(game, s).some(o => o.id === optId)) { ev.push({ t: 'error', msg: 'Auswahl nicht möglich' }); return; }
  s.used[optId] = true;
  ev.push({ t: 'say', who: 'mika', id: optId, choice: true });
  const sig = exec(game, s, ev, opt.body);
  if (sig === 'again') { offer(game, s, ev, id, at); return; }
  if (sig?.dialog) { handle(game, s, ev, sig); return; }
  closeDialog(s, ev);
  if (sig && sig !== 'end') handle(game, s, ev, sig);
}

// ---------- Aktionen ----------
// enter | walk {x,y} | look {spot, stay?} | use {spot} | useItem {item, spot}
// lookItem {item} | useInv {item} | combine {a, b} | choose {id}
export function step(game, state, action) {
  const s = clone(state);
  const ev = [];
  const sc = game.scenes[s.scene];
  if (s.finished && action.t !== 'enter') return { state, events: [{ t: 'error', msg: 'Ende erreicht' }] };
  if (s.dialog && action.t !== 'choose') return { state, events: [{ t: 'error', msg: 'Erst den Dialog beenden' }] };

  switch (action.t) {
    case 'enter':
      if (!s.entered) { s.entered = true; handle(game, s, ev, exec(game, s, ev, sc.onEnter)); }
      break;
    case 'walk':
      s.pos = clampToWalk(sc.walk, action.x, action.y);
      ev.push({ t: 'walk', to: s.pos });
      break;
    case 'look': case 'use': case 'useItem': {
      const sp = sc.spots.find(x => x.id === action.spot);
      if (!sp) { ev.push({ t: 'error', msg: `Kein Hotspot ${action.spot}` }); break; }
      // stay: ansehen, ohne hinzugehen (langes Drücken, Rechtsklick)
      if (!(action.t === 'look' && action.stay)) {
        s.pos = [...sp.stand];
        ev.push({ t: 'walk', to: s.pos, spot: sp.id });
      }
      if (action.t === 'look') {
        if (sp.look) run(game, s, ev, sp.look); else pick(game, s, ev, 'nolook');
      } else if (action.t === 'use') {
        if (sp.use) run(game, s, ev, sp.use);
        else if (sp.to) handle(game, s, ev, { go: sp.to });
        else if (sp.look) run(game, s, ev, sp.look);
        else pick(game, s, ev, 'nolook');
      } else {
        const item = action.item;
        if (!s.inv.includes(item)) { ev.push({ t: 'error', msg: `Nicht im Gepäck: ${item}` }); break; }
        const pref = `${s.scene}.${sp.id}`;
        if (sp.useItem[item]) run(game, s, ev, sp.useItem[item]);
        else if (sp.planter && Object.values(game.plants).some(p => p.seed === item)) plant(game, s, ev, item, pref);
        else if (sp.planter && game.items[item].waters) water(game, s, ev, pref);
        else if (sp.planter && game.items[item].digs) dig(game, s, ev, pref);
        else pick(game, s, ev, 'nope');
      }
      break;
    }
    case 'lookItem': {
      const it = game.items[action.item];
      if (!s.inv.includes(action.item)) break;
      if (it.look) run(game, s, ev, it.look); else pick(game, s, ev, 'nolook');
      break;
    }
    case 'useInv': {
      const it = game.items[action.item];
      if (!s.inv.includes(action.item)) break;
      if (it.use) run(game, s, ev, it.use);
      else if (it.look) run(game, s, ev, it.look);
      break;
    }
    case 'combine': {
      const { a, b } = action;
      if (a === b || !s.inv.includes(a) || !s.inv.includes(b)) { ev.push({ t: 'error', msg: 'Kombination nicht möglich' }); break; }
      const cb = game.combines.find(c => (c.a === a && c.b === b) || (c.a === b && c.b === a));
      const isSeed = x => Object.values(game.plants).some(p => p.seed === x);
      if (cb) run(game, s, ev, cb.body);
      else if (game.items[b].planter && isSeed(a)) plant(game, s, ev, a, b);
      else if (game.items[a].planter && isSeed(b)) plant(game, s, ev, b, a);
      else if (game.items[b].planter && game.items[a].waters) water(game, s, ev, b);
      else if (game.items[a].planter && game.items[b].waters) water(game, s, ev, a);
      else pick(game, s, ev, 'nope');
      break;
    }
    case 'choose':
      if (!s.dialog) { ev.push({ t: 'error', msg: 'Kein Dialog offen' }); break; }
      choose(game, s, ev, action.id);
      break;
    default:
      ev.push({ t: 'error', msg: `Unbekannte Aktion ${action.t}` });
  }
  if (ev.some(e => e.t === 'error') && ev.length === 1) return { state, events: ev };
  // Neu erledigte Ziele melden (für automatisches Speichern und Fortschritt)
  const before = new Set(doneGoals(game, state));
  for (const g of doneGoals(game, s)) if (!before.has(g)) ev.push({ t: 'goal', id: g });
  return { state: s, events: ev };
}
