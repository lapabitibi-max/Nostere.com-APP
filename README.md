# NOSTERE — application mobile

L'application officielle de **NOSTERE** ([nostere.com](https://nostere.com)) pour iPhone, Android et le web.
Elle est **reliée en direct à la boutique Shopify** : chaque produit, collection, prix, photo
ou page ajouté ou modifié dans l'admin Shopify apparaît automatiquement dans l'app, sans
mise à jour.

Construite avec [Expo](https://expo.dev) (SDK 58, React Native) et l'**API Storefront de Shopify**.

## Fonctionnalités

| Écran | Ce qu'il fait |
| --- | --- |
| **Accueil** | Bandeau d'annonce, grande image d'en-tête, catégories (T-shirts, Chandails, Pantalons), collections Signature / Héritage / Atelier, grille « Tous les vêtements », texte « À propos » (lu dans Shopify), pied de page |
| **Boutique** | Tout le catalogue (= `/collections/all`), raccourcis vers chaque collection, tri |
| **Collection** | Produits de la collection, **filtres Shopify** (disponibilité, prix), tri, pagination |
| **Fiche produit** | Galerie qui change **selon la couleur choisie**, visionneuse plein écran, pastilles de couleur, tailles (épuisées barrées), quantité, **Ajouter au panier**, **Acheter maintenant**, description, Composition / Entretien, **guide des tailles avec bascule cm ↔ po**, livraison et retours, partage, favoris, recommandations Shopify |
| **Recherche** | Suggestions instantanées (produits, collections, pages), résultats avec filtres et tri, recherches récentes |
| **Panier** | Panier Shopify sauvegardé sur l'appareil, quantités, **codes promo**, instructions spéciales, **paiement sécurisé Shopify** (même caisse que le site : Shop Pay, cartes…) |
| **Compte** | Connexion, commandes, favoris, pages d'information, politiques légales |
| **Menu** | Menu principal du site (géré dans Shopify › Navigation), collections, pages |
| **Pages** | À propos, Lookbook, Défilés, FAQ, Guide des tailles, Livraison et retours, Contact, politique de confidentialité, tous lus dans Shopify |

Tout est en français canadien et les prix s'affichent en dollars canadiens, au même format que le site (`$64.99`).

## Démarrer

```bash
npm install
npx expo start
```

Puis :
- **Sur ton téléphone** : installe l'app **Expo Go** (App Store / Google Play) et scanne le code QR affiché.
- **Dans le navigateur** : appuie sur `w`.

Aucune clé n'est nécessaire : le catalogue, la recherche, le panier et le paiement
fonctionnent tout de suite avec la boutique `nostere.com`.

## Connexion client dans l'app (facultatif)

Sans configuration, le bouton « Se connecter » ouvre le compte client de nostere.com.
Pour une connexion **directement dans l'app** (avec l'historique des commandes) :

1. Dans l'admin Shopify : **Paramètres › Applications et canaux de vente › Développer des applications**
   (ou installe le canal **Headless**), puis crée un accès à l'**API Storefront**.
2. Coche les autorisations `unauthenticated_read_customers` et `unauthenticated_write_customers`.
3. Copie le **jeton d'accès public Storefront** (pas le jeton Admin, qui est secret).
4. Copie `.env.example` en `.env` et colle le jeton :
   ```
   EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN=ton_jeton_public
   ```
5. Relance `npx expo start`.

> La connexion native utilise les comptes clients « classiques » de Shopify.
> Si la boutique utilise uniquement les nouveaux comptes clients, garde le mode
> par défaut (connexion via nostere.com).

## Personnaliser

| Fichier | Contenu |
| --- | --- |
| `src/constants/theme.ts` | Couleurs, polices, espacements |
| `src/constants/config.ts` | Domaine Shopify, texte du bandeau d'annonce et de l'accueil, collections mises en avant, pages du menu |
| `src/components/logo.tsx` | Logotype (remplaçable par le fichier officiel du logo) |
| `assets/images/` | Icône de l'app, écran de démarrage, favicon |

Les produits, prix, photos, descriptions, collections, menus et pages se modifient
**dans Shopify**, pas dans le code.

## Publier sur l'App Store et Google Play

La publication se fait avec [EAS](https://docs.expo.dev/eas/) (compilation dans le nuage,
pas besoin de Mac) :

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform all --profile production
npx eas-cli@latest submit --platform ios
npx eas-cli@latest submit --platform android
```

Il faut un compte **Apple Developer** (99 $ US/an) et un compte **Google Play Console** (25 $ US, une fois).
Identifiant de l'app : `com.nostere.app` (modifiable dans `app.json` avant la première publication).

## Vérifications

```bash
npm run typecheck   # TypeScript
npm run lint        # ESLint
npm run export:web  # version web dans dist/
```

## Structure

```
src/
  app/                 Écrans (Expo Router : chaque fichier = une route)
    (tabs)/            Accueil, Boutique, Recherche, Panier, Compte
    produit/[handle]   Fiche produit
    collection/[handle]
    page/[handle]      Pages Shopify
    politique/[key]    Politiques de la boutique
    contact, favoris, menu, connexion, commandes
  components/          Composants d'interface
  constants/           Thème et configuration
  hooks/               Données (React Query)
  lib/shopify/         Client et requêtes de l'API Storefront
  lib/                 Mise en forme des prix, HTML Shopify, variantes, liens
  providers/           Panier, favoris, compte client, notifications
```
