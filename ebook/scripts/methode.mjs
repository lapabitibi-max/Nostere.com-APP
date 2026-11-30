// Rendu d'une méthode (fichier YAML de src/methodes/) en pages HTML.
// Le format des fichiers est décrit dans docs/07-format-methodes.md.

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Texte riche minimal : **gras**, *italique*, sauts de ligne
export const md = (s) => esc(s)
  .replace(/ - /g, ' : ')
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/(^|[\s(«])\*(?!\s)(.+?)\*(?=[\s).,;:!?»]|$)/g, '$1<em>$2</em>')
  .replace(/\n/g, '<br>');
const li = (arr, cls = '') => `<ul class="${cls}">${(arr || []).map((x) => `<li>${md(x)}</li>`).join('')}</ul>`;
const pad = (n) => String(n).padStart(2, '0');
// Ligne de tableau : tableau YAML ou texte « cellule | cellule »
const row = (r) => (Array.isArray(r) ? r : String(r).split(/\s+\|\s+/));
const rows = (arr) => (arr || []).map(row);

// Format monétaire français : 1 234,56 ; négatif avec signe moins typographique
export function money(v) {
  const neg = v < 0; const a = Math.abs(Math.round(v * 100) / 100);
  const [i, d] = a.toFixed(2).split('.');
  const int = i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (neg ? '−' : '') + int + ',' + d;
}
const num = (v) => String(v).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const pct = (v) => num(Math.round(v * 1000) / 10) + ' %';

function swooshLast(title) {
  const words = esc(title).split(' ');
  const last = words.pop();
  return `${words.join(' ')} <span class="swoosh">${last}</span>`;
}
function callout(kind, text, label) {
  const map = { retenir: ['bulb', 'À retenir'], astuce: ['sparkle', 'Astuce'], attention: ['warning', 'Attention'], erreur: ['xcircle', 'Erreur fréquente'], exemple: ['loupe', 'Exemple concret'], source: ['book', 'Source'] };
  const [icon, lab] = map[kind];
  const extra = kind === 'retenir' ? ' box' : '';
  const tag = kind === 'exemple' && /fictif/i.test(label || 'fictif') ? ' <span class="tag fictif">Exemple fictif</span><br>' : ' ';
  return `<aside class="callout ${kind}${extra}"><i data-icon="${icon}"></i><p><span class="lab">${label || lab}${kind === 'exemple' ? '' : ' :'}</span>${kind === 'exemple' ? tag : ' '}${md(text)}</p></aside>`;
}
const header = (m, sub) => `<p class="kicker">Méthode ${m.n} <span class="sep">/</span> ${sub}</p>`;

// ---------- Calculs financiers ----------
export function finances(f) {
  const marge = f.prix - f.prix * (f.var_pct || 0) - (f.var_fixe || 0) - (f.cout_unitaire || 0);
  const rows = ['defavorable', 'intermediaire', 'favorable'].map((k) => {
    const [q, fixes, pub, heures] = f.scenarios[k];
    const ca = q * f.prix;
    const frais = ca * (f.var_pct || 0) + q * (f.var_fixe || 0);
    const cout = q * (f.cout_unitaire || 0);
    const res = ca - frais - cout - fixes - pub;
    return { k, q, ca, frais, cout, fixes, pub, res, heures, horaire: heures ? res / heures : null };
  });
  return { marge, rows };
}

