# ADR 2026-12-07 : fiche en panneau sur la page carte, URL partageable

Statut : ACCEPTE pour le principe (decision d'Ali du 7 dec 2026, 18:11 UTC, WhatsApp : "Panneau (URL partageable)"). OUVERT pour la forme de l'URL (hybride ou page unique), l'apparence (feuille ou plein ecran) et la source des donnees du panneau. Rien n'est code. Redige par Hicham, a relire par le PM.

Marques : [constate], [mesure] (Youssef), [deduit], [non mesure], [non trouve].

## Contexte
Ali a demande si l'etat de la carte pouvait persister (views d'Astro). La doc dit que transition:persist garde une ile seulement si elle existe sur la page suivante ; la carte est sur /[lang]/ et pas sur la fiche. [constate : https://docs.astro.build/en/guides/view-transitions/] Garder un canvas WebGL avec persist n'est pas documente. [non trouve] Aujourd'hui le lien Carte depuis une fiche recharge tout en 6,5 s. [mesure]

## Decision d'Ali
Piste (a) : la fiche s'affiche en panneau sur la page carte, avec une URL partageable.

## Ce que ca change [deduit, sauf mention]
- Option A (recommandee par Hicham) : clic sur la carte, panneau et URL /<lang>/lieu/<id>/ mise a jour sans recharger ; ouvrir cette URL directement charge la page fiche statique actuelle (LCP 648 ms [mesure]) avec un lien "Voir sur la carte". Sinon un QR par lieu passerait de 0,65 s a 7,4 s a froid (dix fois plus lent). Cout : une fiche, deux rendus, donc risque de derive (DRY) ; piste : le panneau lit la page fiche a la demande, poids du fragment non mesure.
- Option B : une seule page carte avec panneau ouvert. QR et partages deviennent lents, les 140 fiches ne sont plus des pages indexables, l'apercu social est le meme pour tous.
- Hors ligne : les pages fiche ne sont pas precachees. Donnees embarquees dans la carte : hors ligne regle mais page plus lourde (192 Ko a 500 lieux, 757 Ko a 2 000 pour les props actuelles [mesure], plus les champs de fiche, non mesure). Lecture a la demande : page legere, hors ligne a traiter.
- C7 : zone de travail la plus grosse (etat dans l'URL, bouton retour, accessibilite du panneau, galerie, tests e2e : une vingtaine ouvrent directement /fr/lieu/osm-10/).

## Points non tranches
1. A ou B : choix non confirme. Ali a dit "Panneau (URL partageable)" ; son vocal de 18:16 ("je vous ai donne quatre arbitrages") ne dit pas lesquels. Hicham recommande A.
2. Apparence : Ali n'a pas compris la question (18:17) ; l'equipe part sur la feuille qui monte sur la carte, a revoir sur maquette.
3. Source des donnees du panneau : attend la mesure du temps de build.
4. Mesures a faire : poids du fragment de fiche, ouverture du panneau a froid, test sur telephone du retour (Android et iPhone).

## Omissions possibles
Je n'ai pas lu le code de MapScreen en detail ni teste le panneau. Les chiffres de volume sont des mesures synthetiques de Youssef (63 lieux repetes, local). Le choix A contre B n'est pas confirme ; je l'ai marque ouvert, pas decide.
