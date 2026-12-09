# ADR 2026-12-09 : palette officielle et direction UI (decisions D1-D7)

Statut : DECIDE (direction UI transmise par Ali le 9 dec 2026, decisions D1-D7 tranchees le meme jour ; confrontation PRD v6.2 faite par le PM le 9 dec, aucun ecart fonctionnel ni de perimetre).

## Contexte

Le PRD v6.2 porte la mention « charte provisoire » sur chaque page. Les couleurs d'origine etaient echantillonnees sur le PRD (decision C2) et les categories « Propose » (decision C4) en attente de la reponse du client. La direction UI du 9 dec (« UI Design Guidelines, Agadir PWA ») est cette reponse ; elle remplace la proposition feat/palette-vive (branche non deployee, a ne pas fusionner). Le fond de carte n'est pas touche (decision du 9 dec : seuls mer et terre suivent les jetons, comme deja le cas).

## Decisions (Ali, 9 dec 2026)

- Palette officielle (section 1 des guidelines) : Atlantic Blue #087F9C (principale), Turquoise #20B8A8, Sun Yellow #FFCA28, Coral Orange #F47745, Deep Blue #123F55, Background #F5F8F8, White #FFFFFF. Jetons crees dans theme.css : --brand, --turquoise, --sun-yellow, --coral, --deep-blue, --bg, --nav-inactive.
- D1 : etoile des favoris doree #C28A00 conservee (demande d'Ali du 8 dec) ; Sun Yellow ne s'applique pas a l'etoile.
- D2 : Nature turquoise #20B8A8, Pratique Atlantic Blue #087F9C. Deux categories peuvent partager une couleur : l'information ne repose jamais sur la couleur seule, le pictogramme differe (U-24).
- D3 : Activites violet #7C5CBF, categorie preparee dans categories.json mais inactive (contenu client a venir). Icone sparkles ajoutee au registre.
- D4 : boussole Explorer alignee Atlantic Blue #087F9C (remplace #1A73E8).
- D5 : icone Google Maps conservee en bleu Google #4285F4 (couleur de marque, hors palette).
- D6 : Shopping non integre pour l'instant ; Deep Blue reserve aux textes forts et a Shopping s'il est introduit.
- D7 : icones inactives de la navigation #5C7A87 ; indicateur de selection = petite barre arrondie (mise en oeuvre au lot 2).
- Clusters : Atlantic Blue uniquement, chiffres blancs, contour blanc (remplace le gris ardoise #3C4850).
- Regle des pastilles : pictogramme Deep Blue sur pastille claire (corail, turquoise, jaune), blanc sur pastille foncee (atlantique, violet). Declare par categorie dans le champ onColor de categories.json ; seuil U-22 (3:1) verifie par tests. Le jaune n'est jamais utilise en texte sur fond clair (mesure 1,6:1).
- Regle « une seule couleur d'accent par ecran » : valable pour l'interface classique ; la carte fait exception (plusieurs categories colorees simultanees, inherent a F2.2).
- Un seul systeme graphique pour les 6 lots (couleurs, icones, marqueurs, fiches, composants).

## Consequences

- Les ecarts AA du jalon 2 (restaurants 3,73:1, plages 3,45:1), acceptes par Ali et figes dans contrast.test.ts, etaient attaches aux anciennes couleurs : ils sont caducs. Les nouvelles paires pastille/pictogramme sont toutes >= 3:1 (mesures dans src/styles/palette-agadir.test.ts).
- contrast.test.ts : le bloc categories teste desormais onColor sur couleur (>= 3:1, U-22) au lieu du blanc systematique avec exceptions.
- categories.json : couleurs mises a jour, onColor ajoute, activites preparee (inactive), note de config recrite. Shopping absent (D6).
- categoryCss.ts injecte --cat-<id>-on a cote de --cat-<id> ; les marqueurs carte, pastilles et listes l'utilisent (fallback blanc).
- theme.css : --surface-muted prend le Background #F5F8F8 ; --map-sea et --map-land inchanges (fond de carte hors perimetre).
- Lot 1 (jetons) en TDD : src/styles/palette-agadir.test.ts (rouge puis vert), suite complete verte (265 tests), typecheck et build OK, captures avant/apres FR + AR. Mise en production seulement apres validation d'Ali sur captures.
- Lots suivants : 2 bottom navigation (outline/filled, indicateur barre arrondie), 3 marqueurs + clusters (controle densite turquoise/mer), 4 fiche lieu, 5 composants communs, 6 etats vides/chargement. Controle crea (Anne-Sophie) et fidelite (PM) a chaque lot, captures FR + AR avant prod.

## Mise en oeuvre du lot 1 : mesures et écarts (Youssef, 9 déc. 2026, branche feat/lot1-jetons)

- Jetons branchés en plus de la palette : --text = --deep-blue ; fond de page = --bg ; onglets inactifs = --nav-inactive (couleur seule, barre arrondie au lot 2) ; voile du Drawer = --scrim-soft (plus de bg-black/10). Test : src/styles/lot1-extras.test.ts (rouge d'abord).
- Contrastes mesurés (calcul WCAG) : blanc sur Atlantic 4,64 ; Deep Blue sur turquoise 4,54, jaune 7,35, corail 4,05 ; texte Deep Blue sur blanc 11,24, sur #F5F8F8 10,53 ; nav inactive sur blanc 4,58. Atlantic en texte sur #F5F8F8 : 4,34 (sous 4,5 : ne pas l'utiliser en petit texte sur fond de page). Corail 4,05 : accepté pour un pictogramme (3:1), À CONFIRMER par Ali.
- Écarts à connaître : plages = nature (turquoise) et hébergement = pratique (Atlantic) (D2), distingués par l'icône et le libellé seulement ; icônes PNG de l'app (apple-touch 180, 192, 512, maskable 512) gardent l'ancienne couleur de marque, à régénérer au lot 6.
- Intégration : deux versions du lot 1 existaient (Grey et Youssef) ; fusionnées sur une seule branche. Choix gardés : champ onColor (hex) de Grey au lieu du champ glyph de Youssef, jetons nommés comme les guidelines, catégorie Activités préparée inactive.

## Mise en oeuvre du lot 2 : barre du bas

- Actif : icone pleine (fill currentColor), Atlantic Blue, gras, barre arrondie 20x3 px sous l'icone (D7), icone relevee de 1 px. Details (trou du pin, aiguille, point) en couleur de surface pour rester lisibles.
- Inactif : contour, #5C7A87 (4,58:1 sur blanc, mesure). Libelles conserves.
- Transitions 200 ms (couleur, remplissage, barre) ; mouvement reduit : la regle globale de base.css les ramene a 0,01 ms (verifie par test).
- Ecart a D7 TRANCHE par Ali (vocal, 9 dec vers 05:30 UTC) : Explorer (Atlantic) et Favoris (or D1) restent colores meme inactifs. Le gris bleute #5C7A87 ne s'applique qu'a Carte et Plus. De plus, l'etoile Favoris de la barre du bas est REMPLIE (pas vide), tres visible car menu principal. Implementation : Youssef.
- Tests : e2e/lot2-nav.spec.ts (14), vert EXECUTE par Youssef le 9 dec vers 05:42 UTC (commit d1d8472) : lot2-nav 14/14, suite complete Playwright 132/132, Vitest 278/278. Reserves : rouge du test etoile non observe (TDD incomplet sur ce test) ; contraste etoile #C28A00 sur blanc = 3,03:1, conforme pictogramme (>= 3:1) mais marge faible, a signaler a Ali.

## Mise en oeuvre du lot 3 : marqueurs et clusters

- Constaté avant le lot : clusters déjà Atlantic Blue, chiffres et contour blancs, ombre légère ; marqueurs par catégorie avec pictogramme homogène (onColor, lot 1). Manquait : taille selon le nombre.
- Ajout : `clusterSize(count)` (src/islands/map/clusterSize.ts), 4 paliers 44 / 48 / 54 / 60 px (2-9, 10-49, 50-199, 200+), jamais sous 44 px (cible tactile), transition 120 ms. Éclatement progressif à l'agrandissement : comportement MapLibre existant (clusterRadius 44, clusterMaxZoom 14), inchangé.
- Tests : clusterSize.test.ts (2, rouge constaté puis vert) ; e2e/lot3-marqueurs.spec.ts (2, fr + ar, écrits après le code : pas de rouge constaté). Vitest 280/280, Playwright 134/134 (45+45+44).
- Hors périmètre : fond de carte non touché.

## Mise en oeuvre du lot 4 : fiche lieu

- Structure inchangée (héros, pastille, titre, Y aller / Partager, sections). Constaté avant : titre Deep Blue 28 px, boutons 52 px, favori doré (rempli une fois ajouté).
- Ajouts : pastille de catégorie teintée (16 % de la couleur de la catégorie sur blanc, texte Deep Blue ; contraste mesuré 9,11 à 10,49:1 sur les 6 couleurs) ; icônes de section dans une pastille ronde 36 px (12 % Atlantic) ; bouton primaire avec ombre légère et retour tactile 120 ms (scale 0,98 ; mouvement réduit couvert par base.css).
- Photo : inchangée (le lieu de test n'a pas de photo, repli "Photo non communiquée" conservé). Aucune photo ajoutée.
- Tests : e2e/lot4-fiche.spec.ts (8, fr + ar) ; rouge constaté 6 échecs / 2 verts (favori déjà conforme), puis vert 8/8. Vitest 280/280, Playwright 142/142 (59+41+42). Un test hors-ligne (hors-ligne-lot) a échoué une fois sous charge en shard 2, vert seul et au second passage : instabilité préexistante supposée, non prouvée.

## Mise en oeuvre du lot 5 : composants communs

- Constaté avant : barre de recherche, pastilles, boutons liste/position, feuille et cartes déjà aux couleurs de la charte (lots 1-4) ; focus clavier global Atlantic Blue 2 px (base.css) déjà conforme.
- Ajouts (src/styles/topbar.css) : transitions 120-150 ms (couleur, ombre, échelle) sur pastilles, bouton liste, bouton position ; retour tactile scale 0,97 ; anneau Atlantic Blue 2 px sur la barre de recherche au focus. Mouvement réduit : règle globale base.css.
- Non touchés : feuille (déjà 20 px de rayon, ombre), cartes de liste, états vide/chargement (StateNotice) : conformes aux guidelines à la lecture, aucune modification (non prouvé par mesure autre que la lecture).
- Tests : e2e/lot5-composants.spec.ts (6, fr + ar) ; rouge constaté 4 échecs / 2 verts (focus déjà conforme), puis vert 6/6. Vitest 280/280, Playwright 148/148 (59+41+48).

## Mise en oeuvre du lot 6 : icônes PWA et contrôle global

- Constaté avant : les 4 icônes PNG (apple-touch 180, 192, 512, maskable 512) avaient l'ancien fond (12, 60, 76). Régénérées par `scripts/build-pwa-icons.mjs` (lit --brand dans theme.css, jamais recopié) : fond Atlantic Blue (8, 127, 156), pin blanc. Icônes toujours provisoires (pas de logo client dans le dépôt).
- Tests : src/lib/pwaIcons.test.ts (5), rouge constaté 4 échecs (ancienne couleur) puis vert après régénération. Vitest 285/285, Playwright 148/148 (59+41+48).
- Contrôle global : tests de contraste existants verts (lots 1 à 6). Point à confirmer par Ali : corail / Deep Blue 4,05:1 (pictogramme, 3:1 requis) ; étoile or #C28A00 sur blanc 3,03:1 (pictogramme seulement).
- Animations : transitions 120-200 ms, mouvement réduit couvert par base.css (testé au lot 2).

## Amendement du 9 dec 2026 (apres-midi) : palette Atlantic Modern (decision d'Ali)

Statut : DECIDE par Ali (validation vocale via Instinct le 9 dec 2026, « infiniment mieux que l'ancienne »), apres planche comparative actuelle vs Atlantic Modern relue par lui. Remplace D1, D2, D4, D6 et les regles clusters, marqueurs et pastilles de l'ADR initial ; D3 et D5 maintenues ; D7 maintenue dans son principe, teinte remplacee. La proposition feat/palette-vive reste archivee, non fusionnee.

### Nouvelle palette officielle (Atlantic Modern)

- Marque : Atlantic Teal #087F8C (remplace Atlantic Blue #087F9C ; mesure 1,02:1 entre les deux, imperceptible, jeton --brand mis a jour).
- Textes et titres : Deep Navy #122B3A (remplace Deep Blue #123F55 ; 13,50:1 sur Mist).
- Fond : Mist #F3F6F7 (remplace Background #F5F8F8 ; 1,02:1, imperceptible).
- Blanc #FFFFFF (surfaces, compteurs, contours) : inchange.
- Categories (7 teintes distinctes, remplace D2) : Nature #15965B, Plages #079BC4, Restauration #E65D42, Patrimoine #C58A13 (ambre, ex-culture), Activites #8054C7 (D3 maintenue : categorie preparee inactive), Pratique #3569D4, Hebergement #B34B89.
- Nav inactive #647985 (remplace la teinte #5C7A87 de D7 ; 4,55:1 sur blanc). L'ecart tranche par Ali le 9 dec au matin reste : Explorer (teal) et Favoris (ambre) restent colores meme inactifs, etoile Favoris de la barre remplie.

### Decisions remplacees ou maintenues

- D1 remplacee : etoile des favoris ambre #C58A13 (mesure 1,01:1 avec l'or #C28A00, imperceptible), sans recolorer le marqueur (le marqueur garde la couleur de sa categorie).
- D2 remplacee : chaque categorie a sa propre teinte (7 distinctes) ; la regle U-24 (jamais la couleur seule, pictogramme distinct) reste.
- D4 remplacee : clusters Deep Navy #122B3A, compteur blanc, contour blanc (14,66:1, remplace Atlantic 4,64:1). Boussole Explorer alignee Atlantic Teal.
- D5 maintenue : bouton Y aller et icone Maps en bleu Google #4285F4, hors palette.
- D6 caduque en l'etat : Deep Blue n'est plus reserve ; Shopping toujours non integre ; Pratique prend le bleu #3569D4.

### Regles visuelles (direction d'Ali)

- Marqueur standard : couleur pleine de la categorie + pictogramme blanc + contour blanc.
- Marqueur selectionne : meme couleur + contour Navy epais + halo. (Absent du lot 7 déployé à 590c91e ; livré par le correctif fix/marqueur-selectionne : contour Navy 4 px + halo, test rouge puis vert.)
- Boutons principaux : Atlantic Teal, sauf Y aller qui reste bleu Google (D5).
- Filtres actifs : fond teinte de leur categorie.
- Couleurs categorielles jamais utilisees pour succes, erreur ou alerte.
- Contrastes verifies sur le fond reel de la carte, petits marqueurs inclus.

### Contrastes mesures (calcul WCAG 2.1, Grey, 9 dec)

- Pictogramme blanc sur teinte : Nature 3,79 ; Plages 3,23 ; Restauration 3,49 ; Patrimoine 2,99 ; Activites 5,24 ; Pratique 5,09 ; Hebergement 4,90. Seuil pictogramme 3:1 (U-22) : Patrimoine a 2,99, a la limite ; exception datee proposee ou teinte ambre a assombrir, a trancher par Ali si souhaite.
- Sur fonds de carte (terre #E0DCC8, mer #A8D0DC) : Plages 2,35 et 1,96 ; Patrimoine 2,17 et 1,81 ; detourage assure par l'anneau blanc et l'ombre, a verifier sur captures reelles (regle d'Ali ci-dessus).
- Navy sur Mist 13,50 ; inactif #647985 sur blanc 4,55 ; ambre #C58A13 sur blanc 2,99 (pictogramme, meme niveau que l'or D1 a 3,03).

### Mise en oeuvre

- Branche dediee empilee sur lot 6 (5fd47b8), TDD (palette-agadir.test.ts, contrast.test.ts et tests concernes mis a jour d'abord), captures FR + AR avant toute prod. Rien sur main sans oui final d'Ali.
- Icones PWA du lot 6 (fond Atlantic #087F9C) a regenerer en Atlantic Teal #087F8C (difference imperceptible, non urgent, a faire avec la branche palette).
- Fond de carte : hors perimetre, inchage (U-53) ; mer #A8D0DC et terre #E0DCC8 conserves comme fonds de secours et de reference de contraste.
- Boutons : proposition d'Anne-Sophie demandee par Ali le 9 dec (pastilles filtres, Y aller, etc.), conception seule, a valider avant implementation. Typographie Manrope + IBM Plex Sans Arabic : option distincte proposee par Anne-Sophie, non tranchee, hors de cet amendement.

## Mise en oeuvre de la palette Atlantic Modern et des boutons (branche lot 7)

- Jetons seulement : theme.css (--brand #087F8C, --deep-blue #122B3A, --bg et --surface-muted #F3F6F7, --nav-inactive #647985, --favori #C58A13, --explorer-blue #087F8C, --cluster #122B3A), config/categories.json (7 teintes, pictogramme blanc partout). Anciens jetons --turquoise, --sun-yellow, --coral supprimés (aucun usage). Fond de carte non touché. Icônes PWA régénérées en Teal.
- Patrimoine : pictogramme blanc 2,99:1, appliqué tel quel sur ordre d'Ali ; seuil de test abaissé à 2,99 pour cette seule catégorie (contrast.test.ts et palette-agadir.test.ts), à trancher.
- Boutons (maquettes d'Anne-Sophie validées par Ali) : pastilles filtres = pill blanc 44 px, disque teinté 16 %, picto en encre foncée par catégorie (champ ink de categories.json, variable --cat-<id>-ink), libellé Navy 700 ; actif = fond teinté, disque plein, picto blanc. Pastille de catégorie de la fiche = même style. Y aller = bleu Google #4285F4, 52 px, rayon 14, ombre bleue (--gmaps-shadow). Partager = contour Navy 2 px sur blanc. Typographie non touchée.
- Écarts constatés : Y aller était Atlantic avant ce lot, pas Google blue. Marqueur sélectionné sans contour Navy ni halo au lot 7 (590c91e) : corrigé par le correctif suivant. Encre Activités en repli sur la couleur de catégorie (4,23:1, conforme au seuil 4:1) au lieu de l'encre dédiée #6844A3 (5,76) ; catégorie inactive. Patrimoine 2,99:1 : exception datée, à trancher par Ali. Règle U-54 (boutons et pastilles) ajoutée à l'UIG.
