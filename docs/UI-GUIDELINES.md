# Guidelines UI, Carte Agadir (v2 finale, CONFORME selon Hicham sous 4 retouches, faites)

Statut : PROPOSITION à revalider par Hicham puis Ali. Destination : docs/UI-GUIDELINES.md.
Lecture : chaque règle a un code U-xx, un type (Auto = testé par machine, Visuel = revue sur capture), et, quand elle est chiffrée, l'ÉTAT ACTUEL du code et la MIGRATION. Les mesures de l'état actuel viennent de Hicham (grep sur le dépôt 92d713f), revérifiées par lui ; elles sont à compléter par Youssef en annexe A. Ce document est une RÉFÉRENCE : le code n'est pas encore conforme, la liste de migration le dit.
Principe : une règle chiffrée n'est pas écrite comme si le code la respectait déjà. Un test automatique démarre avec une liste d'exceptions datée, qui se vide lot après lot (voir section 10).

## 1. Espacements
- U-01 (Auto) Échelle fermée, tokens --space-* : 2, 4, 6, 8, 12, 16, 24, 32 px. 2 et 6 sont admis car liés aux bordures et aux icônes.
  ÉTAT : 8 px (26 fois), 16 (19), 12 (16), 6 (11), 4 (10), 14 (8), 2 (6), 10 (6), 24 (5), 18 (2), puis 20, 48, 96. Hors échelle : 14, 10, 18, 20, 48, 96 (environ 25 occurrences).
  MIGRATION : 14 et 10 vers 12 ou 16, 18 et 20 vers 16 ou 24, 48 et 96 à examiner un par un (probablement des tailles de composant, pas des espacements, à classer par Youssef). Exceptions listées avec date.
- U-02 (Visuel) Marge latérale d'écran 16 px entre bord de l'écran et contenu (hors image pleine largeur).
- U-03 (Visuel) 16 px minimum entre deux blocs, 24 px entre sections.
- U-04 (Auto + Visuel) Tout contenu dans un cadre (bouton, puce, carte, feuille) : padding interne d'au moins 12 px en horizontal et 8 px en vertical. Le texte ne touche jamais le contour.
  ÉTAT : non mesuré globalement ; défaut connu : bouton "Voir sur la carte" (Favoris), texte collé au bord gauche. MIGRATION : corriger ce bouton en premier.
- U-05 (Auto + Visuel) Bouton avec contour : padding-inline 16 px, min-height 44 px (modèle : .ag-filter-btn).
- U-06 (Auto) Pas de valeur fixe en style en ligne ni isolée dans le JSX : les valeurs viennent des feuilles de style et des tokens. Variables CSS et valeurs calculées autorisées (calc, var), 7 usages légitimes constatés par Hicham à lister en exceptions.

