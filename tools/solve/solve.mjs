// Löser: durchsucht alle erreichbaren Spielzustände (Breitensuche über sinnvolle Aktionen).
// Prüft: Ende erreichbar, keine Sackgassen, kürzester Lösungsweg.
// Aufruf: node tools/solve/solve.mjs
import { newState, begin, step as engineStep, visibleOptions, openGoals, doneGoals, HINT_ENOUGH } from '../../src/engine/engine.mjs';

// „Noch deutlicher?“ ändert nur die Hinweisstufe: Der Löser legt gleich auf
const step = (game, state, action) => {
  const r = engineStep(game, state, action);
  if (!r.state.dialog?.more) return r;
  const end = engineStep(game, r.state, { t: 'choose', id: HINT_ENOUGH });
  return { state: end.state, events: [...r.events.filter(e => e.t !== 'choices'), ...end.events] };
};

// Schalter, die nur den Text ändern (z. B. „Hausordnung gelesen“), gehören nicht zum
// Spielfortschritt. Größter Fixpunkt: erst alle Schalter annehmen, dann streichen.
export function cosmetic(game) {
  const all = new Set();
  const walk = (x, f) => { if (Array.isArray(x)) x.forEach(y => walk(y, f)); else if (x && typeof x === 'object') { f(x); Object.values(x).forEach(y => walk(y, f)); } };
  walk(game, o => { if ((o.op === 'set' || o.op === 'clear') && o.f) all.add(o.f); if (o.t === 'flag') all.add(o.f); });
  const flags = new Set(all);
  // Pflanzstellen, deren Stufe keine Bedingung liest: Wachsen ändert dort nichts am Weg
  // (der Sämling im Topf, die Zeitlampe). Der Wasserstand zählt nur bei Pflanzen mit Bedingungen.
  const stageRead = new Set();
  const waterRead = new Set();
  walk(game, o => { if (o.t === 'stage') stageRead.add(o.p); if (o.t === 'watered') waterRead.add(o.p); });
  const planters = new Set();
  walk(game, o => { if (o.op === 'grow' && !stageRead.has(o.p)) planters.add(o.p); });
  // Gegenstände ohne Wirkung auf den Weg: freiwilliges Pflanzgut, Werkzeug zum Ausgraben und alles,
  // dessen Benutzung nach dem Streichen nichts mehr bewirkt (z. B. die Batterie für die Zeitlampe).
  // Pflanzgut fester Pflanzen, Gießgeräte und tragbare Pflanzstellen zählen immer.
  const fixedSeeds = new Set(Object.values(game.plants).filter(p => p.fixed).map(p => p.seed));
  const items = new Set(Object.entries(game.items).filter(([id, it]) => !it.planter && !fixedSeeds.has(id) && (!it.waters || false)).map(([id]) => id));
  for (const c of game.combines) { items.delete(c.a); items.delete(c.b); }
  const strip = list => list.flatMap(st => {
    if (st.op === 'say') return [];
    if (st.op === 'grow' && planters.has(st.p)) return [];
    if ((st.op === 'set' || st.op === 'clear') && flags.has(st.f)) return [];
    if ((st.op === 'take' || st.op === 'drop') && items?.has(st.item)) return [];
    if (st.op === 'if') {
      const t = strip(st.then), e = strip(st.else);
      if (onlyCosmetic(st.cond) && JSON.stringify(t) === JSON.stringify(e)) return t;
      return [{ ...st, then: t, else: e }];
    }
    if (st.op === 'choose') return [{ ...st, opts: st.opts.map(o => ({ ...o, body: strip(o.body) })) }];
    return [st];
  });
  const onlyCosmetic = c => c.t === 'flag' ? flags.has(c.f) : c.t === 'has' ? items.has(c.item) : c.t === 'not' ? onlyCosmetic(c.c) : (c.t === 'and' || c.t === 'or') ? c.a.every(onlyCosmetic) : false;
  for (let changed = true; changed;) {
    changed = false;
    const used = new Set();
    // Alle Stellen sammeln, an denen ein Schalter nach dem Streichen noch geprüft wird
    const lists = [];
    walk(game, o => { for (const k of ['then', 'else', 'body', 'look', 'use', 'onEnter', 'onPlant', 'onWater']) if (Array.isArray(o[k])) lists.push(o[k]); if (o.useItem) lists.push(...Object.values(o.useItem)); });
    lists.push(...Object.values(game.dialogs));
    const mark = c => walk(c, o => { if (o.t === 'flag') used.add(o.f); if (o.t === 'has') used.add('item:' + o.item); });
    for (const l of lists) walk(strip(l), o => { if (o.op === 'if') mark(o.cond); });
    walk(game, o => { if (o.when && !o.art) mark(o.when); if (o.opts) o.opts.forEach(op => op.cond && mark(op.cond)); });
    // Benutzung mit Wirkung: Gegenstand auf Hotspot, Gegenstand selbst benutzen
    for (const sc of Object.values(game.scenes)) for (const sp of sc.spots) for (const [i, h] of Object.entries(sp.useItem)) if (strip(h).length) used.add('item:' + i);
    for (const [i, it] of Object.entries(game.items)) if (it.use && strip(it.use).length) used.add('item:' + i);
    for (const f of [...flags]) if (used.has(f)) { flags.delete(f); changed = true; }
    for (const i of [...items]) if (used.has('item:' + i)) { items.delete(i); changed = true; }
  }
  // Auswahl-Optionen: „used“ zählt nur bei once mit Wirkung
  const opts = new Set();
  walk(game, o => { if (o.opts) for (const op of o.opts) { const b = strip(op.body); if (!op.once || b.length === 0 || (b.length === 1 && b[0].op === 'again')) opts.add(op.id); } });
  // Handler, die nach dem Streichen leer sind, ändern nichts am Fortschritt
  const noop = list => !list || strip(list).length === 0;
  return { flags, opts, items, noop, planters, waterRead };
}

