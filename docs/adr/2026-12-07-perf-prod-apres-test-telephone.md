# ADR 2026-12-07 : condition de mise en production de la PWA

Statut : ACCEPTE (decision d'Ali, 7 dec 2026, 18:11 UTC : "Pas encore (apres mon test sur telephone)"). Redige par Hicham, a relire par le PM.

## Decision d'Ali
Pas de mise en production de la PWA avant son test sur son telephone. Aucun deploiement de production sans son "oui prod" explicite.

## Etat au 7 dec 2026, 18:18 UTC
- Les trois leviers de performance sont faits sur la branche de test perf/leviers (commit fd550ca). Rien n'est deploye, ni merge, ni en production, d'apres le message de Main relaye a 18:17 UTC.
- La PWA de niveau 1 est sur la branche feat/pwa, non mergee.
- Ali a dit le 18:18 qu'il ne faut rien implementer de plus pour l'instant : pas de deploiement de test supplementaire pour mesurer le TTFB.

## Omissions possibles
Je n'ai pas verifie l'etat reel de la production ni des branches apres 18:18.
