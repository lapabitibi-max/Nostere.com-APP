// Vérifie un fichier de méthode : structure, minimums, champs manquants.
import { readFileSync } from 'node:fs';
import { loadYaml } from './yamlfr.mjs';
import { icons } from './icons.mjs';
for (const f of process.argv.slice(2)) {
  let m; try { m = loadYaml(readFileSync(f, 'utf8')); } catch (e) { console.log(`✗ ${f} : ${e.message.split('\n')[0]}`); continue; }
  const pb = [];
  const need = ['n', 'partie', 'titre', 'chapeau', 'fiche', 'profil', 'competences', 'avantages', 'limites', 'risques', 'couts', 'schema', 'outils', 'etapes', 'prompts', 'finances', 'marketing', 'exercices', 'checklist', 'plans'];
  for (const k of need) if (!m[k]) pb.push(`champ manquant : ${k}`);
  (m.etapes || []).forEach((e, i) => { for (const k of ['phase', 't', 'pourquoi', 'comment', 'outil', 'resultat', 'verif']) if (!e[k]) pb.push(`étape ${i + 1} : ${k} manquant`); (e.comment || []).forEach((c) => { if (typeof c !== 'string') pb.push(`étape ${i + 1} : action non textuelle ${JSON.stringify(c).slice(0, 60)}`); }); });
  (m.prompts || []).forEach((p, i) => { for (const k of ['t', 'objectif', 'quand', 'texte', 'resultat', 'ameliorer', 'verifier']) if (!p[k]) pb.push(`prompt ${i + 1} : ${k} manquant`); });
  for (const [k, v] of Object.entries(m.finances?.scenarios || {})) if (!Array.isArray(v) || v.length < 3) pb.push(`scénario ${k} invalide`);
  for (const [k, v] of Object.entries(m.plans || {})) (v || []).forEach((r) => { if ((Array.isArray(r) ? r : String(r).split(/\s+\|\s+/)).length !== 2) pb.push(`plan ${k} : ligne invalide ${JSON.stringify(r).slice(0, 50)}`); });
  (m.couts || []).forEach((r) => { if ((Array.isArray(r) ? r : String(r).split(/\s+\|\s+/)).length !== 3) pb.push(`coût invalide ${JSON.stringify(r).slice(0, 60)}`); });
  (m.schema?.flux || []).forEach((r) => { if ((Array.isArray(r) ? r : String(r).split(/\s+\|\s+/)).length < 2) pb.push(`schéma invalide ${JSON.stringify(r).slice(0, 60)}`); });
  for (const k of ['slogans', 'cta', 'accroches']) (m.marketing?.[k] || []).forEach((x) => { if (typeof x !== 'string' || x.length < 6) pb.push(`marketing.${k} : élément suspect « ${x} » (virgule dans une liste [ ] ?)`); });
  (m.prompts || []).forEach((p, i) => [...(p.ameliorer || []), ...(p.verifier || [])].forEach((x) => { if (String(x).length < 12) pb.push(`prompt ${i + 1} : puce trop courte « ${x} » (virgule dans une liste [ ] ?)`); }));
  (m.schema?.flux || []).forEach((r) => { const ic = (Array.isArray(r) ? r : String(r).split(/\s+\|\s+/))[2]; if (ic && !icons[ic.trim()]) pb.push(`icône inconnue : ${ic}`); });
  if ((m.etapes || []).length < 20) pb.push(`seulement ${(m.etapes || []).length} étapes`);
  if ((m.prompts || []).length < 10) pb.push(`seulement ${(m.prompts || []).length} prompts`);
  console.log(`${pb.length ? '⚠' : '✓'} ${m.n} ${m.titre} : ${(m.etapes || []).length} étapes, ${(m.prompts || []).length} prompts${pb.length ? '\n   - ' + pb.join('\n   - ') : ''}`);
}
