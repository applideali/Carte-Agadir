import type { Lang, Localized, Place } from "./types"
import { LANGUAGES } from "../config/languages"
import type { LanguageSet } from "./languages"

/** Texte dans la langue, sinon null. Aucun texte invente : pas de repli silencieux vers une autre langue. */
export function pick(text: Localized | undefined, lang: Lang): string | null {
  const v = text?.[lang]
  return v && v.trim() ? v : null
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
    .replace(/[̀-ͯ]/g, "")
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[آأإٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .toLowerCase()
    .trim()
}

/** Regle OSM du nom : name:<champ> s'il existe, sinon name s'il contient deja de l'arabe, sinon name tel quel. Jamais de traduction. */
export function displayName(p: Pick<Place, "name">, lang: Lang, langs: LanguageSet = LANGUAGES): string {
  const field = langs.get(lang)?.nameField
  const local = field ? p.name[field]?.trim() : ""
  return local || p.name.latin
}
