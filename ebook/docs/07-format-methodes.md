# Format des fichiers de méthode (`src/methodes/mNN.yaml`)

Chaque méthode est un fichier YAML rendu en pages par `scripts/methode.mjs`. Texte : `**gras**`, `*italique*`. Les variables de prompt s'écrivent `[EN MAJUSCULES]` et sont surlignées et listées automatiquement.

```yaml
n: "01"                      # numéro à deux chiffres (= id m01 dans plan.json)
partie: I
titre: Vendre des PDF et des ebooks   # le dernier mot reçoit le soulignement pinceau
illus: m01-ebook.jpg         # assets/illustrations/
illus_alt: …
chapeau: …                   # 2-3 lignes
sous_chapeau: …              # optionnel
fiche: {difficulte: 2, difficulte_note, temps, temps_note, budget, budget_note, premier, premier_note}
profil: [3 puces]   competences: [3 puces]
avantages: [4-5]    limites: [4]    risques: [4]
couts: [[poste, explication, ordre de grandeur], …]
retenir: …                   # encadré À retenir de la page bilan
schema: {intro, flux: [[titre, description, icône], …3-4], argent}
exemple: …                   # exemple concret fictif
outils: [{nom, logo (slug Simple Icons, optionnel), url, role, cout}]
extras_html: [fichier.html]  # pages spéciales insérées après « Comment ça marche »
etapes:                      # 20 minimum
  - {phase, t, pourquoi, comment: [actions], outil, resultat, verif,
     exemple?, astuce?, attention?, erreur?, depannage?: [[problème, solution]]}
prompts:                     # 10 minimum
  - {t, etape?, objectif, outil?, quand, texte, variables?: {NOM: aide}, resultat, ameliorer: [], verifier: []}
design: [{t, logiciel, dimensions, format, couleurs, polices, composition, textes, export, erreurs, etapes: []}]
finances:
  devise: USD
  prix: 19                   # revenu par unité
  unite: ventes   unite_sing: vente   unite_label: Nombre de ventes
  var_pct: 0.079             # part du prix prélevée (commissions + paiement)
  var_fixe: 0.30             # frais fixe par unité
  cout_unitaire: 0           # coût direct par unité (produit, livraison)
  hypotheses: [puces]
  scenarios: {defavorable: [quantité, fixes, pub, heures?], intermediaire: […], favorable: […]}
  note?: texte de l'encadré Attention
marketing: {accroches, cta, slogans?, script: {format, lignes: [[temps, image, texte]]}, prospection?, relance?, objections?: [[o, r]], organique, payant, calendrier?: [[jour, action]], regles?}
automatisations: [{t, outil, declencheur, actions: [], comptes, parametres, test, erreurs, desactiver, limites, humain}]
exercices: [{t, objectif, consigne, attendu, correction}]
checklist: [puces]
plans: {h24: [[bloc, action]], j7: [[jour, objectif]], j30: [[période, priorités]], j60: […], j90: […]}
retenir_fin: …
```

Règles de rédaction : tutoiement ; aucune promesse de revenu ; chiffres de tarifs uniquement s'ils sont vérifiés (sinon renvoi au répertoire R4) ; hypothèses explicitement marquées ; noms de menus décrits prudemment (« le menu des paramètres ») quand l'intitulé exact n'a pas été vérifié ; pas de répétition mot pour mot d'une méthode à l'autre : les procédures communes renvoient aux tutoriels T1–T10.
