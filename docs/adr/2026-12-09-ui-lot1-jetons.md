# ADR 2026-12-09 : refonte UI, lot 1 (jetons de palette)

Statut : IMPLÉMENTÉ sur la branche feat/lot1-jetons (c4a37b2), NON fusionné, NON déployé (en attente du oui d'Ali sur les captures fr + ar).
Sources : guidelines d'Ali du 9 déc. 04:39 UTC (palette officielle), décisions D1 à D7 d'Ali du 9 déc. 04:43 UTC, « fond de carte non touché » (04:58 UTC).

## 1. Problème initial
La palette en prod (brand #0c3c4c, clusters gris #3c4850, Explorer #1a73e8, catégories provisoires) ne suit pas la palette officielle. Il faut la changer sans toucher à l'architecture du code.

## 2. Compromis étudiés
- Remplacer les valeurs dans theme.css et categories.json seulement (retenu) : 0 composant touché pour la couleur de fond, mais les pictogrammes blancs échouent sur turquoise (2,48:1), corail (2,77:1) et jaune (1,53:1), mesurés.
- Passer tous les pictogrammes en Deep Blue : casse Atlantic (2,42:1) et Violet.
- Choisir la couleur du pictogramme par catégorie (retenu) : champ `glyph` ("light" par défaut, "dark") dans categories.json, variable `--cat-<id>-fg`, 3 petits points de code (categoryCss, categoryIcons, marqueurs).
- Surcharger le flavor protomaps : écarté par Ali (fond de carte non touché).

## 3. Solution retenue et justification
- theme.css : --brand #087F9C ; --brand-deep #123F55 (nouveau, texte et pictogrammes sombres, --text l'utilise) ; --page-bg #F5F8F8 (nouveau, fond de page) ; --nav-inactive #5C7A87 (D7, nouveau) ; --cluster = --brand (clusters Atlantic, chiffres et contour blancs) ; --explorer-blue = --brand (D4) ; --moment-trouve = --brand ; --scrim-soft (voile du Drawer, remplace bg-black/10). Inchangés : --favori #c28a00 (D1), --gmaps-blue #4285f4 (D5), --map-sea, --map-land.
- categories.json : hébergement #087F9C, restaurants #F47745, plages #20B8A8, culture #FFCA28, nature #20B8A8 (D2), pratique #087F9C (D2). `glyph: "dark"` sur restaurants, plages, culture, nature.
- Pas de catégorie Shopping (D6) ni Activités (aucun lieu ; violet #7C5CBF de D3 non appliqué).
- Justification : la couleur reste pilotée par 2 fichiers de données ; les composants ne changent pas.

## 4. Contrastes mesurés (WCAG, calcul)
Blanc sur Atlantic 4,64 ; Deep Blue sur turquoise 4,54, jaune 7,35, corail 4,05 ; violet non utilisé ; texte Deep Blue sur blanc 11,24, sur #F5F8F8 10,53 ; nav inactive #5C7A87 sur blanc 4,58 ; Atlantic sur #F5F8F8 4,34 (texte brand sur fond de page : non utilisé tel quel, à surveiller). Écart connu : corail 4,05 < 4,5, accepté pour un pictogramme (3:1) mais À CONFIRMER par Ali ; le test fige cette valeur.

## 5. Écarts et points à décider par Ali
- D2 donne la même couleur à plages et nature (turquoise), et à hébergement et pratique (Atlantic) : seuls l'icône et le libellé les distinguent.
- Icônes PNG de l'app (apple-touch 180, 192, 512, maskable 512) : couleur de marque cuite, à régénérer (lot 6).
- Le test « aucune couleur de catégorie dans le code » ignore theme.css (Atlantic y est aussi la marque).

## 6. Preuves
TDD : 16 tests rouges constatés avant le code. Vitest 256/256, build 499 pages, Playwright 118/118 (3 parties), 8 captures visuelles régénérées. Captures fr + ar : carte, fiche, catégories, Explorer.
NON PROUVÉ : iPhone/Android réels ; rendu sur tous les écrans (à voir avec les lots suivants).
