/**
 * Favoris gardes sur le telephone, sans compte (PRD AC-14).
 * Represente : les identifiants de lieux gardes.
 * Lisent : les coeurs de la liste de la carte, le coeur de la fiche (ilots de deux pages).
 * Ecrivent : l'utilisateur (toggle) ; hydrateFavorites lit le stockage APRES le montage.
 * Global car : lu par plusieurs ilots et doit survivre au rechargement (Salma : lire apres montage, sinon erreur d'hydratation).
 * Le stockage passe par le port FavoritesStore et le cas d'usage toggleFavorite : une ecriture refusee ne casse rien.
 */
import { atom } from "nanostores"
import { localFavorites } from "../adapters/localFavorites"
import { toggleFavorite as toggle } from "../usecases/places"

export const $favorites = atom<string[]>([])

/** Apres le montage seulement. Suit aussi les autres onglets. Retourne la fonction d'arret. */
export function hydrateFavorites(): () => void {
  $favorites.set(localFavorites.read())
  const onStorage = () => $favorites.set(localFavorites.read())
  window.addEventListener("storage", onStorage)
  return () => window.removeEventListener("storage", onStorage)
}

export function toggleFavorite(id: string): void {
  $favorites.set(toggle(localFavorites, id))
}

/** F4.5 / AC-13 : retirer tous ses favoris depuis les reglages. */
export function clearFavorites(): void {
  localFavorites.write([])
  $favorites.set([])
}
