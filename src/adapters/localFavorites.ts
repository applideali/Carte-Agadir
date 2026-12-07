import type { FavoritesStore } from "../usecases/ports"

const KEY = "agadir.favoris.v1"

export const localFavorites: FavoritesStore = {
  read() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) ?? "[]")
      return Array.isArray(v) ? v.filter((x) => typeof x === "string") : []
    } catch {
      return []
    }
  },
  write(ids) {
    try {
      localStorage.setItem(KEY, JSON.stringify(ids))
    } catch {
      /* stockage indisponible : les favoris ne sont pas gardes */
    }
  },
}