function renderFinances(m) {
  const f = m.finances; if (!f) return '';
  const { marge, rows } = finances(f);
  const d = f.devise || 'USD';
  const c = (v) => `<td class="r">${money(v)}</td>`;
  const line = (label, key, neg = true) => rows.some((r) => r[key]) ? `<tr><td>${label}</td>${rows.map((r) => c(neg ? -r[key] : r[key])).join('')}</tr>` : '';
  const res = rows.map((r) => `<td class="r" style="color:${r.res < 0 ? '#C0453A' : '#2E7D32'}">${money(r.res)}</td>`).join('');
  const hor = rows.some((r) => r.horaire !== null)
    ? `<tr><td>Heures de travail du mois <span class="tag hyp">Hyp.</span></td>${rows.map((r) => `<td class="r">${r.heures ?? '—'}</td>`).join('')}</tr><tr><td><strong>Résultat par heure</strong></td>${rows.map((r) => `<td class="r"><strong>${r.horaire === null ? '—' : money(r.horaire)}</strong></td>`).join('')}</tr>` : '';
  const fixesPub = rows[1].fixes + rows[1].pub;
  const seuil = marge > 0 ? Math.ceil(fixesPub / marge) : null;
  const pubFav = rows[2].pub;
  return `
<section class="page multi" id="m${m.n}-finances" data-bm="Finances : scénarios et calculs">
  ${header(m, 'Finances')}
  <h1 class="title m">Combien ça rapporte… <span class="swoosh">ou coûte</span></h1>
  <div class="card" style="background:var(--yellow-soft);border-color:#EAD58A;margin-bottom:3mm">
    <h4 class="label">Hypothèses du calcul <span class="tag hyp">Hypothèse</span> · montants en ${esc(d)}</h4>
    ${li(f.hypotheses, 'small')}
  </div>
  <table class="framed">
    <thead><tr><th>Un mois d'activité</th><th class="r">Défavorable</th><th class="r">Intermédiaire</th><th class="r">Favorable</th></tr></thead>
    <tbody>
      <tr><td>${esc(f.unite_label || 'Nombre de ventes')}</td>${rows.map((r) => `<td class="r">${num(r.q)}</td>`).join('')}</tr>
      <tr><td>Chiffre d'affaires (${num(f.prix)} ${esc(d)} × ${esc(f.unite || 'ventes')})</td>${rows.map((r) => c(r.ca)).join('')}</tr>
      ${line(esc(f.frais_label || 'Commissions et frais de paiement'), 'frais')}
      ${line(esc(f.cout_label || 'Coût des produits et de la livraison'), 'cout')}
      ${line(esc(f.fixes_label || 'Abonnements et outils'), 'fixes')}
      ${line('Publicité', 'pub')}
      <tr class="total"><td>Résultat avant impôts (${esc(d)})</td>${res}</tr>
      ${hor}
    </tbody>
  </table>
  <div class="cols2">
    <div class="card"><h4 class="label">Calcul 1 · Ce qui reste par ${esc(f.unite_sing || 'vente')}</h4>
      <p class="small" style="margin:0">${num(f.prix)}${f.var_pct ? ` − ${pct(f.var_pct)} × ${num(f.prix)}` : ''}${f.var_fixe ? ` − ${num(f.var_fixe)}` : ''}${f.cout_unitaire ? ` − ${num(f.cout_unitaire)} de coût direct` : ''} = <strong>${money(marge)} ${esc(d)}</strong> de marge par ${esc(f.unite_sing || 'vente')}.</p></div>
    <div class="card"><h4 class="label">Calcul 2 · Seuil de rentabilité</h4>
      <p class="small" style="margin:0">${seuil === null ? 'La marge unitaire est nulle ou négative : le modèle perd de l\'argent à chaque vente. Revois le prix ou les coûts.' : `Coûts fixes et publicité du scénario intermédiaire : ${money(fixesPub)} ${esc(d)}. ${money(fixesPub)} ÷ ${money(marge)} = ${num(Math.round(fixesPub / marge * 100) / 100)} → <strong>${seuil} ${esc(f.unite || 'ventes')}</strong> par mois pour ne rien perdre.${pubFav ? ` Dans le scénario favorable, la publicité (${money(pubFav)} ${esc(d)}) doit à elle seule générer ${Math.ceil(pubFav / marge)} ${esc(f.unite || 'ventes')} pour être remboursée.` : ''}`}</p></div>
  </div>
  ${callout('attention', f.note || 'ces scénarios sont des exemples de calcul construits à partir des hypothèses ci-dessus, pas des statistiques ni des promesses. Le scénario défavorable est fréquent au début. Remplace chaque hypothèse par tes propres chiffres et ajoute tes impôts et cotisations, qui dépendent de ton pays (partie A).')}
  <h3 class="sub">Ton tableau à remplir</h3>
  <table class="framed fill compact"><thead><tr><th>Mois — devise : ______</th><th class="r">Mois 1</th><th class="r">Mois 2</th><th class="r">Mois 3</th></tr></thead><tbody>
    ${['Prix moyen (A)', `${f.unite_label || 'Nombre de ventes'} (B)`, "Chiffre d'affaires (C = A × B)", 'Commissions et frais (D)', 'Coûts directs (E)', 'Abonnements et outils (F)', 'Publicité (G)'].map((x) => `<tr><td>${esc(x)}</td><td></td><td></td><td></td></tr>`).join('')}
    <tr class="total"><td>Résultat avant impôts (C − D − E − F − G)</td><td></td><td></td><td></td></tr></tbody></table>
</section>`;
}

