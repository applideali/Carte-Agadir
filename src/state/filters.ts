/**
 * Filtres actifs (PRD T4 filtres, T3 liste, T6 carte coloree).
 * Represente : les categories selectionnees (vide = toutes). La recherche texte n'est pas branchee.
 * Lisent : les pastilles, les marqueurs et la liste de la carte.
 * Ecrivent : l'utilisateur, en touchant une pastille.
 * Global car : plusieurs parties de l'ecran en dependent. Non memorise entre deux visites (le PRD ne le demande pas).
 */
import { atom } from "nanostores"
import { emptyFilters, toggleCategory } from "../domain/filters"
import type { Filters } from "../domain/types"

export const $filters = atom<Filters>(emptyFilters())

export function toggleCategoryFilter(id: string): void {
  $filters.set(toggleCategory($filters.get(), id))
}

export function clearFilters(): void {
  $filters.set(emptyFilters())
}
