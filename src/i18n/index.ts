import { selectForm, type PluralForms, type PluralText } from "../domain/plural"
export type { PluralForms, PluralText }
import { LANGUAGES, LANG_CODES, LANG_NAMES } from "../config/languages"
import type { LanguageSet } from "../domain/languages"
import type { Lang } from "../domain/types"
import fr from "./messages/fr.json"

export { LANG_CODES, LANG_NAMES }

/** Un message : texte simple, ou un texte par categorie de pluriel (Intl.PluralRules), "other" obligatoire. */
export type Message = string | PluralForms
export type MessageKey = keyof typeof fr
export type Catalog = Record<string, Message>

/** Un fichier par langue : src/i18n/messages/<code>.json, charge d'apres la config des langues. */
const files = import.meta.glob("./messages/*.json", { eager: true, import: "default" }) as Record<string, Catalog>
export const MESSAGES: Record<string, Catalog> = Object.fromEntries(Object.entries(files).map(([p, c]) => [p.replace(/^.*\/(.+)\.json$/, "$1"), c]))

/** Texte brut : la langue, puis ses langues de repli (config), sinon la cle. */
function lookup(catalogs: Record<string, Catalog>, langs: LanguageSet, lang: Lang, key: string): { msg: Message; lang: Lang } | null {
  const seen = new Set<string>()
  for (let l: string | null | undefined = lang; l && !seen.has(l); l = langs.get(l)?.fallback) {
    seen.add(l)
    const msg = catalogs[l]?.[key]
    if (msg !== undefined) return { msg, lang: l }
  }
  return null
}

export function translate(catalogs: Record<string, Catalog>, langs: LanguageSet, lang: Lang, key: string, vars: Record<string, string | number> = {}): string {
  const found = lookup(catalogs, langs, lang, key)
  if (!found) return key
  let s: string
  if (typeof found.msg === "string") s = found.msg
  else {
    const n = Number(vars.n)
    // la categorie suit la langue du texte trouve (repli compris), pas la langue demandee
    s = selectForm(found.msg, found.lang, n)
  }
  for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v))
  return s
}

/** Formes de pluriel d'une cle, serialisables pour un ilot (le nombre est connu seulement cote navigateur). */
export function pluralText(lang: Lang, key: MessageKey): PluralText {
  const found = lookup(MESSAGES, LANGUAGES, lang, key)
  const msg = found?.msg
  return { forms: typeof msg === "object" ? msg : { other: typeof msg === "string" ? msg : key }, locale: found?.lang ?? lang }
}

export function t(lang: Lang, key: MessageKey, vars: Record<string, string | number> = {}): string {
  return translate(MESSAGES, LANGUAGES, lang, key, vars)
}