// ---------- Sections ----------
function opener(m, plan) {
  const fi = m.fiche || {};
  const dots = (n) => `<span class="dots">${[1, 2, 3, 4, 5].map((i) => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</span>`;
  const est = '<span class="tag estim">Estimation</span>';
  return `
<section class="page" id="m${m.n}" data-bm="Fiche d'identité">
  <p class="kicker">Partie ${esc(m.partie)} <span class="sep">/</span> Méthode ${m.n}</p>
  <h1 class="title">${swooshLast(m.titre)}</h1>
  <div class="cols-6040" style="grid-template-columns: 1fr ${m.illus ? '46%' : '0'}; align-items:center">
    <div><p class="lead">${md(m.chapeau)}</p>${m.sous_chapeau ? `<p class="small">${md(m.sous_chapeau)}</p>` : ''}</div>
    ${m.illus ? `<figure><img class="illus" src="../assets/illustrations/${esc(m.illus)}" alt="${esc(m.illus_alt || 'Illustration de la méthode ' + m.n)}"></figure>` : ''}
  </div>
  <div class="idcard">
    <div><span class="k"><i data-icon="gauge"></i>Difficulté</span><div class="v">${dots(fi.difficulte)} ${fi.difficulte}/5</div><div class="d">${md(fi.difficulte_note)}</div></div>
    <div><span class="k"><i data-icon="clock"></i>Mise en place</span><div class="v">${md(fi.temps)}</div><div class="d">${md(fi.temps_note)} ${est}</div></div>
    <div><span class="k"><i data-icon="coins"></i>Budget</span><div class="v">${md(fi.budget)}</div><div class="d">${md(fi.budget_note)} ${est}</div></div>
    <div><span class="k"><i data-icon="calendar"></i>1er revenu</span><div class="v">${md(fi.premier)}</div><div class="d">${md(fi.premier_note)}</div></div>
  </div>
  <div class="cols2">
    <div class="card"><h4 class="label">Profil idéal</h4>${li(m.profil, 'ticks small')}</div>
    <div class="card"><h4 class="label">Compétences utiles</h4>${li(m.competences, 'ticks small')}</div>
  </div>
</section>
<section class="page" id="m${m.n}-bilan">
  ${header(m, "Fiche d'identité")}
  <h1 class="title m">Avantages, limites <span class="swoosh">et risques</span></h1>
  <div class="procon">
    <div class="card plus"><h4 class="label"><i data-icon="sparkle"></i>Avantages</h4>${li(m.avantages)}</div>
    <div class="card minus"><h4 class="label"><i data-icon="xcircle"></i>Limites</h4>${li(m.limites)}</div>
    <div class="card risk"><h4 class="label"><i data-icon="warning"></i>Risques</h4>${li(m.risques)}</div>
  </div>
  ${m.retenir ? callout('retenir', m.retenir) : ''}
</section>`;
}

