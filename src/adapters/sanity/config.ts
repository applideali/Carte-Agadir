import raw from "../../../config/sanity.json"

/** Projet "Carte Agadir" (organisation personnelle d'Ali), dataset public. Lecture publique, aucun jeton ici.
    Source unique de l'identifiant projet : config/sanity.json (lu aussi par le Studio et les scripts). */
export interface SanityConfig { projectId: string; dataset: string; apiVersion: string }
export const SANITY_CONFIG: SanityConfig = raw
