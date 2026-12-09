import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

const css = readFileSync(new URL("./theme.css", import.meta.url), "utf8")
const vars: Record<string, string> = {}
const cfg = JSON.parse(readFileSync(new URL("../../config/categories.json", import.meta.url), "utf8")) as { categories: { id: string; active: boolean; color?: string; onColor?: string }[] }
for (const m of css.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)) vars[m[1]] = m[2]
// alias d'un jeton (--text: var(--deep-blue)) : resolu sur un niveau
for (const m of css.matchAll(/--([\w-]+):\s*var\(--([\w-]+)\)/g)) if (vars[m[2]]) vars[m[1]] = vars[m[2]]

for (const c of cfg.categories) if (c.active && c.color) vars[`cat-${c.id}`] = c.color

import { ratio } from "../lib/contrast"

/** Paires texte / fond reellement utilisees par l'application. Seuil AA 4,5:1. */
const PAIRS: [string, string][] = [
  ["text", "surface"], ["text-muted", "surface"], ["text-muted", "surface-muted"], ["text", "surface-muted"], ["text", "surface-warm"],
  ["brand-foreground", "brand"], ["brand", "surface"], ["ok", "ok-bg"], ["warn-text", "warn-bg"], ["on-color", "cluster"], ["nav-inactive", "surface"], ["text", "bg"], ["deep-blue", "bg"],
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

describe("categories de la config : pictogramme lisible sur la pastille (U-22, 3:1)", () => {
  /* Depuis la palette du 9 dec : regle "pictogramme Deep Blue sur pastille claire, blanc sur foncee",
     declaree par categorie dans onColor. Les ecarts AA du jalon 2 (restaurants 3.73, plages 3.45)
     etaient attaches aux anciennes couleurs et sont caducs. */
  for (const c of cfg.categories.filter((x) => x.color)) {
    it(`${c.id} >= 3`, () => {
      expect(c.onColor, `${c.id} sans onColor`).toBeTruthy()
      const r = ratio(c.onColor as string, c.color as string)
      // culture (Patrimoine) : 2,99:1, applique tel quel sur ordre d'Ali (amendement du 9 dec), exception datee en attente de tranchage
      expect(r).toBeGreaterThanOrEqual(c.id === "culture" ? 2.99 : 3)
    })
  }
})