let cos = null;
const key = s => {
  const f = Object.keys(s.flags).filter(k => !cos.flags.has(k)).sort();
  const inv = s.inv.filter(i => !cos.items.has(i)).sort();
  const u = Object.keys(s.used).filter(k => !cos.opts.has(k)).sort();
  const p = Object.fromEntries(Object.entries(s.planters).map(([k, v]) => [k, cos.planters.has(k) ? [v.plant, cos.waterRead.has(k) ? Math.min(v.water, 1) : 0] : [v.plant, v.stage, Math.min(v.water, 1)]]));
  return JSON.stringify([s.scene, f, inv, p, s.dialog, u, s.nights, s.chapter, s.finished]);
};
const keyNoScene = s => key({ ...s, scene: '' });

// Wege zwischen Szenen: Kann Mika ohne andere Änderung von Szene X nach Y und zurück gehen,
// sind beide Zustände gleichwertig. Der Löser rechnet dann nur mit der ersten Szene
// (in Skript-Reihenfolge) dieser Gruppe. Sonst vervielfacht jede Szene die Zahl der Zustände.
function makeMoves(game, shown) {
  const order = Object.fromEntries(Object.keys(game.scenes).map((id, i) => [id, i]));
  const cache = new Map(); // keyNoScene → { edges: Map(scene → [{a, to}]), rep: Map(scene → state) }
  const explore = (g, kns, s) => {
    if (g.edges.has(s.scene)) return;
    g.rep.set(s.scene, s);
    const out = [];
    g.edges.set(s.scene, out);
    for (const sp of game.scenes[s.scene].spots) {
      const a = { t: 'use', spot: sp.id };
      const r = step(game, s, a);
      const t = r.state;
      for (const e of r.events) if (e.t === 'say') shown.add(e.id);
      if (r.events.some(e => e.t === 'error') || t.dialog || t.finished || t.scene === s.scene || keyNoScene(t) !== kns) continue;
      out.push({ a, to: t.scene });
      if (!g.edges.has(t.scene)) explore(g, kns, t);
    }
  };
  const reach = (g, from) => {
    const prev = new Map([[from, null]]);
    const q = [from];
    for (let i = 0; i < q.length; i++) for (const e of g.edges.get(q[i]) ?? []) if (!prev.has(e.to)) { prev.set(e.to, [q[i], e.a]); q.push(e.to); }
    return prev;
  };
  const pathTo = (prev, z) => { const m = []; for (; prev.get(z); z = prev.get(z)[0]) m.unshift(prev.get(z)[1]); return m; };
  // Gruppe der Szene y: alle Szenen, die y erreicht und von denen y erreichbar ist
  const group = (g, y) => {
    const fwd = reach(g, y);
    return [...fwd.keys()].filter(z => reach(g, z).has(y)).map(z => ({ s: g.rep.get(z), moves: pathTo(fwd, z) }));
  };
  return s => {
    if (s.dialog || s.finished) return { s, moves: [], members: [{ s, moves: [] }] };
    const kns = keyNoScene(s);
    let g = cache.get(kns);
    if (!g) cache.set(kns, g = { edges: new Map(), rep: new Map(), canon: new Map() });
    // Ergebnis je Szene merken; die Gruppe ist vollständig, sobald die Szene erkundet ist
    const hit = g.canon.get(s.scene);
    if (hit) return hit.y === s.scene ? { ...hit.r, s } : hit.r;
    explore(g, kns, s);
    const fwd = reach(g, s.scene);
    const cands = [...fwd.keys()].sort((x, y) => order[x] - order[y]);
    for (const y of cands) {
      if (y !== s.scene && !reach(g, y).has(s.scene)) continue;
      const r = { s: y === s.scene ? s : g.rep.get(y), moves: pathTo(fwd, y), members: group(g, y), exits: g.edges };
      g.canon.set(s.scene, { y, r });
      return r;
    }
  };
}

