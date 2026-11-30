// Construction du livre : assemble les fragments HTML, applique la typographie
// française, pagine avec Paged.js dans Chromium, exporte le PDF (texte
// sélectionnable, signets, liens), puis produit des aperçus PNG pour le
// contrôle visuel page par page.
//
//   node scripts/build.mjs            -> tous les livrables du manifeste
//   node scripts/build.mjs pilote     -> un seul livrable
//
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { extname } from 'node:path';
import { createRequire } from 'node:module';
import { svgIcon } from './icons.mjs';
import * as simpleIcons from 'simple-icons';
import { loadYaml } from './yamlfr.mjs';
import { renderMethode, stats as methodStats } from './methode.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch {
  const globalRoot = execFileSync('npm', ['root', '-g']).toString().trim();
  ({ chromium } = require(join(globalRoot, 'playwright')));
}

const manifest = JSON.parse(readFileSync(join(ROOT, 'src/manifest.json'), 'utf8'));
const only = process.argv[2];

// ---------- Typographie française (nœuds texte uniquement) ----------
const NBSP = ' ', NNBSP = ' ';
function frenchText(t) {
  return t
    .replace(/'/g, '’')
    .replace(/ :(?=\s|$|<)/g, NBSP + ':')
    .replace(/ ([;!?])/g, NNBSP + '$1')
    .replace(/« /g, '«' + NBSP).replace(/ »/g, NBSP + '»')
    .replace(/(\d) (?=\d{3}(?!\d))/g, '$1' + NNBSP)
    .replace(/(\d) (?=(%|\$|€|USD|CAD|EUR|h\b|min\b|mm\b|ventes?\b|pages?\b|jours?\b|mois\b|ans?\b))/g, '$1' + NBSP)
    .replace(/ — /g, NBSP + '— ')
    .replace(/\b(n°|p\.|Étape|étape|Méthode|méthode|chapitre|Chapitre|Partie|partie|Q) (\d)/g, '$1' + NBSP + '$2');
}
// La flèche → n'existe pas dans Montserrat : on la dessine en SVG pour éviter une police de secours.
const ARROW = '<svg class="arr" viewBox="0 0 16 10" role="img" aria-label="vers"><path d="M1 5h12M9 1.2 12.8 5 9 8.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function frenchHtml(html) {
  const parts = html.split(/(<[^>]+>)/);
  let skip = 0, raw = 0;
  return parts.map((p) => {
    if (p.startsWith('<')) {
      if (/^<(pre|style|script|code)\b/i.test(p)) skip++;
      else if (/^<\/(pre|style|script|code)>/i.test(p)) skip = Math.max(0, skip - 1);
      if (/^<(style|script)\b/i.test(p)) raw++;
      else if (/^<\/(style|script)>/i.test(p)) raw = Math.max(0, raw - 1);
      return p;
    }
    if (raw) return p;
    return (skip ? p : frenchText(p)).replace(/→/g, ARROW);
  }).join('');
}

// ---------- Composants remplacés à la construction ----------
function expand(html) {
  html = html.replace(/<i data-icon="([a-z]+)"(?: class="([^"]*)")?><\/i>/g, (_, n, c) => svgIcon(n, c ? `ico ${c}` : 'ico'));
  // Icône à l'intérieur d'un schéma SVG : <use-icon name="file" x="10" y="20" s="40"/>
  html = html.replace(/<use-icon name="([a-z]+)" x="([\d.]+)" y="([\d.]+)" s="([\d.]+)"\/>/g,
    (_, n, x, y, s) => svgIcon(n, 'ico').replace('<svg class="ico" viewBox', `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox`));
  html = html.replace(/<b data-logo="([a-z0-9]+)"><\/b>/g, (_, slug) => {
    const key = 'si' + slug.charAt(0).toUpperCase() + slug.slice(1);
    const ic = simpleIcons[key];
    if (!ic) throw new Error(`Logo introuvable dans Simple Icons : ${slug}`);
    return `<svg viewBox="0 0 24 24" role="img" aria-label="${ic.title}" xmlns="http://www.w3.org/2000/svg"><path fill="#${ic.hex}" d="${ic.path}"/></svg>`;
  });
  return html;
}

