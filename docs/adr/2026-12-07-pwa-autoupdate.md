# ADR 2026-12-07 : Mise a jour automatique (autoUpdate)

Statut : DECIDE (Hicham), applique.

## Contexte
Les visiteurs ne doivent pas rester sur un vieux SW, et on ne doit pas leur recharger la page de force.

## Options
- Mode prompt (message "mise a jour disponible") : visible, decision d'Ali.
- autoUpdate : le nouveau SW prend la main seul.

## Decision
autoUpdate : skipWaiting a l'installation, clientsClaim() au niveau racine du SW (appele dans un ecouteur activate il ne ferait rien), cleanupOutdatedCaches, aucun rechargement force : la page ouverte garde son code jusqu'a la prochaine navigation. sw.js garde son nom ; son cache-control (max-age=0, must-revalidate attendu) reste a verifier sur la previsualisation ; enregistrement avec updateViaCache "none". Echappatoire : l'option selfDestroying du plugin (a tester sur la previsualisation, voir journal).

## Consequences
- Risque connu : apres une mise a jour, une page ouverte peut demander des fichiers /_astro/ dont la version precachee a change ; NetworkFirst sur les pages limite l'effet.

## Ce qui reste non prouve
- Mise a jour reelle d'un SW installe vers une nouvelle version en production : [Non prouve].
