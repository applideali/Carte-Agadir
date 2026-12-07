# ADR 2026-12-07 : bascule du front du fichier local vers Sanity

Statut : acceptee (feu vert d'Ali du 7 dec, note vocale). Mise en oeuvre faite le 7 dec : PUBLIC_PLACE_SOURCE=file force le fichier local.

- Le point unique de composition est src/adapters/placeSource.ts ; Sanity est la source par defaut.
- Effet visible : le site public montre les 49 lieux agadir positionnes au lieu des 20 du fichier ; le build depend de Sanity.
- Le jeu OSM (example: true) reste visible comme exemples, decision du 7 dec.
