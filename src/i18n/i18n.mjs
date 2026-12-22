// Sprachkataloge: Skripttexte (gen/de.json) und Oberflächentexte (ui.de.json)
export function makeT(...catalogs) {
  const all = Object.assign({}, ...catalogs);
  return (id, vars = {}) => {
    const s = all[id];
    if (s === undefined) return `[${id}]`;
    return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? `{${k}}`);
  };
}
