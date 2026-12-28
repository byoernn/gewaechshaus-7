// DOM-Bausteine der Oberfläche: Textkasten, Auswahl, Tafeln, Karten, Hinweise.
const $ = id => document.getElementById(id);

export function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null) e.append(k.nodeType ? k : document.createTextNode(k));
  return e;
}

// ---------- Textkasten mit Schreibmaschinen-Effekt ----------
let sayState = null;
export const sayActive = () => !!sayState;

export function say(who, text, { speaker = '', cps = 55, onChar = null } = {}) {
  const box = $('say');
  box.hidden = false;
  box.dataset.who = speaker;
  box.querySelector('.who').textContent = who;
  const out = box.querySelector('.text');
  out.textContent = '';
  return new Promise(done => {
    const st = { full: false, done, text, out, t0: performance.now() };
    sayState = st;
    const step = now => {
      if (sayState !== st) return;
      if (st.full) return;
      const n = Math.min(text.length, cps >= 999 ? text.length : Math.floor((now - st.t0) / 1000 * cps));
      if (onChar) for (let i = out.textContent.length; i < n; i++) { try { onChar(text[i]); } catch (e) { console.warn(e); onChar = null; break; } }
      out.textContent = text.slice(0, n);
      if (n >= text.length) st.full = true; else requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

// Tippen: erst ganze Zeile zeigen, dann weiter
export function advance() {
  const st = sayState;
  if (!st) return false;
  if (!st.full) { st.full = true; st.out.textContent = st.text; return true; }
  sayState = null;
  st.done();
  return true;
}

// Zeile verwerfen, ohne weiterzuspielen (anderer Spielstand)
export function cancelTalk() { sayState = null; hideSay(); dropChoices?.(); dropChoices = null; }

export function hideSay() { $('say').hidden = true; }

// ---------- Auswahl im Dialog ----------
let dropChoices = null;
export function choices(opts) {
  const box = $('choices');
  hideSay();
  box.replaceChildren();
  const show = on => { box.hidden = !on; $('stage').classList.toggle('choosing', on); };
  show(true);
  return new Promise(done => {
    const pick = id => { show(false); removeEventListener('keydown', key); done(id); };
    const key = e => { if (panelOpen()) return; const i = +e.key - 1; if (i >= 0 && i < opts.length) { e.preventDefault(); pick(opts[i].id); } };
    addEventListener('keydown', key);
    dropChoices = () => { show(false); removeEventListener('keydown', key); };
    opts.forEach((o, i) => box.append(el('button', { type: 'button', class: o.used ? 'used' : '', onclick: () => pick(o.id) }, el('span', { class: 'n' }, `${i + 1}`), o.text)));
  });
}

// ---------- Tafel (Menü, Gegenstand ansehen) ----------
export function panel(build, { onClose, closeLabel = 'Schließen' } = {}) {
  const p = $('panel');
  const box = el('div', { class: 'box', role: 'dialog' });
  const close = () => { p.hidden = true; p.replaceChildren(); removeEventListener('keydown', esc); onClose?.(); };
  const esc = e => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
  addEventListener('keydown', esc);
  box.append(el('button', { type: 'button', class: 'close', 'aria-label': closeLabel, onclick: close }, '×'));
  p.replaceChildren(box);
  p.onclick = e => { if (e.target === p) close(); };
  p.hidden = false;
  const content = el('div', { class: 'content' });
  box.append(content);
  const api = { close, content, set: (...kids) => { content.replaceChildren(...kids.filter(k => k != null)); content.scrollTop = 0; } };
  build(api);
  return api;
}
export const panelOpen = () => !$('panel').hidden;

// ---------- Ganze Karte (Titel, Nacht, Ende) ----------
export function card(...kids) {
  const c = $('card');
  c.replaceChildren(...kids.filter(k => k != null));
  c.hidden = false;
  c.classList.remove('fade'); void c.offsetWidth; c.classList.add('fade');
  return () => { c.hidden = true; c.replaceChildren(); };
}

let toastTimer = 0;
export function toast(text, ms = 1600) {
  const t = $('toast');
  t.textContent = text; t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, ms);
}
