# ADR 2026-12-07 : guidelines UI de reference

Statut : DECIDE (redigees par le PM, CONFORME Hicham le 7 dec 2026, demandees par Ali).

- docs/UI-GUIDELINES.md : 49 regles U-01 a U-49, chacune Auto (testee par machine) ou Visuel (revue sur capture), avec etat actuel et migration.
- Echelles fermees en tokens : espacements 2, 4, 6, 8, 12, 16, 24, 32 (--space-*), textes 12, 14, 16, 18, 22, 28 (--text-*), z-index en tokens (--z-*), couleurs en variables de theme.css uniquement, proprietes logiques uniquement (pas de left/right physique), pas de capitales (text-transform: uppercase interdit).
- Garde-fou : src/styles/ui-guidelines.test.ts ; toute nouvelle valeur hors echelle fait echouer la suite sauf exception datee dans tests/ui-exceptions.json ; la liste ne peut que diminuer.
- Migration lot par lot (echeances 14 et 21 dec 2026) : espacements et tailles de texte hors echelle, zone tactile des marqueurs 32 px, tokens --shadow-* et --radius-* a creer. Revue visuelle FR + AR par ecran touche avant toute presentation (PM).
