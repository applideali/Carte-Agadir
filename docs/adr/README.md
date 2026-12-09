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
- [2026-12-07-liens-courts-qr.md](2026-12-07-liens-courts-qr.md) : 2026-12-07 — Liens courts et QR (brique 1). Statut : DECIDE (go d'Ali du 7 dec, d'apres docs/ETAT.md).
- [2026-12-07-lieux-demo.md](2026-12-07-lieux-demo.md) : 2026-12-07 : lieux de demonstration reels. Statut : acceptee (note vocale d'Ali du 7 dec). Donnees et script prets (data/lieux_demo.json, scripts/import-demo.mjs) ; l'ecriture attend un jeton Sanity a usage unique.
- [2026-12-07-performance-carte.md](2026-12-07-performance-carte.md) : 2026-12-07 : performance de la carte, defi a trancher. Statut : OUVERT, A TRANCHER PAR ALI. Aucune modification de code n'est decidee par cet ADR. Redige par Hicham, relu par le PM. Version lisible pour Ali : Google Doc "ADR 2026-12-07 : challenge performance de la carte, a trancher" (dossier Cartes). Ce fichier est la source de verite versionnee  ; les mesures detaillees et l'audit classe sont en annexe de ce meme fichier (un seul fichier par decision, voulu par Ali).
- [2026-12-07-pwa-autoupdate.md](2026-12-07-pwa-autoupdate.md) : 2026-12-07 : Mise a jour automatique (autoUpdate). Statut : DECIDE (Hicham), applique.
- [2026-12-07-pwa-buildsw.md](2026-12-07-pwa-buildsw.md) : 2026-12-07 : buildSW contre generateSW. Statut : DECIDE (Hicham), applique.
- [2026-12-07-pwa-cache-carte.md](2026-12-07-pwa-cache-carte.md) : 2026-12-07 : Cache de la carte et correction sur les 206. Statut : DECIDE (Hicham), ACTIVE le 8 dec sur ordre d'Ali (MAP_OFFLINE = true).
- [2026-12-07-pwa-niveaux.md](2026-12-07-pwa-niveaux.md) : 2026-12-07 : PWA, portee et niveaux. Statut : DECIDE (Hicham) ; les elements visibles restent a la revue d'Ali. Complete 2026-12-07-pwa-portee.md.
- [2026-12-07-pwa-portee.md](2026-12-07-pwa-portee.md) : 2026-12-07 : portee du mode hors ligne (PWA). Statut : DECIDE (ADR 2026-12-08-pwa-prod-hors-ligne.md, decision d'Ali du 8 dec).
- [2026-12-07-pwa-precache-restreint.md](2026-12-07-pwa-precache-restreint.md) : 2026-12-07 : precache restreint. Statut : DECIDE (Hicham). Cible initiale 1,5 Mo remplacee par : "ce dont l'application a besoin pour demarrer hors ligne", plafond dur 3 Mo.
- [2026-12-07-pwa-versioning-carte.md](2026-12-07-pwa-versioning-carte.md) : 2026-12-07 : Versioning de la carte (strategie A). Statut : DECIDE (Hicham), applique au code.
- [2026-12-07-recherches-recentes.md](2026-12-07-recherches-recentes.md) : 2026-12-07 : recherches recentes (T2). Statut : DECIDE (go explicite d'Ali le 7 dec 2026 ; la maquette montrait la section "Récents", le PRD ne la specifie pas).
- [2026-12-07-revue-srp.md](2026-12-07-revue-srp.md) : 2026-12-07 : revue SRP de Hicham, reparations appliquees. Statut : acceptee (feu vert d'Ali du 7 dec, dans l'ordre propose par le rapport).
- [2026-12-07-sanity-modele-donnees.md](2026-12-07-sanity-modele-donnees.md) : 2026-12-07 : modele de donnees Sanity et regles d'ecriture. Statut : acceptee (decisions d'Ali et verdicts de Hicham du 7 dec, appuyes sur la doc officielle).
- [2026-12-07-services-identifiants.md](2026-12-07-services-identifiants.md) : 2026-12-07 : services d'hotel en identifiants. Statut : acceptee pour le stockage ; arbitrage d'affichage EN ATTENTE D'ALI.
- [2026-12-07-zgh-normalisation.md](2026-12-07-zgh-normalisation.md) : 2026-12-07 : normalisation de l'amazigh (zgh). Statut : EN ATTENTE (point ouvert, a voir plus tard).
- [2026-12-07-zones-rectangles.md](2026-12-07-zones-rectangles.md) : 2026-12-07 : zones et rectangles de validation. Statut : acceptee pour le mecanisme ; rectangle souss-massa PROPOSE, A CONFIRMER.
- [2026-12-08-pwa-prod-hors-ligne.md](2026-12-08-pwa-prod-hors-ligne.md) : 2026-12-08 : PWA en production, carte hors ligne activee, etoile doree, boussole Explorer. Statut : DECIDE par Ali.
- [2026-12-09-hors-ligne-lot.md](2026-12-09-hors-ligne-lot.md) : 2026-12-09 : lot hors ligne (repli, photos, enregistrement SW, doublon Telephone). Statut : ACCEPTE et IMPLEMENTE (9f01e53, prod 9 dec.).
- [2026-12-09-palette-officielle-direction-ui.md](2026-12-09-palette-officielle-direction-ui.md) : 2026-12-09 : palette officielle et direction UI, decisions D1-D7, lot 1 jetons. Statut : DECIDE par Ali ; lot 1 IMPLEMENTE sur branche, EN ATTENTE de sa validation sur captures avant prod.

- [2026-12-09-pmtiles-range-vercel.md](2026-12-09-pmtiles-range-vercel.md) : 2026-12-09 : réponses 416 sur agadir.pmtiles en prod (CDN). Statut : PROPOSE, correctif validé en preview seulement, prod EN ATTENTE du go d Ali.

- [2026-12-09-logo-v9-1.md](2026-12-09-logo-v9-1.md) : 2026-12-09 : logo V9-1 (icônes PWA, favicon). Statut : DECIDE par Ali, implémenté sur branche, prod après contrôle Grey.

- [2026-12-09-splash-et-invitation-installation.md](2026-12-09-splash-et-invitation-installation.md) : 2026-12-09 : splash Teal et invitation à installer. Statut : DECIDE par Ali, implémenté sur branche ; arabe à relire par un natif.

Documentation d'ensemble de la PWA : [../PWA.md](../PWA.md).
