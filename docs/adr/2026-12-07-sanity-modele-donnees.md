# ADR 2026-12-07 : modele de donnees Sanity et regles d'ecriture

Statut : acceptee (decisions d'Ali et verdicts de Hicham du 7 dec, appuyes sur la doc officielle).

- Projet t8syjk0l "Carte Agadir" (organisation personnelle d'Ali), dataset production public. Donnees publiques publiees seulement. Identifiant projet ecrit une fois : config/sanity.json.
- Un document = un lieu (_type "place"). Position = type officiel geopoint. Champ zone (agadir | souss-massa, config/zones.json) : la carte ne lit que zone == "agadir" et defined(location).
- Les 20 lieux OSM sont marques example: true et l'import est EN PLUS, jamais de suppression.
- email stocke mais hors de la projection GROQ : jamais transmis au front (PRD C10/C11 a decider).
- Id stable = feuille + nom normalise, jamais le numero de ligne ; reimport idempotent.
- Rejeu : createIfNotExists ; document existant = patch limite aux champs importes (jamais createOrReplace, il effacerait les corrections manuelles du Studio). 1 mutation par transaction, pause 50 ms (limite officielle 25/s).
- Jetons d'ecriture : crees dans Manage a chaque besoin, role minimal, expiration 30 jours, revoques juste apres (revocation prouvee par 401), jamais dans le code, le zip ni les messages.
- Lecture publique au build sur api.sanity.io (pas de CDN : donnee la plus fraiche). Panne, quota (402) ou reponse inattendue = erreur nette, jamais liste vide. parseDocs refuse tout document invalide avec message clair.
- Union des langues dans le plugin internationalized-array : contrainte du plugin officiel (une liste par Studio).
