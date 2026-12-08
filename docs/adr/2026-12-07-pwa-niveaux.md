# ADR 2026-12-07 : PWA, portee et niveaux

Statut : DECIDE (Hicham) ; les elements visibles restent a la revue d'Ali. Complete 2026-12-07-pwa-portee.md.

## Contexte
Les visiteurs ouvrent la carte sur mobile, souvent avec un reseau faible (QR imprime, touristes sans data). L'ADR pwa-portee posait deux options (cache allege, carte complete) sans trancher.

## Options
- Niveau 0 : rien (site seul).
- Niveau 1 : installable + coque de l'application hors ligne (JS/CSS, sprites, icones, manifeste) + pages deja visitees + polices et glyphes a la demande.
- Niveau 2 : niveau 1 + archive de carte complete hors ligne (agadir.pmtiles, 2,2 Mo).

## Decision
Niveau 1 livre et actif. Le code du niveau 2 (telechargement complet, cache versionne, route Range) est ecrit mais desactive par MAP_OFFLINE = false. Aucun element visible n'est ajoute : pas de bouton, pas de message avion, pas d'aide a l'installation, pas de telechargement automatique. Ces choix visibles sont reserves a Ali.
Correction sur les 206 (Niveau 1 revu) : "les tuiles deja consultees hors ligne" est impossible, car les reponses 206 (Range) ne sont pas cachables (voir ADR cache de la carte). Le Niveau 1 ne promet donc plus aucune tuile consultee : il couvre la coque, les sprites, les polices, les pages visitees.

## Consequences
- Hors ligne au niveau 1 : l'application demarre, les pages visitees s'ouvrent, la carte n'a pas de fond tant que le niveau 2 n'est pas active.
- Activer le niveau 2 = passer MAP_OFFLINE a true et ajouter un declencheur visible (decision d'Ali).

## Ce qui reste non prouve
- Comportement reel sur Safari iOS et Android (stockage, eviction, installation) : [Non prouve].
- Scan d'un QR physique puis ouverture hors ligne : [Non prouve].
