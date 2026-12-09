# ADR : lot « hors ligne » (problème, compromis, solution, justification)

Date : 9 déc. 2026. Statut : PROPOSÉ, en attente de validation d'Ali. Aucun code n'est écrit pour ce lot.
Convention : **constaté** = lu ou mesuré, **déduit** = raisonnement, **opinion** = avis (Youssef, Hicham). Sources en annexe.

## 1. Problème initial
Ali veut que l'application s'installe et marche hors ligne pour un touriste à Agadir. Une PWA ne garantit pas cela : seul ce qui est en cache marche sans réseau.

Constaté sur la prod (Chrome réel, 8-9 déc., commit e6e6835) :
- Installable, 0 erreur. Carte (agadir.pmtiles, 2 255 635 o) en cache, ouverte hors ligne avec marqueurs.
- Précache 35 entrées, 2,39 Mo : JS/CSS, sprites, icône. Aucune page de fiche.
- Fiche déjà ouverte : hors ligne avec ses photos chargées. Fiche jamais ouverte : repli sur l'accueil, sans message ni photo.
- Photos Sanity : URL nue, JPEG d'origine, 122 à 284 Ko. Cache à la demande de 60 entrées, 30 jours.
- Quota : 6,0 Mo après la carte, 21,9 Mo après 3 photos : environ 5,3 Mo comptés par photo (réponses opaques). Pas d'option « purge si quota dépassé ».
- Enregistrement du service worker fait maison (src/pwa/register.ts), sans le module du plugin.
- Bug visible en prod : une fiche avec téléphone affiche deux blocs `.fi-fields` et, pour osm-2, « Téléphone » en double (donnée saisie avec le libellé).
Déduit : une fiche jamais vue + pas de réseau = écran qui ne dit pas pourquoi. Sur mobile à quota bas, 60 photos opaques peuvent saturer le stockage (non testé, Safari iOS non testé).

## 2. Options étudiées et compromis
A. Tout précacher (fiches des 7 langues, photos).
- Pour : tout marche hors ligne dès l'installation (c'est le défaut de la doc vite-pwa : précacher toutes les ressources).
- Contre (déduit) : ~490 pages HTML à l'installation et les photos associées ; photos opaques = quota énorme ; visiteurs qui ne verront qu'une dizaine de lieux. Poids total non mesuré.
B. Précache minimal + cache à l'usage (état actuel).
- Pour : installation légère (2,4 Mo).
- Contre (constaté) : une fiche jamais ouverte n'existe pas hors ligne.
C. « Journée de visite » (avis Hicham) : le touriste ouvre l'app une fois avec réseau, le nécessaire tient ensuite en cache, repli clair pour le reste.
D. Bouton « Télécharger pour hors ligne » avec taille affichée (avis Youssef) : le visiteur choisit ce qu'il garde.
E. Mode « prompt » pour les mises à jour du SW : demandé par la doc si l'appli a des formulaires. Nous n'en avons pas (déduit) : écarté.
Photos : A. servir l'original (état actuel) ; B. `?w=800&auto=format` (constaté : -17 à -76 % selon l'image et le format, en WebP/AVIF) ; C. photos non opaques via CORS (non testé : à vérifier avant tout) .

## 3. Solution retenue (proposée) et justification
Lot unique, dans cet ordre :
1. Corriger le doublon Téléphone / `.fi-fields`. Justification : bug visible en prod, petit, sans risque. (Ordre de Youssef ; Hicham mettait le repli en premier.)
2. Page de repli hors ligne claire, précachée : « Cette fiche n'est pas disponible hors ligne. Voici la carte et vos favoris. » Justification : sans elle, une navigation hors cache échoue sans explication (Hicham : priorité 1, d'accord).
3. Photos : `?w=800&auto=format` pour la fiche, `?w=1600&auto=format` pour le plein écran ; `purgeOnQuotaError: true` sur le cache photos ; expiration conservée (60 entrées, 30 j). Justification : la doc Workbox le recommande pour les réponses opaques ; le paramètre d'URL réduit le téléchargement, pas le quota compté.
4. Enregistrement du SW via `virtual:pwa-register` (`registerSW({ immediate: true })`). Justification : la doc vite-pwa dit qu'en `autoUpdate` sans ce module les onglets ouverts gardent l'ancien contrôle.
Non retenu pour ce lot : tout précacher ; mode prompt ; StaleWhileRevalidate sans mesure ; temps réel hors ligne.
Plus tard (v2) : bouton « Télécharger pour hors ligne » et liste compacte des lieux, après mesure de la taille réelle (fr seul) et test sur appareils.
Avant de coder (point 0) : vérifier si cdn.sanity.io répond avec CORS à nos requêtes ; si oui, charger les images en `crossorigin="anonymous"` supprime le surcoût de quota opaque.

