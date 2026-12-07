# ADR 2026-12-07 : performance de la carte, defi a trancher

Statut : OUVERT, A TRANCHER PAR ALI. Aucune modification de code n'est decidee par cet ADR. Redige par Hicham, relu par le PM. Version lisible pour Ali : Google Doc "ADR 2026-12-07 : challenge performance de la carte, a trancher" (dossier Cartes). Ce fichier est la source de verite versionnee  ; les mesures detaillees et l'audit classe sont en annexe de ce meme fichier (un seul fichier par decision, voulu par Ali).

Marques : [constate] lu dans le code ou le depot ; [mesure] chiffre de Youssef, emulation ; [deduit] raisonnement ; [non mesure] ; [non trouve].

## Contexte
Un visiteur scanne un QR sur un panneau et doit voir une carte utile vite, sans toucher. Le PRD v6.2 ecrit "Carte visible en 3 s ou moins, 4G" (AC-01) et "Deuxieme ouverture en 1 s" (AC-02), tous deux au statut Propose. Il ne definit ni "visible", ni le profil, ni froid ou chaud. [constate, PM]

Etat mesure : fond de carte visible a 7,4 s a froid (7,04 a 7,52), marqueur tapable 7,5 a 8,0 s, profil emule Chrome 157, 390x844, CPU x4, slow 4G 1,6 Mbit/s et 150 ms, preview fzlimwb1b. Transfert 923 Ko : JavaScript 455, polices 332, pmtiles 72, sprite 29. [mesure]

Le goulot est la bande passante (environ 200 Ko/s). Precharger polices et sprites n'apporte rien (gain environ 0) : la bande est saturee. Il manque environ 3,9 s pour atteindre 3 s, soit environ 780 Ko a oter avant le premier rendu, alors que le JavaScript n'en pese que 455. 3 s a froid sur ce profil n'est pas atteignable par les octets seuls. [mesure + deduit]

Le choix Astro est valide par Ali et n'est pas remis en cause : l'ecart Astro/Next est de 63 Ko de JavaScript sur la carte.

## Options
- A. Redefinir les 3 s : "visible" = fond de carte et pastilles dessines, sans toucher, cache froid, profil Moto G en 4G lente ; cible separee pour la deuxieme visite. Aucun code. Engagement visible. [propose par le PM]
- B. Image fixe comptee comme "visible" : petite image de la carte pendant le chargement du JavaScript. Ce n'est pas la carte interactive. Cout en octets non mesure. Changement visible.
- C. Fusionner les polices Medium et Italic dans Regular : 5 plages au lieu de 7, moins 154 Ko, environ moins 0,5 s (7,78 s contre 8,31 s en local). Perte possible : gras des routes, italique de l'eau, non verifiee a tous les zooms. Changement visible. [mesure]
  - Ecartee : elaguer les plages arabe et tifinagh. Le gain de moins 2,9 s etait simule avec des fichiers vides et invalide : la carte affiche des noms trilingues (latin, tifinagh, arabe) dans toutes les langues, les 7 plages du premier rendu sont identiques en fr et en ar. Arabe 98 Ko et tifinagh 111 Ko sont obligatoires. [mesure]
- D. Enregistrer le service worker apres le premier idle de la carte : trois lignes, aucun changement visible, risque nul. Gain mesure en local : environ 0 (8,15 s sans, 8,24 s retarde). L'effet reel sous reseau bride n'est pas mesurable avec l'outil actuel (le bridage n'atteint pas le service worker). [mesure + deduit]
- E. Decouper MapScreen : MapLibre seul au premier rendu, recherche, filtres, feuille de lieu et marqueurs apres idle. 3,8 s s'ecoulent avant le style. Gain non mesure. Le seul levier de calcul identifie, il ne comblera pas seul l'ecart. [deduit]
- F. QR direct, sans les deux sauts : environ 0,45 s en local (9,01 s contre 8,55 s), 0,5 a 1 s en reel. Redirection selon la langue du navigateur cote hebergeur : faisabilite sur Vercel non verifiee. Perd la langue memorisee du visiteur. Le comptage des scans exigera plus tard une fonction, donc un traitement serveur de plus. [mesure + deduit]
- G. Garder l'etat de la carte au retour (centre, zoom, filtres dans l'URL ou sessionStorage) : un lien "Carte" recharge la page (6,5 s, etat perdu) ; le retour navigateur restaure la carte en Chrome emule, iOS non prouve. [mesure]

