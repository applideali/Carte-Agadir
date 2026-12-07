import raw from "../../config/languages.json"
import { makeLanguageSet, parseLanguages } from "../domain/languages"

/** Langues de config/languages.json, validees au chargement. Seules les actives sont servies. */
export const LANGUAGES = makeLanguageSet(parseLanguages(raw))
export const LANGS = LANGUAGES.codes
export const DEFAULT_LANG = LANGUAGES.defaultCode
export const RTL_LANGS = LANGUAGES.active.filter((l) => l.dir === "rtl").map((l) => l.code)
export const LANG_NAMES: Record<string, string> = Object.fromEntries(LANGUAGES.active.map((l) => [l.code, l.nativeName]))
export const LANG_CODES: Record<string, string> = Object.fromEntries(LANGUAGES.active.map((l) => [l.code, l.shortCode]))
