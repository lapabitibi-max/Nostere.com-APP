# Phase 1 — Analyse des références graphiques

Date : 29 novembre 2026. Références reçues : 3 images (copies dans `assets/references/`). Ancienne version de 417 pages : **pas encore reçue** (la phase 2, l'audit, attend ce document).

## Réf. 1 — Planche « Référence graphique — guide complet »

Planche de style sur fond **nuit** (bleu marine, néon cyan), personnage détendu au bureau la nuit, ville illuminée.

| Élément | Constat |
|---|---|
| Palette annoncée | `#0B1E2D` fond principal · `#0F4C5C` secondaire / encadrés · `#29D7E3` accent principal (titres) · `#FFF4E8` fond clair / textes · `#FFD43B` accent / mise en valeur · `#2E7D32` élément naturel |
| Typographie annoncée | Titres : Bold / Impact / Montserrat ExtraBold · Sous-titres : Montserrat SemiBold · Texte : Montserrat / Poppins · Mise en valeur : Brush / script moderne |
| Icônes | panier, boîte, groupe, graphique, engrenage, ordinateur, pièce « $ » : contour noir, aplats colorés |
| Éléments graphiques | surlignage au pinceau jaune, flèches directionnelles, encadrés arrondis, lueur néon subtile, lignes et séparateurs |
| Style général | BD moderne, ambiance dynamique, couleurs contrastées, mise en page aérée, titres percutants, cohérence sur toutes les pages |
| Ambiance | ville de nuit, lampe de bureau, plante verte, pile de livres. Mots-clés : moderne, productive, inspirante, accessible |

## Réf. 2 et 3 — Pages intérieures « Avant de commencer » (p. 2) et « Comment utiliser ce guide » (p. 3)

Pages en ambiance **jour** : fond crème, titres presque noirs, accents verts.

Couleurs mesurées par échantillonnage des pixels (`scripts/` : valeurs reprises dans la charte) :

| Rôle | Valeur mesurée | Valeur retenue |
|---|---|---|
| Fond de page | ≈ `#FDF8F4` | `#FDF8F3` |
| Titres | ≈ `#081B14` | `#0B1D15` |
| Surtitre « 01 / DÉMARRER » | ≈ `#16482A` | `#17452A` |
| Soulignement pinceau | ≈ `#3F9438` | `#3E9440` |
| Filet vertical du chapeau | ≈ `#3D7C47` | `#2E7D32` |
| Pastille de sous-titre | ≈ `#E1E5CA` | `#E1E6CC` |
| Encadré « À retenir » | ≈ `#F6F2D5` | `#F4F0D3` |
| Cartes | ≈ `#FFFDF9`, bordure ≈ `#E4DED8` | `#FFFDFA` / `#E4DDD3` |
| Pied de page | texte ≈ `#545454`, filet ≈ `#D8D7D5` | `#5B5F59` / `#CFC7BB` |

Structure observée : surtitre numéroté → titre très gras avec un mot souligné au pinceau (et parfois trois traits « dessinés ») → sous-titre en pastille sauge → chapeau avec filet vert → grande illustration en vignette fondue dans le fond → cartes arrondies à icônes → encadré « À retenir » avec ampoule → pied de page « INTERNET MONEY. / ÉDITION 2027 » + numéro.

## Le personnage

Jeune homme, peau hâlée, cheveux bruns ondulés, **casquette beige à l'envers**, **écouteur blanc**, **chandail à capuchon gris** à cordons blancs ; souvent yeux fermés et sourire serein, mains derrière la tête ; ordinateur portable gris marqué d'un « $ » lumineux, tasse marquée « $ », livres, lampe noire, plante.

## Écarts et décisions

1. **Deux palettes différentes.** La réf. 1 (nuit) et les réf. 2–3 (jour) ne sont pas compatibles sur une même page. Décision proposée et appliquée au pilote : **intérieur en « jour »** (lisibilité sur téléphone et à l'impression, fidèle aux pages 2–3 et à la demande « fond crème, vert forêt, vert sauge, jaune doux »), **couverture et intercalaires de partie en « nuit »** (fidèle à la réf. 1). → À valider par l'auteur.
2. **Texte intégré aux images** dans les réf. 2–3 (pages entièrement générées). Le cahier des charges demande du texte composé et sélectionnable : toutes les pages sont recomposées en HTML/CSS, seules les illustrations sont des images, sans aucun texte.
3. **Typographie.** Les titres des réf. 2–3 ressemblent à une géométrique très grasse ; la réf. 1 nomme Montserrat ExtraBold. Montserrat (800) est retenue pour tout le livre, Kaushan Script pour la mise en valeur au pinceau (couverture, titres de partie). Les deux sont sous licence SIL OFL et incorporées au PDF.
4. **Format.** Proportion des pages de référence ≈ 1:1,38 → format retenu **180 × 249 mm**.

## Ce qui reste à recevoir

- L'ancienne version de 417 pages (phase 2) — à déposer dans la conversation ou dans `ebook/source/`.
- Le nom d'auteur ou d'éditeur pour les mentions légales.
- Toute autre page de référence que tu voudrais imposer (couverture finale, page de méthode, page tableau…).
