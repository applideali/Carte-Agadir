Carte Agadir (local). Astro + React + shadcn + Tailwind + MapLibre.
Commandes : npm install, npm run dev, npx vitest run, npx astro build.
Categories : config/categories.json est la source unique (id, ordre, actif, libelles courts et longs AR/FR/EN/PL, couleur, nom d'icone, libelles source). Ajouter une categorie = ajouter un objet dans ce fichier. Icone nouvelle : registerIcon() dans src/islands/iconRegistry.ts.
Donnees : data/ (20 lieux OSM, voir ATTRIBUTION.txt). Fonds, polices et sprites : public/map-assets (licences incluses).
Tests navigateur (hors Vitest) : npm i -D puppeteer-core, npx astro build, node tests-e2e/e2e.mjs (Chrome requis, chemin dans le script).
