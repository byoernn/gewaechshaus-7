// Gesten auf der Szene: Tippen, Doppeltippen, langes Drücken (0,4 s), Rechtsklick, Leertaste.
// toLogical(clientX, clientY) rechnet in Szenen-Koordinaten (1280 × 720) um.
export const LONG_MS = 400;
const MOVE_TOL = 12;   // CSS-Pixel, ab hier ist es kein Tippen mehr
const DOUBLE_MS = 320;

// Geisterklick: Auf Touch-Geräten kommt der click erst nach pointerup. Öffnet pointerdown oder pointerup
// eine Tafel, Karte oder Auswahl, trifft dieser click schon das neue Element. Er zählt deshalb nur,
// wenn auch der Finger auf diesem Element aufgesetzt hat. Tastatur und Skript (detail 0) bleiben unberührt.
export function guardGhostClicks(win = window) {
  let down = null;
  win.addEventListener('pointerdown', e => { down = e.target; }, true);
  win.addEventListener('click', e => {
    const d = down;
    down = null;
    if (!e.detail || !d || e.target.contains(d) || d.contains(e.target)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
}

/**
 * Berührungen auf el gehören dem Spiel. Ohne das deutet der Browser einen schnellen Wisch als eigene Geste und
 * verschluckt den nächsten Tipp, zum Beispiel auf das Menü. touch-action: none reicht nicht.
 * Folge: Aus Berührungen auf el entsteht kein click mehr. Pointer Events kommen weiter an.
 */
export function ownTouch(el) {
  el.addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
}

export function attachPointer(el, toLogical, h) {
  let down = null, lastTap = 0;
  ownTouch(el);

  el.addEventListener('contextmenu', e => e.preventDefault());

  el.addEventListener('pointerdown', e => {
    if (e.button === 2) { const [x, y] = toLogical(e.clientX, e.clientY); h.look?.(x, y); return; }
    if (e.button !== 0) return;
    el.setPointerCapture(e.pointerId);
    down = { id: e.pointerId, cx: e.clientX, cy: e.clientY, long: false, moved: false };
    down.timer = setTimeout(() => {
      if (!down) return;
      down.long = true;
      const [x, y] = toLogical(down.cx, down.cy);
      h.longStart?.(x, y);
    }, LONG_MS);
  });

  el.addEventListener('pointermove', e => {
    if (!down || e.pointerId !== down.id) return;
    if (Math.hypot(e.clientX - down.cx, e.clientY - down.cy) > MOVE_TOL) down.moved = true;
    if (down.long) { const [x, y] = toLogical(e.clientX, e.clientY); h.longMove?.(x, y); }
  });

  const finish = (e, cancel) => {
    if (!down || e.pointerId !== down.id) return;
    clearTimeout(down.timer);
    const [x, y] = toLogical(e.clientX, e.clientY);
    if (down.long) h.longEnd?.(x, y, cancel);
    else if (!cancel && !down.moved) {
      const now = performance.now();
      const dbl = now - lastTap < DOUBLE_MS;
      lastTap = dbl ? 0 : now;
      h.tap?.(x, y, dbl);
    }
    down = null;
  };
  el.addEventListener('pointerup', e => finish(e, false));
  el.addEventListener('pointercancel', e => finish(e, true));

  // Leertaste halten: alle Hotspots zeigen
  let space = false;
  addEventListener('keydown', e => {
    if (e.code === 'Space' && !space && !e.target.closest?.('button,input')) { space = true; e.preventDefault(); h.spaceDown?.(); }
  });
  addEventListener('keyup', e => { if (e.code === 'Space' && space) { space = false; h.spaceUp?.(); } });
}
