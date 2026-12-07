# Etat de fin de nuit, Carte Agadir (front, PRD v6.2)

Date : 6 au 7 decembre 2026. Auteur : Youssef. Local uniquement, rien chez ASF ni chez un tiers.

## Mise a jour du 7 decembre (apres la nuit)

- Sanity : acces obtenu le 7 dec. Projet t8syjk0l "Carte Agadir" (organisation personnelle d'Ali), dataset production public, plan Growth Trial 30 jours sans carte. Import reel fait et prouve : 165 documents (20 OSM + 145 Excel), 105 zone agadir dont 49 positionnes, 60 zone souss-massa dont 39 positionnes, 77 sans position. Preuves : /tmp/import-proof-2026-12-07.md et import-excel-report.json.
- Le front lit toujours le fichier local (20 lieux) ; la bascule vers Sanity au build est prete (adaptateur + test de contrat) mais non activee, en attente du feu vert d'Ali.
- Studio back-office code et teste (tsc vert) mais non deploye : build tue par manque de RAM sur la machine locale (2 Go), il faut une machine a 4 Go ou un CI.
- Correction de numerotation : le Y aller est F3.6 au PRD v6.2 (F2.7 designe autre chose) ; les deux mentions ci-dessous sont corrigees.
- Tests : 150 tests Vitest (11 fichiers) apres ajout du test de contrat des adaptateurs ; le chiffre de 138 ci-dessous date de la nuit.

## Conclusions

1. Le front couvre, en local et en emulation Chrome, les fonctions suivantes du PRD v6.2 : carte et marqueurs (F2.3, AC-01), langue detectee et memorisee (F1.3, AC-16) avec message A2, position au toucher (F1.4, AC-05), liste synchronisee (F2.4, AC-07), recherche (F2.5, AC-06), filtres par categorie (F2.6, AC-11), fiche (AC-08), Y aller (F3.6, AC-12), favoris (AC-14), etats 404, carte en echec, hors ligne, sans resultat, accueil aux quatre portes (F2.1, AC-40, partiel).
2. Rien n'est prouve sur vrai telephone, en 4G, ni sur Safari. Le critere de 3 s n'est pas prouve (mesures emulees).
3. Plusieurs points sont partiels ou hors PRD et attendent une decision d'Ali (section "Ecarts").
4. Resultat unique d'un seul lancement de `npm run test:all` (tsc, Vitest, build, Playwright), sortie complete, code de sortie 0 : tsc sans erreur, Vitest 10 fichiers et 138 tests passes (puis 11 fichiers et 150 tests le 7 dec, voir mise a jour), build 170 pages, Playwright 87 tests E2E passes en 1 min 36 (Chrome systeme, iPhone emule), dont 18 captures de non-regression. Les captures n'ont pas ete relues par un humain.

## Fait et prouve (preuve entre parentheses)

- Etats et langues : 7 langues dans la config, pluriels par Intl, 404, etats d'erreur (tests unitaires, E2E 404, carte en echec, hors ligne).
- F1.1 AC-01 : carte avec marqueurs, sans compte (E2E f1-entree).
- F1.3 AC-16 : racine vers la langue du telephone (de, ar, pl, fr), inconnue vers fr, langue choisie gardee, message "Langue detectee" (unitaire showWelcome, E2E).
- F1.4 AC-05 : aucune demande de position au chargement, une au toucher, acceptee ou refusee la carte marche (E2E, permissions simulees).
- F2.4 AC-07 : toucher une ligne centre la carte et ouvre l'apercu, la liste suit la zone, le compteur egale les lignes en FR et AR (E2E ac07, unitaire focusTarget).
- F2.5 AC-06 : 3 caracteres, suggestions lieu, categorie, adresse, en moins de 500 ms en emulation, ouverture de la fiche, aucun resultat, arabe sans hamza, croix 44 px, texte d'aide sur 2 lignes (unitaire, E2E).
- F2.6 AC-11 : une categorie, combiner, retirer, Effacer les filtres, Voir N lieux, lien ?cat= (E2E ac11, t0-categories, unitaire countMatching et categoriesFromQuery).
- F3.6 AC-12 : choix en 2 touches, 3 liens avec point decimal, noopener, cas sans application simule (unitaire d'URL, E2E ac12).
- AC-08 fiche et AC-14 favoris (E2E transverses).
- Accessibilite automatisable : cibles 44 px, ordre de tabulation, contraste du texte (axe-core, regle color-contrast, 5 pages, hors canvas de la carte), pas de debordement horizontal en arabe.

## Non prouve

- 3 s en 4G, deuxieme ouverture en 1 s : mesures emulees, ne prouvent rien (poids JS : 603 075 o gzip worker inclus, 355 Ko Lighthouse brotli sans worker, deux methodes, voir docs/ARCHITECTURE.md).
- GPS reel, vrai refus de permission iOS, vrais appareils, Safari, iOS.
- Ouverture reelle de Plans, Google Maps, Waze. Mode de deplacement par defaut de Plans (iOS avant 18.4) : non trouve.
- Lecteur d'ecran. Contraste des pictogrammes et pastilles (1.4.11), non couvert par axe-core.
- Police tifinagh sur un telephone qui n'en a pas.
- Vraie source de donnees : au moment de la nuit, la source reelle n'etait pas branchee. Depuis le 7 dec : Sanity importe et adapteur pret, bascule du front non activee (decision d'Ali).
- Captures de reference : creees par la machine, non relues.

## Ecarts et points a decider par Ali

- 7 langues au lieu de la liste du PRD : ecart volontaire (decision orale d'Ali du 6 decembre). Traductions provisoires, a valider par un locuteur. zgh : 3 cles.
- Portes 2 (incontournables) et 4 (ma journee) : grisees, sans lien ni texte (pas de donnees, circuits F2.2 "a valider"). "A la une" non fait.
- Porte 1 : mene a la carte, sans tri par distance ni "a moins de 15 min a pied".
- Message "Langue detectee" : reste jusqu'au choix d'une langue, revient a chaque visite sans choix. Duree a decider (croix, disparition au toucher).
- Recherche : "Recents" non code (donnee personnelle). "Voir N plages" remplace par "Voir N lieux" (bouton de filtre). Ordre des suggestions : lieux, categories, adresses (l'ordre du mockup est illustratif).
- Filtres : panneau T4 complet (acces, pour qui, quand) non construit, non defini. Les futurs filtres seront de la config.
- "Voir N lieux" compte toute la carte, le bandeau compte la zone visible : les deux peuvent differer.
- "Restaurants" (T0) contre "Restauration" (pastille) : contradiction du PRD, rien change.
- AC-17 et AC-39 : aucun texte de critere dans le PRD v6.2. Non testes.
- QR perime redirige (F1.2, PRD #2) : non construit.
- Valeurs de travail a confirmer : 3 caracteres, 500 ms, 6 suggestions, zoom 14, delai de 20 s avant "carte en echec", mode de deplacement vide (liste dans docs/TESTS.md).
- Normalisation de la recherche : arabe (alif, voyelles, alef maqsura) fait ; ta marbuta et pluriels arabes non traites ; amazigh non normalise (point ouvert).
- Le lien ?cat= du choix de categorie n'est pas ecrit au PRD.

## Blocages

Aucun blocage technique. Decisions attendues d'Ali : les points ci-dessus. (7 dec : Sanity importe, voir mise a jour ; deploiement du Studio bloque par la RAM locale, options transmises.)

## Comment relancer

`npm run test:all` (tsc, Vitest, build, Playwright). Playwright demarre son propre serveur sur dist/. Chrome systeme requis (CHROME_PATH pour changer).
