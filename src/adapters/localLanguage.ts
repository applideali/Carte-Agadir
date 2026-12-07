/** Langue choisie par l'utilisateur, gardee sur le telephone (AC-16). Ecriture seulement sur action de l'utilisateur. */
export const LANG_STORAGE_KEY = "agadir.lang"

export const localLanguage = {
  read(): string | null {
    try {
      return localStorage.getItem(LANG_STORAGE_KEY)
    } catch {
      return null
    }
  },
  write(code: string): void {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, code)
    } catch {
      /* stockage indisponible ou plein : la langue n'est pas gardee, la page reste dans la langue choisie */
    }
  },
}
