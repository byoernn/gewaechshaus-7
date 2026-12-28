import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compile } from '../tools/rk/compile.mjs';
import { readScripts } from '../tools/rk/build.mjs';
import { newState, begin, step, visibleOptions, clampToWalk, insideWalk, hintText } from '../src/engine/engine.mjs';
import { solve } from '../tools/solve/solve.mjs';

const { game } = compile(readScripts());
const run = (s, ...acts) => { let ev = []; for (const a of acts) { const r = step(game, s, a); s = r.state; ev = ev.concat(r.events); } return { s, ev }; };
const start = () => begin(game, newState(game)).state;

test('Start: Intro läuft einmal', () => {
  const r = begin(game, newState(game));
  assert.equal(r.events.filter(e => e.t === 'say').length, 3);
  assert.equal(step(game, r.state, { t: 'enter' }).events.length, 0);
});

test('step verändert den alten Zustand nicht', () => {
  const s = start();
  const copy = structuredClone(s);
  step(game, s, { t: 'use', spot: 'cockpit' });
  assert.deepEqual(s, copy);
});

test('Löser: Prolog ist lösbar und hat keine Sackgassen', () => {
  const r = solve(game);
  assert.ok(r.solvable);
  assert.equal(r.deadEnds.length, 0);
  assert.ok(r.path.length >= 10);
  // Jedes Ende (nach Kapitel 1): Sämling hat 2 Nächte hinter sich, mit Zeitlampe 3 Stufen
  for (const f of r.finals) assert.ok(f.planters.topf.stage >= 2);
});

test('Pflanze schmollt ohne Wasser und wächst mit Wasser', () => {
  const night = (flagsWater) => {
    let s = start();
    s.scene = 'hof'; s.inv.push('sporen', 'thermoskanne');
    ({ s } = run(s, { t: 'useItem', item: 'sporen', spot: 'ritze' }));
    assert.equal(s.planters['hof.ritze'].plant, 'brummbovist');
    for (let i = 0; i < flagsWater; i++) ({ s } = run(s, { t: 'useItem', item: 'thermoskanne', spot: 'ritze' }));
    return step(game, s, { t: 'use', spot: 'gaeste' });
  };
  let r = night(1);
  assert.ok(r.events.some(e => e.t === 'sulk' && e.p === 'hof.ritze' && e.missing.includes('water')));
  r = night(2);
  assert.ok(r.events.some(e => e.t === 'grow' && e.p === 'hof.ritze' && e.stage === 1));
  assert.equal(r.state.planters['hof.ritze'].water, 0, 'Erde trocknet über Nacht');
  assert.equal(r.state.chapter, 1);
});

test('Zu viel Wasser: Mika gießt nicht über Stufe 2', () => {
  let s = start();
  s.inv.push('samen', 'topf', 'thermoskanne');
  ({ s } = run(s, { t: 'combine', a: 'samen', b: 'topf' }, { t: 'combine', a: 'thermoskanne', b: 'topf' }, { t: 'combine', a: 'thermoskanne', b: 'topf' }));
  const { ev } = run(s, { t: 'combine', a: 'thermoskanne', b: 'topf' });
  assert.equal(s.planters.topf.water, 2);
  assert.equal(ev.at(-1).id, 'gen.wet1');
});

test('Dialog: once verschwindet, again zeigt die Auswahl erneut, end schließt', () => {
  let s = start();
  s.inv.push('funkgeraet');
  let r = step(game, s, { t: 'useInv', item: 'funkgeraet' });
  s = r.state;
  assert.ok(s.flags.sporn_called);
  assert.ok(visibleOptions(game, s).some(o => o.id === 'funk.c1'));
  r = step(game, s, { t: 'choose', id: 'funk.c1' }); s = r.state;
  assert.ok(s.dialog);
  assert.ok(!visibleOptions(game, s).some(o => o.id === 'funk.c1'));
  // Während des Dialogs sind andere Aktionen gesperrt
  assert.equal(step(game, s, { t: 'use', spot: 'cockpit' }).events[0].t, 'error');
  r = step(game, s, { t: 'choose', id: 'funk.c5' }); s = r.state;
  assert.equal(s.dialog, null);
});

