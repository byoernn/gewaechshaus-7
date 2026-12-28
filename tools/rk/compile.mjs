// Übersetzer für das Rankenskript (.rk), Teilmenge für Meilenstein M1.
// Liefert { game, texts, errors }. game enthält nur Text-IDs, texts die deutschen Texte.

export const SPEAKERS = ['mika', 'gernot', 'sporn', 'kalle', 'ottokar', 'pfiff'];

class RkError extends Error {
  constructor(file, line, msg) { super(`${file}:${line}: ${msg}`); this.file = file; this.line = line; }
}

// Zeilen in einen Baum nach Einrückung (2 Leerzeichen) zerlegen
function tree(src, file) {
  const root = { text: '', children: [], line: 0, indent: -1 };
  const stack = [root];
  src.split('\n').forEach((raw, i) => {
    const noComment = raw.replace(/(^|\s)#\s.*$/, '').replace(/^\s*#$/, '');
    if (!noComment.trim()) return;
    if (/\t/.test(raw)) throw new RkError(file, i + 1, 'Tabulator statt Leerzeichen');
    const indent = raw.match(/^ */)[0].length;
    if (indent % 2) throw new RkError(file, i + 1, 'Einrückung muss ein Vielfaches von 2 sein');
    const node = { text: noComment.trim(), children: [], line: i + 1, indent, file };
    while (stack.at(-1).indent >= indent) stack.pop();
    if (indent > stack.at(-1).indent + 2) throw new RkError(file, i + 1, 'Einrückung zu tief');
    stack.at(-1).children.push(node);
    stack.push(node);
  });
  return root.children;
}

const STR = /"((?:[^"\\]|\\.)*)"/;
const ID = '[a-z0-9_]+';

