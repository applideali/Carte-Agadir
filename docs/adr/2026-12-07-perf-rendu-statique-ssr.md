# ADR 2026-12-07 : mode de rendu, statique, SSR, hybride ou ISR

Statut : PROPOSE (verdict et poids detailles du Consultant, non valide par Ali ; Ali a dit "ce que nous avons actuellement est top", ce qui a ete lu comme "l'existant statique lui convient", lecture non confirmee). Rien n'est implemente, aucune mesure de fonction n'existe. Le framework Astro reste valide : la question ne porte que sur le mode de rendu. Redige par Hicham a partir des faits de Hicham et du cadrage du Consultant (Grey), a relire par le PM.

Marques : [constate], [mesure] (Youssef), [deduit], [non mesure], [non trouve].

## Contexte
Ali a demande (18:00 UTC) de re-analyser statique contre SSR pour le cas metier, avec des criteres MECE et Pareto fixes avant l'analyse. Ali a repondu le 18:11 : cas metier "Oui", criteres "Ras", ponderations "Oui" (a la question posee a 18:08 : le Consultant propose, C1 plus C2 a 50 %, hypothese ?). Pour "visible", sa reponse "Oui" est ambigue (voir perf-seuil-visible).
Cas metier : 63 lieux aujourd'hui (20 dans Sanity), cible 500, jusqu'a 2 000 comme maximum tres haut ; 7 langues ; mise a jour d'un lieu en moins d'une heure (PRD) ; hors ligne apres la premiere visite. Trafic donne par Ali : environ 15 000 entrees par jour, pics de 3 000 a 4 000 utilisateurs simultanes. Environ 450 000 pages vues par mois est un calcul du Consultant. [deduit]

