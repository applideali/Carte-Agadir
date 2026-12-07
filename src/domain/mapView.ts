import type { Filters } from "./types"
import { distanceM } from "./geo"

export type LatLng = { lat: number; lng: number }
export interface Bounds { west: number; south: number; east: number; north: number }

export function inBounds(p: LatLng, b: Bounds): boolean {
  return p.lat >= b.south && p.lat <= b.north && p.lng >= b.west && p.lng <= b.east
}

/** AC-07 : la liste suit la zone visible de la carte. Triee par distance a l'origine (position du visiteur, sinon centre de la carte). Bornes null = pas de filtre spatial (la zone n'est pas encore connue). */
export function visibleRows<T extends LatLng & { id: string }>(items: T[], b: Bounds | null, origin: LatLng): { item: T; distanceM: number }[] {
  return items.filter((p) => !b || inBounds(p, b)).map((item) => ({ item, distanceM: distanceM(origin, item) })).sort((a, c) => a.distanceM - c.distanceM || a.item.id.localeCompare(c.item.id))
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
