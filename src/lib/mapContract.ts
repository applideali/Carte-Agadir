import type { PluralText } from "../domain/plural"
import type { Category } from "../domain/types"
import type { Searchable } from "../domain/search"
import type { LanguageOption } from "./languageOptions"

/** Contrat de l'ecran carte (props de MapScreen) : defini dans lib, consomme par les islands. */
export interface MapPlace {
  id: string
  category: Category
  name: string
  /** true : nom latin dans une page arabe (isole en ltr) */
  nameLatin: boolean
  lat: number
  lng: number
  line: string
  href: string
  photoUrl?: string
  /** forme cherchable (AC-06), calculee cote serveur dans la langue de la page */
  search: Searchable
}
export interface MapLabels {
  search: string
  welcome: string
  searchResults: string
  clearSearch: string
  kinds: { place: string; category: string; address: string }
  langCode: string
  langLabel: string
  /** langue du nom latin (config : langue par defaut) */
  latinLang: string
  languages: LanguageOption[]
  offline: string
  kept: string
  locate: string
  /** nom de la region carte (aria-label, cle i18n mapRegion) */
  map: string
  zoneCount: PluralText
  placesCount: PluralText
  seeResults: PluralText
  /** "Voir {n} {cat}" quand un seul filtre categorie est actif */
  seeCategoryResults: PluralText
  /** section "Recents" de la recherche */
  recentSearches: string
  list: string
  listHint: string
  sortLine: string
  sortCenter: string
  keep: string
  seeFiche: string
  photoMissing: string
  attribution: string
  legend: string
  /** textes des etats (S3, pages 23-24) */
  states: { errorTitle: string; errorText: string; retry: string; backToMap: string; locTitle: string; locText: string; noResultTitle: string; noResultText: string; clearFilters: string }
  categories: { id: string; icon: string; short: string; full: string; countLabel?: string }[]
}
