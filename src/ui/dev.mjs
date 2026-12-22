// Entwickleransicht (Adresse mit ?dev): Szene springen, Merker setzen, Gegenstände geben,
// Ziele ansehen, Lauffläche und Trefferflächen zeigen. Nur zum Bauen und Testen der Kapitel.
import { el, panel } from './dom.mjs';
import { doneGoals, openGoals } from '../engine/engine.mjs';

export function allFlags(game) {
  const out = new Set();
  const walk = x => { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') { if ((x.op === 'set' || x.op === 'clear') && x.f) out.add(x.f); if (x.t === 'flag') out.add(x.f); Object.values(x).forEach(walk); } };
  walk(game);
  return [...out].sort();
}

// api: { game, t, getState, setState(state), jump(scene, entry), stage }
export function openDev(api) {
  const { game, t } = api;
  panel(p => {
    const render = () => {
      const s = api.getState();
      const done = new Set(doneGoals(game, s)), open = new Set(openGoals(game, s));
      const box = (checked, label, onchange) => el('label', { class: 'dev-chk' }, el('input', { type: 'checkbox', checked: checked || null, onchange }), ' ', label);
      p.set(
        el('h2', {}, 'Entwickler'),
        el('div', { class: 'row' },
          box(api.stage.debug, 'Lauffläche zeigen', e => { api.stage.debug = e.target.checked; })),
        el('h3', {}, 'Szene'),
        el('div', { class: 'row' }, ...Object.entries(game.scenes).flatMap(([id, sc]) => Object.keys(sc.entries).map(e =>
          el('button', { type: 'button', class: 'btn', onclick: async () => { await api.jump(id, e); p.close(); } }, `${id}.${e}`)))),
        el('h3', {}, 'Ziele'),
        el('div', {}, ...Object.keys(game.goals ?? {}).map(g => el('div', {}, `${done.has(g) ? '✓' : open.has(g) ? '○' : '·'} ${t(`goal.${g}`)} (Hinweis ${s.hints?.[g] ?? 0}/4)`))),
        el('h3', {}, 'Gegenstände'),
        el('div', { class: 'row' }, ...Object.keys(game.items).map(i => box(s.inv.includes(i), t(`item.${i}`), e => {
          const st = structuredClone(api.getState());
          st.inv = e.target.checked ? [...st.inv, i] : st.inv.filter(x => x !== i);
          api.setState(st);
        }))),
        el('h3', {}, 'Merker'),
        el('div', { class: 'row' }, ...allFlags(game).map(f => box(!!s.flags[f], f, e => {
          const st = structuredClone(api.getState());
          if (e.target.checked) st.flags[f] = true; else delete st.flags[f];
          api.setState(st); render();
        }))),
      );
    };
    render();
  });
}
