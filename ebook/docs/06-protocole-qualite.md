# Protocole de contrôle qualité

## À chaque construction (automatique, `scripts/build.mjs`)

- Section qui déborde sur la page suivante (une section = une page, sauf classe `multi`).
- Élément qui dépasse la zone de texte horizontalement.
- Ressource introuvable (image, police, feuille de style) et erreurs du navigateur.
- Typographie française : espaces insécables, apostrophes, milliers, unités.
- Signets générés depuis `plan.json` et les numéros de page réels ; numéros du sommaire calculés.

## Avant de livrer un volume (manuel, page par page)

1. Planches contact de toutes les pages (`scripts/contact_sheet.py`), puis gros plan sur chaque page dense.
2. Liste de contrôle visuel : fidélité à la charte, personnage cohérent, illustrations sans texte ni logo de marque, logos nets et proportionnés, marges, alignements, contrastes, pied de page et numéro, aucun texte coupé ou superposé.
3. `pdffonts` : seules les polices de la charte, toutes incorporées (aucune police de substitution).
4. Signets, liens internes et externes cliquables.
5. Contenu : chaque fait chiffré porte une source datée ou un code (hypothèse, estimation, exemple fictif) ; aucune promesse de revenu ; calculs refaits indépendamment.
6. Comptage : étapes, prompts, exercices par méthode, comparés aux objectifs de `plan.json`.
7. Doublons : paragraphes, prompts et exercices comparés entre méthodes (phase 12).
8. Ouverture testée dans au moins deux lecteurs PDF (dont Apple Books) et sur téléphone.

Une page qui ne passe pas un contrôle est corrigée ou reconstruite avant livraison ; le registre de progression indique ce qui a été réellement contrôlé.
