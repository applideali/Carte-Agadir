import type { Lang } from "../domain/types"
import { serviceDef } from "../config/services"
import { t, type MessageKey } from "../i18n"

/** Presentation : identifiant de service -> libelle dans la langue (config/services.json + messages i18n). Un identifiant inconnu est une erreur de donnees, refusee a la lecture (adapters/sanity/parse). */
export function serviceLabel(id: string, lang: Lang): string {
  const def = serviceDef(id)
  if (!def) throw new Error(`service inconnu "${id}" : l'ajouter dans config/services.json`)
  return t(lang, def.messageKey as MessageKey)
}

export function serviceLabels(ids: readonly string[], lang: Lang): string[] {
  return ids.map((id) => serviceLabel(id, lang))
}
