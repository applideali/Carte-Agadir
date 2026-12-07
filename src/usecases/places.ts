import { displayName } from "../domain/text"
import type { LanguageSet } from "../domain/languages"
import { distanceM } from "../domain/geo"
import { ficheSections, verifiedBadge, type Section } from "../domain/fiche"
import { matchesFilters, toggleId } from "../domain/filters"
import type { LatLng } from "../domain/mapView"
import { activeCategories, type CategoryDef } from "../domain/categories"
import type { Filters, Lang, Place } from "../domain/types"
import type { FavoritesStore, PlaceRepository } from "./ports"

export interface PlaceRow {
  place: Place
  name: string
  distanceM: number | null
}

export async function listPlaces(repo: PlaceRepository, filters: Filters, lang: Lang, langs: LanguageSet, origin?: LatLng): Promise<PlaceRow[]> {
  const rows = (await repo.all()).filter((p) => matchesFilters(p, filters, lang)).map((place) => ({ place, name: displayName(place, lang, langs), distanceM: origin ? distanceM(origin, place) : null }))
  return rows.sort((a, b) => (a.distanceM ?? 0) - (b.distanceM ?? 0) || a.name.localeCompare(b.name, lang))
}

/** Comptage par categorie ACTIVE, dans l'ordre de la config. */
export async function countByCategory(repo: PlaceRepository, defs: CategoryDef[]): Promise<Record<string, number>> {
  const act = activeCategories(defs)
  const out: Record<string, number> = Object.fromEntries(act.map((d) => [d.id, 0]))
  for (const p of await repo.all()) if (p.category in out) out[p.category]++
  return out
}

/** Les lieux d'une categorie inactive ne sont montres nulle part. */
export function inActiveCategories(places: Place[], defs: CategoryDef[]): Place[] {
  const ids = new Set(activeCategories(defs).map((d) => d.id))
  return places.filter((p) => ids.has(p.category))
}

export interface FicheView {
  place: Place
  name: string
  statusKind: "open" | "closed" | "unknown"
  statusNote: string | null
  verifiedAt: string | null
  sections: Section[]
  photos: { url: string | null; credit: string | null }[]
  /** Lien 3D du lieu, s'il existe (AC fiche). Sans lui la page ne peut pas l'afficher. */
  model3d?: { url: string; credit?: string }
  nearby: PlaceRow[]
  /** AC-09 : fiche incomplete = pas de photo et pas de statut. */
  hasPhoto: boolean
}

export async function getFiche(repo: PlaceRepository, id: string, lang: Lang, now: Date, langs: LanguageSet): Promise<FicheView | null> {
  const all = await repo.all()
  const place = all.find((p) => p.id === id)
  if (!place) return null
  const nearby = all.filter((p) => p.id !== id).map((p) => ({ place: p, name: displayName(p, lang, langs), distanceM: distanceM(place, p) })).sort((a, b) => a.distanceM - b.distanceM).slice(0, 2)
  return {
    place,
    name: displayName(place, lang, langs),
    statusKind: place.status?.kind ?? "unknown",
    statusNote: place.status?.note?.[lang] ?? null,
    verifiedAt: verifiedBadge(place, now),
    sections: ficheSections(place, lang),
    photos: place.photos,
    ...(place.model3d ? { model3d: place.model3d } : {}),
    nearby,
    hasPhoto: place.photos.some((p) => p.url),
  }
}

export function toggleFavorite(store: FavoritesStore, id: string): string[] {
  const next = toggleId(store.read(), id)
  store.write(next)
  return next
}

export async function favoritePlaces(repo: PlaceRepository, store: FavoritesStore, lang: Lang, langs: LanguageSet, origin?: LatLng): Promise<PlaceRow[]> {
  const ids = new Set(store.read())
  return (await repo.all()).filter((p) => ids.has(p.id)).map((place) => ({ place, name: displayName(place, lang, langs), distanceM: origin ? distanceM(origin, place) : null }))
}