// Freiwilliges Pflanzgut (Pflanzen ohne „fixed“): Pflanzen, Gießen und Ausgraben an Pflanzstellen
// in Szenen ändern den Weg durch das Kapitel nicht. Der Löser lässt diese Aktionen weg
// (plants: false), sonst wächst die Zahl der Zustände mit jeder Pflanzstelle stark an.
// Die Zufallsläufe (coverage) nehmen sie mit.
const optionalSeeds = game => new Set(Object.values(game.plants).filter(p => !p.fixed).map(p => p.seed));

export function actions(game, s, { plants = true, effect = false } = {}) {
  if (s.finished) return [];
  if (s.dialog) return visibleOptions(game, s).map(o => ({ t: 'choose', id: o.id }));
  const seeds = plants ? new Set() : optionalSeeds(game);
  const skip = (item, sp) => seeds.has(item) || (!plants && sp?.planter && (game.items[item].waters || game.items[item].digs));
  const isSeed = i => Object.values(game.plants).some(p => p.seed === i);
  // Aktionen ohne Regel enden mit einer Ersatzzeile und ändern nichts: weglassen
  const hasRule = (item, sp) => sp.useItem[item] || (sp.planter && (isSeed(item) || game.items[item].waters || game.items[item].digs));
  const pairRule = (a, b) => game.combines.some(c => (c.a === a && c.b === b) || (c.a === b && c.b === a))
    || [[a, b], [b, a]].some(([x, y]) => game.items[y].planter && (isSeed(x) || game.items[x].waters));
  const out = [];
  const noop = (!plants || effect) && cos ? cos.noop : () => false;
  for (const sp of game.scenes[s.scene].spots) {
    if (!noop(sp.look)) out.push({ t: 'look', spot: sp.id });
    if (!(noop(sp.use) && !sp.to && (sp.use || noop(sp.look)))) out.push({ t: 'use', spot: sp.id });
    for (const item of s.inv) if (!skip(item, sp) && hasRule(item, sp) && !(sp.useItem[item] && noop(sp.useItem[item]))) out.push({ t: 'useItem', item, spot: sp.id });
  }
  for (const a of s.inv) {
    if (!noop(game.items[a].look) && !(cos && !plants && cos.items.has(a))) out.push({ t: 'lookItem', item: a });
    if (!noop(game.items[a].use ?? game.items[a].look)) out.push({ t: 'useInv', item: a });
    for (const b of s.inv) if (a < b && !seeds.has(a) && !seeds.has(b) && pairRule(a, b)) out.push({ t: 'combine', a, b });
  }
  return out;
}

