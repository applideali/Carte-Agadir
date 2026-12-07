import type { Lang, Place } from "../domain/types"
import type { Searchable } from "../domain/search"

/** Conversion Place -> forme cherchable (adaptation d'entree : vit dans lib, pas dans le domaine). */
export function toSearchable(p: Place, lang: Lang, nameOf: (p: Place, lang: Lang) => string): Searchable {
  const address = p.address?.[lang] ?? p.address?.fr
  return { id: p.id, category: p.category, label: nameOf(p, lang), names: Object.values(p.name).filter((x): x is string => !!x), ...(address ? { address } : {}) }
}
