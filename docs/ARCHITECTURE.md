# Architecture — Carte Agadir

Document unique d'architecture (decision d'Ali du 7 dec 2026) : documentation du code, arborescence, etat des travaux, arbitrages techniques avec justification et source. Vit dans le depot en attendant une reorganisation de la documentation.

## 1. Couches (dependances vers l'interieur seulement)

- `src/domain` : regles pures (lieux, langues, categories, recherche, pluriels). Ne connait ni React, ni Astro, ni le stockage.
- `src/usecases` : cas d'usage, ports (`PlaceRepository`, `FavoritesStore`). Dependent du domaine seulement.
- `src/adapters` : JSON de lieux (`jsonPlaces`), Sanity (`sanityPlaces`), localStorage (favoris, langue). Implementent les ports.
- `config/` : donnees modifiables sans code. `categories.json`, `languages.json`, `zones.json`, `services.json`. `src/config/` les charge et les valide.
- `src/state` : etat global partage entre ilots (Nano Stores). Un fichier par etat.
- `src/islands` : composants React interactifs. `src/components` et `src/pages` : composants Astro statiques, sans JavaScript client.
- `src/i18n/messages/<code>.json` : un fichier de textes par langue, pluriels par categorie Intl.PluralRules (forme "other" obligatoire).
- `studio/` : back-office Sanity (voir section 4).

## 2. Regles du front

### Local ou global
Un etat est global seulement si au moins deux ilots ou pages le lisent, ou s'il doit survivre au rechargement. Sinon il reste local (useState). Local : feuille ouverte, centre de la carte, lieu choisi, position. Les pages et composants .astro n'importent aucun store (teste).

### Hydratation
Le premier rendu client est identique au rendu serveur : valeur par defaut ou props. Le stockage n'est lu qu'apres le montage (useEffect). Teste : aucune lecture du stockage a l'import ni au rendu.

