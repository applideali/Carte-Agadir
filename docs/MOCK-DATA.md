# Mock data : photos hébergées sur Sanity

Décision d'Ali (8 déc. 2026, 19:57 UTC) : toute personne qui installe l'application doit voir des photos. Elles vivent uniquement sur Sanity, dans un jeu nommé « mock data ».

## En 3 lignes (documenté avant exécution)
1. **Source des photos** : Wikimedia Commons, licences libres vérifiées (CC0, CC BY, CC BY-SA), auteur + licence + page source notés par photo dans `data/mock-data.json`. Rien d'inventé.
2. **Schéma Sanity** : pas de dataset séparé. Champ booléen `mockData` + ids `place-x-mock-*` dans le dataset `production`. Les photos sont de vrais assets image Sanity (cdn.sanity.io) rangés dans le champ existant `photos[]` (`url` + `credit`). Ajout du champ `description` côté lecture.
3. **Hors ligne / cache** : les photos distantes ne sont pas dans le précache. Un cache à la demande (CacheFirst, entrées limitées) pour cdn.sanity.io garde les photos déjà vues. Une photo jamais ouverte en ligne n'est pas disponible hors ligne (limite assumée, voir PWA.md).

## Contenu
- 10 lieux existants enrichis (champs absents seulement) : Kasbah Oufella, Plage d’Agadir, Marina, Souk El Had, CrocoParc, Musée de la culture amazighe, Vallée des Oiseaux, Port, église Sainte-Anne, Théâtre de Verdure.
- 2 lieux d'exemple : `x-mock-hotel-exemple`, `x-mock-resto-exemple` (noms « (démo) », aucun prix ni note).
- Tous portent `mockData: true` et les badges « Donnée de démo » / « Photos de démonstration ».

## Retirer le jeu
GROQ : `*[_type=="place" && _id match "place-x-mock-*"]` à supprimer ; pour les 4 lieux enrichis, enlever `photos`, `mockData` et les champs ajoutés (`mockData == true`).

## Import
`node scripts/import-mock.mjs` = essai à blanc. `SANITY_TOKEN_FILE=... node scripts/import-mock.mjs --write` = envoi. Le jeton (Editor) vient du coffre, le fichier est supprimé après.

## Constat de mise en ligne (8-9 dec. 2026)
- Import execute le 8 dec. : 12 documents (10 enrichis, 2 crees), 38 images, 12 lieux avec photos. Verifie en prod : fiche Oufella 5 images, CrocoParc 4 images, 0 requete en echec.
- Photos servies en JPEG d'origine (URL nue) : voir PWA.md pour le poids et le parametre `?auto=format`.
- resto-2 (Karen and Brad Emerson, CC BY 2.0) : page Commons non retrouvee, auteur et licence connus.
- Le jeton Sanity (Editor) a ete utilise puis son fichier efface ; sa revocation par Ali n'est pas confirmee.
- Effet de bord : osm-10 (Marina) a maintenant photos, telephone et site ; des tests e2e qui l'utilisaient comme fiche vide sont perimes.
