# ADR 2026-12-07 : buildSW contre generateSW

Statut : DECIDE (Hicham), applique.

## Contexte
Il faut un SW personnalise : repli de langue, denylist /q/, route Range, purge de caches. generateSW ne l'exprime pas. @vite-pwa/astro 2.0.5 (v2) refuse l'injectManifest classique.

## Options
- generateSW : configuration seule, pas de logique propre.
- injectManifest classique : refuse par la v2.
- strategies 'buildSW' avec buildSW.swSrc : equivalent v2 de l'injection, SW ecrit a la main en TypeScript (src/pwa/sw.ts), construit par le plugin.
- Plan B : workbox-build en script apres build (non necessaire).

## Decision
Renommage : l'injectManifest classique du plan initial devient strategies 'buildSW' avec buildSW.swSrc dans @vite-pwa/astro 2.0.5 (la v2 refuse injectManifest) ; meme principe (SW ecrit a la main, liste de precache injectee), autre nom d'option.
buildSW avec swSrc = src/pwa/sw.ts, minify: false, injectRegister: false (enregistrement par un module unique, src/pwa/register.ts, production seulement). Le manifeste et ses icones sont ajoutes par le plugin : ne pas les repeter dans globPatterns (avertissement "Duplicate precache manifest entries").
Piege constate : avec la minification, l'injection self.__WB_MANIFEST est elaguee. SW non minifie (57,8 Ko). Garde-fou de build : scripts/check-precache.mjs, lance par `npm run build`, echoue si le precache est vide, depasse 3 Mo, ou contient pmtiles, /q/, glyphes, .map ou doublons (tests : scripts/lib/precacheCheck.test.mjs).
Le type du SW est declare par une interface minimale (WorkerScope) car la lib "webworker" entre en conflit avec "dom" dans tsc.

## Consequences
- Dependances : @vite-pwa/astro et workbox-* (core, expiration, precaching, range-requests, routing, strategies), en devDependencies pour le build.
- Mise a jour du plugin : relire les options buildSW, la v2 est recente.

## Ce qui reste non prouve
- Stabilite du plugin v2 sur les prochaines versions d'Astro.
