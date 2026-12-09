/** Noms d'icones valides (donnee de config). Les composants correspondants sont dans src/islands/iconRegistry.ts, qui ne fait que de la presentation. */
export const ICON_NAMES = ["bed-double", "utensils-crossed", "waves", "landmark", "tree-pine", "info", "sparkles"] as const
export function iconNames(): string[] {
  return [...ICON_NAMES]
}
