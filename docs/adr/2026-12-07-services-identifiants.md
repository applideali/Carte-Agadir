# ADR 2026-12-07 : services d'hotel en identifiants

Statut : acceptee pour le stockage ; arbitrage d'affichage EN ATTENTE D'ALI.

- Les services sont stockes en identifiants (config/services.json), les libelles viennent des messages i18n a l'affichage (src/lib/serviceLabels.ts), jamais dans l'adaptateur de donnees.
- Les 5 identifiants sont stockes. La maquette de fiche hotel du PRD en montre 5 (Piscine, Spa, Conferences, Restaurants, Salle de sport) ; la limitation a 3 etait une proposition de Hicham. Rien d'affiche tant qu'Ali n'a pas tranche.
