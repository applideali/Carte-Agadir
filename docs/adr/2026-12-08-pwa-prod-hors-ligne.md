# ADR 2026-12-08 : PWA en production, carte hors ligne activee

Statut : DECIDE par Ali (vocaux du 8 dec, 18:10 a 18:18 UTC), execute par Youssef.

## Decision (Ali)
- La PWA est mise en production sur main : toute personne l'ouvre dans un navigateur et peut l'installer.
- Elle doit marcher hors ligne : la carte s'ouvre sans reseau.
- Cela leve les reserves "en attente d'Ali" des ADR pwa-portee et pwa-cache-carte (MAP_OFFLINE passe a true).

## Ce qui est livre
- Service worker (src/pwa/sw.ts), manifeste, icones 192/512/maskable : voir JOURNAL-PWA.md et les ADR PWA du 7 dec.
- Precache de l'enveloppe : 35 entrees, 2,39 Mo (plafond dur 3 Mo, garde-fou check-precache).
- Carte hors ligne : a l'activation du SW, telechargement complet (reponse 200) de /agadir.pmtiles (2,26 Mo) dans le cache agadir-map-v1, servi ensuite avec RangeRequestsPlugin. L'archive reste hors precache. Un echec reseau n'empeche pas l'activation ; le telechargement est retente a la prochaine activation.
- Pour changer le fond de carte : incrementer MAP_VERSION (src/pwa/mapCache.ts), les anciens caches sont purges.
- UI demandee par Ali (8 dec) : favori = etoile doree (bouton Garder de la fiche, liste, onglet Favoris) ; onglet Explorer = boussole bleue (l'ancienne etoile d'Explorer est remplacee pour ne pas faire doublon) ; icone Google Maps bleue dans la feuille "Ouvrir avec". Couleurs en tokens (--favori, --explorer-blue, --gmaps-blue dans theme.css).

## Preuves (Chrome local, sur le build de production)
- Installabilite : Page.getInstallabilityErrors = [] (profil persistant).
- SW actif, controleur apres rechargement, caches : precache 35, agadir-map-v1 = pmtiles 200 de 2 255 635 o, glyphes a la demande.
- Hors ligne (reseau coupe, nouvel onglet) : /fr/ s'ouvre, fond de carte et 58 lieux affiches, bandeau "Hors connexion".

## Limites connues (non prouve)
- Installation reelle sur Android et iOS/Safari, quota et eviction du stockage iOS, 4G reelle.
- Hors ligne, les glyphes (noms sur la carte) ne sont en cache que pour les zones deja vues ; les polices arabe/tifinagh seulement apres une premiere visite.
- Les pages de langue non visitees repondent par le repli sur la page d'accueil de la langue.
- Les photos distantes ne sont pas en cache.
