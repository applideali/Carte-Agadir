/** Une langue est une donnee (config/languages.json), jamais une constante du code. */
export interface LanguageDef {
  code: string
  nativeName: string
  shortCode: string
  dir: "ltr" | "rtl"
  active: boolean
  default: boolean
  /** cle du nom local dans Place.name (colonne source nom_<cle>) ; null = nom latin seulement */
  nameField: string | null
  /** locale des nombres (distances, prix) ; null = le code de la langue */
  numberLocale: string | null
  /** source = langue de reference ; provisional = traduction provisoire, a valider par un locuteur */
  translationStatus: "source" | "provisional"
  /** langue des textes manquants ; null = aucune */
  fallback: string | null
}

export class LanguageConfigError extends Error {}

const CODE = /^[a-z]{2,3}(-[a-z0-9]+)*$/

export function parseLanguages(raw: unknown): LanguageDef[] {
  const list = (raw as { languages?: unknown })?.languages
  if (!Array.isArray(list) || !list.length) throw new LanguageConfigError('config des langues : liste "languages" manquante')
  const seen = new Set<string>()
  const out = list.map((l: Partial<LanguageDef>, i): LanguageDef => {
    const where = `config des langues, entree ${i + 1}${l?.code ? ` (${l.code})` : ""}`
    if (!l?.code || !CODE.test(l.code)) throw new LanguageConfigError(`${where} : code invalide`)
    if (seen.has(l.code)) throw new LanguageConfigError(`${where} : code en double`)
    seen.add(l.code)
    if (!l.nativeName?.trim()) throw new LanguageConfigError(`${where} : nom natif manquant`)
    if (!l.shortCode?.trim()) throw new LanguageConfigError(`${where} : code court manquant`)
    if (l.dir !== "ltr" && l.dir !== "rtl") throw new LanguageConfigError(`${where} : direction ltr ou rtl attendue`)
    if (typeof l.active !== "boolean" || typeof l.default !== "boolean") throw new LanguageConfigError(`${where} : active et default doivent etre true ou false`)
    if (l.translationStatus && l.translationStatus !== "source" && l.translationStatus !== "provisional") throw new LanguageConfigError(`${where} : translationStatus invalide`)
    if (l.nameField && !/^[a-z]{2,3}$/.test(l.nameField)) throw new LanguageConfigError(`${where} : nameField invalide`)
    return { code: l.code, nativeName: l.nativeName, shortCode: l.shortCode, dir: l.dir, active: l.active, default: l.default, nameField: l.nameField ?? null, numberLocale: l.numberLocale ?? null, translationStatus: l.translationStatus ?? "provisional", fallback: l.fallback ?? null }
  })
  const defaults = out.filter((l) => l.default)
  if (defaults.length !== 1) throw new LanguageConfigError("config des langues : exactement une langue par defaut attendue")
  if (!defaults[0].active) throw new LanguageConfigError("config des langues : la langue par defaut doit etre active")
  for (const l of out) if (l.fallback && (l.fallback === l.code || !seen.has(l.fallback))) throw new LanguageConfigError(`config des langues (${l.code}) : fallback inconnu ou egal a la langue`)
  return out
}

export interface LanguageSet {
  all: LanguageDef[]
  active: LanguageDef[]
  codes: string[]
  defaultCode: string
  get(code: string): LanguageDef | undefined
}

/** Locale des nombres d'une langue, chiffres latins. */
export function numberLocale(set: LanguageSet, code: string): string {
  return `${set.get(code)?.numberLocale ?? code}-u-nu-latn`
}

export function makeLanguageSet(defs: LanguageDef[]): LanguageSet {
  const active = defs.filter((d) => d.active)
  return { all: defs, active, codes: active.map((d) => d.code), defaultCode: defs.find((d) => d.default)!.code, get: (c) => active.find((d) => d.code === c) }
}

/** Remplace la langue dans un chemin : /fr/lieu/x/ -> /ar/lieu/x/. La page courante est gardee. */
export function swapLangPath(pathname: string, to: string, set: LanguageSet): string {
  const parts = pathname.split("/")
  if (parts[1] && set.get(parts[1])) parts[1] = to
  else parts.splice(1, 0, to)
  return parts.join("/")
}
