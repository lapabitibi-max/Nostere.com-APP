# INTERNET MONEY — Gagner de l'argent en ligne : le guide ultime 2027

Sources et chaîne de production de l'ebook. Ce dossier est indépendant de l'application mobile du dépôt.

## Livrables actuels (version pilote)

| Fichier | Contenu |
|---|---|
| `dist/internet-money-2027-pilote.pdf` | 33 pages types : couverture, mentions, sommaire complet, chapitres 01–03, sécurité, fiche Canada, intercalaire Partie I, méthode 01 (fiche, schéma, plateformes, maquette, étapes 1–4, prompts, finances, exercices, checklist), extrait du dictionnaire |
| `dist/internet-money-2027-charte-graphique.pdf` | Charte graphique v1.0 (8 pages) |
| `docs/` | Analyse des références, charte, plan éditorial, registre de progression, registre des sources et des droits, protocole qualité |

**Ce n'est pas l'ouvrage complet.** L'état réel d'avancement est tenu dans `docs/04-registre-progression.md`.

## Construire

```bash
cd ebook
npm install                         # Paged.js, polices Montserrat et Kaushan Script, Simple Icons
python3 -I scripts/prepare_illustrations.py   # seulement après ajout d'illustrations dans assets/illustrations/raw/
node scripts/build.mjs              # tous les livrables du manifeste
node scripts/build.mjs pilote       # un seul livrable
```

Prérequis : Node 20+, Python 3 avec `pypdf` et `Pillow`, Chromium avec Playwright, `pdftoppm` (poppler). Chaque construction produit le PDF, des aperçus PNG (`dist/apercus/`, non versionnés) et un rapport de contrôle (débordements, ressources manquantes, erreurs).

## Organisation

```
src/plan.json        plan éditorial complet : génère le sommaire et les signets
src/manifest.json    livrables et ordre des fragments
src/pilote/*.html    pages (une <section class="page"> = une page)
src/charte/          document de charte graphique
src/styles/book.css  charte appliquée : couleurs, typographie, composants, format de page
scripts/build.mjs    assemblage, typographie française, pagination Paged.js, export PDF, signets, contrôles
scripts/icons.mjs    icônes vectorielles (<i data-icon="bulb"></i>)
assets/illustrations illustrations prêtes pour la mise en page (raw/ = originaux, non versionnés)
assets/references    références graphiques de l'auteur
```

Composants utilisables dans les pages : voir `docs/02-charte-graphique.md` et les fragments du pilote. Un logo s'insère avec `<b data-logo="gumroad"></b>` (Simple Icons), une icône dans un schéma SVG avec `<use-icon name="file" x="10" y="20" s="40"/>`.

## Décisions à valider par l'auteur

1. Intérieur « jour » (crème et vert) et couverture et intercalaires « nuit » (bleu et cyan).
2. Option de volume (plusieurs volumes, densification, cahier pratique séparé) : voir `docs/03-plan-editorial.md`.
3. Nom d'auteur ou d'éditeur pour les mentions légales.
4. Envoi de l'ancienne version de 417 pages pour l'audit (phase 2).