## 4. Opinions (à ne pas confondre avec les mesures)
- Youssef : ne pas précacher toutes les fiches ; ordre 1 doublon, 2 WebP, 3 purge quota, 4 repli ; test iPhone avant d'élargir.
- Hicham : même base, ordre repli d'abord, images transformées, purgeOnQuotaError, enregistrement plugin ; viser la journée de visite ; réduire le précache à l'utile ; risque Safari iOS sur le quota (non mesuré chez nous).
- Accord : pas de précache total, repli clair, photos redimensionnées + purge, test sur vrais appareils.
- Désaccord : l'ordre. Tranché ici : bug visible d'abord (il n'a pas de risque), puis repli.

## 5. Changements prévus par fichier (rien n'est fait)
- `src/pages/[lang]/lieu/[id].astro` : un seul `<ul class="fi-fields">` (fusion du bloc téléphone/site) ; lien `tel:` construit sur le premier numéro extrait du texte.
- `src/lib/ficheFields.ts` (ou nouvel utilitaire) : extraction du premier numéro de téléphone ; test unitaire.
- Donnée Sanity osm-2 : retirer le libellé « Téléphone: » du champ phone. Demande un jeton d'écriture : à faire seulement avec l'accord d'Ali.
- `src/lib/sanityImage.ts` (nouveau) : ajoute `?w=N&auto=format` aux URL cdn.sanity.io, laisse les autres URL intactes ; test.
- `src/lib/galleryProps.ts`, `src/islands/Gallery.tsx` : vignette 800, plein écran 1600.
- `src/pwa/sw.ts` : `purgeOnQuotaError: true` sur le cache photos ; `setCatchHandler` des navigations : page demandée, sinon accueil de la langue, sinon page de repli.
- `src/pwa/cachePolicy.ts` et son test : option de purge consignée.
- `src/pages/[lang]/hors-ligne.astro` (nouveau) et `astro.config.mjs` (ajout au précache) : page de repli dans les 7 langues.
- `src/i18n/messages/*.json` (7 fichiers) : textes de la page de repli.
- `src/pwa/register.ts` : `registerSW({ immediate: true })` depuis `virtual:pwa-register` ; `astro.config.mjs` : `injectRegister` vérifié ; typage du module virtuel.
- `e2e/lot1.spec.ts`, `e2e/ac23-galerie.spec.ts` : fiches de test sur une fiche réellement sans photo ni champ (osm-10 n'est plus vide) ; nouveau test hors ligne : fiche non visitée affiche la page de repli ; captures de référence `e2e/visuel.spec.ts-snapshots` à régénérer.
- `docs/PWA.md`, `docs/MOCK-DATA.md`, `docs/adr/README.md` : mises à jour après mesure.
Critères de réussite : un seul bloc de champs sur toute fiche ; hors ligne, fiche non visitée = page de repli claire ; photo de fiche < 110 Ko mesurée sur les 3 images d'essai ; purge de quota présente ; une mise à jour du SW recharge un onglet ouvert ; tests e2e verts hors captures à régénérer ; test sur un iPhone et un Android réels (non prouvé aujourd'hui).

## 6. Risques
Safari iOS : quota et éviction non mesurés. Mise à jour d'un SW réel vers un autre : jamais observée en prod. La page de repli doit rester hors du précache lourd (quelques Ko). Les caches pages/photos/glyphes/polices n'ont pas de purge des anciennes versions : à décider après ce lot.

## Annexe : sources officielles
- Quota, réponses opaques (~7 Mo en Chrome), purgeOnQuotaError : https://developer.chrome.com/docs/workbox/understanding-storage-quota
- ExpirationPlugin : https://developer.chrome.com/docs/workbox/modules/workbox-expiration
- Stratégies (Network First, Cache First) : https://developer.chrome.com/docs/workbox/modules/workbox-strategies
- Délai réseau : https://developer.chrome.com/docs/workbox/forcing-a-network-timeout
- clientsClaim, skipWaiting : https://developer.chrome.com/docs/workbox/modules/workbox-core
- autoUpdate, module virtuel, cleanupOutdatedCaches : https://vite-pwa-org.netlify.app/guide/auto-update
- Précache et globPatterns : https://vite-pwa-org.netlify.app/guide/service-worker-precache.html et https://vite-pwa-org.netlify.app/guide/static-assets.html
- Astro + vite-pwa (injectManifest, repli 404) : https://vite-pwa-org.netlify.app/frameworks/astro
- Images Sanity, `auto=format` : https://www.sanity.io/docs/apis-and-sdks/image-urls ; usage et dépassements : https://www.sanity.io/docs/apis-and-sdks/presenting-images
