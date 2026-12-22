// Löser: durchsucht alle erreichbaren Spielzustände (Breitensuche über sinnvolle Aktionen).
// Prüft: Ende erreichbar, keine Sackgassen, kürzester Lösungsweg.
// Aufruf: node tools/solve/solve.mjs
import { newState, begin, step, visibleOptions, openGoals, doneGoals } from '../../src/engine/engine.mjs';

// Schalter, die nur den Text ändern (z. B. „Hausordnung gelesen“), gehören nicht zum
// Spielfortschritt. Größter Fixpunkt: erst alle Schalter annehmen, dann streichen.
export function cosmetic(game) {
  const all = new Set();
  const walk = (x, f) => { if (Array.isArray(x)) x.forEach(y => walk(y, f)); else if (x && typeof x === 'object') { f(x); Object.values(x).forEach(y => walk(y, f)); } };
  walk(game, o => { if ((o.op === 'set' || o.op === 'clear') && o.f) all.add(o.f); if (o.t === 'flag') all.add(o.f); });
  const flags = new Set(all);
  const strip = list => list.flatMap(st => {
    if (st.op === 'say') return [];
    if ((st.op === 'set' || st.op === 'clear') && flags.has(st.f)) return [];
    if (st.op === 'if') {
      const t = strip(st.then), e = strip(st.else);
      if (onlyCosmetic(st.cond) && JSON.stringify(t) === JSON.stringify(e)) return t;
      return [{ ...st, then: t, else: e }];
    }
    if (st.op === 'choose') return [{ ...st, opts: st.opts.map(o => ({ ...o, body: strip(o.body) })) }];
    return [st];
  });
  const onlyCosmetic = c => c.t === 'flag' ? flags.has(c.f) : c.t === 'not' ? onlyCosmetic(c.c) : c.t === 'and' ? c.a.every(onlyCosmetic) : false;
  for (let changed = true; changed;) {
    changed = false;
    const used = new Set();
    // Alle Stellen sammeln, an denen ein Schalter nach dem Streichen noch geprüft wird
    const lists = [];
    walk(game, o => { for (const k of ['then', 'else', 'body', 'look', 'use', 'onEnter', 'onPlant', 'onWater']) if (Array.isArray(o[k])) lists.push(o[k]); if (o.useItem) lists.push(...Object.values(o.useItem)); });
    lists.push(...Object.values(game.dialogs));
    const mark = c => walk(c, o => { if (o.t === 'flag') used.add(o.f); });
    for (const l of lists) walk(strip(l), o => { if (o.op === 'if') mark(o.cond); });
    walk(game, o => { if (o.when) mark(o.when); if (o.opts) o.opts.forEach(op => op.cond && mark(op.cond)); });
    for (const f of [...flags]) if (used.has(f)) { flags.delete(f); changed = true; }
  }
  // Auswahl-Optionen: „used“ zählt nur bei once mit Wirkung
  const opts = new Set();
  walk(game, o => { if (o.opts) for (const op of o.opts) { const b = strip(op.body); if (!op.once || b.length === 0 || (b.length === 1 && b[0].op === 'again')) opts.add(op.id); } });
  return { flags, opts };
}

let cos = null;
const key = s => {
  const f = Object.keys(s.flags).filter(k => !cos.flags.has(k)).sort();
  const u = Object.keys(s.used).filter(k => !cos.opts.has(k)).sort();
  const p = Object.fromEntries(Object.entries(s.planters).map(([k, v]) => [k, [v.plant, v.stage, Math.min(v.water, 1)]]));
  return JSON.stringify([s.scene, f, [...s.inv].sort(), p, s.dialog, u, s.nights, s.finished]);
};

export function actions(game, s) {
  if (s.finished) return [];
  if (s.dialog) return visibleOptions(game, s).map(o => ({ t: 'choose', id: o.id }));
  const out = [];
  for (const sp of game.scenes[s.scene].spots) {
    out.push({ t: 'look', spot: sp.id }, { t: 'use', spot: sp.id });
    for (const item of s.inv) out.push({ t: 'useItem', item, spot: sp.id });
  }
  for (const a of s.inv) {
    out.push({ t: 'lookItem', item: a }, { t: 'useInv', item: a });
    for (const b of s.inv) if (a < b) out.push({ t: 'combine', a, b });
  }
  return out;
}

