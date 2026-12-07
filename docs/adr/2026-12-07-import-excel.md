# ADR 2026-12-07 : regles d'import de l'Excel client

Statut : acceptee (verdicts de Hicham, confirmes par Ali le 7 dec).

- Doublon exact (meme nom normalise qu'un document existant) = on reprend l'id existant et on ajoute les attributs de l'Excel sans jamais ecraser une valeur deja saisie.
- Quasi-doublon (nom proche, levenshtein <= 2, ou position a moins de 50 m) = signale au rapport, NON importe.
- Le script applique lui-meme la validation (id, categorie, zone, nom latin, credit photo) : le schema ne valide que dans le Studio. Lignes refusees listees.
- Position : locationSource = lien (coordonnees visibles dans le lien Bing/Google, confiance haute) ou adresse (Nominatim, position estimee). Une reponse Nominatim hors region Souss-Massa contredit l'Excel : position ecartee, lieu importe sans position, liste "a relire". Positions jamais inventees.
- Tarifs : priceFrom {amount, currency, indicative: true} ; montant sans devise ou texte illisible = "a relire", jamais devine ni traduit a la main.
- Zone rectifiee quand la position valide l'autre rectangle de config/zones.json (7 lieux Taghazout/Tamraght le 7 dec), jamais silencieusement.
- Resultat chiffre : voir docs/ETAT.md.
