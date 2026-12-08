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
  description?: IntlEntry[]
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