## 2. Alignements (Visuel)
- U-07 Les textes d'un même niveau partagent le même bord de départ.
- U-08 Icône et texte d'une ligne sont centrés sur le même axe.
- U-09 Boutons ou puces d'une rangée : même hauteur, espacement de 8 px.
- U-10 Un seul bouton principal plein par écran, les autres en contour.
- U-11 Un élément centré l'est par rapport à son conteneur, sans marge calculée à la main.
(Le "à 1 px près" est retiré : la revue visuelle juge à l'oeil sur capture.)

## 3. Texte et bords
- U-12 (Visuel) Aucun texte ne touche, ne dépasse ni ne coupe un contour, une ombre ou le bord de l'écran ; 8 px minimum au contour. Captures 360, 390 et 768 px.
- U-13 (Auto) Pas de défilement horizontal de page à 360 px. Test existant.
- U-14 (Visuel) Un libellé trop long passe à la ligne. Troncature "…" seulement pour un nom de lieu en liste sur une ligne, jamais pour une action ou un statut.
- U-15 (Visuel) Tester chaque écran avec le libellé le plus long des 7 langues et un nom de lieu de 50 caractères.
- U-16 (Auto + Visuel) Pas de hauteur fixe sur un bloc de texte (min-height seulement).
- U-40 (Visuel) Zoom du texte à 200 % : aucun texte coupé ni recouvert, pas de perte de fonction. (nouvelle)
- U-41 (Visuel) Zones sûres : le contenu et les barres fixes respectent safe-area-inset (encoche, barre d'accueil iOS). (nouvelle)

## 4. Cibles tactiles
- U-17 (Auto) Toute cible tactile fait 44 x 44 px minimum (--tap ; PRD "taille tactile minimale 44 px").
  ÉTAT : écart réel, marqueurs de carte de 32 px (mesure Hicham). MIGRATION : agrandir la zone de toucher sans changer le dessin du marqueur (zone invisible de 44 px), sinon exception écrite et datée. Le marqueur sélectionné fait déjà 44 px.
- U-18 (Visuel) 8 px minimum entre deux cibles voisines.
- U-19 (Auto) Icône seule : nom accessible (aria-label).
- U-20 (Visuel + Auto) Un élément non disponible porte aria-disabled, est visiblement différent, et dit pourquoi (texte ou aide) ; s'il n'a aucune raison d'être affiché, il est retiré.
  EXCEPTIONS NOMMÉES (PRD) : portes 2 et 4 grisées et catégorie vide grisée (T0), qui sont voulues au PRD sans texte.

## 5. Contraste et couleur
- U-21 (Auto) Texte normal 4,5:1, grand texte 3:1 (PRD "contraste AA"), test contrast.test.ts.
  EXCEPTIONS NOMMÉES CADUQUES (9 déc 2026) : les écarts Restaurants 3,73:1 et Plages 3,45:1 acceptés par Ali étaient attachés aux anciennes couleurs ; la palette officielle du 9 déc les remplace. Nouvelle règle des pastilles : pictogramme Deep Blue #123F55 sur pastille claire (corail, turquoise, jaune), blanc sur foncée (atlantique, violet), déclaré par catégorie dans onColor (config/categories.json) ; chaque paire >= 3:1 (U-22), mesurée dans src/styles/palette-agadir.test.ts. Le jaune #FFCA28 n'est jamais utilisé en texte sur fond clair (mesure 1,6:1).
- U-22 (Visuel) Pictogrammes et contours de composants 3:1 minimum (WCAG 1.4.11) ; pas de test automatique aujourd'hui (ETAT.md).
- U-23 (Auto) Aucune couleur en dur hors theme.css. ÉTAT : un rgba en dur dans fiche.css:46. MIGRATION : variable de thème.
- U-24 (Visuel) L'information ne repose jamais sur la couleur seule : couleur de catégorie + pictogramme (PRD F2.8, AC-31).
- U-25 (Visuel) Texte sur photo : fond uni ou voile, jamais directement sur l'image.
- U-26 (Visuel + Auto) Focus clavier visible, anneau 2 px minimum. ÉTAT : anneau non garanti, non testé au clavier, à vérifier (global.css:56 applique outline-ring/50 à tous les éléments ; le champ de recherche a outline: 0). MIGRATION : définir un anneau explicite et le tester au clavier ; la règle reste.
- U-42 (Visuel) Mode sombre : hors périmètre de cette version. (nouvelle)

## 6. Arabe et miroir (RTL)
- U-27 (Auto) La direction vient de config/languages.json, jamais d'un test sur "ar".
- U-28 (Auto) Propriétés logiques uniquement : padding-inline, margin-inline, inset-inline-*, text-align start/end, border-inline-*. Interdit : left, right, padding-left/right, margin-left/right, sauf exception écrite.
  ÉTAT : 38 usages logiques (chiffre de Hicham, je disais 35) ; 2 occurrences physiques remplaçables par inset-inline: 0 (fiche.css:45). MIGRATION : remplacer ces deux, chiffrer le reste en annexe.
- U-29 (Visuel) L'écran arabe est le miroir du français : barre, flèches, chevrons, curseurs retournés ; icônes de sens (flèche, retour) retournées, icônes sans sens (cœur, loupe, partage) non retournées.
- U-30 (Visuel) Tranché (conflit U-29/U-30 de la v1) : les nombres, URL, téléphones et le compteur "2/6" sont dans un bloc dir="ltr" (contenu non inversé), tandis que la POSITION de ce bloc suit le miroir par propriétés logiques. Donc le compteur reste lisible "2/6" en arabe et se place du côté miroir.
- U-31 (Visuel) U-04, U-12 et U-17 s'appliquent en arabe ; captures FR et AR obligatoires pour chaque écran touché.
- U-43 (Auto + Visuel) lang et dir posés sur chaque bloc dont la langue diffère de la page (nom de lieu latin dans une page arabe). (nouvelle)

## 7. Typographie
- U-32 (Auto) Polices : --font-sans (système + Noto Sans Tifinagh) et police arabe de global.css, aucune autre famille.
- U-33 (Auto + Visuel) Texte lisible 14 px minimum ; 12 px pour crédit et attribution ; champ de saisie 16 px (évite le zoom iOS).
- U-34 (Auto) Échelle de texte fermée : 12, 14, 16, 18, 22, 28 px, en tokens --text-*.
  ÉTAT : hors échelle 11, 13, 15, 17 (mesure Hicham ; 14 est la valeur la plus fréquente). MIGRATION : 11 vers 12 ; 13 vers 14 ; 15 vers 14 ou 16 selon l'écran ; 17 vers 16 ou 18. Exceptions datées jusqu'à migration.
- U-35 (Visuel) Interligne 1,25 minimum, 1,5 en arabe (à valider sur capture).
- U-36 (Auto + Visuel) Graisse : 400 texte, 600 ou 700 titres et boutons. Pas de texte en capitales (text-transform: uppercase interdit, une mention longue en capitales est illisible en arabe et dégrade la lecture). Pas de souligné hors liens. ÉTAT : 2 occurrences de text-transform: uppercase (legend.css, search.css) ; la légende s'affiche en capitales. MIGRATION : les retirer.

## 8. États et cohérence
- U-37 (Visuel + Auto) Chaque écran a ses états : chargement, vide, erreur, hors ligne, sans résultat.
- U-38 (Visuel) Un composant a un seul style dans toute l'app.
- U-39 (Auto) Animation 200 ms maximum, désactivée avec prefers-reduced-motion. ÉTAT : absent du code (constat Hicham). MIGRATION : à ajouter ; la règle reste.

## 9. Règles ajoutées (a à j de Hicham)
- U-40 Zoom du texte à 200 % (section 3). U-41 safe-area-inset (section 3).
- U-44 (Visuel + Auto) Feuilles et plein écran : le focus reste piégé dedans, Échap ou bouton ferme, le focus revient à l'élément d'origine.
- U-45 (Auto) Échelle de z-index en tokens (carte, contrôles, feuille, plein écran, notification) ; aucun z-index numérique isolé. ÉTAT : 13 z-index numériques isolés (annexe A, à classer par Youssef). MIGRATION : les remplacer par les tokens.
- U-46 (Auto) Ombres et rayons en tokens (--shadow-*, --radius-*), tokens À CRÉER. ÉTAT : theme.css ne porte qu'un --radius (0.875rem) et un seul --shadow ; aucun --radius-sm ni --shadow-* dans src/styles ; rayons en dur (ex. 12px, fiche.css:52). MIGRATION : créer l'échelle puis remplacer les valeurs en dur lot par lot.
- U-47 (Visuel + Auto) Images : texte alternatif (ou alt vide si décorative), crédit affiché (AC-23), ratio fixe pour éviter le saut de mise en page, chargement différé hors première image.
- U-48 (Visuel + Auto) Messages dynamiques (résultat de recherche, "Voir N lieux", erreurs) annoncés par aria-live.
- U-43 lang/dir par bloc (section 6).
- U-49 (Auto) Nommage des classes : préfixe par zone, ag- pour carte et composants, fi- pour fiche (convention déjà présente), jamais de nom décrivant l'apparence.
- U-42 mode sombre hors périmètre (section 5).

## 5 bis. Palette officielle Atlantic Modern (direction d'Ali du 9 dec 2026, ADR 2026-12-09 amende)
- U-50 (Auto) Palette : Atlantic Teal #087F8C (marque), Deep Navy #122B3A (textes, titres, clusters), Mist #F3F6F7 (fond), Blanc #FFFFFF ; jetons de theme.css, test palette-agadir.test.ts.
- U-51 (Auto) Couleurs de categories (config/categories.json), 7 teintes distinctes : Nature #15965B, Plages #079BC4, Restauration #E65D42, Patrimoine #C58A13, Activites #8054C7 (preparee inactive, D3), Pratique #3569D4, Hebergement #B34B89. Shopping non integre. Pictogramme blanc sur chaque teinte, seuil 3:1 (U-22) ; Patrimoine mesure 2,99:1, exception datee (9 dec) en attente de tranchage Ali.
- U-52 (Auto) Clusters Deep Navy, compteur blanc, contour blanc. Marqueur standard : couleur pleine + pictogramme blanc + contour blanc. Marqueur selectionne : agrandi 44 px, contour Navy 4 px + halo (--halo), implemente par le correctif fix/marqueur-selectionne (test e2e/marqueur-selectionne.spec.ts) ; absent du lot 7 deploye en premier. Nav inactive #647985, sauf Explorer (teal) et Favoris (ambre) colores meme inactifs, etoile Favoris remplie. Etoile des favoris ambre #C58A13. Bouton Y aller et icone Maps bleu Google #4285F4 (D5). Filtres actifs teintes de leur categorie. Couleurs categorielles jamais pour succes, erreur ou alerte.
- U-53 (Visuel) Fond de carte hors perimetre : seuls mer et terre suivent les jetons. Une seule couleur d'accent par ecran, sauf la carte (categories simultanees, F2.2).
- U-54 (Auto) Boutons et pastilles (maquettes du 9 dec validees par Ali) : pastilles filtres = pill blanc 44 px, disque teinte 16 % de la categorie, pictogramme a l'encre de la categorie (>= 4:1 sur le disque), libelle Navy 700 ; actif = fond teinte, disque plein, pictogramme blanc. Pastille de categorie de la fiche = meme langage (U-38). Y aller = bleu Google #4285F4 (D5), 52 px, rayon 14, ombre bleue. Partager = contour Navy 2 px sur blanc. Typographie non touchee.

## 10. Automatisation
- Un test lit les CSS et vérifie : valeurs d'espacement et de texte dans l'échelle (U-01, U-34), absence de left/right physiques (U-28), absence de couleur hors theme.css (U-23), absence de uppercase (U-36), tailles tactiles (U-17).
- Liste d'exceptions : fichier unique (ex. tests/ui-exceptions.json), chaque ligne = règle, fichier, ligne, raison, date, échéance. La liste ne doit que diminuer ; un test échoue si une nouvelle exception apparaît sans date.
- Annexe A (à remplir par Youssef) : mesure actuelle de chaque règle chiffrée (occurrences hors échelle, left/right physiques, uppercase, rgba en dur, z-index isolés).
- Captures de non-régression : une par écran en FR et AR à 390 px, relues par un humain avant d'être figées (ETAT.md : les captures actuelles ont été créées par la machine et non relues).

## 11. Checklist de revue (à cocher à chaque lot)
Pour chaque écran touché, captures 390 px FR puis AR (768 px si la disposition change). Par ligne : conforme, défaut (capture annotée), non vu, ou exception citée.
1. Espacements et échelle (U-01 à U-06). 2. Alignements (U-07 à U-11). 3. Texte, bords, zoom 200 %, zones sûres (U-12 à U-16, U-40, U-41). 4. Cibles tactiles et états désactivés (U-17 à U-20). 5. Contraste, focus, couleur seule (U-21 à U-26). 6. Miroir arabe, lang/dir (U-27 à U-31, U-43). 7. Typographie (U-32 à U-36). 8. États et animations (U-37 à U-39). 9. Feuilles, z-index, ombres, images, aria-live (U-44 à U-48).
Une revue dont les captures n'ont pas été regardées est marquée "non faite", jamais "conforme".

## Annexe A, mesures de Youssef (7 dec 2026, apres le premier lot de migration)
- U-36 capitales : 2 occurrences confirmees (legend.css "Légende", search.css "RÉCENTS"), retirees dans ce lot. Reste 0.
- U-28 left/right physiques : 2 occurrences (fiche.css .gal-full-bar, left:0 + right:0), remplacees par inset-inline: 0. Reste 0. Usages logiques : 38.
- U-23 couleurs en dur hors theme.css : 4 (fiche.css : rgba(0,0,0,.92), rgba(255,255,255,.15), 2 x #fff, toutes dans la galerie plein ecran), remplacees par les variables --scrim, --scrim-btn, --on-color. Reste 0.
- U-45 z-index numeriques isoles : 13 confirmes (0, 2, 3x3, 4, 5, 15, 20x2, 25, 30, 60), remplaces par les tokens --z-map a --z-full dans theme.css. Reste 0.
- U-01 espacements hors echelle (echelle v2 : 2, 4, 6, 8, 12, 16, 24, 32) : 24 occurrences restantes, valeurs 10, 14, 20, 28, 36, 48, 68, 72, 96, 128, toutes couvertes par exceptions datees (tests/ui-exceptions.json, echeance 14 dec), migration lot par lot. Le bouton "Voir sur la carte" et le bouton "Retirer mes favoris" sont conformes U-05 (padding 8/16).
- U-34 tailles de texte hors echelle (12, 14, 16, 18, 22, 28) : 16 occurrences restantes, valeurs 11, 13, 15, 17, exceptions datees (echeance 14 dec), migration lot par lot.
- U-06 styles en ligne : 6 occurrences, toutes dynamiques (couleurs de categorie en configuration, taille d'icone calculee, zoom du pincement), couvertes par exceptions ; le test interdit desormais tout nouveau style en ligne non couvert.
- U-17 marqueurs de carte : cible de 32 px confirmee (dessin canvas, non mesurable en DOM) ; exception datee, migration prevue en zone de toucher invisible de 44 px (echeance 21 dec). Le marqueur selectionne fait deja 44 px.
- U-26 focus clavier : anneau explicite ajoute dans ce lot (:focus-visible, 2 px, var(--brand)) ; la verification au clavier reste a faire en revue visuelle.
- U-39 prefers-reduced-motion : ajoute dans ce lot (animations et transitions reduites a 0,01 ms).
- Garde-fou : src/styles/ui-guidelines.test.ts (8 tests, section 10 du document) ; toute nouvelle valeur hors echelle, couleur en dur, capitale, propriete physique ou z-index numerique fait echouer la suite, sauf exception datee ajoutee au fichier.