// ---------- Sommaire généré depuis src/plan.json ----------
function tocHtml(present = new Set()) {
  const plan = JSON.parse(readFileSync(join(ROOT, 'src/plan.json'), 'utf8'));
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return plan.parties.map((p) => {
    const head = p.code === '0' || p.code === 'R' || p.code === 'A'
      ? esc(p.titre) : `Partie ${p.code} — ${esc(p.titre)}`;
    const items = p.chapitres.map((c) => {
      const t = esc(c.t);
      if (c.id && present.has(c.id)) return `<li><span class="n">${c.n}</span><a class="t" href="#${c.id}">${t}</a><a class="p pg" href="#${c.id}"></a></li>`;
      return `<li class="todo"><span class="n">${c.n}</span><span class="t">${t}</span><span class="p">—</span></li>`;
    }).join('');
    return `<div class="part">${head}</div><ol>${items}</ol>`;
  }).join('\n');
}

const methodStatsAll = [];
function loadFragment(f) {
  if (f.endsWith('.yaml')) {
    const m = loadYaml(readFileSync(join(ROOT, 'src', f), 'utf8'));
    methodStatsAll.push(methodStats(m));
    const extra = (m.extras_html || []).map((x) => readFileSync(join(ROOT, 'src', x), 'utf8')).join('\n');
    return renderMethode(m, { apresFonctionnement: extra });
  }
  return readFileSync(join(ROOT, 'src', f), 'utf8');
}

