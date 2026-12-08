# ADR 2026-12-07 : Mise a jour automatique (autoUpdate)

Statut : DECIDE (Hicham), applique.

## Contexte
Les visiteurs ne doivent pas rester sur un vieux SW, et on ne doit pas leur recharger la page de force.

## Options
- Mode prompt (message "mise a jour disponible") : visible, decision d'Ali.
- autoUpdate : le nouveau SW prend la main seul.

## Decision
autoUpdate : skipWaiting a l'installation, clientsClaim() au niveau racine du SW (appele dans un ecouteur activate il ne ferait rien), cleanupOutdatedCaches, aucun rechargement force : la page ouverte garde son code jusqu'a la prochaine navigation. sw.js garde son nom ; son cache-control est verifie sur la previsualisation pm8s34zd8 (200, public, max-age=0, must-revalidate) ; enregistrement avec updateViaCache "none". Echappatoire testee sur previsualisation : la strategie 'selfDestroySW' du plugin v2 est refusee a la construction ; la voie qui marche est selfDestroyingSW({ swDest }) de @vite-pwa/workbox-build/self-destroying-sw, appelee apres astro build. Le SW de desinscription a bien desinscrit et vide les caches (journal). Il faut aussi retirer src/pwa/register.ts du layout dans ce deploiement, sinon les pages re-enregistrent le SW a chaque chargement.

Piege de desinscription : register.ts enregistre le SW a chaque chargement de page. Dans un deploiement de coupure d'urgence, il reenregistre donc le worker de desinscription a chaque visite (observe : une registration reapparait apres rechargement). Une coupure d'urgence doit retirer l'enregistrement du layout Base en meme temps que remplacer sw.js.

## Consequences
- Risque connu : apres une mise a jour, une page ouverte peut demander des fichiers /_astro/ dont la version precachee a change ; NetworkFirst sur les pages limite l'effet.

## Ce qui reste non prouve
- Mise a jour reelle d'un SW installe vers une nouvelle version en production : [Non prouve].
