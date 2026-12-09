# ADR : splash screen Teal et invitation à installer la PWA

Date : 9 déc. 2026. Statut : DÉCIDÉ par Ali (option A splash Teal, maquette teal2, animation d'apparition légère, bandeau Android et iOS fr+ar à la 2e visite ; « validez et déployez », 9 déc. 09:37-09:38) ; FAIT : en prod le 9 déc., main b403ef2, contrôle Grey OK.
Sources : spec-splash-screen-1bad2b3c, spec-invitation-installation-84e3ff62 (Grey), maquettes teal2 et bandeaux. Convention : **constaté** / **déduit** / **non prouvé**.

## 1. Splash
- Android : manifest `background_color` passe de --surface à --brand (#087F8C, lu dans theme.css, jamais recopié). Le splash Android est généré par Chrome (fond + icône du manifest) : statique.
- iOS : 9 images `apple-touch-startup-image` portrait (public/splash/), fond Teal, pictogramme V9-1 de 150 px de large VISIBLES sur 390 px (élément 169 px car le viewBox du SVG contient des marges ; correctif du 9 déc. : première version à ~132 px visibles) (échelle proportionnelle), centre vertical à 49 % de la hauteur. Tailles d'écran déduites de la liste des iPhone courants ; un appareil non couvert garde le comportement actuel (non prouvé sur appareil réel, aucun iPhone ici). Images hors precache du service worker (patterns explicites, vérifié par test).
- Animation d'apparition (spec 1bad2b3c) : écran de lancement de l'app, uniquement en mode installé (display-mode: standalone). Fondu 0 vers 1 + scale 0,94 vers 1, 400 ms, cubic-bezier(0.2, 0, 0, 1), CSS pur sur opacity et transform. prefers-reduced-motion : aucune animation. Le voile disparaît dès que la carte est chargée, jamais avant la fin de l'animation, au plus tard à 2,5 s (garde-fou) : aucune attente ajoutée si la carte est prête.
- Interprétation à confirmer (déduit) : la spec dit « premier écran de l'app » ; je l'implémente comme voile de lancement en mode installé, pas dans un onglet de navigateur.

## 2. Invitation à installer
- Bandeau bas d'écran, non modal, picto V9-1 à gauche (droite en arabe). Textes des maquettes validées.
- Affichage : à la 2e visite (compteur de sessions en localStorage), au moins 30 s après l'ouverture (spec), jamais en mode installé.
- Android/Chrome : événement beforeinstallprompt mémorisé ; « Installer » appelle prompt().
- iOS Safari : pas d'événement possible ; bandeau d'instructions (Partager puis Sur l'écran d'accueil) avec « J'ai compris ». Autres navigateurs iOS non ciblés.
- Refus : « Plus tard » = re-proposé après 7 jours ; ✕ = jamais ; installation ou « J'ai compris » = jamais.
- Langues : fr et ar des maquettes ; arabe À RELIRE PAR UN NATIF. Les 5 autres langues (en, de, pl, ru, zgh) retombent sur le français via le repli existant, en attente des traductions (non inventées).
- Accessibilité : role="region" avec libellé, cibles >= 44 px (--tap), contraste via jetons, pas d'animation en reduced-motion.

## 3. Tests
Logique pure (src/pwa/installInvite.test.ts), manifest, CSS d'animation, images iOS (tailles, fond Teal, hors precache), e2e du bandeau (2e visite, délai, refus, ar RTL) : écrits avant le code, rouge observé.

## 4. Correctifs après contrôle Grey (9 déc.)
- Recouvrement constaté : le bandeau couvrait la moitié basse de Me localiser (26 px sur 48) et Légende (iOS). Correctif : l'îlot mesure le bandeau et pose --invite-h ; Légende, Me localiser et l'attribution se placent au-dessus (max(--sheet-h, --invite-h)). E2E de non-recouvrement (fr+ar, Android+iOS), rouge observé 4/4 avant correctif.
- Taille du pictogramme : le SVG a des marges (viewBox 440 pour ~390 visibles) ; élément passé à 169 px et images iOS recalculées pour ~150 px visibles.
- Reporté (lot suivant, décision de Grey) : icône Partager dans la phrase iOS.

## 5. Mesures prod (9 déc., ~10:27 UTC)
Mesuré : /fr/ et /ar/ en 200 ; 10 liens apple-touch-startup-image dans /fr/ ; images iOS et SVG blanc en 200 ; e2e pmtiles 3 passages sur 3 ; bandeau fr+ar (Android simulé) : 0 px² de recouvrement avec Me localiser et Légende, pas de modale d'erreur, 0 réponse >= 400 sur agadir.pmtiles. Captures : /downloads/prod4.
Non prouvé : rendu sur appareil réel (iPhone, Android installé) ; arabe à relire par un natif.
