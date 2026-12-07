import type { Place } from "../domain/types"

/** Port de lecture des lieux. L'adaptateur actuel lit un JSON local (jeu d'exemple). */
export interface PlaceRepository {
  all(): Promise<Place[]>
}

/** Port des favoris gardes sur le telephone, sans compte (AC-14). */
export interface FavoritesStore {
  read(): string[]
  write(ids: string[]): void
}