export function solve(game, { limit = 200000, from = null, partial = false } = {}) {
  cos = cosmetic(game);
  const b0 = from ? { state: from, events: [] } : begin(game, newState(game));
  const shown = new Set(b0.events.filter(e => e.t === 'say').map(e => e.id));
  const canon = makeMoves(game, shown);
  const c0 = canon(b0.state);
  const start = c0.s;
  const undone = new Set();
  const nodes = new Map([[key(start), { s: start, members: c0.members, exits: c0.exits, prev: null, act: null, next: new Set() }]]);
  const queue = [key(start)];
  let finishKey = null;
  // Kapitelgrenzen: Ein Kapitel nimmt nur Gegenstände und Pflanzen mit (spiel.md, Kapitel 4, Regel 7).
  // Darum geht die Suche ab jedem Kapitelbeginn nur von einem Zustand aus weiter.
  const chapterStart = {};
  const stuck = [];
  const starts = [];
  const everOpen = new Set(openGoals(game, start));
  const seedList = [...optionalSeeds(game)];
  const withSeeds = st => (st.chapter ?? 0) >= 1 ? { ...st, inv: [...new Set([...st.inv, ...seedList])] } : st;
  const doneCache = new WeakMap();
  const done = st => { let d = doneCache.get(st); if (!d) doneCache.set(st, d = doneGoals(game, st)); return d; };
  for (let qi = 0; qi < queue.length; qi++) {
    if (nodes.size > limit) { if (partial) return { shown }; throw new Error(`Mehr als ${limit} Zustände`); }
    const k = queue[qi], node = nodes.get(k);
    const inGroup = new Set(node.members.map(x => x.s.scene));
    // Ansehen ändert nichts, zeigt aber Texte: einmal je Zustand ausprobieren
    for (const m of node.members) if (!m.s.dialog && !m.s.finished) {
      const v = withSeeds(m.s);
      const spots = game.scenes[m.s.scene].spots;
      const looks = [...spots.map(sp => ({ t: 'look', spot: sp.id })), ...v.inv.map(item => ({ t: 'lookItem', item })),
        ...spots.flatMap(sp => v.inv.filter(i => sp.useItem[i] && cos.noop(sp.useItem[i])).map(item => ({ t: 'useItem', item, spot: sp.id })))];
      for (const a of looks) for (const e of step(game, v, a).events) if (e.t === 'say') shown.add(e.id);
    }
    for (const m of node.members) for (const a of actions(game, m.s, { plants: false })) {
      // Wege innerhalb der Gruppe führen zum selben Knoten
      if (a.t === 'use' && (node.exits?.get(m.s.scene) ?? []).some(e => e.a.spot === a.spot && inGroup.has(e.to))) continue;
      const r0 = step(game, m.s, a);
      if (r0.events.some(e => e.t === 'error')) continue;
      // Kalles Auswahl ändert nur die Hinweisstufe, nicht den Fortschritt
      if (r0.state.dialog?.hint) continue;
      // Dialoge laufen als ein Schritt: alle Wege durch den Dialog bis zu seinem Ende
      const outs = [];
      const check = (from, r) => {
        for (const e of r.events) if (e.t === 'say') shown.add(e.id);
        const before = done(from);
        if (before.length) { const after = done(r.state); for (const g of before) if (!after.includes(g)) undone.add(g); }
      };
      check(m.s, r0);
      for (const g of openGoals(game, m.s)) everOpen.add(g);
      for (const g of openGoals(game, r0.state)) everOpen.add(g);
      // Dialoge zusätzlich mit allem Pflanzgut im Gepäck durchlaufen (nur für die Texte)
      if (r0.state.dialog) {
        const v0 = step(game, withSeeds(m.s), a);
        const q = [v0.state], seenV = new Set();
        for (let qi = 0; qi < q.length && qi < 200; qi++) {
          if (!q[qi].dialog) continue;
          for (const o of actions(game, q[qi])) {
            const r = step(game, q[qi], o);
            for (const e of r.events) if (e.t === 'say') shown.add(e.id);
            const kk = key(r.state);
            if (r.state.dialog && !r.state.dialog.hint && !seenV.has(kk)) { seenV.add(kk); q.push(r.state); }
          }
        }
      }
      if (!r0.state.dialog) outs.push({ state: r0.state, acts: [a] });
      else {
        const seen = new Set([key(r0.state)]);
        const dq = [{ s: r0.state, acts: [a] }];
        for (let di = 0; di < dq.length; di++) {
          const d = dq[di];
          const opts = actions(game, d.s);
          if (!opts.length) stuck.push(d.s);
          for (const o of opts) {
            const r = step(game, d.s, o);
            if (r.events.some(e => e.t === 'error') || r.state.dialog?.hint) continue;
            check(d.s, r);
            for (const g of openGoals(game, r.state)) everOpen.add(g);
            const acts = [...d.acts, o];
            if (!r.state.dialog) { outs.push({ state: r.state, acts }); continue; }
            const dk = key(r.state);
            if (!seen.has(dk)) { seen.add(dk); dq.push({ s: r.state, acts }); }
          }
        }
      }
      for (const { state, acts } of outs) {
        const c = canon(state);
        let k2 = key(c.s);
        if ((state.chapter ?? 0) > (node.s.chapter ?? 0) && !state.finished) {
          // Suche ab einem gegebenen Zustand: nur bis zum Ende dieses Kapitels
          if (from) { finishKey ??= k; continue; }
          if (chapterStart[state.chapter]) { node.next.add(chapterStart[state.chapter]); continue; }
          chapterStart[state.chapter] = k2;
          starts.push(c.s);
        }
        node.next.add(k2);
        if (!nodes.has(k2)) {
          nodes.set(k2, { s: c.s, members: c.members, exits: c.exits, prev: k, act: [...m.moves, ...acts, ...c.moves], next: new Set() });
          queue.push(k2);
          if (c.s.finished && !finishKey) finishKey = k2;
        }
      }
    }
  }
  // Rückwärts: von welchen Zuständen ist ein Ende erreichbar?
  const back = new Map();
  for (const [k, n] of nodes) for (const k2 of n.next) { if (!back.has(k2)) back.set(k2, []); back.get(k2).push(k); }
  const good = new Set([...nodes].filter(([, n]) => n.s.finished).map(([k]) => k));
  const stack = [...good];
  while (stack.length) for (const p of back.get(stack.pop()) ?? []) if (!good.has(p)) { good.add(p); stack.push(p); }
  const deadEnds = [...nodes.keys()].filter(k => !good.has(k)).map(k => nodes.get(k).s).concat(stuck);
  const path = [];
  for (let k = finishKey; k && nodes.get(k).act; k = nodes.get(k).prev) path.unshift(...nodes.get(k).act);
  // Alle Zustände einschließlich der gleichwertigen Szenen einer Gruppe
  const all = [...nodes.values()].flatMap(n => n.members.map(m => m.s));
  // Ziele: welche sind erreichbar? Wo gibt es keinen Hinweis, obwohl Kalle erreichbar ist?
  const goalIds = Object.keys(game.goals ?? {});
  const reached = new Set(all.flatMap(s => doneGoals(game, s)));
  const neverOpen = goalIds.filter(g => !everOpen.has(g));
  const noHint = all.filter(s => !s.finished && !s.dialog && s.flags.knows_kalle && openGoals(game, s).length === 0);
  // Voraussetzungen: A vor B, wenn in jedem Zustand mit B auch A erledigt ist
  const doneSets = all.map(s => new Set(doneGoals(game, s)));
  const before = {};
  for (const b of goalIds) before[b] = goalIds.filter(a => a !== b && doneSets.every(d => !d.has(b) || d.has(a)) && doneSets.some(d => d.has(a) && !d.has(b)));
  return {
    states: nodes.size, solvable: !!finishKey, path, deadEnds, finals: all.filter(s => s.finished),
    unreachedGoals: goalIds.filter(g => !reached.has(g)), neverOpen, noHint, undone: [...undone], before, shown, all, starts,
  };
}

