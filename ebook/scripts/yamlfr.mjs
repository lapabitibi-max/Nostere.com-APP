// Chargement YAML tolérant pour du texte français : les valeurs simples sont
// automatiquement mises entre guillemets, ce qui permet d'écrire « : » dans le
// texte. Une clé est un mot ASCII collé à ses deux-points (« titre: »).
import yaml from 'js-yaml';

const SPECIAL = /^[\[{|>"'&*!]/;
const SCALAR = /^(-?\d+(\.\d+)?|true|false|null|~)$/;
const q = (v) => (v === '' || SPECIAL.test(v) || SCALAR.test(v) ? v : JSON.stringify(v));

export function quoteYaml(text) {
  const out = []; let blockIndent = -1;
  for (const line of text.split('\n')) {
    const ind = line.match(/^\s*/)[0].length;
    if (blockIndent >= 0) {
      if (line.trim() === '' || ind > blockIndent) { out.push(line); continue; }
      blockIndent = -1;
    }
    let m = line.match(/^(\s*)(- )?([a-z_0-9]+): (.*)$/);
    if (m) {
      const [, sp, dash = '', key, val] = m;
      if (/^[|>][-+]?$/.test(val.trim())) blockIndent = ind + (dash ? 2 : 0);
      out.push(`${sp}${dash}${key}: ${q(val.trimEnd())}`); continue;
    }
    m = line.match(/^(\s*)- (.*)$/);
    if (m && !/^[a-z_0-9]+:( |$)/.test(m[2])) { out.push(`${m[1]}- ${q(m[2].trimEnd())}`); continue; }
    out.push(line);
  }
  return out.join('\n');
}
export const loadYaml = (text) => yaml.load(quoteYaml(text));
