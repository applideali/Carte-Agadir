# ADR 2026-12-07 : Cache de la carte et correction sur les 206

Statut : DECIDE (Hicham). ACTIVE le 8 dec sur ordre d'Ali (MAP_OFFLINE = true) : voir 2026-12-08-pwa-prod-hors-ligne.md.

## Contexte
La carte lit agadir.pmtiles par requetes Range (reponses 206). L'API Cache refuse de stocker un 206 : la phrase "tuiles deja consultees disponibles hors ligne" etait fausse.

## Options
- Cacher les reponses Range au fil de l'eau : impossible (206).
- Telecharger le fichier entier (requete non Range, reponse 200), le mettre en cache, puis repondre aux requetes Range depuis le cache avec RangeRequestsPlugin de Workbox.

## Decision
Option 2, dans src/pwa/mapCache.ts et la route de src/pwa/sw.ts : CacheFirst + RangeRequestsPlugin sur l'origine du site seulement, cache agadir-map-v{MAP_VERSION}, purge des anciennes versions. Tout est derriere MAP_OFFLINE, false par defaut. Le telechargement se fait sans en-tete Range ; seule une reponse complete (200) est mise en cache. Le fichier n'est jamais dans le precache (garde-fou de build).

## Consequences
- Cout au declenchement : 2,2 Mo (volume actuel du fichier) a telecharger une fois par version.
- Rien ne declenche le telechargement tant qu'Ali n'a pas decide du bouton ou de l'automatisme.

## Ce qui reste non prouve
- Lecture reelle de la carte hors ligne via Range depuis le cache, y compris sur Safari iOS : [Non prouve].
- Quota de stockage et eviction sur iOS : [Non prouve].
