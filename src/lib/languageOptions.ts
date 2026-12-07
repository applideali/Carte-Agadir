import type { LanguageSet } from "../domain/languages"
import { swapLangPath } from "../domain/languages"

export interface LanguageOption { code: string; nativeName: string; shortCode: string; href: string; current: boolean }

/** Langues actives de la config, chacune avec le lien vers la MEME page dans cette langue (la fiche reste une fiche). */
export function languageOptions(current: string, pathname: string, langs: LanguageSet): LanguageOption[] {
  return langs.active.map((l) => ({ code: l.code, nativeName: l.nativeName, shortCode: l.shortCode, href: swapLangPath(pathname, l.code, langs), current: l.code === current }))
}
