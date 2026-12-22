// Wegfindung auf der Lauffläche (Polygon): kürzester Weg über einen Sichtgraphen.
// Knoten sind die nach innen zeigenden Ecken (leicht nach innen versetzt), dazu Start und Ziel.
import { insideWalk } from '../engine/engine.mjs';

function distToSeg([px, py], [ax, ay], [bx, by]) {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}
function nearEdge(poly, p, tol) {
  for (let i = 0; i < poly.length; i++) if (distToSeg(p, poly[i], poly[(i + 1) % poly.length]) <= tol) return true;
  return false;
}
const ok = (poly, p) => insideWalk(poly, p[0], p[1]) || nearEdge(poly, p, 1.5);

// Liegt die Strecke a–b ganz in der Lauffläche? Prüft Punkte im Abstand von 6 px.
export function segmentInside(poly, a, b) {
  const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6));
  for (let i = 0; i <= n; i++) if (!ok(poly, [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n])) return false;
  return true;
}

// Ecken, an denen die Lauffläche nach innen knickt, 5 px nach innen versetzt
export function cornerNodes(poly) {
  const area = poly.reduce((s, p, i) => { const q = poly[(i + 1) % poly.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
  const sign = Math.sign(area);
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[(i - 1 + poly.length) % poly.length], v = poly[i], b = poly[(i + 1) % poly.length];
    const cross = (v[0] - a[0]) * (b[1] - v[1]) - (v[1] - a[1]) * (b[0] - v[0]);
    if (Math.sign(cross) === sign) continue; // konvexe Ecke: kein Umweg nötig
    const u1 = [a[0] - v[0], a[1] - v[1]], u2 = [b[0] - v[0], b[1] - v[1]];
    const l1 = Math.hypot(...u1) || 1, l2 = Math.hypot(...u2) || 1;
    // An einer nach innen zeigenden Ecke liegt die Lauffläche auf der Gegenseite der Winkelhalbierenden
    let bx = -(u1[0] / l1 + u2[0] / l2), by = -(u1[1] / l1 + u2[1] / l2);
    const bl = Math.hypot(bx, by) || 1;
    const p = [v[0] + bx / bl * 5, v[1] + by / bl * 5];
    if (insideWalk(poly, p[0], p[1])) out.push(p);
  }
  return out;
}

// Weg von from nach to (beide in der Lauffläche). Ergebnis: Liste der Wegpunkte ohne Start.
export function findPath(poly, from, to) {
  if (segmentInside(poly, from, to)) return [to];
  const nodes = [from, to, ...cornerNodes(poly)];
  const n = nodes.length, dist = Array(n).fill(Infinity), prev = Array(n).fill(-1), done = Array(n).fill(false);
  const vis = (i, j) => segmentInside(poly, nodes[i], nodes[j]);
  dist[0] = 0;
  for (;;) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
    if (u < 0 || u === 1) break;
    done[u] = true;
    for (let v = 0; v < n; v++) {
      if (done[v] || v === u) continue;
      const d = dist[u] + Math.hypot(nodes[v][0] - nodes[u][0], nodes[v][1] - nodes[u][1]);
      if (d < dist[v] && vis(u, v)) { dist[v] = d; prev[v] = u; }
    }
  }
  if (prev[1] < 0) return [to]; // kein Weg gefunden: gerade Linie als Notlösung
  const path = [];
  for (let i = 1; i > 0; i = prev[i]) path.unshift(nodes[i]);
  return path.map(p => [Math.round(p[0]), Math.round(p[1])]);
}
