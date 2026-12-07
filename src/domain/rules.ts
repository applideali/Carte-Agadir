import type { Category, Filters, Lang, Localized, Place } from "./types"
import { LANGUAGES } from "../config/languages"
import { numberLocale, type LanguageSet } from "./languages"

/** AC-10 (Propose) : le badge "verifie le" est masque apres 6 mois. */
export const VERIFIED_MAX_MONTHS = 6

export function isLang(x: string, langs: LanguageSet = LANGUAGES): boolean {
  return langs.codes.includes(x)
}

export function dirOf(lang: Lang, langs: LanguageSet = LANGUAGES): "rtl" | "ltr" {
  return langs.get(lang)?.dir ?? "ltr"
}

/** AC-16 : langue du navigateur parmi les langues actives. Sinon la langue par defaut (hypothese a valider, non precisee au PRD). */
export function detectLang(preferred: readonly string[], langs: LanguageSet = LANGUAGES): Lang {
  for (const p of preferred) {
    const base = p.toLowerCase().split("-")[0]
    if (isLang(base, langs)) return base
  }
  return langs.defaultCode
}

/** AC-16, ecran A2 : "Langue detectee" s'affiche quand l'utilisateur n'a pas encore choisi de langue et que la page est bien celle de la langue du telephone. */
export function showWelcome(stored: string | null, preferred: readonly string[], pageLang: Lang, langs: LanguageSet = LANGUAGES): boolean {
  return stored === null && detectLang(preferred, langs) === pageLang
}

/** T0 : categories demandees par le lien (?cat=id, repetable). Seules les categories connues sont gardees. */
export function categoriesFromQuery(search: string, known: readonly string[]): string[] {
  const ids = new URLSearchParams(search).getAll("cat")
  return [...new Set(ids)].filter((id) => known.includes(id))
}

/** Texte dans la langue, sinon null. Aucun texte invente : pas de repli silencieux vers une autre langue. */
export function pick(text: Localized | undefined, lang: Lang): string | null {
  const v = text?.[lang]
  return v && v.trim() ? v : null
}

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

/** Distance en metres (haversine). */
export function distanceM(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371000
  const rad = (x: number) => (x * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

/** "650 m", "2,3 km" (separateur decimal selon la langue). */
export function formatDistance(m: number, lang: Lang, langs: LanguageSet = LANGUAGES): string {
  if (m < 1000) return `${Math.round(m / 10) * 10 || 10} m`.replace(/^0 /, "10 ")
  const km = Math.round(m / 100) / 10
  return `${new Intl.NumberFormat(numberLocale(langs, lang), { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(km)} km`
}

/** Marche : 80 m par minute (hypothese de calcul, pas une valeur du PRD). */
export const WALK_M_PER_MIN = 80
export function walkMinutes(m: number): number {
  return Math.max(1, Math.round(m / WALK_M_PER_MIN))
}

export function matchesFilters(place: Place, f: Filters, lang: Lang): boolean {
  if (f.categories.length && !f.categories.includes(place.category)) return false
  const q = normalize(f.query)
  if (!q) return true
  const hay = [place.name.latin, ...Object.entries(place.name).filter(([k]) => k !== "latin").map(([, v]) => v), place.area?.[lang], place.cuisine?.[lang], place.address?.[lang]].filter(Boolean).map((s) => normalize(s as string)).join(" ")
  return hay.includes(q)
}

/**
 * Forme de comparaison pour la recherche et les filtres : un seul endroit (DRY).
 * Latin : sans accent ni casse. Arabe : sans voyelles breves ni tatwil, alif avec hamza ou madda = alif, alef maqsura = ya.
 * Tifinagh : aucune transformation (ni casse ni signe a retirer). Variantes d'orthographe amazighe : point ouvert, non traite.
 * Non fait : ta marbuta / ha, hamza sur waw ou ya (choix de langue a valider).
 */
export function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627")
    .replace(/\u0649/g, "\u064A")
    .toLowerCase()
    .trim()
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

/** Vrai si le texte contient une lettre arabe. */
export function containsArabic(s: string): boolean {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(s)
}

/** Regle OSM du nom : name:<champ> s'il existe, sinon name s'il contient deja de l'arabe, sinon name tel quel. Jamais de traduction. */
export function displayName(p: Pick<Place, "name">, lang: Lang, langs: LanguageSet = LANGUAGES): string {
  const field = langs.get(lang)?.nameField
  const local = field ? p.name[field]?.trim() : ""
  return local || p.name.latin
}

/** Page d'une langue ecrite de droite a gauche affichant un nom latin : il faut l'isoler en ltr (bdi). */
export function nameIsLatinInArabicPage(p: Pick<Place, "name">, lang: Lang, langs: LanguageSet = LANGUAGES): boolean {
  const name = displayName(p, lang, langs)
  return dirOf(lang, langs) === "rtl" && name === p.name.latin && !containsArabic(name)
}

/** Isole un fragment de gauche a droite (chiffres, devise, date) dans un texte arabe. LRI ... PDI. */
export function isolateLtr(text: string): string {
  return `\u2066${text}\u2069`
}

/** Jour et mois fixes "02/12", independants de la locale. */
export function formatDayMonth(iso: string): string {
  const [, m, d] = iso.split("-")
  return `${d}/${m}`
}

/** Fragment a isoler en ltr seulement dans une page arabe. */
export function bidiSafe(text: string, lang: Lang, langs: LanguageSet = LANGUAGES): string {
  return dirOf(lang, langs) === "rtl" ? isolateLtr(text) : text
}

/** T2/T4 (page 23) : "Aucun lieu pour la recherche ou les filtres". Vrai seulement si un filtre est actif et ne donne aucun lieu dans tout le jeu de donnees. Une zone visible vide, avec des lieux ailleurs, n'est pas un "aucun resultat". */
export function showNoResult(f: Filters, matchingPlaces: number): boolean {
  return (f.categories.length > 0 || f.query.trim() !== "") && matchingPlaces === 0
}