test('Grau: benutzte Auswahl ohne once bleibt sichtbar und ist markiert', () => {
  let s = start();
  s.scene = 'tor';
  let r = step(game, s, { t: 'use', spot: 'fenster' }); s = r.state;
  r = step(game, s, { t: 'choose', id: 'gt.c1' }); s = r.state;
  assert.deepEqual(visibleOptions(game, s).find(o => o.id === 'gt.c1'), { id: 'gt.c1', used: true });
});

test('goto wechselt in einen anderen Dialog', () => {
  let s = start();
  s.scene = 'tor'; s.inv.push('ausweis');
  let r = step(game, s, { t: 'use', spot: 'fenster' }); s = r.state;
  r = step(game, s, { t: 'choose', id: 'gt.c4' });
  assert.ok(r.state.flags.gate_open);
  assert.equal(r.state.dialog, null);
});

test('Ansehen ohne Hingehen ändert die Position nicht', () => {
  const s = start();
  const r = step(game, s, { t: 'look', spot: 'kiste', stay: true });
  assert.deepEqual(r.state.pos, s.pos);
  assert.ok(!r.events.some(e => e.t === 'walk'));
});

test('Lauffläche: Punkte außerhalb landen auf dem Rand', () => {
  const poly = game.scenes.hang.walk;
  const [x, y] = clampToWalk(poly, 600, 100);
  assert.ok(y > 500);
  for (const sc of Object.values(game.scenes)) {
    for (const [name, p] of Object.entries(sc.entries)) assert.ok(insideWalk(sc.walk, ...p), `Eingang ${name} liegt in der Lauffläche`);
    for (const sp of sc.spots) assert.ok(insideWalk(sc.walk, ...sp.stand), `Standpunkt ${sp.id} liegt in der Lauffläche`);
  }
});

test('Hinweise: Stufen 1 bis 4, danach bleibt Stufe 4', () => {
  let s = start();
  Object.assign(s.flags, { sporn_called: true, knows_kalle: true, tor_seen: true, gate_open: true, entered_station: true });
  s.inv.push('funkgeraet');
  // Nur das Ziel „kiste“ ist offen: weg, pfoertner und station sind erledigt (gaeste hier ausgeblendet)
  const g = structuredClone(game); delete g.goals.gaeste;
  const call = st => {
    let r = step(g, st, { t: 'useInv', item: 'funkgeraet' });
    r = step(g, r.state, { t: 'choose', id: 'fm.c2' });
    if (!r.state.dialog) return r;
    return { events: r.events, state: step(g, r.state, { t: 'choose', id: 'ui.hint.enough' }).state };
  };
  const levels = [];
  for (let i = 0; i < 5; i++) { const r = call(s); s = r.state; levels.push(r.events.find(e => e.t === 'hint').level); }
  assert.deepEqual(levels, [1, 2, 3, 4, 4]);
  assert.equal(s.hintCount, 5);
});

test('Hinweise: bei mehreren offenen Zielen fragt Kalle', () => {
  let s = start();
  Object.assign(s.flags, { sporn_called: true, knows_kalle: true });
  s.inv.push('funkgeraet');
  let r = step(game, s, { t: 'useInv', item: 'funkgeraet' });
  r = step(game, r.state, { t: 'choose', id: 'fm.c2' });
  const ch = r.events.find(e => e.t === 'choices');
  assert.deepEqual(ch.opts.map(o => o.id), ['goal.kiste', 'goal.weg']);
  r = step(game, r.state, { t: 'choose', id: 'goal.weg' });
  assert.equal(r.events.findLast(e => e.t === 'say').id, 'h.weg.1');
  // Im selben Anruf nachfragen: Stufe für Stufe bis zur Lösung, dann legt Kalle auf
  const said = [];
  for (let i = 0; i < 3; i++) { r = step(game, r.state, { t: 'choose', id: 'ui.hint.more' }); said.push(r.events.find(e => e.t === 'say').id); }
  assert.deepEqual(said, ['h.weg.2', 'h.weg.3', 'h.weg.4']);
  assert.equal(r.state.dialog, null);
  assert.equal(r.state.hintCount, 4);
});

