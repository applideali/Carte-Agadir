/**
 * F3.12 / AC-32 : les champs de fiche propres a une categorie (etoiles, prix dès, capacite, services...).
 * Ouvert-ferme : ajouter un type de champ = ajouter un formateur dans le registre ; ajouter une categorie
 * = lui lister les identifiants dans config/categories.json (ficheFields). Jamais un if par categorie.
 */
import type { CategoryDef } from "../domain/categories"
import type { Lang, Place } from "../domain/types"
import { pick } from "../domain/text"
import { t, type MessageKey } from "../i18n"
import { serviceLabels } from "./serviceLabels"

/** Nombre de services affiches avant "+ X autres" (arbitrage Ali du 7 dec 2026, delegue : "faites ce qui est le mieux"). */
export const SERVICES_MAX = 5

export interface FicheField {
  field: string
  label: string
  text: string
}

type Formatter = (place: Place, lang: Lang) => string | null

const FORMATTERS: Record<string, { labelKey: MessageKey; format: Formatter }> = {
  stars: {
    labelKey: "fieldStars" as MessageKey,
    format: (p) => (p.stars ? "★".repeat(p.stars) : null),
  },
  priceFrom: {
    labelKey: "fieldPriceFrom" as MessageKey,
    format: (p, lang) => {
      if (!p.priceFrom) return null
      const price = new Intl.NumberFormat(lang, { style: "currency", currency: p.priceFrom.currency, maximumFractionDigits: 0 }).format(p.priceFrom.amount)
      const text = t(lang, "fromPrice" as MessageKey, { price })
      return p.priceFrom.indicative ? `${text} (${t(lang, "indicative" as MessageKey)})` : text
    },
  },
  capacity: {
    labelKey: "fieldCapacity" as MessageKey,
    format: (p, lang) => pick(p.capacity, lang),
  },
  services: {
    labelKey: "fieldServices" as MessageKey,
    // Arbitrage d'Ali du 7 dec 2026 (delegue : "faites ce qui est le mieux") : 5 premiers services + "+ X autres".
    format: (p, lang) => {
      if (!p.services?.length) return null
      const labels = serviceLabels(p.services, lang)
      const shown = labels.slice(0, SERVICES_MAX)
      if (labels.length > SERVICES_MAX) shown.push(t(lang, "moreOthers" as MessageKey, { n: labels.length - SERVICES_MAX }))
      return shown.join(" · ")
    },
  },
}

/** Lignes a afficher sur la fiche, dans l'ordre de la config. AC-09 : un champ sans donnee n'est pas affiche. */
export function ficheCategoryFields(place: Place, lang: Lang, langs: readonly Lang[], def: CategoryDef): FicheField[] {
  const out: FicheField[] = []
  for (const field of def.ficheFields ?? []) {
    const entry = FORMATTERS[field]
    if (!entry) throw new Error(`ficheFields : champ inconnu "${field}" pour la categorie "${def.id}" (registre src/lib/ficheFields.ts)`)
    const text = entry.format(place, lang)
    if (text) out.push({ field, label: t(lang, entry.labelKey), text })
  }
  return out
}
