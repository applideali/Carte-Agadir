# PWA Carte Agadir : documentation complete

Mise a jour : 8 decembre 2026 (Youssef). Etat : EN PRODUCTION sur https://carte-agadir.vercel.app/ depuis le 8 dec 2026 (code sur main au commit 7e50fe9, deploiement Vercel jbcd2n32a). Decision d'Ali (vocaux du 8 dec, 18:10 a 18:35 UTC) : PWA sur main, ouverte a tous, installable, carte hors ligne, documentee.

Convention : constate = lu ou mesure ; deduit = raisonnement ; non prouve = jamais teste dans les conditions reelles.

## 1. Ce qui a ete fait

1. Application installable : manifeste, icones 192, 512 et maskable 512, theme #0c3c4c, display standalone, start_url et scope "/".
2. Service worker (src/pwa/sw.ts, Workbox) : precache de l'enveloppe, cache des pages visitees, polices et glyphes a la demande, repli hors ligne par langue.
3. Carte hors ligne : l'archive de fond de carte agadir.pmtiles (2 255 635 octets) est telechargee en entier a l'activation du service worker, puis servie depuis le cache.
4. Interface demandee par Ali le 8 dec : favori = etoile doree ; onglet Explorer = boussole bleue (style Safari) ; icone Google Maps bleue dans la feuille "Ouvrir avec".
5. Mise en production sur main et sur Vercel (prod), verifiee sur l'URL publique.

## 2. Decisions

- PWA en prod, ouverte a tous, installable : Ali, 8 dec.
- Carte hors ligne activee (MAP_OFFLINE = true, src/pwa/mapCache.ts) : Ali, 8 dec. Cela leve la reserve "desactive, en attente d'Ali" de l'ADR pwa-cache-carte.
- Favori = etoile doree ; Explorer = boussole bleue : Ali, 8 dec. Interpretation de Youssef, signalee : la boussole remplace l'ancienne etoile d'Explorer pour ne pas faire doublon avec l'etoile des Favoris ; l'icone Google Maps bleue de "Ouvrir avec" est conservee.
- Archive pmtiles hors precache, telechargee a l'activation : Hicham (7 dec, option 2 de l'ADR pwa-cache-carte), activee par Ali.
- Precache restreint, plafond dur 3 Mo : Hicham, 7 dec (ADR pwa-precache-restreint).
- Mise a jour automatique du service worker : Hicham, 7 dec (ADR pwa-autoupdate).
Le detail technique est dans docs/adr/2026-12-07-pwa-*.md, docs/adr/2026-12-08-pwa-prod-hors-ligne.md et le journal brut docs/JOURNAL-PWA.md.

## 3. Architecture

- Integration : @vite-pwa/astro avec la strategie buildSW (astro.config, ligne 12 : strategies 'buildSW'). Le service worker est ecrit dans src/pwa/sw.ts ; la liste de precache est injectee au build. Enregistrement : src/pwa/register.ts (production seulement, scope "/", updateViaCache "none", aucun rechargement force).
- Manifeste : /manifest.webmanifest, lie par un link rel="manifest" avec crossorigin="use-credentials" dans le layout de base (test src/layouts/manifestLink.test.ts). Cet attribut a corrige l'erreur "This app cannot be installed" sur les previsualisations Vercel protegees par SSO. Sur le domaine de production il est inoffensif.
- Precache : 35 entrees, 2 386,96 Ko au build du 8 dec. Garde-fou scripts/check-precache.mjs (lance par npm run build, regles dans scripts/lib/precacheCheck.mjs) : echec si precache vide, doublon, archive .pmtiles, lien /q/, glyphes map-assets/fonts/, fichier .map, ou total au-dessus de 3 Mo.
- Caches (noms constates) :
  - workbox-precache-v2-<origine> : enveloppe, 35 entrees.
  - pages-v1 : pages visitees, 50 entrees max, 30 jours.
  - polices-v1 : polices woff2 de /_astro/ (arabe, tifinagh), a la demande, 10 entrees max.
  - glyphes-v1 : glyphes de la carte, a la demande, 60 entrees max.
  - agadir-map-v1 : archive pmtiles complete (reponse 200), versionnee par MAP_VERSION.