test('Hinweise kennen den Besitz und überspringen im selben Anruf gleiche Texte', () => {
  const s = { ...start(), chapter: 1, inv: ['funkgeraet'], flags: { knows_kalle: true, entered_station: true } };
  assert.equal(hintText(game, s, 'strom', 3), 'h.strom.3');
  assert.equal(hintText(game, { ...s, flags: { ...s.flags, schrank_open: true } }, 'strom', 3), 'h.strom.4b');
  s.inv.push('sicherung');
  assert.equal(hintText(game, s, 'strom', 3), 'h.strom.3a');
  let r = step(game, s, { t: 'useInv', item: 'funkgeraet' });
  r = step(game, r.state, { t: 'choose', id: 'fm.c2' });
  r = step(game, r.state, { t: 'choose', id: 'goal.strom' });
  assert.equal(r.events.findLast(e => e.t === 'say').id, 'h.strom.3a');
  r = step(game, r.state, { t: 'choose', id: 'ui.hint.more' });
  assert.equal(r.events.find(e => e.t === 'say').id, 'h.strom.4a');
  assert.equal(r.state.hints.strom, 4);
});

test('Hinweise führen zuerst zum Pflanzenweg, wenn die Pflanze gewachsen ist', () => {
  const s = { ...start(), chapter: 2 };
  assert.equal(hintText(game, s, 'wasser', 4), 'h.wasser.4');
  s.planters = { 'hof.gitter': { plant: 'leiterling', stage: 1, water: 1 } };
  assert.equal(hintText(game, s, 'wasser', 4), 'h.wasser.4g');
});

test('Ereignis goal meldet neu erledigte Ziele', () => {
  let s = start();
  s.flags.sporn_called = true; s.inv.push('zange');
  const r = step(game, s, { t: 'useItem', item: 'zange', spot: 'kiste' });
  assert.ok(r.events.some(e => e.t === 'goal' && e.id === 'kiste'));
});

test('Löser: Ausweichweg, Ziele, Hinweise, Abdeckung der Texte', async () => {
  const { solveWithoutGrowth, coverage, plantCoverage, unusedTexts } = await import('../tools/solve/solve.mjs');
  const { texts } = compile(readScripts());
  const r = solve(game);
  assert.ok(solveWithoutGrowth(game).solvable);
  assert.deepEqual(r.unreachedGoals, []);
  assert.deepEqual(r.neverOpen, []);
  assert.equal(r.noHint.length, 0);
  assert.deepEqual(r.undone, []);
  const cov = coverage(game, { starts: r.all, walks: 1500, len: 80 }); r.shown.forEach(id => cov.add(id)); plantCoverage(game, r.starts, r.all).forEach(id => cov.add(id));
  assert.deepEqual(unusedTexts(game, texts, cov), []);
  // Alle 4 Enden sind erreichbar: aus jedem Zustand mit wacher Mutterpflanze jede Auswahl probieren
  const ends = new Set();
  for (const w of r.all.filter(x => x.flags.mutter_wach && !x.dialog)) {
    const d = step(game, { ...structuredClone(w), scene: 'haus7' }, { t: 'use', spot: 'mutter' }).state;
    for (const o of visibleOptions(game, d)) {
      const e = step(game, d, { t: 'choose', id: o.id }).state;
      if (e.finished) Object.keys(e.flags).filter(f => f.startsWith('ende_')).forEach(f => ends.add(f));
    }
  }
  assert.deepEqual([...ends].sort(), ['ende_abflug', 'ende_gaertnerin', 'ende_urlaub', 'ende_wildwuchs']);
});
