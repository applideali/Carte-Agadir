# Index des ADR

Un ADR par decision, un fichier date par decision. Les ADR sont la source de verite versionnee ; le Google Doc correspondant (dossier Cartes) est la version lisible pour Ali et renvoie vers l'ADR. Seul Ali tranche : un statut "DECIDE (Hicham)" couvre un choix technique ; ce qui est visible reste a la revue d'Ali.

Regle : chaque decision = un ADR dans docs/adr/ avec une ligne "Statut :" en tete ; cet index est mis a jour dans le meme commit. Les statuts ci-dessous sont repris tels quels de la ligne "Statut :" de chaque fichier (le fichier fait foi).

Documents voisins : ../ARCHITECTURE.md (structure stable), ../ETAT.md (etat chiffre et volatile), ../../JOURNAL-PWA.md (journal brut PWA), ../TESTS.md, ../UI-GUIDELINES.md.

## Index
- [2026-12-06-architecture-front.md](2026-12-06-architecture-front.md) : 2026-12-06 : architecture front (ilots Astro, Nano Stores, shadcn, stockage maison). Statut : acceptee.
- [2026-12-06-sept-langues.md](2026-12-06-sept-langues.md) : 2026-12-06 : sept langues (fr, en, de, ru, ar, zgh, pl). Statut : acceptee (decision orale d'Ali du 6 dec). Remplace la liste a 4 langues du PRD P1 ; l'espagnol n'est pas retenu.
- [2026-12-07-bascule-sanity.md](2026-12-07-bascule-sanity.md) : 2026-12-07 : bascule du front du fichier local vers Sanity. Statut : acceptee (feu vert d'Ali du 7 dec, note vocale). Mise en oeuvre faite le 7 dec : PUBLIC_PLACE_SOURCE=file force le fichier local.
- [2026-12-07-deploiement-studio.md](2026-12-07-deploiement-studio.md) : 2026-12-07 : deploiement du Studio. Statut : EN ATTENTE D'ALI.
- [2026-12-07-exemple-et-tarifs.md](2026-12-07-exemple-et-tarifs.md) : 2026-12-07 : lieux a la fois exemples et enrichis de tarifs reels. Statut : EN ATTENTE D'ALI.
- [2026-12-07-guidelines-ui.md](2026-12-07-guidelines-ui.md) : 2026-12-07 : guidelines UI de reference. Statut : DECIDE (redigees par le PM, CONFORME Hicham le 7 dec 2026, demandees par Ali).
- [2026-12-07-import-excel.md](2026-12-07-import-excel.md) : 2026-12-07 : regles d'import de l'Excel client. Statut : acceptee (verdicts de Hicham, confirmes par Ali le 7 dec).
- [2026-12-07-liens-courts-qr.md](2026-12-07-liens-courts-qr.md) : 2026-12-07 — Liens courts et QR (brique 1). Statut : non indique dans le fichier.
- [2026-12-07-lieux-demo.md](2026-12-07-lieux-demo.md) : 2026-12-07 : lieux de demonstration reels. Statut : acceptee (note vocale d'Ali du 7 dec). Donnees et script prets (data/lieux_demo.json, scripts/import-demo.mjs) ; l'ecriture attend un jeton Sanity a usage unique.
- [2026-12-07-performance-carte.md](2026-12-07-performance-carte.md) : 2026-12-07 : performance de la carte, defi a trancher. Statut : OUVERT, A TRANCHER PAR ALI. Aucune modification de code n'est decidee par cet ADR. Redige par Hicham, relu par le PM. Version lisible pour Ali : Google Doc "ADR 2026-12-07 : challenge performance de la carte, a trancher" (dossier Cartes). Ce fichier est la source de verite versionnee  ; les mesures detaillees et l'audit classe sont en annexe de ce meme fichier (un seul fichier par decision, voulu par Ali).
- [2026-12-07-perf-methodologie.md](2026-12-07-perf-methodologie.md) : 2026-12-07 : methodologie de la performance (mesurer, classer, comparer). Statut : PROPOSE. Methode appliquee le 7 dec (Pareto et MECE demandes par Ali) ; texte non valide par Ali.
- [2026-12-07-perf-mesures-leviers.md](2026-12-07-perf-mesures-leviers.md) : 2026-12-07 : performance, mesures, leviers et Pareto au 7 dec. Statut : PROPOSE (constat date, rien de decide). Trois leviers faits sur la branche de test perf/leviers (fd550ca), desaccords internes visibles.
- [2026-12-07-perf-rendu-statique-ssr.md](2026-12-07-perf-rendu-statique-ssr.md) : 2026-12-07 : mode de rendu, statique, SSR, hybride ou ISR. Statut : PROPOSE (verdict du Consultant : hybride avec fiche en panneau ; non valide par Ali, rien implemente).
- [2026-12-07-perf-panneau-fiche-url.md](2026-12-07-perf-panneau-fiche-url.md) : 2026-12-07 : fiche en panneau sur la page carte, URL partageable. Statut : ACCEPTE pour le principe (Ali, 7 dec 18:11) ; choix A/B non confirme, apparence et source des donnees OUVERTES.
- [2026-12-07-perf-vercel-plan-paye.md](2026-12-07-perf-vercel-plan-paye.md) : 2026-12-07 : plan Vercel payant en production. Statut : ACCEPTE (Ali, 7 dec : jamais Hobby, Pro a 20 dollars en socle). Rien paye ; page tarifs a relire.
- [2026-12-07-perf-prod-apres-test-telephone.md](2026-12-07-perf-prod-apres-test-telephone.md) : 2026-12-07 : condition de mise en production de la PWA. Statut : ACCEPTE (Ali, 7 dec : pas de production avant son test telephone).
- [2026-12-07-perf-seuil-visible.md](2026-12-07-perf-seuil-visible.md) : 2026-12-07 : definition de "visible" et seuil de 3 s. Statut : PROPOSE, reponse d'Ali "Oui" ambigue, a confirmer.
- [2026-12-07-pwa-autoupdate.md](2026-12-07-pwa-autoupdate.md) : 2026-12-07 : Mise a jour automatique (autoUpdate). Statut : DECIDE (Hicham), applique.
- [2026-12-07-pwa-buildsw.md](2026-12-07-pwa-buildsw.md) : 2026-12-07 : buildSW contre generateSW. Statut : DECIDE (Hicham), applique.
- [2026-12-07-pwa-cache-carte.md](2026-12-07-pwa-cache-carte.md) : 2026-12-07 : Cache de la carte et correction sur les 206. Statut : DECIDE (Hicham), code ecrit, DESACTIVE (MAP_OFFLINE = false).
- [2026-12-07-pwa-niveaux.md](2026-12-07-pwa-niveaux.md) : 2026-12-07 : PWA, portee et niveaux. Statut : DECIDE (Hicham) ; les elements visibles restent a la revue d'Ali. Complete 2026-12-07-pwa-portee.md.
- [2026-12-07-pwa-portee.md](2026-12-07-pwa-portee.md) : 2026-12-07 : portee du mode hors ligne (PWA). Statut : EN ATTENTE D'ALI.
- [2026-12-07-pwa-precache-restreint.md](2026-12-07-pwa-precache-restreint.md) : 2026-12-07 : precache restreint. Statut : DECIDE (Hicham). Cible initiale 1,5 Mo remplacee par : "ce dont l'application a besoin pour demarrer hors ligne", plafond dur 3 Mo.
- [2026-12-07-pwa-versioning-carte.md](2026-12-07-pwa-versioning-carte.md) : 2026-12-07 : Versioning de la carte (strategie A). Statut : DECIDE (Hicham), applique au code.
- [2026-12-07-recherches-recentes.md](2026-12-07-recherches-recentes.md) : 2026-12-07 : recherches recentes (T2). Statut : DECIDE (go explicite d'Ali le 7 dec 2026 ; la maquette montrait la section "Récents", le PRD ne la specifie pas).
- [2026-12-07-revue-srp.md](2026-12-07-revue-srp.md) : 2026-12-07 : revue SRP de Hicham, reparations appliquees. Statut : acceptee (feu vert d'Ali du 7 dec, dans l'ordre propose par le rapport).
- [2026-12-07-sanity-modele-donnees.md](2026-12-07-sanity-modele-donnees.md) : 2026-12-07 : modele de donnees Sanity et regles d'ecriture. Statut : acceptee (decisions d'Ali et verdicts de Hicham du 7 dec, appuyes sur la doc officielle).
- [2026-12-07-services-identifiants.md](2026-12-07-services-identifiants.md) : 2026-12-07 : services d'hotel en identifiants. Statut : acceptee pour le stockage ; arbitrage d'affichage EN ATTENTE D'ALI.
- [2026-12-07-zgh-normalisation.md](2026-12-07-zgh-normalisation.md) : 2026-12-07 : normalisation de l'amazigh (zgh). Statut : EN ATTENTE (point ouvert, a voir plus tard).
- [2026-12-07-zones-rectangles.md](2026-12-07-zones-rectangles.md) : 2026-12-07 : zones et rectangles de validation. Statut : acceptee pour le mecanisme ; rectangle souss-massa PROPOSE, A CONFIRMER.
