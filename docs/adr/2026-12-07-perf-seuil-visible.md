# ADR 2026-12-07 : definition de "visible" et seuil de 3 s

Statut : PROPOSE, a confirmer. Ali a repondu "Oui" (WhatsApp, 7 dec 2026, 18:11 UTC) a la question "Visible : seuil de 3 s garde, ou autre definition ?". La reponse a une question a deux branches ne dit pas laquelle : ne pas la lire comme acquise. Redige par Hicham, a relire par le PM.

Marques : [constate], [mesure] (Youssef), [deduit], [non mesure].

## Contexte
Le PRD v6.2 ecrit AC-01 "Carte visible en 3 s ou moins, 4G" et AC-02 "Deuxieme ouverture en 1 s", tous deux Propose, sans definir "visible", le profil ni froid ou chaud. [constate, PM]
A froid, fond de carte visible a 7,4 s sur l'apercu [mesure]. Les 3 s ne s'atteignent pas par les octets : il faudrait oter environ 4,4 s sur cette base, les leviers du Pareto donnent au mieux environ 2,3 s. Apres fd550ca, le temps restant n'est pas recalcule : Youssef donne environ 7,2 s sur une base locale differente, a remesurer sur le meme profil. [mesure + deduit]

## Options (PM, ADR performance-carte)
A. Redefinir "visible" : fond de carte et pastilles dessines, sans toucher, cache froid, profil Moto G en 4G lente ; cible separee pour la deuxieme visite. B. Image fixe comptee comme visible. Garder 3 s sur la carte interactive.

## Question a poser a Ali
Une phrase : "Tu gardes 3 s pour la carte interactive a froid (impossible aujourd'hui), ou tu acceptes une autre definition de visible ?"

## Omissions possibles
Je n'ai pas le texte de l'echange vocal ou ecrit qui precede la reponse d'Ali. Le profil Moto G de l'option A vient du PM ; je ne l'ai pas verifie.
