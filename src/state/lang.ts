/**
 * Langue et direction de la page (PRD F1.3 langue detectee et memorisee, AC-16, AC-15).
 * Represente : le code de langue de la page affichee. La direction en est DERIVEE ($dir), jamais stockee a part.
 * Lisent : le selecteur de langue de la carte (ilot), la liste de langues de l'ecran Plus (ilot).
 * Ecrivent : chaque ilot a son montage (syncLang, depuis l'URL) ; l'utilisateur via changeLanguage.
 * Global car : deux ilots de pages differentes la lisent et le choix doit survivre au rechargement.
 * Aucune page statique n'ecrit ici. Le premier rendu vient des props (URL), jamais du stockage : pas de decalage d'hydratation.
 */
import { atom, computed } from "nanostores"
import { localLanguage } from "../adapters/localLanguage"
import { DEFAULT_LANG, LANGUAGES } from "../config/languages"
import { dirOf } from "../domain/language"

export const $lang = atom<string>(DEFAULT_LANG)
export const $dir = computed($lang, (code) => dirOf(code, LANGUAGES))

/** A appeler apres le montage : aligne le store sur la langue de l'URL. N'ecrit pas dans le stockage. */
export function syncLang(code: string): void {
  $lang.set(code)
}

/** Choix explicite de l'utilisateur : memorise la langue. La navigation vers la meme page dans l'autre langue est un lien normal. */
export function changeLanguage(code: string): void {
  localLanguage.write(code)
  $lang.set(code)
}
