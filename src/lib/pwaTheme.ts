/** Couleurs PWA lues depuis la source du theme (src/styles/theme.css), jamais recopiees.
 *  Partie pure : utilisable au build (Base.astro, via ?raw) et dans astro.config (voir pwaThemeNode.ts). */
export function readThemeToken(css: string, nom: string): string {
  const trouve = css.match(new RegExp(`${nom}:\\s*([^;]+);`))
  if (!trouve) throw new Error(`jeton de theme introuvable : ${nom}`)
  return trouve[1].trim()
}