function assemble(book, tight = [], flow = []) {
  methodStatsAll.length = 0;
  let body = book.fragments.map(loadFragment).join('\n');
  for (const id of tight) body = body.replace(new RegExp(`(<section[^>]*\\bid="${id}")`), '$1 data-tight="1"');
  // Section suivante enchaînée sur la même page (pas de saut de page) quand la précédente finit presque vide
  for (const id of flow) {
    const at = body.indexOf(`id="${id}"`);
    if (at < 0) continue;
    const nx = body.indexOf('<section', at);
    if (nx < 0) continue;
    const tag = body.slice(nx, body.indexOf('>', nx));
    if (!/^<section class="page[ "]/.test(tag) || /id="m\d\d"/.test(tag)) continue;
    body = body.slice(0, nx) + '<section data-flow="1"' + body.slice(nx + '<section'.length);
  }
  const present = new Set([...body.matchAll(/id="([^"]+)"/g)].map((x) => x[1]));
  body = body.replace('<div data-toc></div>', `<div class="toc toc-cols">${tocHtml(present)}</div>`);
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>${book.title}</title>
<meta name="author" content="${manifest.author}">
<link rel="stylesheet" href="../src/styles/book.css">
<script>
  window.PagedConfig = { auto: true, after: (flow) => { window.__pages = flow.total; window.__pagedDone = true; } };
</script>
<script src="../node_modules/pagedjs/dist/paged.polyfill.js"></script>
</head>
<body>
${frenchHtml(expand(body))}
</body>
</html>`;
}

async function render(name, book) {
  const buildDir = join(ROOT, 'build');
  const distDir = join(ROOT, 'dist');
  mkdirSync(buildDir, { recursive: true });
  mkdirSync(distDir, { recursive: true });
  const htmlPath = join(buildDir, `${name}.html`);
  writeFileSync(htmlPath, assemble(book));

  // Paged.js charge les feuilles de style par fetch() : il faut un serveur HTTP local.
  const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
  const server = createServer((req, res) => {
    const p = join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!p.startsWith(ROOT) || !existsSync(p)) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': types[extname(p)] || 'application/octet-stream' });
    res.end(readFileSync(p));
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;

  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('requestfailed', (r) => errors.push(`Ressource introuvable : ${r.url()}`));
  const paginate = async () => {
    await page.goto(`${base}/build/${name}.html`, { waitUntil: 'load' });
    try {
      await page.waitForFunction(() => window.__pagedDone === true, null, { timeout: 600000 });
    } catch (e) {
      console.error('Paged.js n\'a pas terminé. Erreurs :\n - ' + errors.join('\n - '));
      throw e;
    }
    await page.evaluate(() => document.fonts.ready);
  };
  // Dernières pages de sections presque vides (moins de 30 % de la zone de texte)
  const sparseEnds = () => page.evaluate(() => {
    const out = [];
    document.querySelectorAll('.pagedjs_page').forEach((pg) => {
      const area = pg.querySelector('.pagedjs_page_content');
      const sec = area && area.querySelector('section[data-split-from]:not([data-split-to])');
      if (!sec) return;
      const box = area.getBoundingClientRect();
      let bottom = box.top;
      area.querySelectorAll('section > *').forEach((el) => { const r = el.getBoundingClientRect(); if (r.height) bottom = Math.max(bottom, r.bottom); });
      const fill = (bottom - box.top) / box.height;
      if (fill < 0.3) {
        const first = document.querySelector(`section[data-ref="${sec.dataset.ref}"][id]`);
        if (first) out.push({ id: first.id, page: Number(pg.dataset.pageNumber), fill: Math.round(fill * 100) });
      }
    });
    return out;
  });
  await paginate();
  const sparse = await sparseEnds();
  if (sparse.length) {
    console.log(`↻ Resserrement de ${sparse.length} section(s) dont la dernière page est presque vide : ${sparse.map((x) => `#${x.id} (p.${x.page}, ${x.fill} %)`).join(', ')}`);
    writeFileSync(htmlPath, assemble(book, sparse.map((x) => x.id)));
    await paginate();
    const left = await sparseEnds();
    if (left.length) {
      console.log(`↻ Enchaînement de la section suivante après : ${left.map((x) => `#${x.id} (p.${x.page}, ${x.fill} %)`).join(', ')}`);
      writeFileSync(htmlPath, assemble(book, sparse.map((x) => x.id), left.map((x) => x.id)));
      await paginate();
      const still = await sparseEnds();
      if (still.length) console.log(`  encore presque vides : ${still.map((x) => `#${x.id} (p.${x.page}, ${x.fill} %)`).join(', ')}`);
    }
  }

  // Contrôles automatiques : débordements et éléments coupés hors de la zone de page
  const issues = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('.pagedjs_page').forEach((pg, i) => {
      const area = pg.querySelector('.pagedjs_page_content');
      if (!area) return;
      const box = area.getBoundingClientRect();
      area.querySelectorAll('img, svg, table, .card, .callout, .prompt-card, .step-meta, figure').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width === 0) return;
        if (r.right > box.right + 6 || r.left < box.left - 6) {
          if (!el.closest('.full')) out.push(`p.${i + 1} : débordement horizontal (${el.className?.baseVal ?? el.className})`);
        }
      });
      if (area.scrollHeight > area.clientHeight + 4 && !pg.querySelector('.full')) out.push(`p.${i + 1} : contenu plus haut que la zone de texte`);
      // Titre orphelin : un titre qui est le dernier élément visible de la page
      const blocks = [...area.querySelectorAll('h1, h2, h3, h4, p, li, td, pre, img, dl')].filter((el) => el.getBoundingClientRect().height > 0);
      const maxBottom = Math.max(...blocks.map((el) => el.getBoundingClientRect().bottom), 0);
      area.querySelectorAll('h2, h3, h4.label').forEach((h) => {
        const r = h.getBoundingClientRect();
        if (r.height && r.bottom >= maxBottom - 1 && !h.closest('.full')) out.push(`p.${i + 1} : titre orphelin en bas de page « ${h.innerText.trim().slice(0, 50)} »`);
      });
      // Une section prévue pour une page qui se poursuit sur la suivante = débordement
      const split = area.querySelector('section[data-split-to]');
      if (split && !split.classList.contains('multi')) out.push(`p.${i + 1} : la section #${split.id || '?'} déborde sur la page suivante`);
    });
    return out;
  });
  const pages = await page.evaluate(() => window.__pages);

  // Signets : parties > chapitres > pages, d'après plan.json et les numéros de page réels
  const secs = await page.evaluate(() => [...document.querySelectorAll('section[id]')]
    .filter((s) => !s.hasAttribute('data-split-from'))
    .map((s) => {
      const pg = s.closest('.pagedjs_page');
      const h = s.querySelector('h1');
      const title = s.dataset.bm || (h ? h.innerText.replace(/\s+/g, ' ').trim() : '');
      return { id: s.id, page: Number(pg?.dataset.pageNumber || 1), title };
    }));
  const plan = JSON.parse(readFileSync(join(ROOT, 'src/plan.json'), 'utf8'));
  const chapterOf = {}; const partOf = {};
  for (const p of plan.parties) {
    const head = ['0', 'R', 'A'].includes(p.code) ? p.titre : `Partie ${p.code} — ${p.titre}`;
    if (p.id) partOf[p.id] = head;
    for (const c of p.chapitres) if (c.id) chapterOf[c.id] = { head, label: `${c.n} · ${c.t}` };
  }
  const outline = []; let part = null; let chap = null;
  for (const s of secs) {
    if (['couverture', 'titre'].includes(s.id)) { if (s.id === 'couverture') outline.push({ title: 'Couverture', page: s.page, level: 0 }); continue; }
    if (['mentions', 'sommaire'].includes(s.id)) { outline.push({ title: s.title, page: s.page, level: 0 }); part = null; chap = null; continue; }
    if (partOf[s.id]) { if (part !== partOf[s.id]) { outline.push({ title: partOf[s.id], page: s.page, level: 0 }); part = partOf[s.id]; } chap = null; continue; }
    if (chapterOf[s.id]) {
      const c = chapterOf[s.id];
      if (part !== c.head) { outline.push({ title: c.head, page: s.page, level: 0 }); part = c.head; }
      outline.push({ title: c.label, page: s.page, level: 1 }); chap = s.id;
      continue;
    }
    if (chap && s.title) outline.push({ title: s.title, page: s.page, level: 2 });
  }
  const finalOutline = book.flatOutline ? secs.filter((x) => x.title).map((x) => ({ title: x.title, page: x.page, level: 0 })) : outline;
  writeFileSync(join(buildDir, `${name}.outline.json`), JSON.stringify(finalOutline, null, 1));

  const pdfPath = join(distDir, `${book.output}.pdf`);
  await page.pdf({ path: pdfPath, preferCSSPageSize: true, printBackground: true, outline: false, tagged: true });
  await browser.close();
  server.close();

  // Métadonnées et mode d'ouverture (signets visibles)
  execFileSync('python3', ['-I', join(ROOT, 'scripts/finalize_pdf.py'), pdfPath, book.title, manifest.author, book.subject || '', join(buildDir, `${name}.outline.json`)], { stdio: 'inherit' });
  // Contrôle des polices : tout caractère hors Montserrat / Kaushan Script trahit une police de secours.
  const fonts = execFileSync('pdffonts', [pdfPath]).toString().split('\n').slice(2).map((l) => l.split(/\s+/)[0]).filter(Boolean);
  const stray = [...new Set(fonts.map((f) => f.replace(/^[A-Z]{6}\+/, '')).filter((f) => !/Montserrat|Kaushan/.test(f)))];
  if (stray.length) console.warn(`⚠ Polices de secours détectées : ${stray.join(', ')}`);
  else console.log('✔ Polices : uniquement Montserrat et Kaushan Script (intégrées).');

  // Aperçus PNG (contrôle visuel)
  const prevDir = join(distDir, 'apercus', name);
  if (existsSync(prevDir)) rmSync(prevDir, { recursive: true });
  mkdirSync(prevDir, { recursive: true });
  execFileSync('pdftoppm', ['-r', String(book.previewDpi || 60), '-png', pdfPath, join(prevDir, 'p')]);

  console.log(`\n✔ ${name} : ${pages} pages → ${pdfPath}`);
  console.log(`  aperçus : ${readdirSync(prevDir).length} fichiers dans ${prevDir}`);
  if (errors.length) console.log('  ⚠ erreurs navigateur :\n   - ' + [...new Set(errors)].join('\n   - '));
  if (issues.length) console.log('  ⚠ contrôle de mise en page :\n   - ' + issues.join('\n   - '));
  else console.log('  ✔ aucun débordement détecté');
}

for (const [name, book] of Object.entries(manifest.books)) {
  if (only && only !== name) continue;
  methodStatsAll.length = 0;
  await render(name, book);
  if (methodStatsAll.length) {
    writeFileSync(join(ROOT, 'build', `${name}.stats.json`), JSON.stringify(methodStatsAll, null, 1));
    const t = methodStatsAll.reduce((a, x) => ({ e: a.e + x.etapes, p: a.p + x.prompts }), { e: 0, p: 0 });
    console.log(`  méthodes : ${methodStatsAll.length} · étapes : ${t.e} · prompts : ${t.p}`);
    for (const x of methodStatsAll) if (x.etapes < 20 || x.prompts < 10) console.log(`  ⚠ méthode ${x.n} : ${x.etapes} étapes, ${x.prompts} prompts (minimum 20 et 10)`);
  }
}
