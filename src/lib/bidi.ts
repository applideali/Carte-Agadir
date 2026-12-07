import type { Lang, Place } from "../domain/types"
import { LANGUAGES } from "../config/languages"
import { dirOf } from "../domain/language"
import { displayName } from "../domain/text"
import type { LanguageSet } from "../domain/languages"

/** Vrai si le texte contient une lettre arabe. */
export function containsArabic(s: string): boolean {
  return /[؀-ۿݐ-ݿࢠ-ࣿ]/.test(s)
}

/** Isole un fragment de gauche a droite (chiffres, devise, date) dans un texte arabe. LRI ... PDI. */
export function isolateLtr(text: string): string {
  return `⁦${text}⁩`
}

/** Fragment a isoler en ltr seulement dans une page arabe. */
export function bidiSafe(text: string, lang: Lang, langs: LanguageSet = LANGUAGES): string {
  return dirOf(lang, langs) === "rtl" ? isolateLtr(text) : text
}

/** Page d'une langue ecrite de droite a gauche affichant un nom latin : il faut l'isoler en ltr (bdi). */
export function nameIsLatinInArabicPage(p: Pick<Place, "name">, lang: Lang, langs: LanguageSet = LANGUAGES): boolean {
  const name = displayName(p, lang, langs)
  return dirOf(lang, langs) === "rtl" && name === p.name.latin && !containsArabic(name)
}
