# ADR 2026-12-07 : precache restreint

Statut : DECIDE (Hicham). Cible initiale 1,5 Mo remplacee par : "ce dont l'application a besoin pour demarrer hors ligne", plafond dur 3 Mo.

## Contexte
Le precache par defaut du plugin faisait 506 entrees et 9 244,68 Ko (pages, glyphes de 14 Mo exclus par taille, polices, etc.).

## Options
- Tout precacher : 9,2 Mo, telechargement a la premiere visite, inacceptable en 4G faible.
- Restreindre aux ressources de demarrage de l'application (JS/CSS de /_astro/, sprites, icones, manifeste) ; pages et polices en cache a l'usage.

## Decision
globPatterns : `_astro/**/*.{js,css}`, `map-assets/sprites/**/*.{png,json}`, `icons/apple-touch-icon.png` ; le plugin ajoute le manifeste et ses 3 icones. globIgnores : agadir.pmtiles, map-assets/fonts/**, pages /lieu/. Aucun .map. Polices woff2 (arabe, tifinagh) : hors precache, CacheFirst a la demande (10 entrees). Glyphes : CacheFirst a la demande (60 entrees). Plafond de build 3 Mo (scripts/check-precache.mjs).
Resultat mesure : 35 entrees, 2 386,09 Ko (poids des fichiers de dist/, le plugin annonce 2 359,40 KiB). Le poids est reel : MapScreen (MapLibre) pese 1,16 Mo et son worker 0,52 Mo, indispensables a la carte. Liste par poids :

| Octets | Fichier |
|---:|---|
| 1164164 | _astro/MapScreen.CJQdFSL6.js |
| 523961 | _astro/maplibre-gl-worker-B7DgJ1_R.js |
| 208625 | _astro/client.CYAVYLif.js |
| 204042 | _astro/categoryIcons.DSn7SBLm.js |
| 98144 | _astro/GoButton.Bx23ML1_.js |
| 71450 | _astro/MapScreen.8qRUISz9.css |
| 59245 | _astro/i18n.BQrKaYxk.css |
| 28852 | map-assets/sprites/v4/light@2x.png |
| 16174 | map-assets/sprites/v4/light.png |
| 15194 | icons/icon-512.png |
| 8137 | icons/icon-maskable-512.png |
| 7876 | _astro/react.BRuyTisD.js |
| 4873 | _astro/LanguageList.CXNfnFTQ.js |
| 3897 | _astro/react-dom.B6MAjmQh.js |
| 3579 | map-assets/sprites/v4/light@2x.json |
| 3549 | map-assets/sprites/v4/light.json |
| 3427 | icons/icon-192.png |
| 3364 | icons/apple-touch-icon.png |
| 3277 | _astro/createLucideIcon.BChxM4sc.js |
| 2376 | _astro/Gallery.BRnQ0mA7.js |
| 1117 | _astro/ShareButton.BXPL5ohK.js |
| 1113 | _astro/FavoritesScreen.DWsXtdwi.js |
| 1005 | _astro/favorites.B2h2jt84.js |
| 949 | _astro/react.CQWGWZ_I.js |
| 749 | _astro/atom.HIphgfyt.js |
| 654 | _astro/HeartToggle.EhXZKw09.js |
| 614 | _astro/OfflineBanner.CAB4a5QM.js |
| 590 | _astro/rolldown-runtime.Dl_DZoUm.js |
| 566 | manifest.webmanifest |
| 561 | _astro/ClearFavorites.oJ_MWwec.js |
| 492 | _astro/FavoriteButton.pe5IdEA1.js |
| 435 | _astro/jsx-runtime.CoNu3EF9.js |
| 194 | _astro/x.BzCs_LQ5.js |
| 54 | _astro/OfflineBanner.B7XA-Y8X.js |
| 53 | _astro/LanguageList.3kswru1z.js |

## Consequences
- Premiere visite : environ 2,4 Mo de plus en arriere-plan, une fois par version du code (les fichiers /_astro/ sont haches : seuls les nouveaux sont retelecharges).
- Reduire davantage demanderait de scinder MapLibre : hors perimetre.

## Ce qui reste non prouve
- Impact reel sur une 4G faible et sur les quotas iOS : [Non prouve].
