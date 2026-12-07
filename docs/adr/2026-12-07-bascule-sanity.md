# ADR 2026-12-07 : bascule du front du fichier local vers Sanity

Statut : acceptee (feu vert d'Ali du 7 dec, note vocale) ; mise en oeuvre apres la revue SRP.

- Un point unique de composition choisit la source (fichier ou Sanity) ; Sanity devient la source par defaut.
- Effet visible : le site public montre les 49 lieux agadir positionnes au lieu des 20 du fichier ; le build depend de Sanity.
- Le jeu OSM (example: true) reste visible comme exemples, decision du 7 dec.
