# Etat des travaux — Carte Agadir (front, PRD v6.2)

Document volatile et chiffre. Mis a jour a chaque jalon. Derniere mise a jour : 7 decembre 2026 (Youssef). Local uniquement, rien chez ASF ni chez un tiers. Absorbe l'ancien ETAT-NUIT.md.

## Tests (dernier test:all, 7 dec apres reserves R1-R3 d'Hicham)

- tsc racine + studio sans erreur ; Vitest 159 tests (dont 8 nouveaux sur scripts/lib/importRules.mjs) ; astro build 471 pages ; Playwright 87 tests E2E (Chrome systeme, iPhone emule), dont 18 captures de non-regression regeneres le 7 dec apres l'import demo, non relues par un humain.
- Logs : /tmp/ag/test-all-r123.log (etape par etape : vitest-r123.log, build-r123.log, pw-r123-a.log a d.log).
- Preuve fail-fast (point securite d'Hicham) : build reel lance avec config/sanity.json pointant vers un projet inexistant = echec net (code 1, "Sanity : erreur HTTP 404", zero page HTML produite ; log /tmp/ag/build-failfast.log). Le cas reseau coupe ("Sanity injoignable") est couvert par le test de contrat de l'adaptateur (places.contract.test.ts). Jamais de site vide publie.
- Relancer : `npm run test:all`. Playwright demarre son serveur sur dist/. Chrome systeme requis (CHROME_PATH pour changer).

## Donnees (7 dec)

- Sanity t8syjk0l, dataset production : 179 documents (20 OSM + 145 Excel + 14 demo), 105 zone agadir dont 49 positionnes, 60 zone souss-massa dont 39 positionnes, 77 sans position, 36 tarifs a relire, 11 geocodages ecartes, 3 quasi-doublons signales non importes, 7 zones rectifiees, 1 ligne d'en-tete "VILLE" ignoree. La feuille Restaurants contient deux tableaux (40 Agadir + 7 Souss Massa avec colonne VILLE). Preuves : /tmp/import-proof-2026-12-07.md et import-excel-report.json.
- 14 lieux demo reels importes le 7 dec (decision d'Ali, data/lieux_demo.json, les 6 categories actives couvertes, demo=true, example=false, ids x-demo-*) : 4 doublons refusés (3 noms exacts + 1 a moins de 50 m), 0 refusee. Sources par ligne dans le fichier (17 Nominatim + Agadir Oufella via Wikipedia/Wikidata). Jeton d'ecriture cree pour l'occasion, revoque juste apres (preuve 401). Rapport : /tmp/import-demo-report.json.
- Effet de bord assume : toutes les categories actives ont au moins un lieu ; le test e2e T0 "categorie vide grisee" ne peut plus s'exercer sur Pratique et verifie desormais l'invariant compteur affiche <-> grise/lien dans les deux sens.
- Le front lit Sanity depuis le 7 dec (ADR 2026-12-07-bascule-sanity) : 49 lieux agadir positionnes affiches, les 20 OSM restent marques exemple. Build : 471 pages. Snapshots 768 px regeneres deux fois le 7 dec (bascule puis import demo), toujours non relus par un humain.

## Reserves R1-R3 d'Hicham (7 dec, traitees)

- R1 : domain/language.ts et domain/text.ts n'importent plus config/languages ; le LanguageSet est passe par les appelants (pages, lib, state, usecases). Le pont ilot WelcomeNotice recoit les definitions de langues en props et reconstruit le set (serialisable).
- R2 : findDuplicates, resolveZone, writeReport extraits de scripts/import-excel.mjs vers scripts/lib/importRules.mjs, testes (8 tests).
- R3 : window.__map documente dans ARCHITECTURE.md (section Tests). La chaine "hebergement" du schema Studio est sortie vers config/categories.json (champ hotelFields sur la categorie). Reste en dur, hors portee R3 : la correspondance feuille Excel -> categorie dans import-excel.mjs (noms de feuilles source).
- Depot public : github.com/applideali/Carte-Agadir (visibilite publique signalee a Ali, en attente de sa decision).

## Couverture PRD prouvee (local + emulation Chrome)

Carte et marqueurs (F2.3, AC-01), langue detectee et memorisee (F1.3, AC-16) avec message A2, position au toucher (F1.4, AC-05), liste synchronisee (F2.4, AC-07), recherche (F2.5, AC-06), filtres par categorie (F2.6, AC-11), fiche (AC-08), Y aller (F3.6, AC-12), favoris (AC-14), etats 404, carte en echec, hors ligne, sans resultat, accueil aux quatre portes (F2.1, AC-40, partiel). Accessibilite automatisable : cibles 44 px, ordre de tabulation, contraste du texte (axe-core, 5 pages, hors canvas), pas de debordement horizontal en arabe.

## Non prouve

- 3 s en 4G, deuxieme ouverture en 1 s : mesures emulees seulement. Poids JS de la carte : 603 556 o gzip niveau 9 worker inclus (reference interne m2/m7) ; 355 Ko Lighthouse brotli sans worker. Deux methodes non comparables entre elles ; pour suivre une evolution, toujours la meme methode.
- GPS reel, vrai refus de permission iOS, vrais appareils, Safari, iOS. Ouverture reelle de Plans/Google Maps/Waze. Mode de deplacement par defaut de Plans (iOS avant 18.4) : non trouve.
- Lecteur d'ecran. Contraste des pictogrammes et pastilles (1.4.11), non couvert par axe-core. Police tifinagh sur un telephone qui n'en a pas.
- Captures de reference : creees par la machine, non relues.

## Brique liens courts / QR (7 dec, go d'Ali)

- Construit : config/shortlinks.json (source unique, code agadir -> racine), vercel.json genere (une regle 307 exacte, aucun joker), scripts/make-qr.mjs (SVG + PNG par code dans out/qr/, correction M, 6 cm / zone 4 modules / 300 dpi a valider imprimeur), serveur de test rejouant les regles depuis la config.
- Tests : config (cibles relatives, codes, doublons, origine), sync vercel.json, e2e de-DE stockage vide (chaine /q/agadir -> / -> /de/ sans parametre, interface en allemand, carte chargee, 307 exige, 301/308 refuse, temps mesure et annote), code inconnu = 404, /q/https://evil.com = 404.
- Verifie a la main sur le deploiement (7 dec) : /q/agadir -> 307 avec Location https://carte-agadir.vercel.app/ ; /q/code-inconnu -> 404 ; /q/https:%2F%2Fevil.com -> 404. Reste non prouve : la 4G reelle.
- Reporte (decisions d'Ali) : comptage des scans (fonction + loi 09-08), QR par lieu (option A), domaine client definitif (origin de la config a changer alors).

## Ecarts PRD connus (reels, a traiter)

- Favoris : persistes (localStorage derriere FavoritesStore, tests AC-14), mais AUCUN ecran Favoris : l'onglet de la barre du bas est desactive (aria-disabled), aucune page /favoris/. Le PRD montre "Mes favoris" (pages 15 et 23, F4.1 Version 1).
- Lot front 2 (7 dec) : galerie creditee (F3.2/AC-23), forme validee par Ali (voice 08:46) : bande defilante au doigt, compteur k/N + credit sur chaque photo (ou "Crédit : à renseigner"), plein ecran au toucher avec zoom borne 1-4 (boutons +/-, pincement natif), plafond 6 photos (proposition PM, le PRD ne fixe aucun nombre), premiere image chargee avec la page, autres a la demande. domain/gallery.ts (plafond, filtre url vide) + ilot Gallery + logique pure lib/galleryView.ts. NON PROUVE avec de vraies photos : 0 photo dans Sanity au 7 dec, le rendu reel attend les photos du client ; l'etat "Photo non communiquée" sans photo est prouve (e2e ac23 + instantanes visuels). Clefs i18n zoomIn/zoomOut : de/ru/pl/ar/zgh PROVISOIRES.
- Lot front 2 : 3D non construite (classement PRD "plus tard", confirme par Ali le 7 dec) ; le champ model3d existant reste inchange.
- Lot front 3 (7 dec) : ecran Favoris (G1, F4.1/AC-14) : page /favoris/ "Mes favoris (N)", liste des lieux gardes (stockage local, sans compte), etat vide avec mode d'emploi, bouton "Voir sur la carte", onglet Favoris active dans la barre du bas. NON PROUVE : "meme sans reseau" du PRD, car le cache hors ligne depend de la PWA (decision d'Ali toujours ouverte) ; la liste est bien enregistree sur l'appareil. i18n (myFavorites, favoritesEmpty*, seeOnMap) : de/ru/pl/ar/zgh PROVISOIRES.
- Arbitrage d'Ali du 7 dec (voice 09:15, delegue "faites ce qui est le mieux, la bonne pratique") : fiche, 5 premiers services puis "+ X autres" au-dela, donnees conservees (SERVICES_MAX=5 dans src/lib/ficheFields.ts). i18n moreOthers : de/ru/pl/ar/zgh PROVISOIRES.
- Lot front 1 (7 dec) : champs propres a la categorie (F3.12/AC-32) par mapping config/categories.json (ficheFields) + registre de formateurs src/lib/ficheFields.ts, aucun if par categorie. Etoiles et prix "dès" deja sous le titre (maquette PRD), donc ficheFields hebergement = capacite + services seulement, jamais affiches deux fois. Champ sans donnee masque (AC-09), aucun repli silencieux de langue. Libelles i18n nouveaux (fieldStars, fieldPriceFrom, fieldCapacity, fieldServices, seeCategoryResults, countLabel, linkCopied) : fr/en relus, de/ru/pl/ar/zgh PROVISOIRES a valider par un locuteur.
- Lot front 1 (7 dec) : "Voir N <categorie>" quand un seul filtre categorie est actif (countLabel par categorie, config + fichier provisoire de/ru), "lieux" generique sinon.
- - RESOLU le 7 dec (lot front 1) : Partager (AC-15) construit, feuille systeme native + repli copie du lien ("Lien copié"), e2e des deux chemins.
- Portes 2 (incontournables) et 4 (ma journee) : grisees, sans lien ni texte (pas de donnees, circuits F2.2 "a valider"). "A la une" non fait. Porte 1 : mene a la carte sans tri par distance.
- Message "Langue detectee" : reste jusqu'au choix, revient a chaque visite sans choix. Duree a decider.
- Recherche : "Recents" non code (donnee personnelle) ; ordre des suggestions lieux, categories, adresses (le mockup est illustratif) ; normalisation arabe partielle (ta marbuta et pluriels non traites), amazigh non normalise.
- Filtres : panneau T4 complet non construit, non defini. Les futurs filtres seront de la config.
- "Voir N lieux" compte toute la carte, le bandeau compte la zone visible : les deux peuvent differer.
- "Restaurants" (T0) contre "Restauration" (pastille) : contradiction du PRD, rien change.
- AC-17 et AC-39 : aucun texte de critere dans le PRD v6.2. Non testes.
- QR perime redirige (F1.2, PRD #2) : non construit. Le lien ?cat= n'est pas ecrit au PRD.
- Valeurs de travail a confirmer : 3 caracteres, 500 ms, 6 suggestions, zoom 14, delai 20 s avant "carte en echec", mode de deplacement vide (liste dans docs/TESTS.md).
- 7 langues au lieu du PRD P1 : ecart volontaire (ADR 2026-12-06-sept-langues).

## Blocages

- Deploiement du Studio : build tue localement (2 Go de RAM). Options dans ADR 2026-12-07-deploiement-studio, en attente d'Ali.
- Aucun autre blocage technique. Decisions ouvertes : voir les ADR "en attente d'Ali" dans docs/adr/.
