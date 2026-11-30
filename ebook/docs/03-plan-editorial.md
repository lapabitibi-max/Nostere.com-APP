# Phase 4 — Plan éditorial

Le plan détaillé (parties, chapitres, nombre d'étapes prévu par méthode) est dans **`src/plan.json`** : c'est la source unique qui génère le sommaire et les signets du PDF. Ce document explique les règles qui l'accompagnent.

## Structure du livre

| Partie | Contenu | Chapitres |
|---|---|---|
| 0 — Démarrer | avant de commencer, mode d'emploi, questionnaire, 4 modèles, comparatif des 50 méthodes, bases de l'entrepreneuriat, finances, sécurité et arnaques | 8 |
| A — Guide administratif international | statuts, puis fiches par pays ou groupe de pays, et méthode pour les autres territoires | 15 |
| I à V — Les 50 méthodes | produits numériques (10), services (15), audience (10), e-commerce et technologie (10), missions (5) | 50 |
| VI — Tutoriels de référence | site Internet de A à Z, Shopify, Canva, assistants IA, paiements, automatisation, outils Google, vidéo, infolettres, CMS | 10 |
| Ressources | modèles, checklists, répertoires (administrations, logiciels), droits d'auteur et licences, dictionnaire, bibliographie, conclusion | 8 |

La liste des 50 méthodes reprend exactement celle du cahier des charges. Elle sera comparée à l'ancienne version de 417 pages dès réception ; aucune méthode originale ne sera supprimée sans ton accord.

## Gabarit d'une méthode

Chaque méthode suit le parcours ci-dessous (testé sur la méthode 01 dans le pilote). Les blocs qui ne s'appliquent pas sont retirés, pas remplis artificiellement.

| # | Bloc | Pages (estimation) |
|---|---|---|
| 1 | Fiche d'identité : difficulté, temps, budget, 1re vente, profil, compétences | 1 |
| 2 | Avantages, limites, risques, coûts récurrents | 1 |
| 3 | Comment ça marche : schéma du modèle économique + exemple concret | 1 |
| 4 | Outils et plateformes : comparatif vérifié et daté, logos | 1–2 |
| 5 | Maquette annotée (page de vente, boutique, miniature, profil…) | 1–2 |
| 6 | Parcours en N étapes (vue d'ensemble) | 1 |
| 7 | Étapes approfondies (20 à 60) | 1 par étape (½ pour les plus simples) |
| 8 | Prompts IA (10 minimum) | 1 par prompt |
| 9 | Scénarios financiers (défavorable, intermédiaire, favorable) + calculs clés + tableau à remplir | 2 |
| 10 | Marketing : accroches, scripts, messages de prospection, calendrier | 3–4 |
| 11 | Automatisation : schéma, déclencheur, actions, tests, limites | 2 |
| 12 | Exercices corrigés | 1–2 |
| 13 | Checklist de lancement + plans 24 h, 7, 30, 60 et 90 jours | 3 |

Adaptations prévues : les **missions rémunérées** (46–50) remplacent la création d'entreprise et de boutique par l'admissibilité, la candidature, les tests d'entrée, la fiscalité du revenu et la détection des fausses offres ; les **services** ajoutent devis, contrat, portfolio et prospection ; l'**e-commerce** ajoute fournisseurs, échantillons, conformité des produits, livraison, retours et douanes ; le **dropshipping** (37) suit le niveau de détail de la section 12 du cahier des charges (60 étapes prévues).

## Objectifs chiffrés

- Étapes approfondies prévues : **1 361** (minimum exigé : 1 000 ; détail par méthode dans `plan.json`).
- Prompts : **10 minimum par méthode, soit 500 minimum**, tous distincts (contrôle de similarité prévu en phase 12).
- Chaque information factuelle porte un code de fiabilité ; chaque fait vérifié porte sa source et sa date.

## Volume estimé — décision à prendre

En appliquant la densité validée par le pilote (une étape par page, un prompt par page), on arrive à environ **50 pages par méthode**, soit **2 500 pages pour les 50 méthodes**, plus environ **500 pages** pour les parties 0, A, VI et Ressources. C'est nettement au-dessus de l'estimation de 600 à 900 pages du cahier des charges. Trois options, combinables :

1. **Plusieurs volumes** (recommandé) : 5 ou 6 PDF de 400 à 600 pages, plus un PDF unique assemblé. Un PDF de plus de 2 000 pages s'ouvre mal sur téléphone.
2. **Densifier sans surcharger** : deux étapes simples par page, deux prompts par page. Environ 1 800 pages au total.
3. **Cahier pratique séparé** : les 500 prompts, les modèles et les checklists dans un cahier dédié (PDF et formats modifiables), avec renvoi depuis chaque méthode. Le livre principal passe à environ 1 400 pages.

## Ordre de production proposé

1. Volume 1 : partie 0 complète + guide administratif pour Canada, Québec, France, Belgique, Suisse.
2. Volume 2 : partie I (méthodes 01–10).
3. Volume 3 : partie II (11–25).
4. Volume 4 : partie III (26–35).
5. Volume 5 : parties IV et V (36–50).
6. Volume 6 : tutoriels de référence, ressources, autres pays.

Chaque volume passe par les phases 6 à 15 (recherche, rédaction, prompts, illustrations, mise en page, doublons, contrôle technique, contrôle visuel page par page, corrections) avant le suivant.