## Etat actuel [constate]
Tout est statique : getStaticPaths sur chaque langue et sur chaque lieu (une page par lieu et par langue, 140 fiches aujourd'hui), pas d'adaptateur Vercel. Les donnees Sanity sont lues au build sur api.sanity.io sans CDN. La carte est une ile React client:only (MapLibre) sur /[lang]/ ; la fiche est une page distincte /[lang]/lieu/[id]/. Une modification dans Sanity n'apparait qu'apres un nouveau build ; je n'ai trouve ni webhook de deploiement ni build planifie. Le statut ouvert ou ferme de la fiche est calcule avec la date du build ; le recalcul cote client n'a pas ete verifie.

## Les 8 criteres (cadrage du Consultant, valides "Ras" par Ali)
Visiteur : C1 carte visible au premier chargement (seuil 3 s), C2 carte utilisable, C3 hors ligne apres la premiere visite. Exploitant : C4 delai modification vers visible (moins d'une heure), C5 sept langues sans cout par page. Hebergeur : C6 cout et complexite. Developpeur : C7 complexite du code, C8 compteurs de scans (faisable partout, ne decide pas seul).
Ponderations : Ali n'a valide que la regle C1 plus C2 = 50 % (hypothese). Les poids detailles, proposes par le Consultant, ne lui ont pas ete montres : PROPOSES, A VALIDER. En points sur 100 : C1 25, C2 25, C3 10, C4 20, C5 5, C6 10, C7 3, C8 2. Source : message du Consultant relaye par Main (18:20 UTC) ; je n'ai pas lu son document.

## Options
Statique (existant), SSR pur, ISR (cache genere apres le premier rendu, adaptateur Vercel isr, expiration par exemple 3 600 s), hybride (statique partout, fiches regenerees a la demande). Option transverse : garder l'etat de la carte (voir perf-panneau-fiche-url).
Faits sources : l'ISR met en cache les pages rendues a la demande apres la premiere requete, modele stale-while-revalidate, ancien contenu servi si la regeneration echoue ; le middleware ne tourne qu'au cache manque ; les parametres de recherche ne sont pas transmis (https://docs.astro.build/en/guides/integrations-guide/vercel/ et https://vercel.com/docs/incremental-static-regeneration). Les server islands (server:defer) rendent une ile a la demande (https://docs.astro.build/en/guides/server-islands/). [constate]

## Analyse
- Chemin critique de la carte : JavaScript 455 Ko et polices 332 Ko, pas le HTML. Aucun mode de rendu ne le change : C1 et C2 sont neutres pour la page carte. [mesure + deduit]
- Hors ligne : neutre, le service worker ne precache pas les pages. [deduit]
- La decision se joue sur C4 (fraicheur, favorise ISR et hybride) contre C6 et C7 (cout et complexite, favorise le statique). [deduit, Consultant]
- Build statique : 89 s a 63 lieux [mesure Youssef] ; extrapole, non mesure : environ 11 min a 500 lieux et environ 45 min a 2 000 (en ligne avec 1,4 s par lieu). A 2 000 lieux, cela frole la limite d'une heure.
- Pics de 3 000 a 4 000 simultanes : le SSR pur est expose aux demarrages a froid groupes ; ISR et statique passent par le CDN. [deduit, a mesurer en charge]

## Notes sur 5 (Consultant, message relaye ; recalcul des totaux par Hicham : ils tombent juste)
Notes par critere, dans l'ordre statique / hybride / ISR / SSR. C1 : 5/5/4/3 (TTFB des fonctions non mesure). C2 : 5 partout avec le panneau, 3 sans. C3 : 3 partout. C4 : 2/4/4/5. C5 : 2/4/4/4. C6 : 5/4/4/4 au trafic declare (Pro en socle commun). C7 : 5/4/4/3. C8 : 3 partout.
Totaux avec C2 = 5, etat actuel (63 lieux, build non mesure) : statique 4,01, hybride 4,38, ISR 4,13, SSR 4,05. Les chiffres 4,01 anterieurs correspondent a cet etat.
Apres la mesure de build de Youssef (89 s a 63 lieux, extrapolation) : a 500 lieux le statique monte a 4,46 (C4 = 4, C5 = 3) ; a 2 000 lieux il est a 4,21 (C4 = 3, C5 = 2). L'hybride reste a 4,38.
Echelle de C4 (delai de build) : moins de 5 min = 5, 5 a 15 min = 4, 15 a 45 min = 3, 45 a 60 min = 2, plus d'une heure = 1.
Sensibilite : en faisant varier C4 et C5, le statique va de 3,76 a 4,76 (milieu 4,26). Il depasse l'hybride des que C4 vaut 4, c'est-a-dire un build d'environ 15 minutes ou moins. [deduit, Consultant]
Notes marquees TTFB : C1 et le TTFB en charge ne sont pas mesures, aucune fonction n'existe. Les notes sont des jugements, pas des mesures.
Ecarts faibles : a 500 lieux le statique devance l'hybride de 0,08, a 2 000 lieux l'hybride devance de 0,17.

## Verdict propose (Consultant)
Hybride avec fiche en panneau : statique partout, fiches regenerees a la demande. A 500 lieux, quasi-egalite avec le statique. Le panneau est presente comme le plus gros gain visiteur quelle que soit l'option ; proposition, non mesuree.

## Ce qui peut faire basculer
Duree de build reelle a 500 et 2 000 lieux. TTFB a froid et sous charge d'une fonction Vercel : aucune fonction n'existe, [non mesure]. Plan Vercel : voir perf-vercel-plan-paye. Decision ouverte pour Ali, abandonnee le 18:18 : mesurer sur un deploiement de test (2 a 4 h, estimation) ; Ali a prefere documenter sans implementer.

## Omissions possibles
Je n'ai pas lu le document du Consultant : poids, notes, echelle et sensibilite viennent de son message relaye par Main (18:20 UTC). J'ai recalcule les quatre totaux et les valeurs a 500 et 2 000 lieux : ils sont corrects. Les raisons de chaque note ne m'ont pas ete relayees. Les faits Astro et Vercel ont ete lus par moi dans la doc officielle ; les couts Vercel Pro n'ont pas ete relus par moi.
