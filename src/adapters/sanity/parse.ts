import { resolveCategoryId, type CategoryDef } from "../../domain/categories"
import type { Localized, Place } from "../../domain/types"
import { CATEGORY_DEFS } from "../../config/categories"
import { serviceDef } from "../../config/services"
import type { IntlEntry, SanityDoc } from "./doc"

const toLocalized = (arr?: IntlEntry[]): Localized | undefined =>
  arr && arr.length ? Object.fromEntries(arr.map((e) => [e._key, e.value])) : undefined

/** Convertit les documents Sanity en Place. Les champs absents restent absents ; un document invalide est refuse avec un message clair. */
export function parseDocs(json: unknown, defs: CategoryDef[] = CATEGORY_DEFS): Place[] {
  const result = (json as { result?: unknown })?.result
  if (!Array.isArray(result)) throw new Error("reponse Sanity inattendue : \"result\" manquant")
  return result.map((raw, i) => {
    const d = raw as SanityDoc
    const where = `document ${d?._id ?? `a l'index ${i}`}`
    if (!d || d._type !== "place" || !d.id) throw new Error(`${where} : document place invalide`)
    const names = Object.fromEntries((d.name ?? []).map((n) => [n._key, n.value]))
    if (!names.latin?.trim()) throw new Error(`${where} : lieu sans nom latin refuse`)
    if (!d.location) throw new Error(`${where} : location manquante`)
    if (!Number.isFinite(d.location.lat)) throw new Error(`${where} : lat manquante dans location`)
    if (!Number.isFinite(d.location.lng)) throw new Error(`${where} : lng manquante dans location`)
    const category = resolveCategoryId(defs, d.category)
    if (!category) throw new Error(`categorie inconnue "${d.category ?? ""}" (${where}) : l'ajouter dans config/categories.json`)
    const place: Place = {
      id: d.id,
      category,
      name: names as Place["name"],
      lat: d.location.lat,
      lng: d.location.lng,
      example: d.example === true,
      photos: (d.photos ?? []).map((p) => ({ url: p.url ?? null, credit: p.credit ?? null })),
    }
    const loc: [keyof Place, IntlEntry[] | undefined][] = [
      ["area", d.area], ["hours", d.hours], ["price", d.price], ["visitDuration", d.visitDuration],
      ["accessibility", d.accessibility], ["howToGet", d.howToGet], ["description", d.description], ["capacity", d.capacity],
      ["cuisine", d.cuisine], ["address", d.address],
    ]
    for (const [key, arr] of loc) { const v = toLocalized(arr); if (v) (place as unknown as Record<string, unknown>)[key] = v }
    if (d.tags?.length) place.tags = d.tags.map((t) => toLocalized(t) ?? {})
    if (d.services?.length) place.services = d.services.map((id) => {
      if (!serviceDef(id)) throw new Error(`${where} : service inconnu "${id}" : l'ajouter dans config/services.json`)
      return id
    })
    if (d.status) place.status = d.status.note ? { kind: d.status.kind, note: toLocalized(d.status.note) } : { kind: d.status.kind }
    if (d.stars != null) place.stars = d.stars
    if (d.priceFrom) place.priceFrom = d.priceFrom
    if (d.phone) place.phone = d.phone
    if (d.website) place.website = d.website
    if (d.model3d) place.model3d = d.model3d
    if (d.verifiedAt) place.verifiedAt = d.verifiedAt
    return place
  })
}
