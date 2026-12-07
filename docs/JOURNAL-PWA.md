# Journal brut PWA, etape B (2026-12-07)

Releve des faits, sans enjolivement. Heures UTC.

## Etat de depart
- origin/main 380f484 ; origin/feat/pwa 10a0380 (WIP de la session precedente : SW, mapCache, langFallback, icones, 6 tests).
- Aucun logo dans le depot. Icones provisoires (epingle lucide sur fond de marque, scripts/build-pwa-icons.mjs). Charte client a fournir, icones a valider par Ali.

## 14:03 build de depart (10a0380)
- `npm run build` : 478 pages, precache 39 entrees 2385,93 KiB, SW 31,94 kB.
- Avertissement : "Duplicate precache manifest entries" (manifest.webmanifest). Cause : glob `manifest.webmanifest` + `icons/*.png` en plus de l'ajout automatique du plugin (le SW contenait aussi `/icons/icon-192.png` avec barre oblique).

## 14:05 corrections
- astro.config.mjs : retrait des globs manifeste et icones du manifeste ; ajout `icons/apple-touch-icon.png` ; `minify: false` au niveau racine des options (placee d'abord dans buildSW, tsc l'a refusee : TS2353) ; `registerType: 'autoUpdate'`, `injectRegister: false`.
- sw.ts : `clientsClaim()` etait appele DANS un ecouteur activate (sans effet) : deplace au niveau racine. Route CacheFirst woff2 /_astro/ (10 entrees). Type WorkerScope minimal (tsc : skipWaiting/addEventListener absents du type ServiceWorkerGlobalScope de la lib dom).
- Echec : build casse, `ENOENT dist/.prerender/styles/theme.css`. Cause : pwaTheme.ts lisait theme.css par fs a l'execution, dans Base.astro bundle. Correction : partie pure readThemeToken (src/lib/pwaTheme.ts), lecture disque seulement dans src/lib/pwaThemeNode.ts (astro.config), Base.astro lit `theme.css?raw`.
- Echec test : pwaTheme.test.ts avec `?raw` renvoyait un CSS transforme par Vite ; le test lit le fichier par fs.
- Methode : les tests de precacheCheck et pwaTheme ont ete ecrits avec le code dans la meme passe, PAS rouges d'abord (ecart a la regle TDD, signale). Les 6 tests mapCache/langFallback de la session precedente sont ceux notes rouges puis verts.

## 14:07 resultats locaux (commit 369d489 et suivants)
- `npx tsc --noEmit` : 0 erreur.
- `npx vitest run` : 26 fichiers, 211 tests verts.
- `npm run build` : 478 pages ; precache 35 entrees, plugin 2359,40 KiB, mesure dist 2386,09 Ko ; plus d'avertissement de doublon ; check-precache OK (plafond 3 Mo). Liste dans docs/adr/2026-12-07-pwa-precache-restreint.md.
- HTML /fr/ : `<link rel="manifest">`, `apple-touch-icon`, `theme-color #0c3c4c` presents.

## 14:08 SW reel dans Chrome (serveur local de dist, `node tests-e2e/pwa-sw.mjs http://localhost:4175`)
- Enregistrement : scope http://localhost:4175/, script /sw.js, etat activating puis controleur present apres rechargement.
- Caches : workbox-precache-v2 35 entrees ; pages-v1 1 entree. pmtiles en cache : false ; /q/ en cache : false.
- Hors ligne (reseau coupe) : /fr/ s'ouvre (titre "Carte du Grand Agadir") ; page de langue non visitee /fr/lieu-inconnu/ : repondue 200 (repli). Ce test local ne prouve rien sur Vercel, Safari iOS ni Android.

## Push et previsualisation
- Pas de credentials git dans l'environnement de cette session. Demande de coffre pour un token GitHub creee (voir rapport). Tant que le token n'est pas depose : pas de push, pas de previsualisation Vercel, donc points 8 du brief (en-tetes, 307 de /q/agadir, selfDestroying) NON EXECUTES.
