# Strategie de test

Commande unique : `npm run test:all` (typecheck, Vitest, build, Playwright). Par niveau : `npm test` (Vitest), `npm run test:e2e` (Playwright, demande un `npm run build` avant), `npm run typecheck`.

## Pyramide

1. Unitaires et composants (Vitest, src/**/*.test.ts). Regles pures du domaine (src/domain), cas d'usage (src/usecases), adaptateurs, stores (src/state), messages et langues, rendu serveur des composants (react-dom/server). Rapides, sans navigateur, la grande majorite des tests.
2. Integration (Vitest) : cas d'usage branches sur un adaptateur de donnees reel (fichier JSON), config validee (languages.json, categories.json), pages .astro verifiees par leur HTML genere quand c'est utile.
3. Bout en bout (Playwright, e2e/*.spec.ts) : sur dist/, le vrai build statique servi localement, Chrome mobile emule. Peu de scenarios, un par critere d'acceptation (AC) visible par le visiteur.

TDD : test d'abord, rouge puis vert, une fonction du PRD a la fois (F2.4, F2.5, puis F1.x, F2.1, F2.6, F2.7). Chaque test porte le code AC dans son titre : `AC-06 : ...`. Recherche d'un AC : `npx vitest run -t "AC-06"` ou `npx playwright test -g "AC-06"`.

## Outils (sources)

- Vitest : https://vitest.dev/ (unitaires, integration, composants via react-dom/server).
- Playwright Test : https://playwright.dev/docs/intro (E2E). Emulation d'appareil, langue, viewport : https://playwright.dev/docs/emulation. Captures de reference `toHaveScreenshot` : https://playwright.dev/docs/test-snapshots.
- Chrome systeme (executablePath, variable CHROME_PATH) : pas de telechargement de navigateur.
- Serveur local de dist : tests-e2e/serve-dist.mjs (sert 404.html comme un hebergeur, brotli).

## Regles E2E

- Viewports : 390 (mobile), 768 (tablette), 1280 (ordinateur). iPhone emule (isMobile, hasTouch).
- Arabe : toujours verifier `dir="rtl"` sur html, et que rien ne deborde horizontalement.
- Captures toHaveScreenshot FR et AR a 390, 768, 1280 : la carte est masquee ou figee (zone de carte masquee par `mask`, animations coupees) pour que la comparaison soit stable. Les references sont creees au premier passage et relues par un humain.
- Les tests ne dependent pas du reseau externe : tout est local (tuiles PMTiles, polices, glyphes).

## Scenarios par AC (E2E)

AC-01 ouverture de la carte apres scan (carte visible, marqueurs). AC-16 langue detectee puis memorisee, racine vers la bonne langue. AC-05 lieux de la zone. AC-08 fiche d'un lieu (sections, horaires non communiques). AC-06 recherche par nom, resultats pendant la saisie, ouverture de la fiche. AC-07 liste synchronisee avec la zone visible de la carte, toucher une ligne centre la carte. AC-11 filtres par categorie. AC-14 favoris (coeur, memorise, relu apres rechargement). AC-12 Y aller (choix d'application).
Transverses : 404 sur lien inconnu (message dans la langue, lien vers la carte) ; carte en echec (tuiles bloquees, Reessayer) ; hors ligne (bandeau) ; RTL complet (arabe, sans debordement) ; changement de langue sur la fiche (la fiche reste une fiche) ; 7 langues sans cle manquante (unitaire, aucune cle vide, repli documente pour zgh).
AC-17 et AC-39 : aucun texte de critere dans le PRD v6.2 (confirme par le PM). Ils sont listes "non definis" et non testes, sauf les parties sans ambiguite. Le test "clusters au zoom" n'est pas rattache a AC-17 (lecture de Hicham, pas un texte du PRD).

## Scenarios metier "applications de cartes" (Y aller, AC-12 ; Google Maps, Waze, Plans)

Neuf scenarios. U = unitaire, E = E2E, R = reel (non prouvable en local).
1 U : separateur decimal point quelle que soit la langue (fr, ar, de, ru).
2 U : forme exacte de l'URL pour chaque application (Plans : maps.apple.com/directions?destination=LAT,LON ; Google : dir/?api=1&destination= ; Waze : ul?ll=...&navigate=yes).
3 U : une seule constante de mode de deplacement, vide par defaut ; ajoutee seulement ou l'application la documente (Plans : mode, Google : travelmode, Waze : aucun).
4 U : libelle encode (le libelle n'est pas dans l'URL ; si ajoute plus tard, encodeURIComponent).
5 U : coordonnees manquantes, le bouton Y aller n'est pas propose.
6 E : le choix d'application s'ouvre en 2 touches (AC-12) : Y aller, puis application.
7 E : pas d'application installee (AC-28) : les liens https restent utilisables dans le navigateur.
8 U : chaque lien a rel noopener.
9 R : l'ouverture reelle dans l'application, le mode par defaut de Plans (iOS avant 18.4) et le comportement hors iOS ne sont pas prouvables en local. A tester sur vrai appareil.

## Scenarios touriste (E2E)

Arrivee par QR sur une langue du telephone ; hors ligne apres une premiere visite (bandeau) ; changement de langue sans perdre sa place ; accessibilite (cibles de 44 px, libelles de boutons, ordre de tabulation) ; position refusee (message, la carte reste utilisable) ; lieu archive apres partage du lien (message dans la langue, retour a la carte).

## Ce que les tests ne prouvent pas

4G reelle et critere de 3 s (les mesures sont emulees), GPS et position reelle, vrais appareils, Safari et iOS (Chrome seulement), lecteurs d'ecran, vraie source de donnees (fichier simule), ouverture reelle des applications de cartes, rendu de polices sur un telephone sans police tifinagh. Ces points restent a verifier a la main.

## Valeurs de travail a confirmer par Ali

Ces valeurs ne viennent pas du PRD v6.2 (ou y ont le statut Propose). Elles sont nommees dans le code et testees, pas decidees.
SEARCH_MIN_CHARS = 3 (PRD T2, statut Propose, src/domain/search.ts). SEARCH_RESPONSE_MS = 500 (PRD T2, statut Propose). SEARCH_MAX_PLACES = 6 (valeur de travail, absente du PRD). FOCUS_ZOOM = 14 (valeur de travail, src/usecases/places.ts). MAP_LOAD_TIMEOUT_MS = 20000 (delai avant l'etat carte en echec). DIRECTIONS_MODE vide (arbitrage Hicham, mode de deplacement : "a decider" au PRD).
Normalisation de la recherche arabe (voyelles, alif, alef maqsura) : choix de travail. Ta marbuta et hamza sur waw ou ya non traites. Tifinagh : aucune normalisation (point ouvert).
