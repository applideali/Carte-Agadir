# ADR 2026-12-07 : Versioning de la carte (strategie A)

Statut : DECIDE (Hicham), applique au code.

## Contexte
agadir.pmtiles est servi avec un nom stable. Un nouveau fond de carte ne doit pas rester coince dans les caches des visiteurs.

## Options
- A : nom de fichier stable, cache versionne par une constante MAP_VERSION (nom de cache agadir-map-vN), purge des anciens.
- B : nom de fichier hache (agadir.<hash>.pmtiles) : plus propre, mais demande de changer le chemin lu par la carte.

## Decision
Strategie A. MAP_VERSION = 1 dans src/pwa/mapCache.ts. A chaque nouveau fond de carte, incrementer MAP_VERSION ; l'activation du SW purge les caches agadir-map-v* d'une autre version (outdatedMapCaches ne touche jamais les autres caches). Le fichier garde son nom pour l'instant ; le renommage (strategie B) est a faire au prochain changement de carte.

## Consequences
- Oublier d'incrementer MAP_VERSION laisse l'ancienne carte en cache chez les visiteurs qui l'ont telechargee. Sans effet tant que MAP_OFFLINE est coupe.

## Ce qui reste non prouve
- Purge reelle sur appareil apres un changement de version : testee en logique pure seulement.
