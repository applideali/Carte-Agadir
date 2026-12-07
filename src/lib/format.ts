import type { Lang } from "../domain/types"
import { LANGUAGES } from "../config/languages"
import { numberLocale, type LanguageSet } from "../domain/languages"

/** "650 m", "2,3 km" (separateur decimal selon la langue). */
export function formatDistance(m: number, lang: Lang, langs: LanguageSet = LANGUAGES): string {
  if (m < 1000) return `${Math.round(m / 10) * 10 || 10} m`.replace(/^0 /, "10 ")
  const km = Math.round(m / 100) / 10
  return `${new Intl.NumberFormat(numberLocale(langs, lang), { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(km)} km`
}

/** Jour et mois fixes "02/12", independants de la locale. */
export function formatDayMonth(iso: string): string {
  const [, m, d] = iso.split("-")
  return `${d}/${m}`
}