function fonctionnement(m) {
  const s = m.schema || {};
  const nodes = rows(s.flux).map(([t, d, ic], i, a) => `<div class="fnode"><i data-icon="${ic || 'laptop'}"></i><b>${md(t)}</b><span>${md(d)}</span></div>${i < a.length - 1 ? '<i data-icon="arrow" class="farrow"></i>' : ''}`).join('');
  const outils = (m.outils || []).map((o) => `<tr><td><span class="brand small">${o.logo ? `<b data-logo="${o.logo}"></b>` : ''}${esc(o.nom)}</span>${o.url ? `<br><span class="small muted">${esc(o.url)}</span>` : ''}</td><td>${md(o.role)}</td><td>${md(o.cout || '')}</td></tr>`).join('');
  return `
<section class="page multi" id="m${m.n}-fonctionnement" data-bm="Comment ça marche">
  ${header(m, 'Comment ça marche')}
  <h1 class="title m">Le modèle en <span class="swoosh">un coup d'œil</span></h1>
  ${s.intro ? `<p>${md(s.intro)}</p>` : ''}
  <div class="fflow" style="grid-template-columns: repeat(${(s.flux || []).length}, 1fr)">${nodes}</div>
  ${s.argent ? `<p class="small"><strong>Le circuit de l'argent :</strong> ${md(s.argent)}</p>` : ''}
  ${m.exemple ? callout('exemple', m.exemple, 'Exemple concret') : ''}
  <h2 class="pill">Coûts de départ et coûts récurrents</h2>
  <table class="framed compact"><thead><tr><th style="width:28%">Poste</th><th>Ce qu'il faut savoir</th><th class="r" style="width:26%">Ordre de grandeur</th></tr></thead><tbody>
  ${rows(m.couts).map(([p, n, o]) => `<tr><td><strong>${md(p)}</strong></td><td>${md(n)}</td><td class="r">${md(o)}</td></tr>`).join('')}
  </tbody></table>
  <p class="small muted" style="margin-top:-2mm">Ordres de grandeur indicatifs <span class="tag estim">Estimation</span> : les tarifs vérifiés et datés des logiciels sont regroupés dans le répertoire R4.</p>
  <h2 class="pill">Les outils de la méthode</h2>
  <table class="framed compact"><thead><tr><th style="width:27%">Outil</th><th>À quoi il sert ici</th><th style="width:27%">Coût</th></tr></thead><tbody>${outils}</tbody></table>
  <p class="small muted">Les logos identifient les outils ; ce livre n'est affilié à aucune de ces entreprises. Tarifs : vérifie sur le site officiel avant de t'abonner (répertoire R4).</p>
</section>`;
}

function parcours(m) {
  const phases = [];
  (m.etapes || []).forEach((e, i) => {
    let p = phases.find((x) => x.nom === e.phase);
    if (!p) { p = { nom: e.phase, items: [] }; phases.push(p); }
    p.items.push({ i: i + 1, t: e.t });
  });
  return `
<section class="page multi" id="m${m.n}-parcours" data-bm="Le parcours en ${m.etapes.length} étapes">
  ${header(m, 'Les étapes')}
  <h1 class="title m">Le parcours en <span class="swoosh">${m.etapes.length} étapes</span></h1>
  <p class="small">Chaque étape est détaillée : pourquoi la faire, comment la faire, avec quel outil, quel résultat obtenir et comment le vérifier. Coche les étapes au fur et à mesure.</p>
  <div class="roadmap${phases.length > 8 ? ' dense' : ''}">${phases.map((p, k) => `<div class="phase"><h4 class="label">Phase ${k + 1} · ${esc(p.nom)}</h4><ol start="${p.items[0].i}">${p.items.map((x) => `<li>${md(x.t)}</li>`).join('')}</ol></div>`).join('')}</div>
</section>`;
}

function etapes(m) {
  const n = m.etapes.length;
  const body = m.etapes.map((e, i) => {
    const dep = e.depannage ? `<div class="depannage"><h4 class="label">Si ça bloque</h4><table class="compact"><tbody>${rows(e.depannage).map(([p, s]) => `<tr><td style="width:40%"><strong>${md(p)}</strong></td><td>${md(s)}</td></tr>`).join('')}</tbody></table></div>` : '';
    const next = i < n - 1 ? `Étape suivante : ${md(m.etapes[i + 1].t)}.` : 'Dernière étape : passe aux prompts, aux scénarios financiers et à ton plan d\'action.';
    // Le cœur de l'étape (pourquoi, comment, outil, résultat, vérification) reste groupé ;
    // le dernier bloc reste avec la phrase de transition pour éviter les fins de page orphelines.
    const core = `<div class="step-core">
    <div class="step-body">
      <div class="why"><h4 class="label">Pourquoi</h4><p>${md(e.pourquoi)}</p></div>
      <div class="how"><h4 class="label">Comment faire</h4><ol class="actions">${e.comment.map((x) => `<li>${md(x)}</li>`).join('')}</ol></div>
    </div>
    <dl class="step-meta"><div><dt>Outil</dt><dd>${md(e.outil)}</dd></div><div><dt>Résultat attendu</dt><dd>${md(e.resultat)}</dd></div><div><dt>Vérification</dt><dd>${md(e.verif)}</dd></div></dl>
    </div>`;
    const blocks = [core, ...['exemple', 'astuce', 'attention', 'erreur', 'source'].filter((k) => e[k]).map((k) => callout(k, e[k], k === 'exemple' ? 'Exemple concret' : undefined)), dep].filter(Boolean);
    const last = blocks.pop();
    const tail = `${blocks.join('')}<div class="step-tail">${last}<p class="next">${next}</p></div>`;
    return `
  <div class="step" id="m${m.n}-e${pad(i + 1)}">
    <header class="step-head"><span class="num">${i + 1}</span><div><p class="step-kicker">Étape ${i + 1} sur ${n} · ${esc(e.phase)}</p><h3>${md(e.t)}</h3></div></header>
    ${tail}
  </div>`;
  }).join('');
  return `<section class="page multi" id="m${m.n}-etapes" data-bm="Les étapes détaillées">${body}</section>`;
}

function prompts(m) {
  const cards = (m.prompts || []).map((p, i) => {
    const vars = [...new Set((p.texte.match(/\[[^\]]+\]/g) || []))];
    const txt = esc(p.texte.trim()).replace(/\[([^\]]+)\]/g, '<span class="var">[$1]</span>');
    return `
  <article class="prompt-card">
    <header><i data-icon="chatnight"></i><div><span class="pid">PROMPT ${m.n}.${i + 1}${p.etape ? ' · ' + esc(p.etape) : ''}</span><h4>${md(p.t)}</h4></div></header>
    <div class="pbody">
      <dl class="prompt-meta"><div><dt>Objectif</dt><dd>${md(p.objectif)}</dd></div><div><dt>Outil</dt><dd>${md(p.outil || 'Assistant conversationnel (ChatGPT, Claude, Gemini, Copilot…)')}</dd></div><div><dt>Quand</dt><dd>${md(p.quand)}</dd></div></dl>
<pre class="prompt-text">${txt}</pre>
      <div class="ptail">
      <div class="pcols">
        <div><h4 class="label">Variables à personnaliser</h4><ul>${vars.map((v) => `<li><strong>${esc(v)}</strong>${p.variables && p.variables[v.slice(1, -1)] ? ' : ' + md(p.variables[v.slice(1, -1)]) : ''}</li>`).join('')}</ul></div>
        <div class="box"><h4 class="label">Résultat attendu <span class="tag fictif">Fictif</span></h4>${md(p.resultat)}</div>
      </div>
      <div class="pcols">
        <div><h4 class="label">Pour améliorer</h4>${li(p.ameliorer)}</div>
        <div><h4 class="label">À vérifier</h4>${li(p.verifier)}</div>
      </div>
      </div>
    </div>
  </article>`;
  }).join('');
  return `
<section class="page multi" id="m${m.n}-prompts" data-bm="Prompts IA prêts à copier">
  ${header(m, 'Prompts IA')}
  <h1 class="title m">${(m.prompts || []).length} prompts <span class="swoosh">prêts à copier</span></h1>
  <p class="small">Remplace les passages <span class="var-demo">[EN JAUNE]</span> par tes informations. Ces prompts fonctionnent avec la plupart des assistants conversationnels. Relis toujours le résultat : l'IA peut se tromper avec assurance, et tu restes responsable de ce que tu publies ou vends.</p>
  ${cards}
</section>`;
}

function design(m) {
  if (!m.design || !m.design.length) return '';
  const cards = m.design.map((d) => `
  <div class="card design-card">
    <h3 class="sub" style="margin-top:0">${md(d.t)}</h3>
    <table class="compact spec"><tbody>
      ${[['Logiciel', d.logiciel], ['Dimensions', d.dimensions], ['Format d\'export', d.format], ['Couleurs', d.couleurs], ['Typographies', d.polices], ['Composition', d.composition], ['Textes et appel à l\'action', d.textes], ['Réglages d\'export', d.export], ['Erreurs à éviter', d.erreurs]].filter(([, v]) => v).map(([k, v]) => `<tr><td style="width:27%"><strong>${k}</strong></td><td>${md(v)}</td></tr>`).join('')}
    </tbody></table>
    ${d.etapes ? `<h4 class="label" style="margin-top:2mm">Reproduire, pas à pas</h4><ol class="small" style="margin:0">${d.etapes.map((x) => `<li>${md(x)}</li>`).join('')}</ol>` : ''}
  </div>`).join('');
  return `
<section class="page multi" id="m${m.n}-design" data-bm="Design et identité visuelle">
  ${header(m, 'Design')}
  <h1 class="title m">Les visuels <span class="swoosh">à produire</span></h1>
  <p class="small">Chaque fiche donne les réglages exacts pour reproduire le visuel. Les codes couleur sont des propositions : remplace-les par ceux de ta marque, en gardant un contraste suffisant entre texte et fond.</p>
  ${cards}
</section>`;
}

function marketing(m) {
  const k = m.marketing; if (!k) return '';
  const msg = (t, s) => s ? `<h3 class="sub">${t}</h3><pre class="prompt-text msg">${esc(s.trim()).replace(/\[([^\]]+)\]/g, '<span class="var">[$1]</span>')}</pre>` : '';
  return `
