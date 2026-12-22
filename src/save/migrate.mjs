// Migration alter Spielstände. Wenn im Skript ein Merker, Gegenstand oder eine Szene umbenannt wird,
// kommt hier ein Eintrag hinzu. Unbekannte Merker ignoriert das Spiel ohnehin (fromSave).
// Format: { flags: { alt: 'neu' }, items: { alt: 'neu' }, scenes: { alt: 'neu' } }
export const RENAMES = {
  flags: {},
  items: {},
  scenes: {},
};

export function migrate(save, renames = RENAMES) {
  const ren = (map, x) => map[x] ?? x;
  const out = structuredClone(save);
  out.flags = (out.flags ?? []).map(f => ren(renames.flags, f));
  out.inventory = (out.inventory ?? []).map(i => ren(renames.items, i));
  out.scene = ren(renames.scenes, out.scene);
  return out;
}
