# ADR 2026-12-06 : sept langues (fr, en, de, ru, ar, zgh, pl)

Statut : acceptee (decision orale d'Ali du 6 dec). Remplace la liste a 4 langues du PRD P1 ; l'espagnol n'est pas retenu.

- Ordre du selecteur = ordre de config/languages.json. Ajouter une langue = une entree config + un fichier src/i18n/messages/<code>.json.
- Traductions hors francais = provisoires (translationStatus), a valider par un locuteur. DE/RU : brouillons de Salma, libelles et etats par Youssef, a relire.
- Pluriels par Intl.PluralRules dans le navigateur avec le vrai nombre. Russe one/few/many/other, allemand one/other.
- zgh : amazigh standard marocain, tifinagh (IRCAM 2003 ; constitution 2011 art. 5), ltr, repli francais ; "ber" non supporte par Intl, a eviter. Seules 3 cles traduites. Normalisation = point ouvert (voir ADR zgh).
- Police Noto Sans Tifinagh (OFL, 17,9 Ko woff2) en dernier de pile, chargee seulement quand du tifinagh s'affiche.
- Noms de lieux zgh : pas de name:zgh/ber dans OSM pour le jeu de depart, repli nom latin. Ordre prevu par Salma : name:zgh, name:ber, name:shi/tzm, tifinagh extrait de name, puis latin.
