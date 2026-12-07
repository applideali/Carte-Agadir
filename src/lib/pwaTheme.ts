/** Couleurs PWA lues depuis la source du theme (src/styles/theme.css), jamais recopiees. */
import { readFileSync } from "node:fs"

function lireToken(nom: string): string {
  const css = readFileSync(new URL("../styles/theme.css", import.meta.url), "utf-8")
  const trouve = css.match(new RegExp(`${nom}:\\s*([^;]+);`))
  if (!trouve) throw new Error(`jeton de theme introuvable : ${nom}`)
  return trouve[1].trim()
}

export const PWA_THEME_COLOR = lireToken("--brand")
export const PWA_BACKGROUND_COLOR = lireToken("--surface")