- Carte hors ligne (src/pwa/mapCache.ts et sw.ts) : a l'evenement activate, le SW purge les anciennes versions de cache carte puis, si l'archive n'est pas deja en cache, la telecharge SANS en-tete Range (reponse 200) et la stocke. L'API Cache refusant les reponses 206, les lectures Range de la carte sont ensuite servies depuis ce fichier par RangeRequestsPlugin (CacheFirst). Un echec reseau pendant le telechargement n'empeche pas l'activation ; le telechargement est retente a la prochaine activation.
- Navigation : NavigationRoute (sw.ts ligne 47) avec denylist /^\/q\//, donc les liens courts ne sont jamais mis en cache ; une langue non visitee retombe sur l'accueil de la langue (src/pwa/langFallback.ts).
- Changer le fond de carte : remplacer public/agadir.pmtiles ET incrementer MAP_VERSION dans src/pwa/mapCache.ts ; les anciens caches sont purges a l'activation.

## 4. Interface (8 dec)

- Etoile doree : src/islands/HeartToggle.tsx (nom de fichier conserve pour limiter le diff, icone Star de lucide-react), utilisee par le bouton Garder de la fiche, la liste et l'onglet Favoris. Couleur --favori (#c28a00) dans src/styles/theme.css. Vide = contour, garde = rempli ; 28 px sur la fiche.
- Explorer : icone Compass, couleur --explorer-blue (#1a73e8), dans BottomNav.astro. Constate : dans un fichier .astro, l'icone doit recevoir className (et non class), sinon la couleur n'est pas appliquee.
- Google Maps : icone MapPin pleine, --gmaps-blue (#4285f4), dans src/islands/GoButton.tsx.
- Les couleurs sont des tokens : le garde-fou src/styles/ui-guidelines.test.ts interdit les couleurs en dur hors theme.css.

## 5. Tests et preuves (8 dec, build de production)

- tsc : 0 erreur. Vitest : 28 fichiers, 217 tests verts. Playwright : 106 tests verts (Chrome systeme, iPhone emule). Build : 478 pages. Precache : 35 entrees, 2 386,96 Ko.
- Chrome (profil persistant), en local puis sur la prod : Page.getInstallabilityErrors = [] ; SW enregistre et actif ; cache agadir-map-v1 contient /agadir.pmtiles (200, 2 255 635 o) ; reseau coupe, nouvel onglet : /fr/ s'ouvre avec le fond de carte, 11 marqueurs ou groupes et le bandeau "Hors connexion".
- Prod, requetes anonymes : /, /manifest.webmanifest, /sw.js, /agadir.pmtiles, /icons/icon-512.png repondent 200 ou 206 ; /q/agadir repond 307.
- Script de verification reutilisable : tests-e2e/pwa-sw.mjs <origine> (SW, caches, hors ligne).

## 6. Deploiement (manuel, CLI Vercel)

Constate : le projet Vercel carte-agadir n'est pas relie a Git (aucun deploiement GitHub enregistre ; les versions listees ont pour source "cli"). Un push sur main ne deploie donc PAS. Procedure :
1. Tests : npm run test:all.
2. Push sur main (jeton GitHub du coffre, jamais dans le depot).
3. Depuis la racine du depot : lien .vercel/project.json (projet carte-agadir, equipe full-frames-projects ; dossier ignore par git), puis npx vercel deploy --prod --yes --token <jeton Vercel du coffre>. Le build se fait chez Vercel (npm run build, check-precache inclus).
4. Verifier : etat READY (API Vercel), puis les URL de la section 5.
5. Effacer les jetons du sandbox. Une previsualisation = la meme commande sans --prod (URL protegee par SSO).
Les liens courts /q/agadir viennent de vercel.json, genere par scripts/sync-shortlinks.mjs : ne pas le modifier a la main.

## 7. Retour arriere

- Option 1, la plus rapide : republier une version precedente de la prod depuis Vercel (promotion d'un ancien deploiement ou vercel rollback). Constate : la prod precedente est carte-agadir-5cy9065tr-full-frames-projects.vercel.app (PWA sans carte hors ligne, ni etoile doree). Non teste : aucun rollback reel n'a ete execute.
- Option 2, par le code : git revert des commits 63147b2 et 9148d21 (interface et hors ligne), puis nouveau deploiement. Pour couper seulement la carte hors ligne : MAP_OFFLINE = false dans src/pwa/mapCache.ts, ajuster src/pwa/mapCache.test.ts, redeployer.
- Option 3, coupure d'urgence du service worker : SW de desinscription (docs/adr/2026-12-07-pwa-autoupdate.md). Piege constate : retirer aussi l'enregistrement du layout, sinon le SW se reinscrit au chargement suivant.
- Cote visiteur : un SW deja installe se met a jour seul au chargement suivant ; les anciens caches sont nettoyes par Workbox (precache) ou par la purge de version (carte).

## 8. Risques et compromis

- Poids : +2,26 Mo telecharges une fois en arriere-plan par version de carte, meme par un visiteur qui n'ouvrira jamais la carte hors ligne. Deduit : sur 4G faible, possible concurrence avec le chargement de la carte a froid (non mesure).
- L'archive garde le meme nom : sans incrementer MAP_VERSION, un changement de carte n'atteint pas les visiteurs deja installes.
- Hors ligne partiel : noms de la carte (glyphes) seulement pour les zones deja vues ; polices arabe et tifinagh apres une premiere visite ; pas de photos distantes ; langue non visitee = repli sur l'accueil de la langue.
- Un service worker mal publie persiste chez les visiteurs : d'ou la procedure de retour arriere.
- Deploiement manuel : risque d'oubli ou d'ecart entre main et prod. Option non faite : relier Git a Vercel ou une GitHub Action.
- Le domaine de production n'est pas protege par SSO ; les previsualisations le sont.

## 9. Non prouve

- Installation reelle sur Android et iOS en prod (Ali a confirme l'installation Android sur la previsualisation fzlimwb1b ; Chrome bureau donne zero erreur sur la prod).
- Safari iOS : installation, quota et eviction du stockage, lecture hors ligne des requetes Range depuis le cache.
- 4G reelle (3 s a froid et 1 s a la 2e ouverture : mesures emulees seulement ; le defi de performance a froid reste ouvert, voir l'ADR performance-carte).
- Mise a jour d'un SW reel vers un nouveau SW en prod (seul le passage vers le SW de desinscription a ete observe).
- Contraste de l'etoile doree (#c28a00) sur blanc : non mesure (les pictogrammes sont hors du champ d'axe-core).

## 10. Fichiers

src/pwa/ (sw, register, mapCache, cachePolicy, langFallback), scripts/check-precache.mjs, scripts/lib/precacheCheck.mjs, tests-e2e/pwa-sw.mjs, docs/JOURNAL-PWA.md, docs/adr/2026-12-07-pwa-*.md, docs/adr/2026-12-08-pwa-prod-hors-ligne.md.

## Photos Sanity (mock data) et hors ligne
Les photos des fiches viennent de cdn.sanity.io (voir MOCK-DATA.md). Elles ne sont pas précachées : cache à la demande `photos-sanity-v1` (CacheFirst, 60 entrées, 30 jours, réponses opaques acceptées). Hors ligne, seules les photos déjà ouvertes en ligne s'affichent. À mesurer sur prod après import.
