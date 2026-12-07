# ADR 2026-12-07 : plan Vercel payant en production

Statut : ACCEPTE (decision d'Ali, 7 dec 2026 : note vocale de 18:14 UTC, "on sera jamais sur le plan Hobby" ; confirmation de 18:16 UTC, "le socle c'est le Pro de Vercel, oui a 20 dollars"). Aucun paiement n'est fait ; le go d'Ali reste necessaire le jour de l'abonnement. Redige par Hicham, a relire par le PM.

Marques : [constate], [deduit], [non trouve].

## Decision d'Ali
Production sur un plan Vercel payant, jamais Hobby. Le Consultant compte Pro a 20 dollars par mois comme socle commun a toutes les options de rendu.

## Faits
- Cite par le Consultant depuis les conditions de Vercel (https://vercel.com/legal/terms) : "You shall only use the Services under a Hobby plan for your personal or non-commercial use." Vercel peut retirer un deploiement Hobby sans preavis. "Commercial" n'est pas defini dans les pages lues par le Consultant. Citation reprise de son message, non relue par moi.
- Quotas Hobby lus par Salma : 100 Go de transfert, 1 M d'invocations, 1 M de requetes CDN par mois (https://vercel.com/docs/plans/hobby).
- Avec le trafic donne par Ali (environ 450 000 pages vues par mois, calcul du Consultant), aucune option ne depasse les quotas Pro inclus selon le Consultant. [deduit, non verifie par moi]
- Prix du plan Pro et quotas : la relecture de la page tarifs reste ouverte. [non trouve par moi]

## Omissions possibles
Je ne connais pas le plan Vercel actuel de la production ni qui paie ni quand.
