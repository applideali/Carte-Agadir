import { resolveCategoryId, type CategoryDef } from "../domain/categories"
import type { Localized, Place } from "../domain/types"
import { CATEGORY_DEFS } from "../config/categories"
import { LANGUAGES } from "../config/languages"
import type { LanguageSet } from "../domain/languages"
import type { PlaceRepository } from "../usecases/ports"
import { parseRows, type Row } from "./jsonPlaces"
import { serviceDef } from "../config/services"
import { t, type MessageKey } from "../i18n"
import { LANGS } from "../config/languages"

/** Projet "Carte Agadir" (organisation personnelle d'Ali), dataset public. Lecture publique, aucun jeton ici. */
export interface SanityConfig { projectId: string; dataset: string; apiVersion: string }
export const SANITY_CONFIG: SanityConfig = { projectId: "t8syjk0l", dataset: "production", apiVersion: "v2025-02-19" }

/** Texte localise au format "internationalized array" de la doc officielle Sanity : [{_key: langue, value: texte}]. */
export interface IntlEntry { _key: string; value: string }

/** Coordonnees au type geopoint officiel (degres decimaux, alt en metres optionnelle). */
export interface GeoPoint { _type: "geopoint"; lat: number; lng: number; alt?: number }

export interface SanityDoc {
  _type: "place"
  _id: string
  id: string
  category: string
  zone: string
  name: IntlEntry[]
  location: GeoPoint
  example: boolean
  area?: IntlEntry[]
  hours?: IntlEntry[]
  price?: IntlEntry[]
  visitDuration?: IntlEntry[]
  accessibility?: IntlEntry[]
  howToGet?: IntlEntry[]
  capacity?: IntlEntry[]
  cuisine?: IntlEntry[]
  address?: IntlEntry[]
  tags?: IntlEntry[][]
  /** Identifiants de services (config/services.json), jamais de texte saisi a la main. */
  services?: string[]
  status?: { kind: "open" | "closed" | "unknown"; note?: IntlEntry[] }
  stars?: number
  priceFrom?: { amount: number; currency: "EUR" | "MAD"; indicative: true }
  phone?: string
  website?: string
  photos?: { _key: string; url: string | null; credit: string | null }[]
  model3d?: { url: string; credit?: string }
  verifiedAt?: string
  source?: string
  sourceUrl?: string
  licence?: string
  extractionDate?: string
}

// La carte Agadir ne lit que la zone agadir et les lieux positionnes (decisions Ali/Hicham 7 dec) ; email volontairement hors projection (stocke, jamais transmis).
const GROQ = `*[_type == "place" && zone == "agadir" && defined(location)] | order(id asc){_id,_type,id,category,zone,name,area,location,status,stars,priceFrom,hours,price,visitDuration,accessibility,howToGet,tags,services,capacity,cuisine,address,phone,website,photos,model3d,verifiedAt,example,source,sourceUrl,licence,extractionDate}`

/** api.sanity.io (pas le CDN) : le build lit toujours la donnee publiee la plus fraiche. */
export function queryUrl(cfg: SanityConfig = SANITY_CONFIG): string {
  return `https://${cfg.projectId}.api.sanity.io/${cfg.apiVersion}/data/query/${cfg.dataset}?query=${encodeURIComponent(GROQ)}`
}

/** Serialise les lignes du fichier de lieux en documents Sanity (import du jeu de depart). Validation = parseRows, rien d'invente. */
export function rowsToDocs(rows: Row[], defs: CategoryDef[] = CATEGORY_DEFS, langs: LanguageSet = LANGUAGES): SanityDoc[] {
  const places = parseRows({ rows }, defs, langs)
  return places.map((p, i) => {
    const r = rows[i]
    return {
      _type: "place",
      _id: `place-${p.id}`,
      id: p.id,
      category: p.category,
      zone: "agadir",
      name: Object.entries(p.name).map(([k, v]) => ({ _key: k, value: v as string })),
      location: { _type: "geopoint", lat: p.lat, lng: p.lng },
      example: p.example,
      ...(p.photos.length ? { photos: p.photos.map((ph, j) => ({ _key: `photo-${j}`, url: ph.url, credit: ph.credit })) } : {}),
      ...(p.model3d ? { model3d: p.model3d } : {}),
      ...(r.source?.trim() ? { source: r.source.trim() } : {}),
      ...(r.url?.trim() ? { sourceUrl: r.url.trim() } : {}),
      ...(r.licence?.trim() ? { licence: r.licence.trim() } : {}),
      ...(r.date_extraction?.trim() ? { extractionDate: r.date_extraction.trim() } : {}),
    }
  })
}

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
      ["accessibility", d.accessibility], ["howToGet", d.howToGet], ["capacity", d.capacity],
      ["cuisine", d.cuisine], ["address", d.address],
    ]
    for (const [key, arr] of loc) { const v = toLocalized(arr); if (v) (place as unknown as Record<string, unknown>)[key] = v }
    if (d.tags?.length) place.tags = d.tags.map((t) => toLocalized(t) ?? {})
    if (d.services?.length) place.services = d.services.map((id) => {
      const def = serviceDef(id)
      if (!def) throw new Error(`${where} : service inconnu "${id}" : l'ajouter dans config/services.json`)
      return Object.fromEntries(LANGS.map((l) => [l, t(l, def.messageKey as MessageKey)]))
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

export type FetchLike = (url: string) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>

/** Adaptateur Sanity derriere PlaceRepository. Lecture publique au build ; toute panne ou quota = erreur nette, jamais une liste vide. */
export function sanityPlaceRepository(cfg: SanityConfig = SANITY_CONFIG, fetchFn?: FetchLike): PlaceRepository {
  const f: FetchLike = fetchFn ?? ((url) => fetch(url) as Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>)
  return {
    async all() {
      let res
      try {
        res = await f(queryUrl(cfg))
      } catch (e) {
        throw new Error(`Sanity injoignable : ${(e as Error).message}`)
      }
      if (!res.ok) throw new Error(`Sanity : erreur HTTP ${res.status}${res.status === 402 ? " (quota du plan atteint)" : ""}`)
      return parseDocs(await res.json())
    },
  }
}
