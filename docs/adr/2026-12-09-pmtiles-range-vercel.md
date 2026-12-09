# ADR : tuiles agadir.pmtiles, réponses 416 en prod (Range et compression CDN)

Date : 9 déc. 2026. Statut : PROPOSÉ, correctif sur branche fix/pmtiles-range, validé en PREVIEW seulement ; prod EN ATTENTE du go d'Ali.
Convention : **constaté** / **déduit** / **non prouvé**.

## 1. Problème
Constaté (Chrome headless, prod carte-agadir.vercel.app, fr et ar, 390x844, 9 déc. ~09:02 UTC) : au zoom 15, 12 réponses HTTP 416 sur /agadir.pmtiles (ex. Range bytes=1751603-1810879) et modale « Chargement impossible / تعذر التحميل ». Même test sur dist local statique : 0 réponse 416, pas de modale.
Constaté (curl, même Range, fichier 2 255 635 o) : selon Accept-Encoding, 206 ou 200 (fichier entier, Range ignoré), de façon instable ; « identity » seul : 206 (4/4). Un 2e passage Playwright sur prod a donné fr OK, ar en échec : défaut intermittent.
Déduit : le CDN Vercel recompresse l'asset (application/octet-stream) et ne respecte pas le Range de façon fiable. Non prouvé : la cause exacte côté CDN.

## 2. Options
A. vercel.json : Cache-Control no-transform + Content-Encoding identity sur /agadir.pmtiles. Pour : aucune infra. Contre : efficacité non garantie (à mesurer).
B. Héberger les tuiles hors Vercel (Blob/R2) avec Range natif. Pour : fiable. Contre : nouvelle dépendance, CORS, SW à adapter.

## 3. Décision
A d'abord, mesurée sur preview ; B si A échoue.

## 4. Tests
- Vitest src/vercel-pmtiles.test.ts : rouge observé (3/3) avant le correctif.
- Playwright e2e/prod-pmtiles-range.spec.ts (DEPLOY_URL) : zoom 15, 0 réponse >= 400 sur agadir.pmtiles, pas de modale. Rouge observé sur prod (ar en échec).