export function compile(files) {
  const game = { start: null, items: {}, plants: {}, combines: [], scenes: {}, dialogs: {}, lines: {}, goals: {}, chapters: {} };
  const texts = {};
  const errors = [];
  const refs = []; // spätere Prüfung von Verweisen

  const err = (n, msg) => errors.push(`${n.file}:${n.line}: ${msg}`);
  const text = (n, id, value) => {
    if (texts[id] !== undefined) err(n, `Text-ID doppelt: ${id}`);
    texts[id] = value.replace(/\\"/g, '"');
  };
  const ref = (n, kind, id) => refs.push({ n, kind, id });

  // ---------- Bedingungen ----------
  function cond(n, s) {
    s = s.trim();
    if (s.includes(' or ')) return { t: 'or', a: s.split(' or ').map(x => cond(n, x)) };
    if (s.includes(' and ')) return { t: 'and', a: s.split(' and ').map(x => cond(n, x)) };
    let m;
    if ((m = s.match(/^not (.+)$/))) return { t: 'not', c: cond(n, m[1]) };
    if ((m = s.match(new RegExp(`^has (${ID})$`)))) { ref(n, 'item', m[1]); return { t: 'has', item: m[1] }; }
    if ((m = s.match(/^(planted|watered) ([a-z0-9_.]+)$/))) { ref(n, 'planter', m[2]); return { t: m[1], p: m[2] }; }
    if ((m = s.match(/^stage ([a-z0-9_.]+) >= (\d+)$/))) { ref(n, 'planter', m[1]); return { t: 'stage', p: m[1], n: +m[2] }; }
    if ((m = s.match(new RegExp(`^holds ([a-z0-9_.]+) (${ID})$`)))) { ref(n, 'planter', m[1]); ref(n, 'plant', m[2]); return { t: 'holds', p: m[1], plant: m[2] }; }
    if ((m = s.match(/^chapter >= (\d)$/))) return { t: 'chapter', n: +m[1] };
    if ((m = s.match(new RegExp(`^(${ID})$`)))) return { t: 'flag', f: m[1] };
    err(n, `Unbekannte Bedingung: ${s}`);
    return { t: 'flag', f: '__error' };
  }

  // ---------- Anweisungen ----------
  function stmts(nodes, ctx) {
    const out = [];
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i], t = n.text;
      let m;
      if ((m = t.match(new RegExp(`^(${SPEAKERS.join('|')}) ${STR.source} #([a-z0-9_.]+)$`)))) {
        text(n, m[3], m[2]); out.push({ op: 'say', who: m[1], id: m[3] }); continue;
      }
      if (new RegExp(`^(${SPEAKERS.join('|')}) "`).test(t)) { err(n, 'Textzeile braucht eine Text-ID am Ende, z. B. #hang.1 (oder: node tools/rk/ids.mjs)'); continue; }
      if ((m = t.match(/^if (.+):$/))) {
        const node = { op: 'if', cond: cond(n, m[1]), then: stmts(n.children, nested(ctx)), else: [] };
        if (nodes[i + 1]?.text === 'else:') { node.else = stmts(nodes[i + 1].children, nested(ctx)); i++; }
        out.push(node); continue;
      }
      if (t === 'else:') { err(n, '„else:“ ohne „if“'); continue; }
      if ((m = t.match(new RegExp(`^(set|clear) (${ID})$`)))) { out.push({ op: m[1], f: m[2] }); continue; }
      if ((m = t.match(new RegExp(`^(take|drop) (${ID})$`)))) { ref(n, 'item', m[2]); out.push({ op: m[1], item: m[2] }); continue; }
      if ((m = t.match(new RegExp(`^(dialog|goto) (${ID})$`)))) {
        if (m[1] === 'goto' && !ctx.dialog) err(n, '„goto“ geht nur in einem Dialog');
        ref(n, 'dialog', m[2]); out.push({ op: m[1], dialog: m[2] }); continue;
      }
      if ((m = t.match(new RegExp(`^go (${ID})\\.(${ID})$`)))) { ref(n, 'entry', `${m[1]}.${m[2]}`); out.push({ op: 'go', scene: m[1], entry: m[2] }); continue; }
      if ((m = t.match(new RegExp(`^plant (${ID}) in ([a-z0-9_.]+)$`)))) { ref(n, 'item', m[1]); ref(n, 'planter', m[2]); out.push({ op: 'plant', seed: m[1], p: m[2] }); continue; }
      if ((m = t.match(/^water ([a-z0-9_.]+)$/))) { ref(n, 'planter', m[1]); out.push({ op: 'water', p: m[1] }); continue; }
      if ((m = t.match(/^grow ([a-z0-9_.]+)$/))) { ref(n, 'planter', m[1]); out.push({ op: 'grow', p: m[1] }); continue; }
      if ((m = t.match(/^chapter (\d)$/))) { out.push({ op: 'chapter', n: +m[1] }); continue; }
      if (['night', 'finish', 'end', 'hint'].includes(t)) { out.push({ op: t }); continue; }
      if (t === 'again') { if (!ctx.option) err(n, '„again“ geht nur in einer Auswahl'); out.push({ op: 'again' }); continue; }
      if (t === 'choose:') {
        if (!ctx.dialog || ctx.depth) err(n, '„choose:“ muss direkt im Dialog stehen, nicht in „if“ oder einer Auswahl');
        out.push({ op: 'choose', opts: n.children.map(o => option(o, ctx)) }); continue;
      }
      err(n, `Unbekannte Anweisung: ${t}`);
    }
    return out;
  }
  // Verschachtelte Blöcke zählen als Tiefe > 0
  const nested = (ctx, extra) => ({ ...ctx, depth: (ctx.depth ?? 0) + 1, ...extra });

  function option(o, ctx) {
    const m = o.text.match(new RegExp(`^- (once )?(?:if (.+?): )?${STR.source} #([a-z0-9_.]+)$`));
    if (!m) { err(o, `Auswahl erwartet: - [once] [if BEDINGUNG:] "Text" #id`); return { id: '__error', body: [] }; }
    text(o, m[4], m[3]);
    return { id: m[4], once: !!m[1], cond: m[2] ? cond(o, m[2]) : null, body: stmts(o.children, nested(ctx, { option: true })) };
  }

  const handler = (n, ctx = {}) => stmts(n.children, { depth: 1, ...ctx });

  // ---------- Blöcke oben ----------
  for (const [file, src] of Object.entries(files)) {
    let nodes;
    try { nodes = tree(src, file); } catch (e) { errors.push(e.message); continue; }
    for (const n of nodes) {
      const t = n.text;
      let m;
      if ((m = t.match(new RegExp(`^start (${ID})\\.(${ID})$`)))) {
        game.start = { scene: m[1], entry: m[2] }; ref(n, 'entry', `${m[1]}.${m[2]}`); continue;
      }
      if ((m = t.match(new RegExp(`^item (${ID}) ${STR.source}$`)))) {
        const id = m[1];
        if (game.items[id]) err(n, `Gegenstand doppelt: ${id}`);
        const it = { icon: id, look: null, use: null, planter: null, waters: false };
        text(n, `item.${id}`, m[2]);
        for (const c of n.children) {
          let k;
          if ((k = c.text.match(new RegExp(`^icon (${ID}[a-z0-9_-]*)$`)))) it.icon = k[1];
          else if (c.text === 'look:') it.look = handler(c);
          else if (c.text === 'use:') it.use = handler(c);
          else if (c.text === 'waters') it.waters = true;
          else if (c.text === 'digs') it.digs = true;
          else if ((k = c.text.match(/^planter(.*)$/))) it.planter = planterOpts(c, k[1]);
          else err(c, `Unbekannt in item: ${c.text}`);
        }
        game.items[id] = it; continue;
      }
      if ((m = t.match(new RegExp(`^plant (${ID}) ${STR.source}$`)))) {
        const id = m[1];
        const pl = { seed: null, needs: { water: 0, light: 0, heat: 0 }, stages: 3, onPlant: [], onWater: [] };
        text(n, `plant.${id}`, m[2]);
        for (const c of n.children) {
          let k;
          if ((k = c.text.match(new RegExp(`^seed (${ID})$`)))) { pl.seed = k[1]; ref(c, 'item', k[1]); }
          else if ((k = c.text.match(/^needs((?: (?:water|light|heat) \d)+)$/))) {
            const p = k[1].trim().split(' ');
            for (let i = 0; i < p.length; i += 2) pl.needs[p[i]] = +p[i + 1];
          } else if ((k = c.text.match(/^stages (\d)$/))) pl.stages = +k[1];
          else if (c.text === 'fixed') pl.fixed = true;
          else if ((k = c.text.match(new RegExp(`^book ${STR.source} #([a-z0-9_.]+)$`)))) { text(c, k[2], k[1]); pl.book = k[2]; }
          else if (c.text === 'on plant:') pl.onPlant = handler(c);
          else if (c.text === 'on water:') pl.onWater = handler(c);
          else err(c, `Unbekannt in plant: ${c.text}`);
        }
        if (!pl.seed) err(n, `Pflanze ${id} braucht „seed“`);
        game.plants[id] = pl; continue;
      }
      if ((m = t.match(new RegExp(`^combine (${ID}) (${ID}):$`)))) {
        ref(n, 'item', m[1]); ref(n, 'item', m[2]);
        game.combines.push({ a: m[1], b: m[2], body: handler(n) }); continue;
      }
      if ((m = t.match(new RegExp(`^lines (${ID})$`)))) {
        game.lines[m[1]] = stmts(n.children, { depth: 1 }).filter(s => s.op === 'say'); continue;
      }
      if ((m = t.match(new RegExp(`^dialog (${ID})$`)))) {
        if (game.dialogs[m[1]]) err(n, `Dialog doppelt: ${m[1]}`);
        game.dialogs[m[1]] = stmts(n.children, { dialog: m[1], depth: 0 }); continue;
      }
      if ((m = t.match(new RegExp(`^scene (${ID}) ${STR.source}$`)))) { scene(n, m[1], m[2]); continue; }
      if ((m = t.match(new RegExp(`^goal (${ID}) ${STR.source}$`)))) { goal(n, m[1], m[2]); continue; }
      if ((m = t.match(new RegExp(`^chapter (\\d) ${STR.source}$`)))) { text(n, `chapter.${m[1]}`, m[2]); game.chapters[m[1]] = true; continue; }
      err(n, `Unbekannter Block: ${t}`);
    }
  }

  // Ziel: Grundlage für Hinweise und Graph. Reihenfolge der Ziele = Reihenfolge im Skript.
  function goal(n, id, name) {
    if (game.goals[id]) err(n, `Ziel doppelt: ${id}`);
    const g = { open: null, done: null, hints: [], variants: [], chapter: 0 };
    text(n, `goal.${id}`, name);
    for (const c of n.children) {
      let k;
      if ((k = c.text.match(/^chapter (\d)$/))) g.chapter = +k[1];
      else if ((k = c.text.match(/^open when (.+)$/))) g.open = cond(c, k[1]);
      else if ((k = c.text.match(/^done when (.+)$/))) g.done = cond(c, k[1]);
      else if (c.text === 'hints:') {
        for (const h of c.children) {
          // Fassung für einen bestimmten Stand, z. B. wenn Mika den Gegenstand schon hat: 2-3 if has zange: "Text" #id
          const vm = h.text.match(new RegExp(`^([1-4])(?:-([1-4]))? if (.+?): ${STR.source} #([a-z0-9_.]+)$`));
          if (vm) {
            const from = +vm[1], to = +(vm[2] ?? vm[1]);
            if (to < from) err(h, 'Hinweisstufen: erst die kleinere, dann die größere');
            text(h, vm[5], vm[4]);
            g.variants.push({ from, to, cond: cond(h, vm[3]), id: vm[5] });
            continue;
          }
          const hm = h.text.match(new RegExp(`^([1-4]) ${STR.source} #([a-z0-9_.]+)$`));
          if (!hm) { err(h, 'Hinweis erwartet: STUFE "Text" #id oder STUFE-STUFE if BEDINGUNG: "Text" #id'); continue; }
          if (+hm[1] !== g.hints.length + 1) err(h, `Hinweisstufe ${g.hints.length + 1} erwartet`);
          text(h, hm[3], hm[2]);
          g.hints.push(hm[3]);
        }
      } else err(c, `Unbekannt in goal: ${c.text}`);
    }
    if (!g.done) err(n, `Ziel ${id} braucht „done when“`);
    if (g.hints.length !== 4) err(n, `Ziel ${id} braucht genau 4 Hinweise`);
    game.goals[id] = g;
  }

  function planterOpts(n, rest) {
    const p = { light: 0, heat: 0 };
    const parts = rest.trim() ? rest.trim().split(/\s+/) : [];
    for (let i = 0; i < parts.length; i += 2) {
      if (!['light', 'heat'].includes(parts[i]) || !/^\d$/.test(parts[i + 1] ?? '')) { err(n, 'planter erwartet: planter light N heat N'); break; }
      p[parts[i]] = +parts[i + 1];
    }
    return p;
  }

  function pt(s) { return s.split(',').map(Number); }

  function scene(n, id, name) {
    const sc = { art: id, walk: [], depth: [0, 1, 720, 1], entries: {}, layers: [], onEnter: [], spots: [] };
    text(n, `scene.${id}`, name);
    for (const c of n.children) {
      const t = c.text;
      let m;
      if ((m = t.match(/^art ([a-z0-9_-]+)$/))) sc.art = m[1];
      else if ((m = t.match(/^walk ((?:\d+,\d+ ?)+)$/))) sc.walk = m[1].trim().split(' ').map(pt);
      else if ((m = t.match(/^depth (\d+) ([\d.]+) (\d+) ([\d.]+)$/))) sc.depth = m.slice(1).map(Number);
      else if ((m = t.match(new RegExp(`^entry (${ID}) (\\d+,\\d+)$`)))) sc.entries[m[1]] = pt(m[2]);
      else if ((m = t.match(/^layer ([a-z0-9_-]+)(?: when (.+?))?(?: front (\d+))?$/))) sc.layers.push({ art: m[1], when: m[2] ? cond(c, m[2]) : null, front: m[3] ? +m[3] : null });
      else if (t === 'on enter:') sc.onEnter = handler(c);
      else if ((m = t.match(new RegExp(`^(spot|exit) (${ID}) ${STR.source} at (\\d+,\\d+) size (\\d+,\\d+) stand (\\d+,\\d+)(?: to (${ID})\\.(${ID}))?$`)))) {
        const [, kind, sid, sname, at, size, stand, toS, toE] = m;
        if (kind === 'exit' && !toS) err(c, 'exit braucht „to SZENE.EINGANG“');
        if (kind === 'spot' && toS) err(c, '„to“ gibt es nur bei exit');
        if (sc.spots.some(s => s.id === sid)) err(c, `Hotspot doppelt: ${sid}`);
        const [x, y] = pt(at), [w, h] = pt(size);
        const sp = { id: sid, kind, rect: [x, y, w, h], stand: pt(stand), look: null, use: null, useItem: {}, planter: null };
        if (toS) { sp.to = { scene: toS, entry: toE }; ref(c, 'entry', `${toS}.${toE}`); }
        text(c, `spot.${id}.${sid}`, sname);
        for (const h2 of c.children) {
          let k;
          if (h2.text === 'look:') sp.look = handler(h2);
          else if (h2.text === 'use:') sp.use = handler(h2);
          else if ((k = h2.text.match(new RegExp(`^use (${ID}):$`)))) { ref(h2, 'item', k[1]); sp.useItem[k[1]] = handler(h2); }
          else if ((k = h2.text.match(/^planter(.*)$/))) sp.planter = planterOpts(h2, k[1]);
          else err(h2, `Unbekannt in ${kind}: ${h2.text}`);
        }
        sc.spots.push(sp);
      } else if (/^(spot|exit) /.test(t)) err(c, `${t.split(' ')[0]} erwartet: ID "Name" at X,Y size B,H stand X,Y${t.startsWith('exit') ? ' to SZENE.EINGANG' : ''}`);
      else err(c, `Unbekannt in scene: ${t}`);
    }
    if (sc.walk.length < 3) err(n, `Szene ${id} braucht eine Lauffläche (walk) mit mindestens 3 Punkten`);
    if (game.scenes[id]) err(n, `Szene doppelt: ${id}`);
    game.scenes[id] = sc;
  }

  // ---------- Verweise prüfen ----------
  for (const r of refs) {
    const { n, kind, id } = r;
    if (kind === 'item' && !game.items[id]) err(n, `Unbekannter Gegenstand: ${id}`);
    if (kind === 'dialog' && !game.dialogs[id]) err(n, `Unbekannter Dialog: ${id}`);
    if (kind === 'plant' && !game.plants[id]) err(n, `Unbekannte Pflanze: ${id}`);
    if (kind === 'entry') {
      const [s, e] = id.split('.');
      if (!game.scenes[s]) err(n, `Unbekannte Szene: ${s}`);
      else if (!game.scenes[s].entries[e]) err(n, `Unbekannter Eingang: ${id}`);
    }
    if (kind === 'planter') {
      if (id.includes('.')) {
        const [s, sp] = id.split('.');
        if (!game.scenes[s]?.spots.find(x => x.id === sp && x.planter)) err(n, `Unbekannte Pflanzstelle: ${id}`);
      } else if (!game.items[id]?.planter) err(n, `Unbekannte Pflanzstelle: ${id}`);
    }
  }
  if (!game.start) errors.push('Kein Startpunkt: „start SZENE.EINGANG“ fehlt');
  const needLines = ['nope', 'nolook', 'occupied', 'wet'];
  if (Object.keys(game.goals).length) needLines.push('nohint');
  for (const need of needLines) if (!game.lines[need]) errors.push(`lines ${need} fehlt`);
  return { game, texts, errors };
}
