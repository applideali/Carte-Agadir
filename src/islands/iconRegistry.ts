import { BedDouble, Info, Landmark, TreePine, UtensilsCrossed, Waves, type LucideIcon } from "lucide-react"

/** Registre des pictogrammes (lucide, PROVISOIRES) par nom. Etendre : registerIcon("nom", Composant). */
const icons: Record<string, LucideIcon> = {
  "bed-double": BedDouble,
  "utensils-crossed": UtensilsCrossed,
  waves: Waves,
  landmark: Landmark,
  "tree-pine": TreePine,
  info: Info,
}

export function registerIcon(name: string, icon: LucideIcon): void {
  icons[name] = icon
}
export function iconNames(): string[] {
  return Object.keys(icons)
}
export function iconComponent(name: string): LucideIcon {
  const i = icons[name]
  if (!i) throw new Error(`icone inconnue "${name}"`)
  return i
}
