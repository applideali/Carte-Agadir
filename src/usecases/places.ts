import { displayName, distanceM, ficheSections, matchesFilters, toggleId, verifiedBadge, walkMinutes, type Section } from "../domain/rules"
import { activeCategories, type CategoryDef } from "../domain/categories"
import type { Filters, Lang, Place } from "../domain/types"
import type { FavoritesStore, PlaceRepository } from "./ports"

export { displayName }
export type LatLng = { lat: number; lng: number }

export interface PlaceRow {
  place: Place
  name: string
  distanceM: number | null
}

export async function listPlaces(repo: PlaceRepository, filters: Filters, lang: Lang, origin?: LatLng): Promise<PlaceRow[]> {
  const rows = (await repo.all()).filter((p) => matchesFilters(p, filters, lang)).map((place) => ({ place, name: displayName(place, lang), distanceM: origin ? distanceM(origin, place) : null }))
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
  nearby: PlaceRow[]
  /** AC-09 : fiche incomplete = pas de photo et pas de statut. */
  hasPhoto: boolean
}

export async function getFiche(repo: PlaceRepository, id: string, lang: Lang, now: Date): Promise<FicheView | null> {
  const all = await repo.all()
  const place = all.find((p) => p.id === id)
  if (!place) return null
  const nearby = all.filter((p) => p.id !== id).map((p) => ({ place: p, name: displayName(p, lang), distanceM: distanceM(place, p) })).sort((a, b) => a.distanceM - b.distanceM).slice(0, 2)
  return {
    place,
    name: displayName(place, lang),
    statusKind: place.status?.kind ?? "unknown",
    statusNote: place.status?.note?.[lang] ?? null,
    verifiedAt: verifiedBadge(place, now),
    sections: ficheSections(place, lang),
    photos: place.photos,
    nearby,
    hasPhoto: place.photos.some((p) => p.url),
  }
}

export function toggleFavorite(store: FavoritesStore, id: string): string[] {
  const next = toggleId(store.read(), id)
  store.write(next)
  return next
}

export async function favoritePlaces(repo: PlaceRepository, store: FavoritesStore, lang: Lang, origin?: LatLng): Promise<PlaceRow[]> {
  const ids = new Set(store.read())
  return (await repo.all()).filter((p) => ids.has(p.id)).map((place) => ({ place, name: displayName(place, lang), distanceM: origin ? distanceM(origin, place) : null }))
}

export function walkingLabelMinutes(m: number): number {
  return walkMinutes(m)
}

/** Mode de deplacement des liens "Y aller". Vide par defaut (arbitrage Hicham : mode par defaut de chaque application). Une seule constante pour les 3 liens. */
export const DIRECTIONS_MODE: "" | "walking" = ""

/** AC-12 : "Y aller" ouvre le choix d'application. Liens : cartes du systeme, Google Maps, Waze. Coordonnees avec point decimal (String(), independant de la langue). */
export function directionsLinks(p: LatLng, mode: "" | "walking" = DIRECTIONS_MODE): { id: "geo" | "google" | "waze"; url: string }[] {
  const c = `${p.lat},${p.lng}`
  // Plans : parametre "mode" du format unifie (iOS 18.4+). Google Maps : "travelmode". Waze : aucun parametre de mode documente.
  return [
    { id: "geo", url: `https://maps.apple.com/directions?destination=${c}${mode ? `&mode=${mode}` : ""}` },
    { id: "google", url: `https://www.google.com/maps/dir/?api=1&destination=${c}${mode ? `&travelmode=${mode}` : ""}` },
    { id: "waze", url: `https://waze.com/ul?ll=${c}&navigate=yes` },
  ]
}

export interface Bounds { west: number; south: number; east: number; north: number }

export function inBounds(p: LatLng, b: Bounds): boolean {
  return p.lat >= b.south && p.lat <= b.north && p.lng >= b.west && p.lng <= b.east
}

/** AC-07 : la liste suit la zone visible de la carte. Triee par distance a l'origine (position du visiteur, sinon centre de la carte). */
export function visibleRows<T extends LatLng & { id: string }>(items: T[], b: Bounds, origin: LatLng): { item: T; distanceM: number }[] {
  return items.filter((p) => inBounds(p, b)).map((item) => ({ item, distanceM: distanceM(origin, item) })).sort((a, c) => a.distanceM - c.distanceM || a.item.id.localeCompare(c.item.id))
}

/** Zoom de travail pour montrer un lieu touche dans la liste (valeur de travail, non precisee au PRD). */
export const FOCUS_ZOOM = 14

/** AC-07 : cible de la carte quand on touche un lieu dans la liste : centre sur le lieu, zoom au moins FOCUS_ZOOM (jamais en arriere), plafonne au zoom maximal de la carte. */
export function focusTarget(place: LatLng, currentZoom: number, maxZoom = 14): { center: [number, number]; zoom: number } {
  return { center: [place.lng, place.lat], zoom: Math.min(maxZoom, Math.max(currentZoom, FOCUS_ZOOM)) }
}

/** AC-11 : nombre de lieux d'une selection de categories (toute la carte, pas seulement la zone). Meme regle que la liste (categories vides = toutes). */
export function countMatching(places: { category: string }[], f: Filters): number {
  return f.categories.length ? places.filter((p) => f.categories.includes(p.category)).length : places.length
}
