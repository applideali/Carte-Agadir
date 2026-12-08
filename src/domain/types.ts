/** Code de langue : une donnee (config/languages.json). */
export type Lang = string

/** Identifiant de categorie : une donnee (config/categories.json), pas une liste du code. */
export type Category = string

export type Localized = Partial<Record<string, string>>

export interface Photo {
  url: string | null
  /** AC-23 : credit sur chaque photo. null = "Credit : a renseigner". */
  credit: string | null
}

export interface Place {
  id: string
  category: Category
  /** nom_ar si present, sinon nom latin. Jamais traduit a la main. */
  name: { latin: string; [field: string]: string | undefined }
  /** ligne secondaire (ex. "Centre") */
  area?: Localized
  lat: number
  lng: number
  /** libre acces, statut affiche en tete de fiche (AC-08) */
  status?: { kind: "open" | "closed" | "unknown"; note?: Localized }
  stars?: number
  priceFrom?: { amount: number; currency: "EUR" | "MAD"; indicative: true }
  hours?: Localized
  price?: Localized
  visitDuration?: Localized
  accessibility?: Localized
  howToGet?: Localized
  description?: Localized
  tags?: Localized[]
  services?: string[]
  capacity?: Localized
  cuisine?: Localized
  address?: Localized
  phone?: string
  website?: string
  photos: Photo[]
  /** champ optionnel : affiche seulement s'il est present, sinon rien. */
  model3d?: { url: string; credit?: string }
  /** date ISO de derniere verification (AC-10) */
  verifiedAt?: string
  /** true : donnee d'exemple du jeu de test. Affiche "(exemple)". */
  example: boolean
}

export interface Filters {
  categories: Category[]
  query: string
}
