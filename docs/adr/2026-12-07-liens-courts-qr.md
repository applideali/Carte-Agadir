# 2026-12-07 — Liens courts et QR (brique 1)

Statut : DÉCIDÉ (go d'Ali du 7 déc., d'après docs/ETAT.md, brique liens courts / QR).

## Contexte
PRD F1.1-F1.3 (entree par QR, ancien QR renvoyé vers la carte actuelle) et F5.7 (kit QR, lien dynamique pour que changer d'hebergement ne change pas le QR imprime). Plan valide par Ali le matin meme : lien court stable d'abord, generation QR par script, comptage plus tard. Specs precisees par Hicham, go d'Ali le 7 dec.

## Decision
- config/shortlinks.json = source unique : code -> cible relative. Regles Vercel (vercel.json) generees par scripts/sync-shortlinks.mjs, QR par scripts/make-qr.mjs, tests sur la meme config.
- Route /q/<code>, une regle exacte par code, aucun joker. Code inconnu = 404, jamais de redirection par defaut. Cibles relatives uniquement (pas de redirection ouverte).
- Redirection temporaire : "permanent": false, c'est-a-dire 307 (Vercel ne propose que 307 ou 308 ; un 308 serait mis en cache par les navigateurs et figerait le QR imprime).
- Cible de la brique 1 : la racine / uniquement. La detection de langue existante (racine -> /<langue>/, script client) est conservee : aucun parametre, pas de src= dans l'URL (le bouton Partager reprendrait un parametre et fausserait le comptage futur).
- Le QR encode origin + /q/<code>, jamais la cible : reimprimer n'est jamais necessaire quand la cible change. origin vaut l'URL vercel.app tant que le domaine client n'est pas choisi ; a changer dans la config quand Ali l'aura defini (decision ouverte).
- Generation : scripts/make-qr.mjs, lib qrcode (MIT, devDependency), correction d'erreur M, sortie out/qr/ (hors public/, ignoree par git). Taille 6 cm, zone de silence 4 modules, 300 dpi : valeurs de travail A VALIDER AVEC L'IMPRIMEUR (F5.7).

## Reporte (hors perimetre, decisions d'Ali)
- Comptage des scans : une redirection declarative ne compte rien. Compter exigera une fonction (middleware ou fonction Vercel) qui redirige et ecrit un compteur, apres la decision loi 09-08. Quota et cout du plan pour ces invocations : non verifies, a lire avant de promettre. La config et les codes restent identiques, rien de construit ne sera jete.
- QR par lieu (kit imprimable) : option A retenue en principe, un code pointe vers /lieu/<id>/ sans langue et une page de repli applique la langue du telephone ; a construire avant le kit, pas dans cette brique.
- Option un seul saut (redirection directe vers /<langue>/ via Accept-Language cote hébergeur) : perd la langue memorisee du visiteur ; a mesurer plus tard seulement si le budget des 3 secondes est depasse.

## Consequences
- Deux sauts au scan : /q/<code> (307) -> / -> (script client) -> /<langue>/. Mesure locale en test e2e ; le 307 reel et l'en-tete Location sont verifies a la main sur le deploiement, la 4G reelle reste non prouvee.

## Reserve de revue levee le 7 dec 2026

- /q/<code>/ (barre oblique finale) : Vercel ne la couvre pas avec la seule regle exacte (verifie par curl, 404). Deux regles exactes generees par code desormais, toujours aucun joker.
- make-qr.mjs avertit quand l'origine finit par vercel.app : "QR de test, non imprimable".
- Controle de synchro : une seule voie, le test Vitest scripts/lib/shortlinks.sync.test.mjs ; le mode --check du script est retire.