<section class="page multi" id="m${m.n}-marketing" data-bm="Marketing et textes prêts à adapter">
  ${header(m, 'Marketing')}
  <h1 class="title m">Trouver tes <span class="swoosh">clients</span></h1>
  ${callout('attention', k.regles || "respecte les règles de ton pays sur la prospection (consentement pour les courriels commerciaux, droit de se désinscrire, identification de l'expéditeur) et les règles publicitaires des plateformes. N'invente jamais d'avis, de résultats ou d'urgence.")}
  <div class="cols2">
    <div class="card"><h4 class="label">Phrases d'accroche</h4>${li(k.accroches, 'small')}</div>
    <div class="card"><h4 class="label">Appels à l'action</h4>${li(k.cta, 'small')}${k.slogans ? `<h4 class="label" style="margin-top:2mm">Slogans</h4>${li(k.slogans, 'small')}` : ''}</div>
  </div>
  <div class="cols2">
    <div class="card"><h4 class="label">Sans publicité (organique)</h4>${li(k.organique, 'small')}</div>
    <div class="card"><h4 class="label">Avec un petit budget publicitaire</h4>${li(k.payant, 'small')}</div>
  </div>
  ${k.script ? `<h3 class="sub">Script vidéo courte · ${esc(k.script.format)}</h3><table class="framed compact flow"><thead><tr><th style="width:16%">Temps</th><th style="width:38%">À l'image</th><th>Texte dit ou affiché</th></tr></thead><tbody>${rows(k.script.lignes).map(([t, v, a]) => `<tr><td><strong>${esc(t)}</strong></td><td>${md(v)}</td><td>${md(a)}</td></tr>`).join('')}</tbody></table>` : ''}
  ${msg('Message de prospection', k.prospection)}
  ${msg('Message de relance', k.relance)}
  ${k.objections ? `<h3 class="sub">Répondre aux objections</h3><table class="framed compact flow"><tbody>${rows(k.objections).map(([o, r]) => `<tr><td style="width:34%"><strong>« ${md(o)} »</strong></td><td>${md(r)}</td></tr>`).join('')}</tbody></table>` : ''}
  ${k.calendrier ? `<h3 class="sub">Calendrier de publication type (une semaine)</h3><table class="framed compact flow"><tbody>${rows(k.calendrier).map(([j, a]) => `<tr><td style="width:18%"><strong>${esc(j)}</strong></td><td>${md(a)}</td></tr>`).join('')}</tbody></table>` : ''}
