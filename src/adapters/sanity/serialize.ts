import type { CategoryDef } from "../../domain/categories"
import { resolveCategoryId } from "../../domain/categories"
import { CATEGORY_DEFS } from "../../config/categories"
import { LANGUAGES } from "../../config/languages"
import type { LanguageSet } from "../../domain/languages"
import type { Row } from "../jsonPlaces"
import type { SanityDoc } from "./doc"
// Implementation unique du mapping ligne -> document : scripts/lib/placeDocs.mjs (plain JS,
// partage avec les scripts d'import qui tournent sous node sans bundler).
import { osmRowsToDocs } from "../../../scripts/lib/placeDocs.mjs"

/** Serialise les lignes du fichier de lieux en documents Sanity (import du jeu de depart). Cote ecriture : utilise par les scripts d'import, pas par le site. */
export function rowsToDocs(rows: Row[], defs: CategoryDef[] = CATEGORY_DEFS, langs: LanguageSet = LANGUAGES): SanityDoc[] {
  const resolve = (label: string | undefined) => (label ? resolveCategoryId(defs, label) : null)
  const nameFields = langs.active.map((l) => l.nameField).filter((f): f is string => Boolean(f))
  return osmRowsToDocs(rows, resolve, nameFields)
}
