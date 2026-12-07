# ADR 2026-12-06 : architecture front (ilots Astro, Nano Stores, shadcn, stockage maison)

Statut : acceptee.

- Ilots Astro : statique en .astro, interactif en ilots React (client:*) — doc officielle docs.astro.build/en/concepts/islands/.
- Etat partage entre ilots : Nano Stores — recommande par la doc Astro (recipes/sharing-state-islands/).
- shadcn/ui : code ouvert copie dans le depot (ui.shadcn.com/docs), reutilise depuis les ilots React.
- Pas de @nanostores/persistent : adaptateur maison derriere un port. Raisons : lecture du stockage apres le montage seulement (premier rendu client = rendu serveur) ; ecritures protegees ; le domaine ne connait pas le stockage ; une dependance de moins. Decision d'equipe.
- Independance du moteur : domaine et cas d'usage sans Astro/React/stockage (Dependency Rule). Non verifie avec un vrai moteur.
- Hebergement : liens absolus depuis la racine ; sous-chemin = regler `base` dans astro.config ; l'hebergeur doit servir 404.html.
