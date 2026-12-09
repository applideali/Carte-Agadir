import { activeCategories, type CategoryDef } from "../domain/categories"

/** Variables CSS --cat-<id> (couleur) et --cat-<id>-fg (couleur du pictogramme) injectees dans le theme depuis la config (ids et couleurs valides par construction). Presentation : vit dans lib, pas dans le domaine. */
export function categoryCssVars(defs: CategoryDef[]): string {
  return `:root{${activeCategories(defs).map((d) => `--cat-${d.id}:${d.color};--cat-${d.id}-fg:${d.glyph === "dark" ? "var(--brand-deep)" : "var(--on-color)"};`).join("")}}`
}