export function solve(game, { limit = 200000 } = {}) {
  cos = cosmetic(game);
  const b0 = begin(game, newState(game));
  const start = b0.state;
  const shown = new Set(b0.events.filter(e => e.t === 'say').map(e => e.id));
  const undone = new Set();
  const nodes = new Map([[key(start), { s: start, prev: null, act: null, next: new Set() }]]);
  const queue = [key(start)];
  let finishKey = null;
  for (let qi = 0; qi < queue.length; qi++) {
    if (nodes.size > limit) throw new Error(`Mehr als ${limit} Zustände`);
    const k = queue[qi], node = nodes.get(k);
    for (const a of actions(game, node.s)) {
      const { state, events } = step(game, node.s, a);
      if (events.some(e => e.t === 'error')) continue;
      for (const e of events) if (e.t === 'say') shown.add(e.id);
      // Erledigte Ziele müssen erledigt bleiben
      for (const g of doneGoals(game, node.s)) if (!doneGoals(game, state).includes(g)) undone.add(g);
      const k2 = key(state);
      node.next.add(k2);
      if (!nodes.has(k2)) {
        nodes.set(k2, { s: state, prev: k, act: a, next: new Set() });
        queue.push(k2);
        if (state.finished && !finishKey) finishKey = k2;
      }
    }
  }
  // Rückwärts: von welchen Zuständen ist ein Ende erreichbar?
  const back = new Map();
  for (const [k, n] of nodes) for (const k2 of n.next) { if (!back.has(k2)) back.set(k2, []); back.get(k2).push(k); }
  const good = new Set([...nodes].filter(([, n]) => n.s.finished).map(([k]) => k));
  const stack = [...good];
  while (stack.length) for (const p of back.get(stack.pop()) ?? []) if (!good.has(p)) { good.add(p); stack.push(p); }
  const deadEnds = [...nodes.keys()].filter(k => !good.has(k)).map(k => nodes.get(k).s);
  const path = [];
  for (let k = finishKey; k && nodes.get(k).act; k = nodes.get(k).prev) path.unshift(nodes.get(k).act);
  const all = [...nodes.values()].map(n => n.s);
  // Ziele: welche sind erreichbar? Wo gibt es keinen Hinweis, obwohl Kalle erreichbar ist?
  const goalIds = Object.keys(game.goals ?? {});
  const reached = new Set(all.flatMap(s => doneGoals(game, s)));
  const neverOpen = goalIds.filter(g => !all.some(s => openGoals(game, s).includes(g)));
  const noHint = all.filter(s => !s.finished && !s.dialog && s.flags.knows_kalle && openGoals(game, s).length === 0);
  // Voraussetzungen: A vor B, wenn in jedem Zustand mit B auch A erledigt ist
  const doneSets = all.map(s => new Set(doneGoals(game, s)));
  const before = {};
  for (const b of goalIds) before[b] = goalIds.filter(a => a !== b && doneSets.every(d => !d.has(b) || d.has(a)) && doneSets.some(d => d.has(a) && !d.has(b)));
  return {
    states: nodes.size, solvable: !!finishKey, path, deadEnds, finals: all.filter(s => s.finished),
    unreachedGoals: goalIds.filter(g => !reached.has(g)), neverOpen, noHint, undone: [...undone], before, shown,
  };
}

// Ausweichweg: Dieselbe Suche, aber keine Pflanze kann wachsen. Das Spiel muss trotzdem lösbar sein.
export function solveWithoutGrowth(game) {
  const g = structuredClone(game);
  for (const p of Object.values(g.plants)) p.stages = 0;
  return solve(g);
}

// Abdeckung: feste Zufallsläufe sammeln alle gezeigten Texte, auch bei zweiten Besuchen
export function coverage(game, { walks = 400, len = 120, seed = 7 } = {}) {
  let x = seed;
  const rnd = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
  const shown = new Set();
  for (let w = 0; w < walks; w++) {
    let { state: s, events } = begin(game, newState(game));
    events.forEach(e => e.t === 'say' && shown.add(e.id));
    for (let i = 0; i < len && !s.finished; i++) {
      const acts = actions(game, s);
      const r = step(game, s, acts[Math.floor(rnd() * acts.length)]);
      r.events.forEach(e => e.t === 'say' && shown.add(e.id));
      s = r.state;
    }
  }
  return shown;
}

// Texte, die nie erscheinen (toter Inhalt). Ersatzzeilen und Namen zählen nicht.
export function unusedTexts(game, texts, shown) {
  const exempt = new Set(Object.values(game.lines).flat().map(l => l.id));
  // Hinweistexte prüft der Löser über „Ziel ist irgendwo offen“
  for (const g of Object.values(game.goals ?? {})) g.hints.forEach(h => exempt.add(h));
  return Object.keys(texts).filter(id => /^[a-z]/.test(id) && !/^(item|plant|scene|spot|goal)\./.test(id) && !exempt.has(id) && !shown.has(id));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const fs = await import('node:fs');
  const game = JSON.parse(fs.readFileSync(new URL('../../src/gen/game.json', import.meta.url)));
  const t0 = Date.now();
  const r = solve(game);
  console.log(`Textschalter (ohne Einfluss): ${[...cosmetic(game).flags].join(', ')}`);
  console.log(`Zustände: ${r.states}, lösbar: ${r.solvable}, Sackgassen: ${r.deadEnds.length}, Zeit: ${Date.now() - t0} ms`);
  const alt = solveWithoutGrowth(game);
  const texts = JSON.parse(fs.readFileSync(new URL('../../src/gen/de.json', import.meta.url)));
  const cov = coverage(game);
  r.shown.forEach(id => cov.add(id));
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
