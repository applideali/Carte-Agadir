# ADR 2026-12-07 : recherches recentes (T2)

Statut : DECIDE (go explicite d'Ali le 7 dec 2026 ; la maquette montrait la section "Récents", le PRD ne la specifie pas).

- Stockage sur l'appareil seul (localStorage, cle agadir.recherches.v1), sans compte, rien d'envoye au serveur. Le go d'Ali leve la reserve "donnee personnelle".
- Seul un choix de suggestion est garde (lieu ou categorie), jamais le texte tape : pas de trace de saisie, pas de doublon de formulation.
- 5 entrees max (MAX_RECENTS=5, valeur de travail, pas un chiffre du PRD), dedoublonnees par kind+id, la plus recente en tete. La 6e pousse la plus vieille dehors ; pas de bouton d'effacement (non demande).
- Lecture defensive : JSON corrompu ou entrees invalides ignores.
- Limite connue : le libelle garde est fige au moment du choix ; un renommage dans Sanity n'y est pas reflete.