### Les etats (src/state)
- `lang.ts` : langue de la page, direction derivee. Ecrite au montage (depuis l'URL) et au choix de l'utilisateur, qui la memorise.
- `favorites.ts` : favoris (AC-14). Lus apres le montage, ecrits au toucher via toggleFavorite.
- `filters.ts` : categories actives (T3, T4, T6). Non memorisees entre visites.
- `offline.ts` : hors connexion (S3). Evenements du navigateur, apres le montage.

### Langue
La langue est dans l'URL (/fr/, /ar/...). Le changement de langue est un lien vers la meme page dans l'autre langue, sans ClientRouter. Le choix est memorise a l'action de l'utilisateur. Ajouter une langue : une entree dans config/languages.json + un fichier src/i18n/messages/<code>.json.

### Categories
config/categories.json est la source unique. Couleurs injectees en variables CSS --cat-<id>. Icone : nom lucide dans src/islands/iconRegistry.ts.

### Etats et erreurs (PRD S3)
Un seul composant, src/islands/StateNotice.tsx : icone, titre, texte, boutons, sans texte en dur (cles de messages). URL inconnue : src/pages/404.astro (mecanisme natif Astro, un bloc par langue active, langue memorisee relue par src/lib/langScript.ts).

## 3. Donnees et Sanity

### Sources de lieux
- Fichier `data/lieux_agadir.json` : 20 lieux OpenStreetMap (licence ODbL, attribution dans data/ATTRIBUTION.txt). C'est aujourd'hui la source lue par les pages (`jsonPlaceRepository`). La bascule vers Sanity est prete mais non activee (decision a prendre, voir arbitrages).
- Projet Sanity `t8syjk0l` "Carte Agadir" (organisation personnelle d'Ali, dataset `production` public, plan Growth Trial 30 jours sans carte, retour automatique au plan Free vers le 6 jan 2027 — doc officielle growth-plan-trial). Donnees publiques publiees seulement.
- Un document Sanity = un lieu (`_type: "place"`). Position = type officiel `geopoint` (`location.lat/lng`). Champ `zone` (agadir | souss-massa, config/zones.json) : la carte Agadir ne lit que `zone == "agadir"` et `defined(location)` (decision d'Ali du 7 dec, schema de Hicham). Les 20 OSM sont marques `example: true` (decision d'Ali du 7 dec).

### Adaptateur et contrat (src/adapters/sanityPlaces.ts)
- Lecture publique au build sur `api.sanity.io` (pas de CDN : donnee publiee la plus fraiche). Aucun jeton dans le front.
- Panne, quota (402) ou reponse inattendue = erreur nette, jamais une liste vide.
- `parseDocs` refuse tout document invalide (nom latin manquant, location absente, categorie ou service inconnu) avec message clair : l'ajouter dans la config correspondante.
- `email` est stocke dans Sanity mais volontairement hors de la projection GROQ : jamais transmis au front (PRD C10/C11 a decider).
- `services` : identifiants (config/services.json) convertis en texte localise via les messages i18n (cles service*, traductions provisoires hors francais).
- Test de contrat (`places.contract.test.ts`, 12 tests) : les adaptateurs fichier et Sanity renvoient la meme liste pour le jeu de depart ; requete inspectee (zone, position, pas d'email) ; serialisation verifiee.

### Scripts (scripts/)
- `import-sanity.mjs` : import/rejeu des 20 OSM. createIfNotExists ; pour un document existant, patch limite aux champs importes (jamais createOrReplace en rejeu — il effacerait les corrections faites a la main dans le Studio). 1 mutation par transaction, pause 50 ms (limite officielle 25/s).
- `geocode-excel.mjs` : geocodage Nominatim conforme a la politique officielle (1 req/s, un fil, User-Agent identifiant, cache, usage unique). Les liens Bing/Google du client qui contiennent des coordonnees sont extraits avant toute requete (source "lien", confiance haute).
- `import-excel.mjs` : import des 3 feuilles de l'Excel client. Essai a blanc par defaut, `--write` pour executer. Genere un NDJSON (un document par ligne) et un rapport complet.
- Jetons d'ecriture : crees dans Manage a chaque besoin, role minimal (Editor), expiration 30 jours, nom parlant, revoques juste apres usage (revocation prouvee par 401), jamais dans le code, le zip ni les messages.

### Regles d'import de l'Excel (verdicts de Hicham, confirmes par Ali le 7 dec)
- Id stable = feuille + nom normalise, jamais le numero de ligne ; reimport idempotent.
- Doublon exact (meme nom normalise qu'un document existant) = on reprend l'id du document existant et on ajoute les attributs de l'Excel sans jamais ecraser une valeur deja saisie.
- Quasi-doublon (nom proche ou position a moins de 50 m) = signale au rapport, NON importe.
- Le script applique lui-meme la validation (id, categorie, zone, nom latin, credit photo) car le schema ne valide que dans le Studio ; lignes refusees listees.
- Position : `locationSource` = lien | adresse (Nominatim) ; position estimee tant que non verifiee dans le Studio. Une reponse Nominatim hors region Souss-Massa contredit l'Excel : position ecartee, lieu importe sans position, liste "a relire".
- Tarifs : extraits en `priceFrom {amount, currency, indicative: true}` ; un montant sans devise ou un texte illisible = "a relire", jamais devine ni traduit a la main.
- Resultat du 7 dec : 145 documents crees, 2 lieux OSM enrichis, 165 documents au total (105 zone agadir dont 49 positionnes, 60 zone souss-massa dont 39 positionnes), 77 sans position, 36 tarifs a relire, 11 geocodages ecartes, 3 quasi-doublons signales non importes, 7 zones rectifiees (Taghazout/Tamraght : feuille Agadir mais position Souss-Massa, la validation rectangle par zone l'exige), 1 ligne d'en-tete "VILLE" ignoree. La feuille Restaurants contient deux tableaux (40 Agadir + 7 Souss Massa avec colonne VILLE).

## 4. Back-office Studio (studio/)

Studio Sanity officiel (sanity ^4, plugin officiel sanity-plugin-internationalized-array), un seul type de document "place", groupes : Identite, Position, Contenu, Pratique, Medias, Controle.
- Champs de contenu en tableaux internationalises (`internationalizedArrayString`). Le plugin n'accepte qu'une liste de langues par Studio : union des langues de nom (latin + nameField locaux) et des langues de contenu actives, toutes issues de config/languages.json (arbitrage : les champs texte proposent aussi "latin", sans consequence).
- Validations : id en slug, categorie et zone depuis la config, nom latin obligatoire, geopoint obligatoire avec rectangle par zone (config/zones.json) en erreur, avertissement doublon a moins de 50 m via requete client, avertissements horaires manquants et verification de plus d'un an, credit photo obligatoire.
- Champs hotels conditionnels (category = hebergement) : etoiles, "a partir de" (montant + devise), services en identifiants, capacite. Cuisine pour les restaurants.
- Deploiement : `sanity deploy` (hebergement *.sanity.studio gratuit, doc officielle studio/deployment) ou build statique heberge ailleurs (vercel.json fourni). BLOQUE ici : la machine locale n'a que 2 Go de RAM et le build est tue ; il faut une machine a ~4 Go ou un CI. Rien de payant.

## 5. Tests

Une seule commande : `npm run test:all` = tsc racine + tsc studio + Vitest (150) + astro build + Playwright (87) sur le build dist/. TDD : rouge montre avant implementation ; codes AC dans les titres ; valeurs de travail documentees dans docs/TESTS.md.

## 6. Arborescence

```
carte/
  astro.config.mjs, package.json, playwright.config.ts, tsconfig.json, vitest.config.ts, components.json, README.md
  config/        categories.json, categories.provisional.json, languages.json, zones.json, services.json
  data/          lieux_agadir.json, lieux_agadir.csv, ATTRIBUTION.txt
  docs/          ARCHITECTURE.md (ce fichier), TESTS.md, ETAT-NUIT.md
  e2e/           specs Playwright par code AC + gabarits visuels (snapshots par langue et largeur)
  public/        agadir.pmtiles, tuiles vectorielles, fonts/, sprites/
  scripts/       import-sanity.mjs, import-excel.mjs, geocode-excel.mjs
  src/
    adapters/    jsonPlaces.ts, sanityPlaces.ts, localFavorites.ts, localLanguage.ts, places.contract.test.ts
    components/  BottomNav.astro, ui/ (badge, button, card, drawer, select — shadcn copie)
    config/      categories.ts, languages.ts, services.ts
    domain/      categories, languages, plural, rules, search, types (+ tests)
    i18n/        index.ts, i18n.test.ts, messages/ (fr, en, de, ru, ar, zgh, pl)
    islands/     MapScreen, PlaceList, PlacePreview, FavoriteButton, GoButton, HeartToggle,
                 LanguageList, OfflineBanner, PlaceName, PlaceThumb, StateNotice, WelcomeNotice,
                 categoryIcons, iconRegistry
    layouts/     Base.astro
    lib/         langScript, languageOptions, mapProps, states, utils, worker
    pages/       index.astro, 404.astro, [lang]/ (index, explorer, categories, plus, lieu/[id])
    state/       lang, favorites, filters, offline (+ test)
    styles/      app.css, global.css, theme.css (+ test de contraste)
    usecases/    places.ts, ports.ts, places.test.ts
  studio/        package.json, sanity.config.ts, sanity.cli.ts, vercel.json, schemaTypes/place.ts
  tests-e2e/     utilitaires de lancement (serve-dist, e2e, etats)
```

## 7. Arbitrages techniques (justification et source)

- Ilots Astro : statique en .astro, interactif en ilots React — doc officielle docs.astro.build (islands).
- Etat partage : Nano Stores — recommande par la doc Astro (recipes/sharing-state).
- shadcn/ui : code copie dans le depot (ui.shadcn.com/docs), reutilise depuis les ilots.
- Pas de @nanostores/persistent : adaptateur maison derriere un port (lecture apres montage, ecritures protegees, independance du domaine, une dependance de moins) — decision d'equipe.
- MAP_LOAD_TIMEOUT_MS = 20000 : valeur de travail absente du PRD, a valider.
- 7 langues (fr, en, de, ru, ar, zgh, pl) : decision d'Ali du 6 dec, remplace la liste a 4 du PRD P1 ; l'espagnol n'est pas retenu.
- geopoint pour la position : type officiel Sanity (sanity.io/docs/studio/geopoint-type), recommandation de Hicham.
- Champ zone + lecture zone=agadir par la carte + rectangles de validation par zone en config : decision d'Ali du 7 dec (schema de Hicham). Rectangle souss-massa elargi a la region administrative (Tata inclus) apres preuve par les reponses Nominatim ; reste "propose, a confirmer".
- 20 OSM marques example=true et import EN PLUS jamais de suppression : decision d'Ali du 7 dec.
- Ids stables feuille + nom normalise ; createIfNotExists en rejeu ; patch limite aux champs importes ; 1 mutation par transaction ; script valide lui-meme ; dryRun avant import ; jeton robot minimal 30 jours supprime apres : verdicts de Hicham du 7 dec appuyes sur la doc officielle (API mutations, sanity dataset import).
- Union des langues dans le plugin internationalized-array : contrainte du plugin officiel (une liste par Studio).
- email stocke, jamais transmis au front : verdict de Hicham, PRD C10/C11 a decider.
- Services en identifiants, libelles via les messages i18n (traductions provisoires hors francais, a valider par des locuteurs) ; les 5 sont stockes. Arbitrage d'Ali ouvert : le mockup de la fiche hotel du PRD en montre 5 (Piscine, Spa, Conferences, Restaurants, Salle de sport), la limitation a 3 etait une proposition de Hicham. Rien de change tant qu'Ali n'a pas tranche.
- Geocodages hors region ecartes : regle appliquee le 7 dec (une reponse Nominatim hors Souss-Massa contredit l'Excel) ; positions jamais inventees.
- Zones rectifiees Taghazout/Tamraght (agadir -> souss-massa) : exigee par la validation rectangle de Hicham ; 7 lieux listes dans le rapport d'import.
- Hebergement 404 et option `base` : liens absolus depuis la racine ; si l'hebergeur sert sous un sous-chemin, regler `base` dans astro.config.
- Independance du moteur : domaine et cas d'usage sans Astro/React/stockage (Dependency Rule) ; non verifie avec un vrai moteur.

### Etat favoris et partage au jalon (constat de revue PM du 7 dec, verifie dans le code)
- Les favoris sont persistes : localStorage derriere le port FavoritesStore (src/state/favorites.ts, adaptateur localFavorites), relus apres rechargement (tests AC-14 unitaires et E2E, e2e/transverses.spec.ts). Le coeur de la liste de la carte suit le meme favori.
- Il N'EXISTE PAS d'ecran Favoris : l'onglet Favoris de la barre du bas est un libelle desactive (aria-disabled, src/components/BottomNav.astro), aucune page /favoris/. Le cas d'usage favoritePlaces existe mais aucune page ne l'affiche. Le PRD montre pourtant un ecran "Mes favoris" (pages 15 et 23, F4.1 favoris locaux Version 1) : ecart reel a traiter.
- Le bouton Partager de la fiche est lui aussi un libelle desactive (deux spans aria-disabled dans lieu/[id].astro). "Partager un lieu" est au PRD (R07, Version 1, AC-15) : ecart reel a traiter.

### Arbitrages ouverts (a trancher, rien de code dessus)
- PWA : portee allegee (cache du fond de carte et des textes) vs carte hors ligne complete. Arbitrage qu'Ali tranchera ; a documenter ici une fois decide.
- Bascule du front du fichier local vers Sanity au build : l'adaptateur et le contrat sont prets ; la bascule change le site public (49 lieux agadir au lieu de 20) et rend le build dependant de Sanity.
- Fiches a la fois example=true (jeu OSM) et enrichies de tarifs Excel (Riu, Iberostar) : la pastille "(exemple)" s'afficherait a cote d'un prix reel. Retirer example a l'enrichissement, ou changer la regle d'affichage ?
- Deploiement du Studio : en attente d'une machine de build (GitHub Actions si depot + token, ou une commande sur une machine a 4 Go, ou Vercel).

## 8. Annexe : detail des decisions d'origine (texte integral, reintegre le 7 dec apres revue PM)

### Astro et shadcn : qui fait quoi (sources)
- Astro : les composants .astro rendent du HTML statique sans JavaScript client ; seul un composant marque client:* devient un ilot hydrate (docs.astro.build/en/concepts/islands/). Donc tout ce qui est statique (fiche, T0, Plus) est .astro, et seuls les controles interactifs sont des ilots React.
- Etat partage : Astro recommande Nano Stores (docs.astro.build/en/recipes/sharing-state-islands/).
- shadcn/ui : "pas une bibliotheque de composants", du code ouvert copie dans le depot (ui.shadcn.com/docs). Les composants shadcn vivent dans src/components/ui et se reutilisent depuis les ilots React. Un composant shadcn est un composant React : il ne s'utilise pas sans ilot dans une page .astro statique sans le payer en JavaScript.

### Pourquoi pas @nanostores/persistent

Decision d'equipe : adaptateur maison (src/adapters/localLanguage.ts, localFavorites.ts) derriere un port. Raisons : (1) lecture du stockage apres le montage seulement, pour que le premier rendu client egale le rendu serveur (la bibliotheque lit a la creation du store) ; (2) ecritures protegees par try/catch (stockage plein ou refuse) ; (3) le domaine et les cas d'usage ne connaissent pas le stockage (Dependency Inversion) ; (4) une dependance de moins. Remplacer l'adaptateur par la bibliotheque ne touche que src/adapters.

### Independance du moteur

Le noyau (src/domain) et les cas d'usage (src/usecases) ne dependent ni d'Astro, ni de React, ni du stockage, ni du format des donnees. Les lieux et les favoris passent par des ports ; les adaptateurs (src/adapters) sont les seules pieces qui connaissent JSON et localStorage. Un moteur futur en Rust ou en Java n'aurait a remplacer qu'un adaptateur de donnees (ou a exposer la meme forme de donnees), sans toucher a l'interface. Principe : Dependency Rule et Dependency Inversion. Non verifie avec un vrai moteur.

### Hebergement : base et 404

Les liens de la 404 (/fr/, /ar/...) et de la racine sont absolus depuis la racine du site. Si l'hebergeur sert le site sous un sous-chemin, regler l'option `base` d'Astro (astro.config) et verifier ces liens ; l'hebergeur doit aussi servir 404.html pour les URL inconnues.

### Sept langues (decision d'Ali du 6 dec)

Ordre du selecteur (config/languages.json) : fr, en, de, ru, ar, zgh, pl. Cette liste remplace celle du PRD P1 (fr, ar, en, pl) et la V1 a 4 langues ; l'allemand et l'espagnol y etaient "Propose". L'espagnol n'est pas retenu.
Ajouter ou retirer une langue = une entree dans config/languages.json + un fichier src/i18n/messages/<code>.json. Une langue avec "fallback" peut etre partielle : les cles absentes retombent sur la langue de repli (fr), le pluriel suit la langue du texte trouve.
translationStatus : fr = source ; toutes les autres = provisional (traduction provisoire, a valider par un locuteur, jamais presentee comme definitive). DE et RU : brouillons de Salma ; libelles de categories DE et RU et textes d'etats ecrits par Youssef, a relire.
Russe : pluriels one, few, many, other (Intl.PluralRules). Allemand : one, other. Cyrillique : couvert par les polices systeme, aucune police ajoutee.
Compteur de zone : le pluriel est choisi dans le navigateur avec le vrai nombre (src/domain/plural.ts). Avant, la forme "other" etait toujours prise (faux en ru, pl, ar) : corrige.

#### Amazigh (zgh) : point ouvert
Choix de travail : code zgh (Intl le reconnait, CLDR : amazigh standard marocain, ecriture Tfng), ecriture tifinagh, direction ltr, repli francais. Sources : IRCAM a adopte le tifinagh comme ecriture officielle en 2003 (tamazghastudiesjournal.org/articles-fall2023-issue-01-article11), constitution 2011 art. 5 (ircam.ma/fr/textes-fondateurs/constitution-du-royaume). Le code "ber" n'est pas supporte par Intl : a eviter. Intl.PluralRules("zgh") se replie sur l'anglais (one, other).
Etat : seules 3 cles sont traduites (appName, language, here), brouillon de faible certitude. Le reste s'affiche en francais.
POINT OUVERT, a voir plus tard : normalisation de l'amazigh (quelle version, quelle orthographe est la bonne), nom natif de la langue dans le selecteur (ⵜⴰⵎⴰⵣⵉⵖⵜ, a valider), noms de lieux (pas de name:zgh ni name:ber dans OSM pour nos 20 lieux : repli sur le nom latin ; ordre prevu par Salma : name:zgh, name:ber, name:shi ou name:tzm, tifinagh extrait de name, puis latin).
Police : Noto Sans Tifinagh (OFL, @fontsource, 17,9 Ko woff2), en dernier de la pile de polices : chargee seulement quand un texte tifinagh s'affiche (nom de la langue dans le selecteur ou page zgh). Sur les pages fr/en/de/ru/ar/pl sans tifinagh affiche... la police est telechargee si le systeme n'a pas de glyphe tifinagh et que la page contient le nom de la langue (selecteur ouvert ou page Plus).

#### Deux mesures du poids JS de la carte (ne pas les comparer entre elles)
Reference interne (m2/m7) : somme des JS charges, gzip niveau 9, worker de la carte inclus : 603 075 o avant sept langues, 603 556 o apres (environ 603 Ko). Le worker pese environ 150 Ko gzip.
Lighthouse (emule) : poids de transfert 355 Ko. Differences : Lighthouse exclut le worker (autre contexte d'execution) et mesure en brotli (environ 87 Ko de moins que gzip). Les deux sont des mesures emulees et ne prouvent pas le critere de 3 s. Pour suivre une evolution, comparer toujours avec la meme methode.

#### Mesure (emulee, voir le rapport) 
Avant/apres sept langues : JS gzip carte 603 075 -> 603 556 o (+481 o), fiche 108 431 -> 108 831 o (+400 o) ; CSS gzip carte +98 o. Police tifinagh : 17 856 o, uniquement sur la page zgh.
