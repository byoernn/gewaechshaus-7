// Pfade zu Dateien. Im normalen Betrieb sind es Dateien unter public/ und src/.
// Eine Einzeldatei-Fassung (z. B. zur Ansicht) kann eingebettete Daten in globalThis.GW7_ASSETS mitgeben.
export const asset = p => globalThis.GW7_ASSETS?.[p] ?? p;
export async function loadText(p) {
  const inline = globalThis.GW7_ASSETS?.[p];
  if (inline !== undefined && !inline.startsWith('data:')) return inline;
  const r = await fetch(asset(p));
  if (!r.ok) throw new Error(`Datei fehlt: ${p}`);
  return r.text();
}