</section>`;
}

function automatisation(m) {
  if (!m.automatisations || !m.automatisations.length) return '';
  const cards = m.automatisations.map((a) => `
  <div class="card keep auto-card">
    <h3 class="sub" style="margin-top:0">${md(a.t)}</h3>
    <div class="autoflow"><span class="trig">${md(a.declencheur)}</span>${a.actions.map((x) => `<i data-icon="arrow" class="farrow"></i><span>${md(x)}</span>`).join('')}</div>
    <table class="compact spec"><tbody>
      ${[['Logiciel', a.outil], ['Comptes à connecter', a.comptes], ['Paramètres et conditions', a.parametres], ['Tester', a.test], ['En cas d\'erreur', a.erreurs], ['Désactiver', a.desactiver], ['Limites', a.limites], ['Validation humaine', a.humain]].filter(([, v]) => v).map(([k2, v]) => `<tr><td style="width:27%"><strong>${k2}</strong></td><td>${md(v)}</td></tr>`).join('')}
    </tbody></table>
  </div>`).join('');
  return `
<section class="page multi" id="m${m.n}-auto" data-bm="Automatisation">
  ${header(m, 'Automatisation')}
  <h1 class="title m">Automatiser <span class="swoosh">sans perdre le contrôle</span></h1>
  <p class="small">Une automatisation exécute une suite d'actions quand un déclencheur se produit. Commence par la version la plus simple, teste-la avec des données fictives, et garde une validation humaine pour tout ce qui engage ton argent ou ta relation client. Les procédures détaillées de Make, Zapier et n8n sont dans le tutoriel T6.</p>
  ${cards}
