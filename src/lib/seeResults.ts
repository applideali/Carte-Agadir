import { selectForm } from "../domain/plural"
import type { Filters } from "../domain/types"
import type { MapLabels } from "./mapContract"

/**
 * Bouton de cadrage (AC-11 + PRD F2.5, "Voir N <categorie>") : quand un seul filtre categorie est actif
 * et que la categorie a un countLabel dans la config, le bouton la nomme ; sinon "lieux" generique.
 */
export function seeResultsText(labels: MapLabels, filters: Filters, n: number): string {
  const one = filters.categories.length === 1 ? labels.categories.find((c) => c.id === filters.categories[0]) : undefined
  if (one?.countLabel) {
    return selectForm(labels.seeCategoryResults.forms, labels.seeCategoryResults.locale, n)
      .replaceAll("{n}", String(n))
      .replaceAll("{cat}", one.countLabel)
  }
  return selectForm(labels.seeResults.forms, labels.seeResults.locale, n).replaceAll("{n}", String(n))
}
