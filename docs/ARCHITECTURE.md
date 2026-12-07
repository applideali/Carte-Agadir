# Architecture — Carte Agadir

Architecture stable du code. Les decisions datees avec leur statut vivent dans docs/adr/ (un fichier par decision). L'etat chiffre et volatile (tests, imports, mesures, blocages) vit dans docs/ETAT.md.

## 1. Couches (dependances vers l'interieur seulement)

- `src/domain` : regles pures (categories, langues, pluriels, texte, geo, fiche, filtres, vue carte, recherche, types). Ne connait ni React, ni Astro, ni le stockage, ni l'i18n.
- `src/usecases` : cas d'usage, ports (`PlaceRepository`, `FavoritesStore`). Dependent du domaine seulement.
- `src/adapters` : JSON de lieux (`jsonPlaces`), Sanity (`sanity/` : config, doc, query, parse, repository, serialize), localStorage (favoris, langue). Implementent les ports.
- `config/` : donnees modifiables sans code : categories, langues, zones, services, projet Sanity, noms d'icones. `src/config/` les charge et les valide. La config ne depend jamais des islands.
- `src/state` : etat global partage entre ilots (Nano Stores). Un fichier par etat.
- `src/islands` : composants React interactifs ; `islands/map/` : l'ecran carte (hooks et composants). `src/components` et `src/pages` : Astro statique, sans JavaScript client.
- `src/lib` : presentation non React (contrat de la carte, libelles de services, CSS des categories, chemins de langue, statut de fiche, bidi, format, i18n appliquee).
- `src/i18n/messages/<code>.json` : un fichier de textes par langue, pluriels par categorie Intl.PluralRules (forme "other" obligatoire).
- `studio/` : back-office Sanity (section 4).

## 2. Regles du front

### Local ou global
Un etat est global seulement si au moins deux ilots ou pages le lisent, ou s'il doit survivre au rechargement. Sinon il reste local (useState). Local : feuille ouverte, centre de la carte, lieu choisi, position. Les pages et composants .astro n'importent aucun store (teste).

### Hydratation
Le premier rendu client est identique au rendu serveur : valeur par defaut ou props. Le stockage n'est lu qu'apres le montage (useEffect). Teste : aucune lecture du stockage a l'import ni au rendu.

