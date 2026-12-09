# Etat des travaux — Carte Agadir (front, PRD v6.2)

Document volatile et chiffre. Mis a jour a chaque jalon. Derniere mise a jour : 9 decembre 2026 (chiffres de tests et jalons PWA / mock / hors ligne ci-dessous ; les sections anterieures datees du 7 dec sont historiques) (Youssef ; section Performance ajoutee par Hicham). Local uniquement, rien chez ASF ni chez un tiers. Absorbe l'ancien ETAT-NUIT.md.

## Etat au 9 dec 2026 (chiffres reels, remplacent ceux du 7 dec ci-dessous)

- Tests (passe du 9 dec sur 9f01e53) : Vitest 236/236 ; Playwright 118/118 (3 parties 40+40+38, captures visuelles regenerees) apres le correctif de la page de repli (de936a0) ; build 499 pages, precache 43 entrees / 2 420 Ko.
- Jalons : 8 dec PWA en prod (7e50fe9) ; 8-9 dec donnees de demo Sanity en prod (e6e6835, 12 documents, 38 images, badges "Donnee de demo") ; 9 dec lot hors ligne en prod (9f01e53, deploiement carte-agadir-luvd5f81v) : page de repli 7 langues, photos 800/1600 (29-67 Ko mesures), purge quota, enregistrement par le plugin. ADR : docs/adr/2026-12-09-hors-ligne-lot.md.
- Bug corrige : second bloc `ul.fi-fields` sur la fiche (doublon "Telephone"), un seul bloc desormais ; test e2e osm-2.
- Corrige le 9 dec : page "Hors ligne" stylee (ADR section 8). Ouvert : CORS Sanity (photos opaques), nettoyage telephone osm-2 (accord d'Ali), palette vive non deployee, PRD transport en attente de validation, tests iPhone/Android reels.

## Tests (derniere passe complete, 7 dec apres les lots 3, 6, 9 et le premier lot guidelines UI)

- tsc racine sans erreur ; Vitest 195 tests ; astro build 478 pages ; Playwright 106 tests E2E (Chrome systeme, iPhone emule), dont 18 captures de non-regression, creees par la machine et toujours non relues par un humain. Le garde-fou des guidelines UI (src/styles/ui-guidelines.test.ts, 8 tests) fait partie de la suite.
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

- 3 s en 4G, deuxieme ouverture en 1 s : mesures emulees seulement. Etat au 7 dec : carte visible a 7,4 s a froid sur le profil emule, 3 s non atteignable par les octets seuls ; detail, methode et audit en annexe de docs/adr/2026-12-07-performance-carte.md (decision ouverte). Poids JS de la carte : 603 556 o gzip niveau 9 worker inclus (reference interne m2/m7) ; 355 Ko Lighthouse brotli sans worker. Deux methodes non comparables entre elles ; pour suivre une evolution, toujours la meme methode.
- GPS reel, vrai refus de permission iOS, vrais appareils, Safari, iOS. Ouverture reelle de Plans/Google Maps/Waze. Mode de deplacement par defaut de Plans (iOS avant 18.4) : non trouve.
- Lecteur d'ecran. Contraste des pictogrammes et pastilles (1.4.11), non couvert par axe-core. Police tifinagh sur un telephone qui n'en a pas.
- Captures de reference : creees par la machine, non relues.

## Brique liens courts / QR (7 dec, go d'Ali)

- Construit : config/shortlinks.json (source unique, code agadir -> racine), vercel.json genere (une regle 307 exacte, aucun joker), scripts/make-qr.mjs (SVG + PNG par code dans out/qr/, correction M, 6 cm / zone 4 modules / 300 dpi a valider imprimeur), serveur de test rejouant les regles depuis la config.
- Tests : config (cibles relatives, codes, doublons, origine), sync vercel.json, e2e de-DE stockage vide (chaine /q/agadir -> / -> /de/ sans parametre, interface en allemand, carte chargee, 307 exige, 301/308 refuse, temps mesure et annote), code inconnu = 404, /q/https://evil.com = 404.
- Verifie a la main sur le deploiement (7 dec) : /q/agadir -> 307 avec Location https://carte-agadir.vercel.app/ ; /q/code-inconnu -> 404 ; /q/https:%2F%2Fevil.com -> 404. Reste non prouve : la 4G reelle.
- Reporte (decisions d'Ali) : comptage des scans (fonction + loi 09-08), QR par lieu (option A), domaine client definitif (origin de la config a changer alors).

## Ecarts PRD connus (reels, a traiter)

- RESOLU le 7 dec (lot front 3) : l'ecran Favoris existe, voir son entree ci-dessous.
- Lot front 2 (7 dec) : galerie creditee (F3.2/AC-23), forme validee par Ali (voice 08:46) : bande defilante au doigt, compteur k/N + credit sur chaque photo (ou "Crédit : à renseigner"), plein ecran au toucher avec zoom borne 1-4 (boutons +/-, pincement natif), plafond 6 photos (proposition PM, le PRD ne fixe aucun nombre), premiere image chargee avec la page, autres a la demande. domain/gallery.ts (plafond, filtre url vide) + ilot Gallery + logique pure lib/galleryView.ts. NON PROUVE avec de vraies photos : 0 photo dans Sanity au 7 dec, le rendu reel attend les photos du client ; l'etat "Photo non communiquée" sans photo est prouve (e2e ac23 + instantanes visuels). Clefs i18n zoomIn/zoomOut : de/ru/pl/ar/zgh PROVISOIRES.
- Lot front 2 : 3D non construite (classement PRD "plus tard", confirme par Ali le 7 dec) ; le champ model3d existant reste inchange.
- Lot front 3 (7 dec) : ecran Favoris (G1, F4.1/AC-14) : page /favoris/ "Mes favoris (N)", liste des lieux gardes (stockage local, sans compte), etat vide avec mode d'emploi, bouton "Voir sur la carte", onglet Favoris active dans la barre du bas. NON PROUVE : "meme sans reseau" du PRD, car le cache hors ligne depend de la PWA (decision d'Ali toujours ouverte) ; la liste est bien enregistree sur l'appareil. i18n (myFavorites, favoritesEmpty*, seeOnMap) : de/ru/pl/ar/zgh PROVISOIRES.
- Arbitrage d'Ali du 7 dec (voice 09:15, delegue "faites ce qui est le mieux, la bonne pratique") : fiche, 5 premiers services puis "+ X autres" au-dela, donnees conservees (SERVICES_MAX=5 dans src/lib/ficheFields.ts). i18n moreOthers : de/ru/pl/ar/zgh PROVISOIRES.
- Lot front 1 (7 dec) : champs propres a la categorie (F3.12/AC-32) par mapping config/categories.json (ficheFields) + registre de formateurs src/lib/ficheFields.ts, aucun if par categorie. Etoiles et prix "dès" deja sous le titre (maquette PRD), donc ficheFields hebergement = capacite + services seulement, jamais affiches deux fois. Champ sans donnee masque (AC-09), aucun repli silencieux de langue. Libelles i18n nouveaux (fieldStars, fieldPriceFrom, fieldCapacity, fieldServices, seeCategoryResults, countLabel, linkCopied) : fr/en relus, de/ru/pl/ar/zgh PROVISOIRES a valider par un locuteur.
- Lot front 1 (7 dec) : "Voir N <categorie>" quand un seul filtre categorie est actif (countLabel par categorie, config + fichier provisoire de/ru), "lieux" generique sinon.
- - RESOLU le 7 dec (lot front 1) : Partager (AC-15) construit, feuille systeme native + repli copie du lien ("Lien copié"), e2e des deux chemins.
- Portes 2 (incontournables) et 4 (ma journee) : grisees, sans lien ni texte (pas de donnees, circuits F2.2 "a valider"). "A la une" non fait. Porte 1 : mene a la carte sans tri par distance.
- Message "Langue detectee" : reste jusqu'au choix, revient a chaque visite sans choix. Duree a decider.
- RESOLU le 7 dec (lot front 6) : "Recents" code, voir son entree ci-dessous. Reste : ordre des suggestions lieux, categories, adresses (le mockup est illustratif) ; normalisation arabe partielle (ta marbuta et pluriels non traites), amazigh non normalise.
- Filtres : panneau T4 complet non construit, non defini. Les futurs filtres seront de la config.
- "Voir N lieux" compte toute la carte, le bandeau compte la zone visible : les deux peuvent differer.
- "Restaurants" (T0) contre "Restauration" (pastille) : contradiction du PRD, rien change.
- AC-17 et AC-39 : aucun texte de critere dans le PRD v6.2. Non testes.
- QR perime redirige (F1.2, PRD #2) : non construit. Le lien ?cat= n'est pas ecrit au PRD.
- Valeurs de travail a confirmer : 3 caracteres, 500 ms, 6 suggestions, zoom 14, delai 20 s avant "carte en echec", mode de deplacement vide (liste dans docs/TESTS.md).
- 7 langues au lieu du PRD P1 : ecart volontaire (ADR 2026-12-06-sept-langues).

- Lot front 6 (7 dec) : recherches recentes (T2, go explicite d'Ali, qui leve la reserve "donnee personnelle" : rien ne quitte l'appareil). Section "Recents" au focus de la recherche quand la saisie est vide ; seul un choix de suggestion est garde (lieu ou categorie), jamais la frappe ; 5 max (MAX_RECENTS=5, valeur de travail), dedoublonne par kind+id, plus recent en tete ; cle localStorage agadir.recherches.v1, aucun envoi serveur ; lecture defensive (JSON corrompu ignore). src/lib/recentSearches.ts (pur, 4 tests) + panneau dans MapScreen. Non construit : bouton d'effacement des recents (non demande ; la liste tourne toute seule). Point faible connu : le libelle garde est fige au moment du choix (un renommage Sanity n'y est pas reflete). i18n recentSearches : de/ru/pl/ar/zgh PROVISOIRES.
- Lot front 9 (7 dec) : Reglages F4.5/AC-13. La page Plus regroupe langue (existait) et "Retirer mes favoris (N)" : un toucher vide la liste gardee sur l'appareil (clearFavorites, test AC-13). R12/R15 du PRD restent "a decider" : rien construit.
- Tri par distance (7 dec, verifie) : la liste est triee par distance depuis la position du visiteur quand la geolocalisation est active, depuis le centre de la carte sinon (domain/mapView.visibleRows). Aucun chantier restant sans nouvelle exigence.
- Portes 2 (incontournables) et 4 (ma journee / circuits, F2.2) : toujours bloquees, meme traitement que le T4 : pas de base PRD sans nouvelle decision (incontournables = liste editoriale a choisir, aucune donnee ; circuits = "a decider, trace complet / Non trouve"). Rien construit.
- T4 (panneau de filtres riche) : decision d'Ali du 7 dec, proposition documentee "a venir, hors version actuelle" par le PM (filtres, ecran, champs Sanity open-closed, comportement a donnees vides) ; rien construit, rien ne change dans l'app.
- Guidelines UI (7 dec) : docs/UI-GUIDELINES.md (v2, CONFORME Hicham) est la reference ; 49 regles U-01 a U-49. Premier lot d'application : tokens --space-*, --text-*, --z-*, --scrim* ; garde-fou automatique src/styles/ui-guidelines.test.ts (U-01, U-06, U-23, U-28, U-34, U-36, U-45 + exceptions datees dans tests/ui-exceptions.json, echeances 14 et 21 dec, la liste ne peut que diminuer) ; capitales retirees (legende, titre de section recherche) ; couleurs en dur de la galerie en variables ; 13 z-index en tokens ; boutons "Voir sur la carte" et "Retirer mes favoris" conformes U-05 ; anneau :focus-visible 2 px (U-26) ; prefers-reduced-motion (U-39). Reste en migration lot par lot : 24 espacements et 16 tailles de texte hors echelle (exceptions datees), zone tactile des marqueurs 32 px (exception datee, zone invisible 44 px prevue), tokens --shadow-* et --radius-* a creer (U-46).
- Lot finition D1-D5 (7 dec, retour PM apres passe visuelle) : legende AR empilee au-dessus du bouton localiser a gauche (elle couvrait l'epingle Culture, U-12/U-38) ; pastilles de categories defilent bord a bord (marge de coupe retiree du conteneur, U-02/U-12) ; sections de la page Plus espacees de 24 px (U-03) ; titre "Recents" aligne sur le bord des lignes de resultat (U-07) ; titres d'ecran Plus et Favoris en 22 px gras 700 (U-34 a U-38) ; pastilles de langue a 44 px mesures en prod FR et AR (U-17), test e2e U-17 etendu a Plus avec selecteur corrige (l'ancien ne correspondait a rien, passage vacieux possible). Prouve : tsc, vitest 195, e2e cibles (a11y-gabarit 11, f1 14, transverses 13, ac06 7, ac06b 2, ac07 5, ac13 1, ac14 11, smoke 7, t0 5), visuel fr+ar 18/18 (instantanes regeneres, toujours en attente de relecture humaine), verification visuelle sur captures prod. Question donnee signalee au PM : "Agadir Marina" (plages) et "Marina d'Agadir" (pratique) sont deux documents Sanity distincts a 305 m, probablement le meme lieu reel ; dedoublonnage a l'import non declenche (regles : nom exact ou moins de 50 m) ; decision de donnee, pas de bug. Question produit pour Ali : deux boutons Partager sur la fiche, rien change.
- D6 (7 dec, retour PM, RESOLU) : sur Plus, l'etat vide "Aucun favori enregistre" etait indente de 16 px par rapport au titre de section Favoris (U-07). Cause : le padding 8/16 du bouton .pl-clear s'appliquait aussi au texte vide. Correctif : padding retire du texte seul (.pl-clear-empty), bouton inchange. Test e2e d'alignement texte-titre ajoute en fr et ar (rouge avant, vert apres).

## Performance de la carte (7 dec, DEFI OUVERT, a trancher par Ali)

- Mesure emulee a froid (slow 4G 1,6 Mbit/s, CPU x4, preview fzlimwb1b) : fond de carte visible 7,4 s, marqueur tapable 7,5 a 8,0 s, 923 Ko dont JS 455 et polices 332. Deuxieme visite avec service worker : 1,8 s (local). Fiche a froid sans photo : LCP 648 ms. Detail : annexe de docs/adr/2026-12-07-performance-carte.md.
- Leviers connus : QR direct moins 0,45 s (local), fusion Medium et Italic moins 0,5 s, service worker apres idle environ 0 mesure, decoupage de MapScreen non mesure. Le gain "moins 2,9 s" par elagage des polices arabe et tifinagh est INVALIDE (plages necessaires).
- Decisions attendues d'Ali : definition de "visible", profil, QR (carte, carte centree, fiche), image fixe, fusion des polices, etat de la carte au retour, plan Vercel Pro (prix non releve), go D et F, langues. Voir l'ADR.
- Non mesure : vrai telephone, iPhone, vraie 4G, photos, decoupage, style allege.

## Point d'arret (7 dec, pause d'Ali)

Ou nous nous sommes arretes : tout ce que le PRD v6.2 specifie et qui etait constructible sans nouvelle decision est livre, teste et deploye en prod (HEAD cf7a1e0, carte-agadir.vercel.app). Passe visuelle du PM validee ecran par ecran en FR et AR ; les 6 defauts de finition (D1-D6) sont corriges et reverifies. Suites vertes : tsc, Vitest 195, Playwright 106, visuel fr+ar 18/18, build 478 pages. Docs (ARCHITECTURE, ADR, ETAT) actualises au meme commit.

Decisions en attente d'Ali (liste exhaustive, rien de construit sans elles) :
1. Doublon Marina : "Agadir Marina" (plages, osm-10) et "Marina d'Agadir" (pratique, x-demo-marina-agadir), deux fiches a 305 m, probablement le meme lieu reel. Fusionner, n'en garder qu'une, ou laisser les deux.
2. Photos de demo : importer ou non des photos de demonstration pour prouver la galerie visuellement (posee le 7 dec, sans reponse). 0 photo dans Sanity : la galerie n'est pas prouvee avec de vraies photos.
3. Deux boutons Partager sur la fiche (icone ronde + bouton des actions) : n'en garder qu'un ?
4. T4 (panneau de filtres riche) : proposition PM documentee "a venir, hors version actuelle", a trancher.
5. Porte 2 (incontournables) : liste editoriale a choisir, aucune donnee.
6. Porte 4 (ma journee / circuits, F2.2) : trace complet "a decider", rien de construit.
7. (RESOLU le 8 dec, ordre d'Ali : PWA en prod, carte hors ligne, voir ADR 2026-12-08) PWA / mode hors ligne : bloquait la preuve du "meme sans reseau" du PRD (favoris, cache).
8. QR perime (F1.2) : comportement non construit, le lien ?cat= n'est pas ecrit au PRD.
9. QR par lieu : decision restee ouverte.
10. Bouton "Tout effacer" des recherches recentes : non construit, non demande ; la liste tourne toute seule (5 max).
11. Repo GitHub applideali/Carte-Agadir : public ou prive.
12. Deploiement du Studio Sanity : build tue localement (2 Go), options dans ADR 2026-12-07-deploiement-studio.
13. Domaine client.
14. Comptage loi 09-08.
15. Acces gestionnaire.
16. Duree d'affichage du message "Langue detectee" : a decider.

Restes techniques connus (pas des decisions, suivis ici pour la reprise) :
- Traductions de/ru/pl/ar/zgh provisoires, a valider par un locuteur natif (inclut le titre de section "Decider" en arabe).
- Marqueurs 32 px : zone tactile invisible 44 px prevue, exception datee dans tests/ui-exceptions.json (echeances 14 et 21 dec) ; migration guidelines lot par lot (24 espacements, 16 tailles de texte, tokens --shadow-* et --radius-* a creer).
- U-43 : balisage lang/dir des noms latins dans les pages arabes, pas encore applique.
- Instantanes visuels regeneres a chaque lot, toujours en attente de relecture humaine.
- Classe utilitaire .uppercase inutilisee dans le bundle, a nettoyer un jour (pas une violation).
- Valeurs de travail a confirmer : 3 caracteres, 500 ms, 6 suggestions, zoom 14, delai 20 s avant "carte en echec", mode de deplacement vide (liste dans docs/TESTS.md).
- AC-17 et AC-39 : aucun critere dans le PRD v6.2, non testes.
- "Restaurants" (T0) contre "Restauration" (pastille) : contradiction du PRD, rien change.

## Blocages

- Deploiement du Studio : build tue localement (2 Go de RAM). Options dans ADR 2026-12-07-deploiement-studio, en attente d'Ali.
- Aucun autre blocage technique. Decisions ouvertes : voir les ADR "en attente d'Ali" dans docs/adr/.

## 8 dec (soir) : PWA en prod, hors ligne, UI

- Ordre d'Ali (vocaux 18:10-18:18 UTC) : PWA sur main, ouverte a tous, installable, carte hors ligne ; favoris = etoile doree ; Explorer = boussole bleue ; icone Google Maps bleue dans "Ouvrir avec". Detail et preuves : docs/adr/2026-12-08-pwa-prod-hors-ligne.md.
- Non prouve : installation reelle Android/iOS, quota iOS, 4G.