## Recommandation (avis de Hicham, tech lead)
- Ne pas promettre 3 s a froid sur 4G lente. Promettre : deuxieme visite sous 2 s (1,8 s mesure en local), premiere visite autour de 7 s sur ce profil, message d'erreur clair avec bouton reessayer.
- D et F si Ali donne son go (F apres decision sur la langue). Mesurer E avant de le decider. Proposer C a Ali avec une capture avant et apres.
- A, et B seulement si Ali veut une carte "visible" plus tot en sachant qu'elle n'est pas interactive.
- Un test terrain sur vrai Android et vrai iPhone (4G lente puis reseau coupe) avant toute promesse au client.
Avis des autres membres, rapportes par Main et non reverifies : le PM propose la definition de "visible" et un test terrain scripte ; Salma recommande de ne pas compter sur le bfcache et de sauver l'etat de la carte ; Youssef juge les 3 s hors d'atteinte sans plus de bande.

## Desaccords visibles
- Bfcache : PM, hypothese non prouvee ; Salma, ne pas compter dessus ; Youssef, restaure en Chrome emule. iOS non prouve.
- Roaming : le PM suppose environ 4 Mo a la premiere carte ; Youssef mesure 923 Ko. Le precache du service worker (2,4 Mo decodes) peut expliquer l'ecart. Non mesure.
- Les 3 s : Youssef et Hicham, hors d'atteinte par les octets seuls. Une estimation precedente de 4,5 s etait fausse (mesure simulee) et est retiree.
- AC-02 : le PM avait cru que le 1 s n'etait pas au PRD, puis s'est corrige (p.4, Propose).
- Arrivee du QR : le texte du PRD dit "la carte s'ouvre" ; la maquette A1 montre un ecran d'arrivee centre sur le lieu avant la carte. Le PRD se contredit. [constate, PM]
- Plan Vercel : Salma lit que le plan Hobby est limite a un usage non commercial ; un client institutionnel releverait probablement du plan Pro. Conditions non relues par Hicham.

## Decisions attendues d'Ali
1. Definition de "visible" (fond et pastilles, sans toucher, froid).
2. Profil de reference : slow 4G a 1,6 Mbit/s ou autre. Debit reel a Agadir : non trouve.
3. QR : carte generale, carte centree sur le lieu, ou fiche legere. PRD p.4 : texte "la carte s'ouvre" et AC-03 "ouvre sans ecran preliminaire", mais la maquette A1 est un ecran d'arrivee ("Vous etes ici", boutons "Ouvrir la carte" et "Fiche plage") avant A2. Aucun lien par lieu n'est defini (F5.7, p.22). Voir aussi 2026-12-07-liens-courts-qr.md.
4. Image fixe au premier rendu, oui ou non.
5. Fusion de Medium et Italic dans Regular, oui ou non (changement visible).
6. Etat de la carte conserve au retour, oui ou non.
7. Plan Vercel Pro pour un client institutionnel : prix non releve, a verifier sur vercel.com/pricing avant l'accord. Lecture des conditions Hobby = celle de Salma, non verifiee. Rien n'est paye.
8. Go pour implementer D et F. Aucun changement n'est fait sans ce go.
9. Langues : PRD p.30 (D2, A decider) = V1 ar, fr, en, pl ; ru et amazigh plus tard ; de et es proposes. Ali a decide 7 langues hors PRD (ADR 2026-12-06-sept-langues : fr, en, de, ru, ar, zgh, pl ; espagnol non retenu). Impact de la police cyrillique sur les glyphes de la carte : non mesure.