### Les etats (src/state)
- `lang.ts` : langue de la page, direction derivee. Ecrite au montage (depuis l'URL) et au choix de l'utilisateur, qui la memorise.
- `favorites.ts` : favoris (AC-14). Lus apres le montage, ecrits au toucher via toggleFavorite, vides depuis les reglages via clearFavorites (AC-13). Les recherches recentes ne sont pas un store : elles ne concernent que la recherche, logique pure dans src/lib/recentSearches.ts (5 max, choix de suggestion seuls, jamais la frappe).
- `filters.ts` : categories actives (T3, T4, T6). Non memorisees entre visites.
- `offline.ts` : hors connexion (S3). Evenements du navigateur, apres le montage.

### Langue
La langue est dans l'URL (/fr/, /ar/...). Le changement de langue est un lien vers la meme page dans l'autre langue, sans ClientRouter. Le choix est memorise a l'action de l'utilisateur. La direction (ltr/rtl) vient de config/languages.json, jamais d'un test sur un code en dur. Ajouter une langue : une entree dans config/languages.json + un fichier src/i18n/messages/<code>.json.

### Categories
config/categories.json est la source unique. Couleurs injectees en variables CSS --cat-<id> (src/lib/categoryCss.ts). Icone : nom lucide dans config/iconNames.ts, composant enregistre dans src/islands/iconRegistry.ts ; chaque nom de la config a un composant enregistre (teste).

### Etats et erreurs (PRD S3)
Un seul composant, src/islands/StateNotice.tsx : icone, titre, texte, boutons, sans texte en dur (cles de messages). URL inconnue : src/pages/404.astro (mecanisme natif Astro, un bloc par langue active, langue memorisee relue par src/lib/langScript.ts).

### Styles
src/styles/ : un fichier par composant ou zone (base, topbar, markers, sheet, bottombar, fiche, sheet-list, legend, categories, state, language, search, home), importes par app.css. Aucune couleur en dur : uniquement les variables de theme.css (contraste teste). La reference visuelle est docs/UI-GUIDELINES.md (regles U-01 a U-49) : echelles fermees en tokens (--space-*, --text-*, --z-*, --scrim*), proprietes logiques uniquement, garde-fou automatique src/styles/ui-guidelines.test.ts avec exceptions datees dans tests/ui-exceptions.json (la liste ne peut que diminuer).

### Ecran carte (src/islands/map/)
MapScreen compose : useMapInstance (creation/destruction MapLibre, style, erreur), useMapMarkers (source geojson, marqueurs HTML, zone visible), useGeolocation (bouton localiser), SearchBar, FilterBar, BottomSheet, LanguagePopover. Le pont window.__map n'existe que sous automation (navigator.webdriver), pour les tests e2e. Le contrat de props (MapPlace, MapLabels) vit dans src/lib/mapContract.ts.

## 3. Donnees et Sanity

### Sources de lieux
- Fichier `data/lieux_agadir.json` : 20 lieux OpenStreetMap (licence ODbL, attribution dans data/ATTRIBUTION.txt).
- Projet Sanity `t8syjk0l` "Carte Agadir" (organisation personnelle d'Ali, dataset `production` public, plan Growth Trial 30 jours sans carte, retour automatique au plan Free vers le 6 jan 2027 — doc officielle growth-plan-trial). Donnees publiques publiees seulement. Identifiant projet : config/sanity.json, lu par le site, le Studio et les scripts.
- Un document Sanity = un lieu (`_type: "place"`). Position = type officiel `geopoint`. Champ `zone` : la carte Agadir ne lit que `zone == "agadir"` et `defined(location)`. Les 20 OSM sont marques `example: true`.
- Source lue par les pages : src/adapters/placeSource.ts, point unique de composition. Sanity par defaut ; PUBLIC_PLACE_SOURCE=file force le fichier local (ADR 2026-12-07-bascule-sanity).

### Adaptateur et contrat (src/adapters/sanity/)
- Lecture publique au build sur `api.sanity.io` (pas de CDN : donnee publiee la plus fraiche). Aucun jeton dans le front.
- Panne, quota (402) ou reponse inattendue = erreur nette, jamais une liste vide.
- `parseDocs` refuse tout document invalide (nom latin manquant, location absente, categorie ou service inconnu) avec message clair : l'ajouter dans la config correspondante.
- `email` est stocke dans Sanity mais volontairement hors de la projection GROQ : jamais transmis au front (PRD C10/C11 a decider).
- `services` : identifiants (config/services.json), libelles via les messages i18n a l'affichage (src/lib/serviceLabels.ts).
- Test de contrat (`places.contract.test.ts`) : les adaptateurs fichier et Sanity renvoient la meme liste pour le jeu de depart ; requete inspectee (zone, position, pas d'email) ; serialisation verifiee.

### Scripts (scripts/)
Code partage dans scripts/lib/ : config (projet Sanity + chemins par variables d'environnement), text (norm, slug, levenshtein), geo (distance, liens de cartes), price (tarifs), placeDocs (mapping ligne -> document, implementation unique utilisee aussi par l'adaptateur du site), sanityClient (lecture publique, ecriture 1 mutation par transaction avec pause 50 ms).
- `import-sanity.mjs` : import/rejeu des 20 OSM (createIfNotExists ; patch limite aux champs importes en rejeu).
- `geocode-excel.mjs` : geocodage Nominatim conforme a la politique officielle (1 req/s, un fil, User-Agent identifiant sans email personnel, cache, usage unique). Les coordonnees visibles dans les liens Bing/Google sont extraites avant toute requete.
- `import-excel.mjs` : import des 3 feuilles de l'Excel client. Essai a blanc par defaut, `--write` pour executer. NDJSON + rapport complet.
- `import-demo.mjs` : import des lieux de demonstration (data/lieux_demo.json, ADR 2026-12-07-lieux-demo). Meme validation que l'Excel. Marquage demo : champ `demo: true` du schema et ids `x-demo-*` ; pour retirer les lieux demo, supprimer les documents `place-x-demo-*` dans le Studio. Positions Nominatim = estimees tant que non verifiees dans le Studio.
- Jetons d'ecriture : crees dans Manage a chaque besoin, role minimal, expiration 30 jours, revoques juste apres usage, jamais dans le code, le zip ni les messages.
- Regles d'import detaillees : ADR 2026-12-07-import-excel.
- Liens courts et QR (ADR 2026-12-07-liens-courts-qr) : config/shortlinks.json est la source unique. `sync-shortlinks.mjs` en genere vercel.json (regles 307 exactes, aucun joker) ; `make-qr.mjs` produit SVG + PNG par code dans out/ (ignore par git). Le serveur de test rejoue les memes regles depuis la config ; le 307 reel est verifie a la main sur le deploiement.

## 4. Back-office Studio (studio/)

Studio Sanity officiel (sanity ^4, plugin officiel sanity-plugin-internationalized-array), un seul type de document "place", groupes : Identite, Position, Contenu, Pratique, Medias, Controle.
- Champs de contenu en tableaux internationalises. Le plugin n'accepte qu'une liste de langues par Studio : union des langues de nom et des langues de contenu actives, issues de config/languages.json (arbitrage : les champs texte proposent aussi "latin", sans consequence).
- Validations : id en slug, categorie et zone depuis la config, nom latin obligatoire, geopoint avec rectangle par zone (config/zones.json) en erreur, avertissement doublon a moins de 50 m, avertissements horaires manquants et verification de plus d'un an, credit photo obligatoire. Services : liste lue depuis config/services.json.
- Champs hotels conditionnels (category = hebergement) : etoiles, "a partir de", services, capacite. Cuisine pour les restaurants.
- Deploiement : `sanity deploy` ou build statique (vercel.json fourni). Blocage machine locale : voir docs/ETAT.md et ADR 2026-12-07-deploiement-studio.

## 5. Tests

Une seule commande : `npm run test:all` = tsc racine + tsc studio + Vitest + astro build + Playwright sur le build dist/. TDD : rouge montre avant implementation ; codes AC dans les titres ; valeurs de travail documentees dans docs/TESTS.md. Chiffres courants : docs/ETAT.md.

### Pont e2e window.__map

`src/islands/map/useMapInstance.ts` expose l'instance MapLibre sur `window.__map`, uniquement quand `navigator.webdriver` est vrai (automation, donc Playwright) : jamais pour un visiteur. Les tests e2e s'en servent pour attendre le chargement de la carte et lire son etat sans selecteurs fragiles. Aucune donnee privee n'y transite : c'est l'objet carte de la page courante.

## 6. Arborescence

```
carte/
  astro.config.mjs, package.json, playwright.config.ts, tsconfig.json, vitest.config.ts, components.json, README.md
  config/        categories.json, categories.provisional.json, languages.json, zones.json, services.json, sanity.json, iconNames.ts (dans src/config)
  data/          lieux_agadir.json, lieux_agadir.csv, lieux_demo.json, ATTRIBUTION.txt
  docs/          ARCHITECTURE.md (ce fichier, structure stable), ETAT.md (etat chiffre, volatile), JOURNAL-PWA.md (journal brut PWA), TESTS.md, UI-GUIDELINES.md, adr/ (une decision par fichier date, index dans adr/README.md)
  e2e/           specs Playwright par code AC + gabarits visuels (snapshots par langue et largeur)
  public/        agadir.pmtiles, tuiles vectorielles, fonts/, sprites/
  scripts/       import-sanity.mjs, import-excel.mjs, import-demo.mjs, geocode-excel.mjs, lib/ (config, text, geo, price, placeDocs, sanityClient)
  src/
    adapters/    placeSource.ts (composition), jsonPlaces.ts, sanity/ (config, doc, query, parse, repository, serialize), localFavorites.ts, localLanguage.ts, places.contract.test.ts
    components/  BottomNav.astro, ui/ (badge, button, card, drawer, select — shadcn copie)
    config/      categories.ts, iconNames.ts, languages.ts, services.ts
    domain/      categories, language, languages, plural, text, geo, fiche, filters, mapView, search, types (+ tests)
    i18n/        index.ts, i18n.test.ts, messages/ (fr, en, de, ru, ar, zgh, pl)
    islands/     MapScreen, map/ (useMapInstance, useMapMarkers, useGeolocation, SearchBar, FilterBar, BottomSheet, LanguagePopover),
                 PlaceList, PlacePreview, FavoriteButton, GoButton, HeartToggle, LanguageList, OfflineBanner,
                 PlaceName, PlaceThumb, StateNotice, WelcomeNotice, categoryIcons, iconRegistry, worker
    layouts/     Base.astro
    lib/         bidi, categoryCss, ficheStatus, format, languageOptions, languagePaths, langScript, mapContract, mapProps, searchable, serviceLabels, states, utils
    pages/       index.astro, 404.astro, [lang]/ (index, explorer, categories, plus, lieu/[id])
    state/       lang, favorites, filters, offline (+ test)
    styles/      app.css + un fichier par composant, global.css, theme.css (+ test de contraste)
    usecases/    places.ts, directions.ts, ports.ts, places.test.ts
  studio/        package.json, sanity.config.ts, sanity.cli.ts, vercel.json, schemaTypes/place.ts
  tests-e2e/     utilitaires de lancement (serve-dist, e2e, etats)
```

## 7. Justifications stables (detail dans docs/adr/)

Les arbitrages techniques et leurs sources (ilots, Nano Stores, shadcn, stockage maison, geopoint, zones, regles d'import, sept langues, poids JS) sont documentes une decision par fichier dans docs/adr/, avec statut (acceptee, en attente d'Ali, remplacee). Les arbitrages ouverts y sont listes : PWA, exemple+tarifs, deploiement Studio, normalisation zgh, affichage des services.

Index et statut de chaque ADR : docs/adr/README.md. Regle : chaque decision = un ADR date dans docs/adr/ avec une ligne "Statut :" ; le Google Doc du dossier Cartes est la version lisible pour Ali et renvoie vers l'ADR ; l'index est mis a jour dans le meme commit que l'ADR.

### Performance de la carte (ADR 2026-12-07-performance-carte, OUVERT)
Etat : fond de carte visible a 7,4 s a froid sur le profil emule (slow 4G 1,6 Mbit/s, CPU x4), contre 3 s au PRD (AC-01, Propose). Le goulot est la bande passante : JavaScript de la carte 455 Ko et polices 332 Ko sur 923 Ko. Aucun choix de structure n'est change par cet ADR. Contraintes d'architecture qui en decoulent, tant qu'Ali n'a pas tranche : ne rien ajouter sur le chemin du premier rendu de la carte (MapScreen, style, polices) sans mesure ; le chemin du QR reste a deux sauts (307, racine) jusqu'a decision ; les donnees des lieux sont serialisees dans le HTML de chaque langue (a revoir vers 2 000 lieux, voir l'annexe de l'ADR performance). Mesures, methode et audit classe : annexe du meme ADR.
