# ADR 2026-12-07 : methodologie de la performance (mesurer, classer, comparer)

Statut : PROPOSE. Methode appliquee de fait le 7 dec 2026 ; Ali a demande le Pareto (WhatsApp 17:57) en precisant a 17:57 "on ne va pas encore documenter, on doit d'abord identifier" ; puis MECE et Pareto pour le choix de rendu (18:00). L'ordre de documenter vient de son vocal de 18:18. Il n'a pas valide ce texte lui-meme. Redige par Hicham, a relire par le PM. Complete 2026-12-07-performance-carte.md (qui reste OUVERT et n'est pas modifie).

Marques : [constate] lu dans le code ou une source ; [mesure] chiffre de Youssef ; [deduit] raisonnement ; [non mesure] ; [non trouve].

## Contexte
Ali a demande le 7 dec : raisonner en Pareto (17:57, quels goulots coutent le plus pour le moins de travail) ; traiter la question statique contre SSR avec des criteres MECE fixes avant de refaire l'analyse (18:00) ; puis, a 18:18, documenter ce qui a ete dit, "sauf erreur ou omission de notre part". Ce fichier garde la methode pour pouvoir la refaire plus tard.

## Decision proposee (la methode)
1. Trois niveaux de preuve, toujours ecrits a cote du chiffre : mesure, deduit, non mesure. Un gain simule n'est jamais presente comme mesure. Un chiffre introuvable s'ecrit "non trouve", on n'invente pas.
2. Profil de mesure fixe : Chrome 157 emule, ecran 390x844 DPR 2, CPU ralenti 4 fois, reseau slow 4G 1,6 Mbit/s (environ 200 Ko/s) et 150 ms, cache froid, 5 passes, mediane. Les leviers sont mesures en local sur un serveur statique de dist (gzip) : seuls les ecarts comptent. Auteur des mesures : Youssef. [mesure]
3. Pareto : classer les leviers par gain en secondes divise par effort en heures, calculer le cumul, et dire si 20 % du travail donne environ 80 % du gain. Si les chiffres ne le montrent pas, le dire. Les efforts sont ceux de Youssef (plage minimum-maximum) ; ceux de Hicham ne servent que tant que Youssef n'a rien donne.
4. MECE pour les criteres d'une decision : couvrir tout ce qui peut la faire basculer en partant des parties prenantes, ne pas melanger deux criteres qui mesurent la meme chose, decrire un besoin et jamais une solution. Puis ponderer, noter chaque option, voir quels deux ou trois criteres portent l'ecart, mesurer ceux-la en premier, et tester la sensibilite : si le classement change a plus ou moins 20 % d'un poids, il est fragile. (Cadrage du Consultant, Grey.)
5. Les desaccords internes restent visibles dans le texte, on ne les lisse pas.
6. Ce qui n'a pas ete prouve sur un vrai appareil (telephone reel, 4G reelle, iPhone, GPS, QR imprime) reste "non prouve". Une installation Android Chrome sur la preview fzlimwb1b est notee dans la memoire du projet comme vue par Ali : non verifiee par moi dans les messages relus.

## Consequences
- Les chiffres changent quand on mesure : cette methode a deja retire trois chiffres faux (estimation de 4,5 s, elagage des polices a moins 2,9 s, service worker actif a 4,5 s), tous issus de simulations.
- Le Pareto reste faible tant que peu de leviers sont mesures : voir 2026-12-07-perf-mesures-leviers.md.

## Omissions possibles
Ce texte vient des messages WhatsApp d'Ali et de l'equipe du 7 dec 2026 entre 17:57 et 18:18 UTC. Je n'ai pas relu les notes vocales d'Ali avant 17:57 ni les echanges du Consultant autres que ceux relayes. Les poids detailles des criteres sont proposes par le Consultant (message relaye par Main), non vus par Ali : seule la regle C1 plus C2 = 50 % a recu son oui.
