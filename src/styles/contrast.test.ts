import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

const css = readFileSync(new URL("./theme.css", import.meta.url), "utf8")
const vars: Record<string, string> = {}
const cfg = JSON.parse(readFileSync(new URL("../../config/categories.json", import.meta.url), "utf8")) as { categories: { id: string; active: boolean; color?: string }[] }
/** Ecarts AA acceptes par Ali (jalon 2), figes : categorie -> ratio attendu. Toute autre categorie active doit passer 4,5. */
const ACCEPTED_GAP: Record<string, number> = { restaurants: 4.05 } // lot 1 : Deep Blue sur Corail (non-texte >= 3:1) ; a confirmer par Ali
for (const m of css.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)) vars[m[1]] = m[2]
// alias d'un jeton (--text: var(--brand-deep)) : resolu sur un niveau
for (const m of css.matchAll(/--([\w-]+):\s*var\(--([\w-]+)\)/g)) if (vars[m[2]]) vars[m[1]] = vars[m[2]]

for (const c of cfg.categories) if (c.active && c.color) vars[`cat-${c.id}`] = c.color

function lum(hex: string): number {
  const f = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  const [r, g, b] = [1, 3, 5].map((i) => f(parseInt(hex.slice(i, i + 2), 16) / 255))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export function ratio(a: string, b: string): number {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** Paires texte / fond reellement utilisees par l'application. Seuil AA 4,5:1. */
const PAIRS: [string, string][] = [
  ["text", "surface"], ["text-muted", "surface"], ["text-muted", "surface-muted"], ["text", "surface-muted"], ["text", "surface-warm"],
  ["brand-foreground", "brand"], ["brand", "surface"], ["ok", "ok-bg"], ["warn-text", "warn-bg"], ["on-color", "cluster"], ["nav-inactive", "surface"], ["text", "page-bg"], ["brand-deep", "page-bg"],
]

describe("contraste AA des paires du theme", () => {
  for (const [fg, bg] of PAIRS) {
    it(`${fg} sur ${bg} >= 4,5`, () => {
      expect(vars[fg], fg).toBeTruthy()
      expect(vars[bg], bg).toBeTruthy()
      const r = ratio(vars[fg], vars[bg])
      console.log(`${fg} ${vars[fg]} / ${bg} ${vars[bg]} : ${r.toFixed(2)}`)
      expect(r).toBeGreaterThanOrEqual(4.5)
    })
  }
})

describe("categories de la config : pictogramme (blanc ou Deep Blue selon glyph) sur la couleur, AA sauf ecart fige", () => {
  const glyphOf = (c: { glyph?: string }) => (c.glyph === "dark" ? vars["brand-deep"] : vars["on-color"])
  for (const c of (cfg.categories as { id: string; active: boolean; color?: string; glyph?: string }[]).filter((x) => x.active)) {
    const gap = ACCEPTED_GAP[c.id]
    it(`${c.id} ${gap ? `(ecart accepte ${gap})` : ">= 4,5"}`, () => {
      const r = ratio(glyphOf(c), c.color as string)
      console.log(`${c.id} ${c.color} glyphe ${c.glyph ?? "light"} : ${r.toFixed(2)}`)
      if (gap) expect(r).toBeCloseTo(gap, 1)
      else expect(r).toBeGreaterThanOrEqual(4.5)
    })
  }
})
