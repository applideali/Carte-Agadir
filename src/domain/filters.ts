import type { Category, Filters, Lang, Place } from "./types"
import { normalize } from "./text"

/** T0 : categories demandees par le lien (?cat=id, repetable). Seules les categories connues sont gardees. */
export function categoriesFromQuery(search: string, known: readonly string[]): string[] {
  const ids = new URLSearchParams(search).getAll("cat")
  return [...new Set(ids)].filter((id) => known.includes(id))
}

export function matchesFilters(place: Place, f: Filters, lang: Lang): boolean {
  if (f.categories.length && !f.categories.includes(place.category)) return false
  const q = normalize(f.query)
  if (!q) return true
  const hay = [place.name.latin, ...Object.entries(place.name).filter(([k]) => k !== "latin").map(([, v]) => v), place.area?.[lang], place.cuisine?.[lang], place.address?.[lang]].filter(Boolean).map((s) => normalize(s as string)).join(" ")
  return hay.includes(q)
}

export function toggleId(ids: readonly string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]
}

export function emptyFilters(): Filters {
  return { categories: [], query: "" }
}

export function toggleCategory(f: Filters, c: Category): Filters {
  return { ...f, categories: f.categories.includes(c) ? f.categories.filter((x) => x !== c) : [...f.categories, c] }
}

/** T2/T4 (page 23) : "Aucun lieu pour la recherche ou les filtres". Vrai seulement si un filtre est actif et ne donne aucun lieu dans tout le jeu de donnees. Une zone visible vide, avec des lieux ailleurs, n'est pas un "aucun resultat". */
export function showNoResult(f: Filters, matchingPlaces: number): boolean {
  return (f.categories.length > 0 || f.query.trim() !== "") && matchingPlaces === 0
}