// Ausweichweg: Dieselbe Suche, aber keine Pflanze kann wachsen. Das Spiel muss trotzdem lösbar sein.
export function solveWithoutGrowth(game) {
  const g = structuredClone(game);
  for (const p of Object.values(g.plants)) if (!p.fixed) p.stages = 0; // der Sämling wächst immer
  return solve(g);
}

// Abdeckung: feste Zufallsläufe sammeln alle gezeigten Texte, auch bei zweiten Besuchen
// starts: Zustände aus dem Löser als Startpunkte (sonst erreichen die Läufe spätere Kapitel kaum)
export function coverage(game, { walks = 400, len = 120, seed = 7, starts = null } = {}) {
  let x = seed;
  const rnd = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
  const shown = new Set();
  // Der Löser fasst Zustände mit und ohne freiwilliges Pflanzgut zusammen. Ab Kapitel 1
  // starten die Läufe darum auch mit allem Pflanzgut im Gepäck. Gewachsene Pflanzen und
  // gesetzte Textschalter prüft plantCoverage.
  if (starts?.length) {
    const seeds = [...optionalSeeds(game)];
    starts = starts.flatMap(s => (s.chapter ?? 0) >= 1 && !s.dialog ? [s, { ...structuredClone(s), inv: [...new Set([...s.inv, ...seeds])] }] : [s]);
  }
  for (let w = 0; w < walks; w++) {
    let s;
    if (starts?.length) s = starts[Math.floor(rnd() * starts.length)];
    else { const b = begin(game, newState(game)); s = b.state; b.events.forEach(e => e.t === 'say' && shown.add(e.id)); }
    for (let i = 0; i < len && !s.finished; i++) {
      // Halb zufällig aus allen Aktionen, halb aus denen mit Wirkung (so kommen Läufe weiter)
      let acts = rnd() < .5 ? actions(game, s) : actions(game, s, { plants: true, effect: true });
      if (!acts.length) acts = actions(game, s);
      const r = step(game, s, acts[Math.floor(rnd() * acts.length)]);
      r.events.forEach(e => e.t === 'say' && shown.add(e.id));
      s = r.state;
    }
  }
  return shown;
}

