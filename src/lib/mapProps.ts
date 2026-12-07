import { bidiSafe, nameIsLatinInArabicPage } from "./bidi"
import { displayName } from "../domain/text"
import { categoryLabel, type CategoryDef } from "../domain/categories"
import type { Lang, Place } from "../domain/types"
import { LANGUAGES, LANG_CODES, DEFAULT_LANG } from "../config/languages"
import { numberLocale } from "../domain/languages"
import { pluralText, t } from "../i18n"
import { toSearchable } from "./searchable"
import { languageOptions } from "./languageOptions"
import type { MapLabels, MapPlace } from "./mapContract"

/** Ligne de l'apercu : etoiles et prix indicatif quand ils existent. Rien sinon. */
export function previewLine(p: Place, lang: Lang): string {
  const parts: string[] = []
  if (p.stars) parts.push(bidiSafe("★".repeat(p.stars), lang))
  if (p.priceFrom) {
    const price = bidiSafe(new Intl.NumberFormat(numberLocale(LANGUAGES, lang), { style: "currency", currency: p.priceFrom.currency, maximumFractionDigits: 0 }).format(p.priceFrom.amount), lang)
    parts.push(`${t(lang, "fromPrice", { price })} (${t(lang, "indicative")}${p.example ? ", " + t(lang, "example") : ""})`)
  }
  return parts.join(" · ")
}

export function toMapPlaces(places: Place[], lang: Lang): MapPlace[] {
  return places.map((p) => ({ search: toSearchable(p, lang, (pl, l) => displayName(pl, l, LANGUAGES)), id: p.id, category: p.category, name: displayName(p, lang, LANGUAGES), nameLatin: nameIsLatinInArabicPage(p, lang), lat: p.lat, lng: p.lng, line: previewLine(p, lang), href: `/${lang}/lieu/${p.id}/`, ...(p.photos[0]?.url ? { photoUrl: p.photos[0].url } : {}) }))
}

export function mapLabels(lang: Lang, defs: CategoryDef[], pathname: string): MapLabels {
  const categories = defs.map((d) => ({ id: d.id, icon: d.icon as string, short: categoryLabel(d, "short", lang), full: categoryLabel(d, "full", lang), ...(d.countLabel ? { countLabel: categoryLabel(d, "countLabel", lang) } : {}) }))
  return { map: t(lang, "mapRegion"), search: t(lang, "searchPlaceholder"), welcome: t(lang, "welcome", { lang: LANGUAGES.get(lang)?.nativeName ?? lang, code: LANG_CODES[lang] }), searchResults: t(lang, "searchResults"), clearSearch: t(lang, "clearSearch"), kinds: { place: t(lang, "kindPlace"), category: t(lang, "kindCategory"), address: t(lang, "kindAddress") }, langCode: LANG_CODES[lang], langLabel: t(lang, "language"), latinLang: DEFAULT_LANG, states: { errorTitle: t(lang, "errorTitle"), errorText: t(lang, "errorText"), retry: t(lang, "retry"), backToMap: t(lang, "backToMap"), locTitle: t(lang, "locUnavailTitle"), locText: t(lang, "locUnavailText"), noResultTitle: t(lang, "noResultTitle"), noResultText: t(lang, "noResultText"), clearFilters: t(lang, "clearFilters") }, languages: languageOptions(lang, pathname, LANGUAGES), locate: t(lang, "locate"), zoneCount: pluralText(lang, "placesInZone"), placesCount: pluralText(lang, "places"), seeResults: pluralText(lang, "seeResults"), seeCategoryResults: pluralText(lang, "seeCategoryResults"), recentSearches: t(lang, "recentSearches"), list: t(lang, "list"), listHint: t(lang, "swipeHint"), sortLine: `${t(lang, "sortBy")} : ${t(lang, "byDistance")}`, sortCenter: t(lang, "sortCenter"), keep: t(lang, "keep"), seeFiche: t(lang, "seeFiche"), photoMissing: t(lang, "photoMissing"), attribution: "© OpenStreetMap contributors | Protomaps", legend: t(lang, "legend"), offline: t(lang, "offline"), kept: t(lang, "kept"), categories }
}