## Prochaines mesures
- Decoupage de MapScreen : Ko decodes et temps avant le style.
- Fiche avec une photo type : poids, format, LCP (aujourd'hui 0 photo sur 63 lieux).
- Style allege et sous-ensemble de glyphes (70 a 110 Ko par plage).
- Test terrain scripte sur vrai Android et iPhone : 4G lente puis reseau coupe, avec captures (proposition du PM).
- Effet du precache sous vrai reseau bride.
- Version de maplibre-gl contre la perte de contexte WebGL (PR maplibre-gl-js #8491, version non relevee ; dependance actuelle ^6.21.0).
- Faisabilite d'une redirection par langue sur Vercel ; latence d'une fonction de comptage.
- Hydratation et marqueurs zoomes a 2 000 lieux.

## Consequences
Aucun changement de code. La methode de mesure et les chiffres sont en annexe ci-dessous ; pour suivre une evolution, toujours le meme profil et la meme methode.

## Annexe : mesures et audit classe

Volatile et chiffre. Mis a jour le 7 decembre 2026 (Hicham pour le classement, Youssef pour les mesures). Marques comme ci-dessus.

### Methode et limites
- Profil : Chrome 157, ecran 390x844 DPR 2, CPU ralenti 4 fois, reseau slow 4G 1,6 Mbit/s (environ 200 Ko/s) et 150 ms, cache froid, 5 passes (mediane). Preview fzlimwb1b (commit eab2794) pour S1 a S5 ; leviers en local sur un serveur statique de dist (gzip, 1 093 Ko au lieu de 923 Ko : seuls les ecarts comptent), 3 passes. [mesure]
- La latence reelle de Vercel s'ajoute aux 150 ms emules sur la preview ; les chiffres du 6 decembre (5,6 s) et du 7 decembre (7,4 s) ne sont donc pas strictement comparables.
- Aucun vrai telephone, aucun iPhone, aucune vraie 4G, aucun QR imprime. Debit reel a Agadir : non trouve. Le bridage reseau du navigateur ne s'applique pas au service worker.
- Mesure du 6 decembre (Astro contre Next, 3 pages d'essai) : rapportee par la session precedente de Youssef, non reverifiee, fichiers introuvables. Carte fr : Astro JS 361 Ko, total 864 Ko, TBT 1 818 ms, carte visible 5,6 s ; Next JS 424 Ko, 953 Ko, TBT 1 427 ms, 6,5 s. Fiche fr : Astro 0 Ko de JS, LCP 752 ms ; Next 117 Ko, 761 ms. Resultat annonce : mixte.

### Mesures du 7 decembre
- S1 fiche a froid sans photo : FCP 512 a 532 ms, LCP 648 ms (mediane), TBT 0 a 10, 135 Ko dont 115 Ko de JavaScript (ilots React). [mesure]
- S2 fiche, deuxieme visite avec service worker : FCP = LCP 160 a 244 ms, 0 octet reseau. [mesure]
- S3 carte a froid : FCP 580 a 692 ms, LCP environ 3,8 a 4,1 s, TBT 741 a 871 ms, fond visible 7,4 s (7,04 a 7,52), marqueur tapable 7,5 a 8,0 s. 923 Ko : JS 455, polices 332, pmtiles 72, sprite 29. [mesure]
- Cascade de S3 (ms) : HTML 0 a 237 ; CSS 250 a 521 ; MapScreen.js (327 Ko transferes, 1,16 Mo decodes) 546 a 2 726 ; ilots et icones 2 747 a 3 214 ; execution JS 3 214 a 3 837 (reseau inactif) ; worker MapLibre 3 837 ; style vers 3 600 ; en-tete pmtiles 4 048 a 4 466 ; sprites 4 050 a 4 602 ; tuiles 5 060 a 5 502 ; sept fichiers de polices (332 Ko) 5 429 a 7 256 ; marqueurs 0,2 a 0,4 s apres le fond (attendent le premier idle). [mesure]
- S4 : fiche vers carte par lien = rechargement complet (carte neuve, fond a 6,5 s, tas 14 Mo). Retour navigateur : le bfcache restaure (0 requete, zoom 14, selection conserves), Chrome emule seulement ; eviction memoire non mesuree. [mesure]
- S5 hors ligne : sans service worker, ERR_INTERNET_DISCONNECTED. Avec : l'enveloppe /fr/ charge, pas de fond de carte (pmtiles non precache), bandeau hors ligne ; fiche non visitee : repli sur /fr/ ; /ar/ non visite : ERR_FAILED. Gel de 60 s emule : page vivante, etat conserve. [mesure]
- Deuxieme visite avec service worker (local) : fond 1,8 s, tapable environ 2,0 s, 71 Ko de reseau. [mesure]
- Polices (vrais fichiers) : 7 plages au premier rendu, identiques en fr et en ar (Medium 0-255 ; Regular 0-255, 1536-1791, 11520-11775, 64256-64511, 65024-65279 ; Italic 0-255). Fusion Medium et Italic dans Regular : 5 plages, 939 Ko au lieu de 1 093 Ko, fond visible 7,78 s contre 8,31 s. Arabe 98 Ko, tifinagh 111 Ko. [mesure]
- Service worker : register desactive 8 154 ms, retarde apres marker-tappable 8 237 ms (ecart environ 0). Mesure "actif au chargement" 4,5 s INVALIDE (precache non bride). [mesure]
- Deux sauts du QR (/q/agadir, 307, racine, script de langue, /en/) : 9,01 s contre 8,55 s pour /fr/ direct, soit environ 0,45 s en local ; 0,5 a 1 s sur reseau reel. [mesure + deduit]
- QR : l'URL encodee ouvre la carte generale ; aucun parametre de centrage sur un lieu (seul ?cat= existe, src/domain/filters.ts). [constate]

### Volumes (donnees SYNTHETIQUES : 63 vrais lieux repetes, coordonnees aleatoires, local)
- Pour 63, 500, 2 000 lieux : JSON des props 28, 192, 757 Ko ; dans le HTML 46 Ko, 307 Ko, 1,21 Mo (gzip 5,2, 28,6, 109 Ko). Props dupliquees dans le HTML de chaque langue ; la fiche ne les embarque pas. [mesure]
- JSON.parse sur mobile x4 : 0,8, 4,8, 15,6 ms [deduit]. Filtre categorie moins de 1 ms ; recherche latin 0,22, 2,2, 7,2 ms ; arabe 0,16, 1,2, 4,7 ms (environ 29 ms au maximum a 2 000 sur mobile) [mesure + deduit].
- Tas Chrome 9,7, 12,8, 22,8 Mo ; noeuds DOM 1 011, 5 161, 19 203 (environ 9,6 par lieu : liste et feuille rendues pour tous les lieux, non virtualisees) [mesure + constate]. Marqueur tapable 8,2, 8,8, 9,3 s (plus 0,6 s a 500, plus 1,1 s a 2 000) [mesure].
- Lecture : 500 lieux sous controle. A 2 000 lieux : virtualiser la liste, sortir les props du HTML (JSON a part apres idle, cachable par le service worker). [deduit]
- Non mesure : marqueurs individuels zoomes a 2 000, hydratation Astro, index GeoJSON, vrai appareil.

### Audit classe (gravite puis effort)
Existant :
1. Octets de la carte avant le premier rendu : gravite haute, effort eleve. [mesure]
2. Polices de la carte (332 Ko, trilingues) : moyenne, moyen. [mesure]
3. Decoupage du JavaScript de la carte (3,8 s avant le style) : haute, moyen. Gain non mesure. [deduit]
4. Deux sauts du QR : moyenne, faible. [mesure + deduit]
5. Fiche vers carte, etat perdu : haute, moyen. [mesure]
6. Perte du contexte WebGL au retour d'arriere-plan : haute si elle arrive, probabilite inconnue, moyen. Non reproduit ; risque documente sur iOS (MapLibre issue #3241, un seul jeu de donnees, avis tiers). Version de maplibre-gl contenant PR #8491 (22 oct. 2026) non relevee. [non trouve]
7. Service worker qui precache 2 386 Ko des la premiere visite : moyenne, faible. Concurrence deduite, non mesuree. [constate + deduit]
8. Hors ligne et deuxieme visite : basse a moyenne. Le PRD V1 promet favoris et plan PDF, pas la carte hors ligne. [mesure + constate]
9. Fiche : 115 Ko de JS pour une page statique (ilots hydrates au chargement) : basse, faible. [mesure]
A venir (aucun volume cible dans le PRD ; 63 lieux et 0 photo aujourd'hui) :
10. Montee en nombre de lieux : moyenne a 2 000, basse a 500. [mesure, synthetique]
11. Photos : moyenne, faible a moyen. WebP environ moins 25 a 35 % contre JPEG, AVIF plus de 50 % (web.dev). Poids cible par photo : non trouve. Fiche avec photo non mesuree.
12. QR par lieu : fiche legere (LCP 648 ms, 135 Ko) ou carte centree (7,4 s) : haute, depend de la decision. [mesure + deduit]
13. Compteurs de scans (reportes, loi 09-08) : une fonction remplace la redirection declarative, un traitement serveur de plus sur le chemin du QR ; latence non mesuree. Vercel Hobby : 100 Go de transfert rapide, 1 M d'invocations, 1 M de requetes CDN par mois ; usage non commercial selon la lecture de Salma, non verifiee.
14. Nouvelles langues : polices (cyrillique) non mesurees. [non mesure]
15. Mise a jour d'un lieu en moins d'une heure : site statique, reconstruction a chaque mise a jour, duree du build non mesuree. [deduit]
16. Plan PDF (2 a 4 Mo en exemple) : mise en cache a la demande au toucher "Telecharger", pas au precache (roaming) ; le PRD promet "favoris et plan PDF disponibles apres une premiere visite" (p.25, p.15, Propose). 360, 3D, video hors V1. [deduit]
17. Memoire et CPU des telephones bas de gamme : TBT 741 a 871 ms sur CPU x4 ; memoire reelle et limite par onglet Safari iOS non trouvees.
Ordre recommande : QR (4), service worker apres idle (7), decoupage (3), etat de la carte (5), fusion Medium et Italic (2), preparation 2 000 lieux (10), version maplibre-gl (6), photos (11).

### Sources
Mesures de Youssef du 7 decembre 2026. Core Web Vitals : https://web.dev/articles/vitals . MapLibre : https://maplibre.org/maplibre-gl-js/docs/guides/large-data/ ; https://github.com/maplibre/maplibre-gl-js/pull/8491 ; https://github.com/maplibre/maplibre-gl-js/issues/3241 . Vercel : https://vercel.com/docs/plans/hobby . bfcache : https://web.dev/articles/bfcache . Lectures de Salma, non reverifiees.
