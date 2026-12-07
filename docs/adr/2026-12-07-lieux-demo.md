# ADR 2026-12-07 : lieux de demonstration reels

Statut : acceptee (note vocale d'Ali du 7 dec). Donnees et script prets (data/lieux_demo.json, scripts/import-demo.mjs) ; l'ecriture attend un jeton Sanity a usage unique.

- Environ 20 lieux reels d'Agadir trouves sur internet, repartis sur TOUTES les categories actives de config/categories.json.
- Ajoutes par le pipeline d'import (meme validation que l'Excel : position, zone agadir) ; sources consignees.
- Marques demo=true (champ dedie du schema) avec ids x-demo-* ; retirer = supprimer les place-x-demo-* dans le Studio. Documente dans ARCHITECTURE.md section 3.
