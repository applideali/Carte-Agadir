import { normalize } from "./rules"
import type { Lang, Place } from "./types"

/** PRD T2 / AC-06 : suggestions apres 3 caracteres (statut "Propose" : valeur du PRD, a valider). */
export const SEARCH_MIN_CHARS = 3
/** PRD T2 : suggestions en 500 ms (statut Propose). Delai attendu, utilise par les tests. */
export const SEARCH_RESPONSE_MS = 500
/** Plafond de lieux proposes : valeur de travail (non precisee au PRD). */
export const SEARCH_MAX_PLACES = 6

export interface SearchCategory { id: string; label: string; count: number }
export type Suggestion =
  | { kind: "place"; id: string; label: string; categoryId: string }
  | { kind: "category"; id: string; label: string; count: number }
  | { kind: "address"; id: string; label: string; categoryId: string; placeLabel: string }

/** Forme minimale d'un lieu cherchable : l'ecran n'a pas besoin du Place complet (ISP). */
export interface Searchable { id: string; category: string; label: string; names: string[]; address?: string }
export function toSearchable(p: Place, lang: Lang, nameOf: (p: Place, lang: Lang) => string): Searchable {
  const address = p.address?.[lang] ?? p.address?.fr
  return { id: p.id, category: p.category, label: nameOf(p, lang), names: Object.values(p.name).filter((x): x is string => !!x), ...(address ? { address } : {}) }
}

export interface SearchInput {
  places: Searchable[]
  categories: SearchCategory[]
  query: string
  lang: Lang
}

const clean = (s: string) => normalize(s.replace(/['’`]/g, " ")).replace(/\s+/g, " ")

/**
 * AC-06 : trouve un lieu par son nom, une categorie ou une adresse, pendant la saisie.
 * Sans accent ni casse. Tous les mots saisis doivent apparaitre. Moins de 3 caracteres : rien.
 * Ordre : lieux (debut de nom d'abord, puis alphabetique), categories, adresses. L'ordre mele de l'ecran T2 du PRD est illustratif.
 */
export function searchSuggestions({ places, categories, query, lang }: SearchInput): Suggestion[] {
  const q = clean(query).trim()
  if (q.length < SEARCH_MIN_CHARS) return []
  const words = q.split(" ")
  const has = (hay: string) => { const h = clean(hay); return words.every((w) => h.includes(w)) }

  const byName: { s: Suggestion; starts: boolean; sort: string }[] = []
  const byAddress: Suggestion[] = []
  for (const p of places) {
    const label = p.label
    const names = [label, ...p.names]
    if (names.some(has)) {
      const starts = names.some((n) => clean(n).startsWith(words[0]))
      byName.push({ s: { kind: "place", id: p.id, label, categoryId: p.category }, starts, sort: clean(label) })
    } else if (p.address && has(p.address)) {
      byAddress.push({ kind: "address", id: p.id, label: p.address, categoryId: p.category, placeLabel: label })
    }
  }
  byName.sort((a, b) => Number(b.starts) - Number(a.starts) || a.sort.localeCompare(b.sort, lang))
  const placeHits = byName.slice(0, SEARCH_MAX_PLACES).map((x) => x.s)
  const catHits: Suggestion[] = categories.filter((c) => has(c.label)).map((c) => ({ kind: "category", id: c.id, label: c.label, count: c.count }))
  return [...placeHits, ...catHits, ...byAddress]
}
