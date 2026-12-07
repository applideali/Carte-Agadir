# Etat des travaux — Carte Agadir (front, PRD v6.2)

Document volatile et chiffre. Mis a jour a chaque jalon. Derniere mise a jour : 7 decembre 2026 (Youssef). Local uniquement, rien chez ASF ni chez un tiers. Absorbe l'ancien ETAT-NUIT.md.

## Tests (dernier test:all, 7 dec apres revue SRP)

- tsc racine + studio sans erreur ; Vitest 151 tests ; astro build 170 pages ; Playwright 87 tests E2E (Chrome systeme, iPhone emule), dont 18 captures de non-regression non relues par un humain.
- Logs : /tmp/ag/test-all-s1.log a s5.log (un par etape SRP, tous code 0).
- Relancer : `npm run test:all`. Playwright demarre son serveur sur dist/. Chrome systeme requis (CHROME_PATH pour changer).

## Donnees (7 dec)

- Sanity t8syjk0l, dataset production : 165 documents (20 OSM + 145 Excel), 105 zone agadir dont 49 positionnes, 60 zone souss-massa dont 39 positionnes, 77 sans position, 36 tarifs a relire, 11 geocodages ecartes, 3 quasi-doublons signales non importes, 7 zones rectifiees, 1 ligne d'en-tete "VILLE" ignoree. La feuille Restaurants contient deux tableaux (40 Agadir + 7 Souss Massa avec colonne VILLE). Preuves : /tmp/import-proof-2026-12-07.md et import-excel-report.json.
- Le front lit Sanity depuis le 7 dec (ADR 2026-12-07-bascule-sanity) : 49 lieux agadir positionnes affiches, les 20 OSM restent marques exemple. Build : 373 pages. Snapshots 768 px regeneres (46 lieux dans la zone visible), toujours non relus par un humain.
- Depot public : github.com/applideali/Carte-Agadir (visibilite publique signalee a Ali, en attente de sa decision).

## Couverture PRD prouvee (local + emulation Chrome)

Carte et marqueurs (F2.3, AC-01), langue detectee et memorisee (F1.3, AC-16) avec message A2, position au toucher (F1.4, AC-05), liste synchronisee (F2.4, AC-07), recherche (F2.5, AC-06), filtres par categorie (F2.6, AC-11), fiche (AC-08), Y aller (F3.6, AC-12), favoris (AC-14), etats 404, carte en echec, hors ligne, sans resultat, accueil aux quatre portes (F2.1, AC-40, partiel). Accessibilite automatisable : cibles 44 px, ordre de tabulation, contraste du texte (axe-core, 5 pages, hors canvas), pas de debordement horizontal en arabe.

## Non prouve

- 3 s en 4G, deuxieme ouverture en 1 s : mesures emulees seulement. Poids JS de la carte : 603 556 o gzip niveau 9 worker inclus (reference interne m2/m7) ; 355 Ko Lighthouse brotli sans worker. Deux methodes non comparables entre elles ; pour suivre une evolution, toujours la meme methode.
- GPS reel, vrai refus de permission iOS, vrais appareils, Safari, iOS. Ouverture reelle de Plans/Google Maps/Waze. Mode de deplacement par defaut de Plans (iOS avant 18.4) : non trouve.
- Lecteur d'ecran. Contraste des pictogrammes et pastilles (1.4.11), non couvert par axe-core. Police tifinagh sur un telephone qui n'en a pas.
- Captures de reference : creees par la machine, non relues.

## Ecarts PRD connus (reels, a traiter)

- Favoris : persistes (localStorage derriere FavoritesStore, tests AC-14), mais AUCUN ecran Favoris : l'onglet de la barre du bas est desactive (aria-disabled), aucune page /favoris/. Le PRD montre "Mes favoris" (pages 15 et 23, F4.1 Version 1).
- Partager un lieu (R07, Version 1, AC-15) : bouton de la fiche desactive (aria-disabled), fonction non construite.
- Portes 2 (incontournables) et 4 (ma journee) : grisees, sans lien ni texte (pas de donnees, circuits F2.2 "a valider"). "A la une" non fait. Porte 1 : mene a la carte sans tri par distance.
- Message "Langue detectee" : reste jusqu'au choix, revient a chaque visite sans choix. Duree a decider.
- Recherche : "Recents" non code (donnee personnelle) ; "Voir N plages" remplace par "Voir N lieux" ; ordre des suggestions lieux, categories, adresses (le mockup est illustratif) ; normalisation arabe partielle (ta marbuta et pluriels non traites), amazigh non normalise.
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
