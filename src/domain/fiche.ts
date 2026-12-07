import type { Lang, Place } from "./types"
import { pick } from "./text"

/** AC-10 (Propose) : le badge "verifie le" est masque apres 6 mois. */
export const VERIFIED_MAX_MONTHS = 6

export function monthsBetween(from: Date, to: Date): number {
  let m = (to.getUTCFullYear() - from.getUTCFullYear()) * 12 + (to.getUTCMonth() - from.getUTCMonth())
  if (to.getUTCDate() < from.getUTCDate()) m -= 1
  return m
}

/** AC-10 : retourne la date a afficher, ou null si absente ou plus vieille que 6 mois. */
export function verifiedBadge(place: Pick<Place, "verifiedAt">, now: Date): string | null {
  if (!place.verifiedAt) return null
  const d = new Date(place.verifiedAt)
  if (Number.isNaN(d.getTime())) return null
  if (d.getTime() > now.getTime()) return null
  return monthsBetween(d, now) >= VERIFIED_MAX_MONTHS ? null : place.verifiedAt
}

/** AC-09 : une section sans contenu n'est pas affichee. Exception : les horaires, qui disent "non communiques". */
export type SectionKey = "hours" | "price" | "visitDuration" | "accessibility" | "howToGet"
export interface Section { key: SectionKey; text: string | null }
export function ficheSections(place: Place, lang: Lang): Section[] {
  const keys: SectionKey[] = ["hours", "price", "visitDuration", "accessibility", "howToGet"]
  const out: Section[] = []
  for (const key of keys) {
    const text = pick(place[key], lang)
    if (text) out.push({ key, text })
    else if (key === "hours") out.push({ key, text: null })
  }
  return out
}
