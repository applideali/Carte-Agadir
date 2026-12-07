import type { Lang } from "./types"
import type { LanguageSet } from "./languages"

export function isLang(x: string, langs: LanguageSet): boolean {
  return langs.codes.includes(x)
}

export function dirOf(lang: Lang, langs: LanguageSet): "rtl" | "ltr" {
  return langs.get(lang)?.dir ?? "ltr"
}

/** AC-16 : langue du navigateur parmi les langues actives. Sinon la langue par defaut (hypothese a valider, non precisee au PRD). */
export function detectLang(preferred: readonly string[], langs: LanguageSet): Lang {
  for (const p of preferred) {
    const base = p.toLowerCase().split("-")[0]
    if (isLang(base, langs)) return base
  }
  return langs.defaultCode
}

/** AC-16, ecran A2 : "Langue detectee" s'affiche quand l'utilisateur n'a pas encore choisi de langue et que la page est bien celle de la langue du telephone. */
export function showWelcome(stored: string | null, preferred: readonly string[], pageLang: Lang, langs: LanguageSet): boolean {
  return stored === null && detectLang(preferred, langs) === pageLang
}
