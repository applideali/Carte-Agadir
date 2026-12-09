# PRD : couche Transport (GTFS) de Carte Agadir

Statut : PROPOSITION pour validation d'Ali (8 déc. 2026). Rien n'est implémenté. Ali a dit oui à la couche transport comme cœur du produit, PRD d'abord.

## 1. Objectif
Depuis une fiche ou la carte, le visiteur sait quel bus ou Trambus prendre, où monter, combien d'arrêts, où descendre, et ce qui reste utilisable sans réseau. Interface propre à Carte Agadir (7 langues, PWA, hors ligne).

## 2. Périmètre v1 (proposé)
1. Couche « Transport » sur la carte : arrêts et tracés des lignes (bus ALSA Agadir, Trambus Amalway).
2. Fiche d'arrêt : lignes qui y passent, prochains passages (horaires théoriques, ou fréquence sans horaires), source et date.
3. Fiche de ligne : tracé, arrêts dans l'ordre, terminus, tarif si publié.
4. Depuis une fiche lieu : « Arrêts proches » (distance à pied).
5. Hors v1 : itinéraire complet avec correspondances (v2), temps réel (v3, seulement si l'opérateur fournit un flux GTFS-Realtime).

## 3. Sources de données : constaté / déduit
Constaté (pages lues le 8 déc. 2026) :
- Aucun flux GTFS urbain d'Agadir dans sites.gtfs.zone (https://sites.gtfs.zone/countries/ma/en/) ni busmaps.com (https://busmaps.com/en/morocco/feedlist) : seulement Casablanca, ONCF/Supratours, Tanger-Tétouan. Transitland : arrêts nommés « Agadir » qui sont des gares, pas un réseau urbain (déduit).
- ALSA Agadir déclare un GPS temps réel et un partenariat « Google Transit » (https://www.alsa.ma/agadir/technologies). Déclaration de l'opérateur, non vérifiée. Un flux donné à Google n'est pas une licence pour nous.
- Trambus Amalway (BHNS) en service depuis le 7 mai 2026 (https://fr.wikipedia.org/wiki/Amalway_Agadir_Trambus ; https://lenew.ma/agadir-lance-amalway-premiere-ligne-bus-bhns/). Site https://beta.amalway.ma/.
- Projet tiers MIT « Tobis » (https://github.com/zkousama/tobis) : son auteur affirme que Google Maps a cessé d'afficher les bus d'Agadir (non prouvé) et qu'il n'y a pas d'horaires officiels pour la plupart des lignes ; il reconstruit lignes et tarifs depuis alsa.ma et OpenStreetMap.
- OpenStreetMap a une convention de relations bus « ALSA Agadir » (https://wiki.openstreetmap.org/wiki/Agadir), licence ODbL (attribution). Complétude : NON PROUVÉE (Overpass public inaccessible depuis nos outils).
Interdit : copier ou scraper Google Maps / Google Transit. « D'après Google Maps comme data » est traduit en : même expérience utilisateur, avec des données qu'on a le droit d'utiliser. À confirmer par Ali.

## 4. Options de données (à décider)
| Option | Contenu | Droits | Risque |
|---|---|---|---|
| A. Flux GTFS officiel demandé à ALSA / Agadir Mobilité / Amalway | lignes, arrêts, horaires | accord écrit | délai, réponse non garantie ; le dossier officiel se joue ici |
| B. OpenStreetMap (relations bus + arrêts) | tracés, arrêts, ordre | ODbL, attribution | complétude à mesurer ; pas d'horaires |
| C. Lignes et tarifs publiés sur alsa.ma | lignes, arrêts, tarifs | non établis (© ALSA) | accord écrit avant réutilisation |
| D. Saisie via Sanity | corrections, annonces | nôtres | maintenance |
Recommandation (déduit) : B pour démarrer, A en parallèle (cible), C seulement après accord, D pour corriger. Modèle GTFS interne : un flux officiel se branche sans changer l'UI.

## 5. Modèle de données
Fichiers GTFS (stops, routes, trips, stop_times, shapes) produits au build dans `public/data/transport/`, versionnés, chaque fait avec source, licence, date. Pas de base serveur. Désaccord entre sources : opérateur, puis OSM, jamais une saisie sans source. Aucun horaire inventé : « fréquence indicative » ou « horaire non communiqué ».

## 6. Stratégie hors ligne
PWA ne veut pas dire « tout marche sans réseau » : seul ce qui a été mis en cache fonctionne.
| Élément | Hors ligne ? | Comment |
|---|---|---|
| Application, pages visitées, carte d'Agadir | Oui (mesuré en prod) | précache + archive pmtiles |
| Données transport (arrêts, lignes, tracés) | Oui par conception | petit jeu précaché avec l'app, mis à jour par version (taille < 1 Mo, à mesurer) |
| Prochains passages | Partiel | horaires théoriques si publiés : oui ; temps réel : non, message clair |
| Photos Sanity | Seulement celles déjà ouvertes en ligne | cache à la demande, 60 entrées (voir PWA.md) |
| Contenu Sanity mis à jour | Non avant réouverture en ligne | contenu figé au build |
Toute donnée hors ligne affiche sa date, et un bandeau signale le mode hors ligne. Test à écrire : parcours arrêt puis ligne hors ligne.

## 7. Questions pour Ali
1. Valide-t-il « données légales, pas de Google » et l'ordre B puis A ?
2. Itinéraire complet : dès la v1 ou en v2 ?
3. Autorise-t-on une demande écrite de flux à ALSA / Agadir Mobilité / Amalway ? (rien rédigé ni envoyé)