</section>`;
}

function exercices(m) {
  if (!m.exercices) return '';
  return `
<section class="page multi" id="m${m.n}-exercices" data-bm="Exercices corrigés">
  ${header(m, 'Exercices')}
  <h1 class="title m">À toi de <span class="swoosh">jouer</span></h1>
  ${m.exercices.map((x, i) => `
  <div class="card exo" style="margin-bottom:3.4mm">
    <h3 class="sub" style="margin-top:0"><i data-icon="pencil" class="tiny"></i> Exercice ${m.n}-${String.fromCharCode(65 + i)} · ${md(x.t)}</h3>
    <p class="small"><strong>Objectif :</strong> ${md(x.objectif)}<br><strong>Consigne :</strong> ${md(x.consigne)}<br><strong>Résultat attendu :</strong> ${md(x.attendu)}</p>
    ${callout('exemple', x.correction, 'Correction commentée')}
  </div>`).join('')}
</section>`;
}

function lancement(m) {
  const p = m.plans || {};
  const t2 = (lignes, a, b) => `<table class="framed compact"><thead><tr><th style="width:20%">${a}</th><th>${b}</th></tr></thead><tbody>${rows(lignes).map(([x, y]) => `<tr><td><strong>${md(x)}</strong></td><td>${md(y)}</td></tr>`).join('')}</tbody></table>`;
  return `
<section class="page multi" id="m${m.n}-plans" data-bm="Checklist et plans d'action">
  ${header(m, "Passer à l'action")}
  <h1 class="title m">Checklist et <span class="swoosh">plans d'action</span></h1>
  ${m.retenir_fin ? callout('retenir', m.retenir_fin) : ''}
  <div class="cols2">
    <div><h2 class="plain">Checklist de lancement</h2>${li(m.checklist, 'check small')}</div>
    <div><h2 class="plain">Les 24 premières heures</h2>${t2(p.h24, 'Bloc', 'Action')}</div>
  </div>
  <h3 class="sub">Les 7 premiers jours</h3>${t2(p.j7, 'Jour', 'Objectif du jour')}
  <h3 class="sub">Jours 8 à 30</h3>${t2(p.j30, 'Période', 'Priorités')}
  <h3 class="sub">Jours 31 à 60</h3>${t2(p.j60, 'Période', 'Priorités')}
  <h3 class="sub">Jours 61 à 90</h3>${t2(p.j90, 'Période', 'Priorités')}
</section>`;
}

export function renderMethode(m, extras = {}) {
  return [opener(m), fonctionnement(m), extras.apresFonctionnement || '', parcours(m), etapes(m), prompts(m), design(m), renderFinances(m), marketing(m), automatisation(m), exercices(m), lancement(m)].join('\n');
}

// Statistiques pour le registre de progression
export function stats(m) {
  return { n: m.n, titre: m.titre, etapes: (m.etapes || []).length, prompts: (m.prompts || []).length, exercices: (m.exercices || []).length, automatisations: (m.automatisations || []).length, design: (m.design || []).length };
}
