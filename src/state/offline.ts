/**
 * Etat hors connexion (PRD S3 etats et erreurs).
 * Represente : le navigateur signale qu'il n'a pas de reseau.
 * Lisent : le bandeau hors connexion (ilot present sur la carte et sur la fiche).
 * Ecrit par : watchOffline, a partir des evenements du navigateur apres le montage.
 * Global car : lu sur plusieurs pages. Valeur initiale "en ligne", identique au rendu serveur.
 * Limite : on lit le signal du navigateur, pas de cache ni de service worker.
 */
import { atom } from "nanostores"

export const $offline = atom<boolean>(false)

export function watchOffline(): () => void {
  const update = () => $offline.set(!navigator.onLine)
  update()
  window.addEventListener("online", update)
  window.addEventListener("offline", update)
  return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update) }
}