// Texte mit freiwilligem Pflanzgut und gewachsenen Pflanzen: Der Löser sucht jedes Kapitel ein
// zweites Mal ab, mit allem Pflanzgut im Gepäck und (ab Kapitel 2) jeder Pflanze ausgewachsen an
// der ersten freien Pflanzstelle, deren Licht und Wärme genau passen.
export function plantCoverage(game, starts, all = null) {
  const shown = new Set();
  // Ziele mit eigener Öffnungsbedingung liegen tief im Kapitel. Dort startet je eine weitere Suche,
  // im ersten Zustand, in dem das Ziel offen ist.
  const deep = [];
  if (all) for (const [id, g] of Object.entries(game.goals ?? {})) {
    if (!g.open || (g.chapter ?? 0) < 2) continue;
    const s = all.find(x => !x.dialog && openGoals(game, x).includes(id));
    if (s) deep.push(s);
  }
  const seeds = [...optionalSeeds(game)];
  const spots = Object.entries(game.scenes).flatMap(([sc, x]) => x.spots.filter(sp => sp.planter).map(sp => ({ id: `${sc}.${sp.id}`, ...sp.planter })));
  // Wo wirkt eine Pflanze? Dort, wo das Skript „holds STELLE PFLANZE“ prüft.
  // Prüft das Skript eine Pflanze an mehreren Stellen, gibt es je Stelle eine Variante.
  const where = {};
  const walk = x => { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') { if (x.t === 'holds') { where[x.plant] ??= []; if (!where[x.plant].includes(x.p)) where[x.plant].push(x.p); } Object.values(x).forEach(walk); } };
  walk(game.scenes);
  const rounds = Math.max(1, ...Object.values(where).map(l => l.length));
  // Nebensachen und Textschalter zählen nicht zum Zustand. Eine Variante hat sie alle,
  // damit auch die Texte „danach“ (schon genommen, schon gesehen) vorkommen.
  const cos = cosmetic(game);
  const runs = [...starts.map(st => [st, false]), ...deep.map(st => [st, true])];
  for (const [st, isDeep] of runs) for (let r = 0; r < rounds; r++) for (const full of [false, true]) {
    if (full && (r > 0 || (st.chapter ?? 0) < 1)) continue;
    if (isDeep && (r > 0 || !full)) continue;
    const v = structuredClone(st);
    v.inv = [...new Set([...v.inv, ...seeds, ...(full ? cos.items : [])])];
    if (full) for (const f of cos.flags) v.flags[f] = true;
    if (v.chapter >= 2) for (const [pid, p] of Object.entries(game.plants)) {
      if (p.fixed) continue;
      const at = where[pid]?.[r % where[pid].length];
      const sp = at && !v.planters[at] ? { id: at } : spots.find(x => !v.planters[x.id] && x.light === p.needs.light && x.heat === p.needs.heat);
      if (sp) v.planters[sp.id] = { plant: pid, stage: p.stages, water: 0 };
    }
    // Die Texte liegen nahe am Kapitelbeginn; eine begrenzte Breitensuche reicht
    solve(game, { from: v, limit: 300, partial: true }).shown.forEach(id => shown.add(id));
  }
  return shown;
}

// Texte, die nie erscheinen (toter Inhalt). Ersatzzeilen und Namen zählen nicht.
export function unusedTexts(game, texts, shown) {
  const exempt = new Set(Object.values(game.lines).flat().map(l => l.id));
  // Hinweistexte prüft der Löser über „Ziel ist irgendwo offen“
  for (const g of Object.values(game.goals ?? {})) [...g.hints, ...(g.variants ?? []).map(v => v.id)].forEach(h => exempt.add(h));
  return Object.keys(texts).filter(id => /^[a-z]/.test(id) && !/^(item|plant|scene|spot|goal|book|chapter)\./.test(id) && !exempt.has(id) && !shown.has(id));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const fs = await import('node:fs');
  const game = JSON.parse(fs.readFileSync(new URL('../../src/gen/game.json', import.meta.url)));
  const t0 = Date.now();
  const r = solve(game);
  console.log(`Textschalter (ohne Einfluss): ${[...cosmetic(game).flags].join(', ')}`);
  console.log(`Gegenstände ohne Einfluss auf den Weg: ${[...cosmetic(game).items].join(', ')}`);
  console.log(`Zustände: ${r.states}, lösbar: ${r.solvable}, Sackgassen: ${r.deadEnds.length}, Zeit: ${Date.now() - t0} ms`);
  const alt = solveWithoutGrowth(game);
  const texts = JSON.parse(fs.readFileSync(new URL('../../src/gen/de.json', import.meta.url)));
  const cov = coverage(game, { starts: r.all, walks: 1500, len: 80 });
  r.shown.forEach(id => cov.add(id));
  plantCoverage(game, r.starts, r.all).forEach(id => cov.add(id));
  const unused = unusedTexts(game, texts, cov);
  console.log(`Ausweichweg ohne Wachstum: ${alt.solvable ? 'lösbar' : 'NICHT lösbar'}`);
  console.log(`Ziele nicht erreichbar: ${r.unreachedGoals.join(', ') || 'keine'}`);
  console.log(`Ziele nie offen (Hinweise unerreichbar): ${r.neverOpen.join(', ') || 'keine'}`);
  console.log(`Zustände ohne Hinweis: ${r.noHint.length}`);
  console.log(`Ziele, die wieder offen werden: ${r.undone.join(', ') || 'keine'}`);
  console.log(`Texte, die nie erscheinen: ${unused.join(', ') || 'keine'}`);
  console.log(`Kürzester Weg (${r.path.length} Aktionen):`);
  for (const a of r.path) console.log('  ' + JSON.stringify(a));
  if (!r.solvable || r.deadEnds.length || !alt.solvable || r.unreachedGoals.length || r.neverOpen.length || r.noHint.length || r.undone.length || unused.length) process.exit(1);
}
