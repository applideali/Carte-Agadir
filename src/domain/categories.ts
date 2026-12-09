import type { Lang, Localized } from "./types"

/** Une categorie est une donnee (config/categories.json), jamais une constante du code. */
export interface CategoryDef {
  id: string
  order: number
  active: boolean
  /** libelles de la colonne "categorie" des fichiers sources, reconnus par l'adaptateur */
  sourceLabels: string[]
  short: Localized
  full: Localized
  color?: string
  /** couleur du pictogramme sur la couleur de categorie : "dark" (Deep Blue) pour les teintes claires, "light" (blanc, defaut) sinon */
  glyph?: "light" | "dark"
  icon?: string
  /** nom pluriel pour "Voir N <categorie>" (F2.5/T2) ; absent = libelle "lieux" generique */
  countLabel?: Localized
  /** champs de fiche propres a la categorie (F3.12) : identifiants du registre src/lib/ficheFields.ts */
  ficheFields?: string[]
}

export class CategoryConfigError extends Error {}

const ID = /^[a-z][a-z0-9-]*$/
const HEX = /^#[0-9a-fA-F]{6}$/

/** Valide la config. Une categorie active exige un libelle dans les langues obligatoires (celles sans repli ; les autres retombent sur leur repli), une couleur et une icone connue. */
export function parseCategories(raw: unknown, opts: { langs: readonly Lang[]; icons: readonly string[] }): CategoryDef[] {
  const list = (raw as { categories?: unknown })?.categories
  if (!Array.isArray(list)) throw new CategoryConfigError("config des categories : liste \"categories\" manquante")
  const seen = new Set<string>()
  const out = list.map((c: Partial<CategoryDef>, i): CategoryDef => {
    const where = `config des categories, entree ${i + 1}${c?.id ? ` (${c.id})` : ""}`
    if (!c?.id || !ID.test(c.id)) throw new CategoryConfigError(`${where} : identifiant invalide (minuscules, chiffres, tirets)`)
    if (seen.has(c.id)) throw new CategoryConfigError(`${where} : identifiant en double`)
    seen.add(c.id)
    if (!Number.isFinite(c.order)) throw new CategoryConfigError(`${where} : ordre manquant`)
    if (typeof c.active !== "boolean") throw new CategoryConfigError(`${where} : "active" doit etre true ou false`)
    if (c.active) {
      for (const kind of ["short", "full"] as const) for (const l of opts.langs) if (!c[kind]?.[l]?.trim()) throw new CategoryConfigError(`${where} : libelle ${kind} manquant en ${l}`)
      if (!c.color || !HEX.test(c.color)) throw new CategoryConfigError(`${where} : couleur invalide (attendu #rrggbb)`)
      if (c.glyph !== undefined && c.glyph !== "light" && c.glyph !== "dark") throw new CategoryConfigError(`${where} : glyph invalide (light ou dark)`)
      if (!c.icon || !opts.icons.includes(c.icon)) throw new CategoryConfigError(`${where} : icone inconnue "${c.icon ?? ""}" (connues : ${opts.icons.join(", ")})`)
    }
    return { id: c.id, order: c.order as number, active: c.active, sourceLabels: c.sourceLabels ?? [], short: c.short ?? {}, full: c.full ?? {}, ...(c.color ? { color: c.color } : {}), ...(c.glyph ? { glyph: c.glyph } : {}), ...(c.icon ? { icon: c.icon } : {}), ...(c.countLabel ? { countLabel: c.countLabel } : {}), ...(c.ficheFields ? { ficheFields: c.ficheFields } : {}) }
  })
  return out.sort((a, b) => a.order - b.order)
}

export function activeCategories(defs: CategoryDef[]): CategoryDef[] {
  return defs.filter((d) => d.active).sort((a, b) => a.order - b.order)
}

/** Identifiant de categorie pour un identifiant ou un libelle source ; null si inconnu. */
export function resolveCategoryId(defs: CategoryDef[], value: string | undefined): string | null {
  const v = value?.trim()
  if (!v) return null
  return defs.find((d) => d.id === v || d.sourceLabels.includes(v))?.id ?? null
}

export function categoryLabel(def: CategoryDef, kind: "short" | "full" | "countLabel", lang: Lang): string {
  return def[kind]?.[lang] ?? def[kind]?.fr ?? def.id
}

