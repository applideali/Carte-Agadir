# ADR 2026-12-07 : performance, mesures, leviers et Pareto au 7 dec 2026

Statut : PROPOSE (constat date du 7 dec 2026, 18:18 UTC). Ce fichier consigne ou en est la performance ; il ne decide rien. Les decisions d'Ali sont dans les ADR perf-* qui suivent. Complete 2026-12-07-performance-carte.md (OUVERT, non modifie). Redige par Hicham, a relire par le PM.

Marques : [constate], [mesure] (Youssef), [deduit], [non mesure], [non trouve].

## 1. Ou on en est
- Carte a froid sur la preview fzlimwb1b : fond visible 7,4 s, marqueur tapable 7,5 a 8,0 s. Poids 923 Ko (JavaScript 455, polices 332, pmtiles 72, sprite 29). [mesure]
- Deuxieme visite avec service worker : fond 1,8 s, 71 Ko (local). Fiche a froid sans photo : LCP 648 ms, 135 Ko. Lien Carte depuis une fiche : rechargement complet, 6,5 s. Hors ligne : pas de fond de carte (pmtiles non precache). [mesure]
- Cible du PRD v6.2 : 3 s (AC-01) et 1 s a la deuxieme ouverture (AC-02), statut Propose. A froid, 3 s n'est pas atteignable par les octets seuls. [mesure + deduit]
- Preload des polices et sprites : gain environ 0 (bande saturee). [mesure]

## 2. Les trois leviers faits sur la branche de test perf/leviers (commit fd550ca, rien deploye, tests verts selon Youssef)
- Polices fusionnees : carte visible environ 7,6 s contre 8,2 s (environ moins 0,55 s), moins 187 Ko. [mesure, local]
- QR direct par langue : environ moins 0,9 s (8,1 s contre 9,0 s), simule en local ; la vraie regle sur Vercel n'est pas mesuree. [mesure local, reel non mesure]
- Icones de categories : chunk de 204 Ko ramene a 1,3 Ko, moins 196 Ko au precache ; gain de temps non isole. [mesure, temps non mesure]
- Reste a froid : non recalcule. Youssef a donne environ 7,2 s (deduit) sur une base locale differente de l'apercu (7,4 s) ; ses ecarts locaux (moins 0,55 s, moins 0,9 s) appliques a 7,4 s donneraient environ 6,0 s, mais le QR direct ne joue que pour l'entree par QR et les icones ne sont pas isolees. A remesurer sur le meme profil.
- Ecart visible : avant fd550ca, les mesures isolees etaient moins 154 Ko et environ moins 0,5 s pour la fusion, et environ moins 0,45 s pour le QR direct. Le chiffre du QR a double (0,45 s puis 0,9 s) sans explication relayee. A elucider avec Youssef.
- Point a decider (pose par Youssef, non tranche) : le QR direct perd la langue memorisee du visiteur qui en avait choisi une autre.

## 3. Pareto des goulots (efforts de Youssef, base 7,4 s, 200 Ko/s)
Avant fd550ca. Gain en secondes, effort en heures (plage), ratio en s par heure.
| Levier | Gain | Effort | Ratio | Statut |
| Fusion Medium et Italic | 0,5 s | 1 h (0,5-2) | 0,50 | mesure |
| QR direct | 0,45 s local, 0,5 a 1 s reel | 3 h (2-6) | 0,15 | mesure local, reel deduit |
| Sous-ensemble de glyphes | 0,75 a 1,25 s | 8 h (4-16) | 0,12 | NON MESURE, risque arabe et tifinagh |
| Icones a la demande | 0,23 a 0,31 s | 3 h (2-5) | 0,09 | deduit |
| Decoupage de MapScreen | 0,07 s | 6 h (4-12) | 0,01 | mesure, quasi nul |
| Service worker apres idle | environ 0 | 1 h (0,5-2) | non defini | mesure |
| Style allege | non mesure | 4 h (2-8) | non defini | non mesure |
| Image fixe | gain percu | 8 h (5-16) | non defini | decision d'Ali |
- Lecture : fusion et QR direct, 4 h pour environ 0,95 s, soit 43 % du gain identifie ; avec les icones 7 h pour environ 1,2 s, 55 %. Ce n'est pas du 80/20. Tout fait donnerait environ 5,2 s sur la base 7,4 s de l'apercu, calcul fait avant fd550ca et non recalcule avec ses mesures. Fusion et glyphes se recouvrent : le cumul est un plafond. [deduit]
- Les 3 s ne s'atteignent pas par ces leviers : la decision est la definition de "visible" (voir perf-seuil-visible).

## 4. Desaccords internes laisses visibles
- Decoupage de MapScreen : Youssef le deconseille (MapLibre 302 Ko gzip sur 316, code applicatif environ 13 Ko, deduit par soustraction, sans analyseur de bundle, mesure du 7 dec 17:58 UTC sur dist eab2794). La premiere version de Hicham le donnait "non mesure, hypothese 0,7 s". Depuis la mesure, Hicham ecarte le levier.
- Glyphes : trois chiffres, tous non mesures : 130 Ko sur 332 (premiere hypothese de Hicham), 70 a 110 Ko par plage (ADR performance-carte), 150 a 250 Ko (Youssef, deduit). A trancher par mesure sur un echantillon arabe et tifinagh.
- Ordre des leviers : Youssef classe fusion, icones, QR, glyphes. Le ratio de Hicham place le QR avant les icones.
- Les efforts de Hicham (premiere version) n'ont pas ete confirmes ; seuls ceux de Youssef comptent.
- Total du Pareto et classement du Consultant pour le rendu : voir perf-rendu-statique-ssr.

## 5. Recherche front end de Salma
- Google Doc prive (compte d'Ali) : https://docs.google.com/document/d/1nDlUVqkzEM1SLoL5gvp8flRe3GaGK0fgWVYNDL7napY/edit . Environ 2 600 mots, top 10 en tete, une table finale, relu par le PM et corrige.
- Plus utile pour nous : polices MapLibre par plage unicode pour l'arabe (gain non trouve, tifinagh a tester), preload de navigation du service worker (environ 250 ms evites sur mobile), origine des glyphes et sprites a verifier, icones en sprite (hypothese).
- Non verifie : le comptage OSM cite vient de la memoire du dossier. Pas de capture du rendu mobile.

## 6. Non mesure, non trouve
Telephone reel, 4G reelle d'Agadir, iPhone, hydratation a 2 000 lieux, fiche avec photo, style allege, sous-ensemble de glyphes, TTFB d'une fonction a froid, cout reel du QR direct sur Vercel, memoire par onglet sur iOS, poids cible d'une photo.

## Omissions possibles
Je n'ai pas lu la sortie brute des tests de Youssef pour fd550ca : les chiffres de la section 2 viennent de son message relaye par Main a 18:17 UTC et du diff du commit (9 fichiers, 241 ajouts, 14 suppressions). Les mesures avant et apres sur le meme profil n'ont pas ete recoupees par moi. Je n'ai pas lu la recherche de Salma en entier.
