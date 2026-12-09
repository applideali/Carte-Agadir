import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { ratio } from "../lib/contrast"

/**
 * Lot 1 - Direction UI du 9 dec 2026 (Ali) : palette officielle de la PWA.
 * Decisions D1-D7 du 9 dec : etoile doree conservee, Nature turquoise, Pratique atlantique,
 * Activites violet pret (inactive), Explorer atlantique, icone Maps bleu Google,
 * Shopping non integre (Deep Blue reserve), inactif #5C7A87, clusters Atlantic Blue.
 * Fond de carte hors perimetre (decision du 9 dec) : --map-sea et --map-land inchanges.
 */

const css = readFileSync(new URL("./theme.css", import.meta.url), "utf8")
const vars: Record<string, string> = {}
for (const m of css.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)) vars[m[1]] = m[2].toLowerCase()

const cfg = JSON.parse(readFileSync(new URL("../../config/categories.json", import.meta.url), "utf8")) as {
  categories: { id: string; active: boolean; color?: string; onColor?: string }[]
}
const cat = (id: string) => cfg.categories.find((c) => c.id === id)

/** Palette officielle, section 1 des guidelines du 9 dec. */
const PALETTE: Record<string, string> = {
  brand: "#087f8c", // Atlantic Teal (Atlantic Modern, amendement du 9 dec apres-midi)
  "deep-blue": "#122b3a", // Deep Navy : textes, titres, clusters
  bg: "#f3f6f7", // Mist
  "nav-inactive": "#647985", // 4,55:1 sur blanc
}

describe("lot 1 : palette officielle du 9 dec presente dans theme.css", () => {
  for (const [token, hex] of Object.entries(PALETTE)) {
    it(`--${token} = ${hex}`, () => {
      expect(vars[token], `--${token} manquant`).toBe(hex)
    })
  }
  it("couleurs re-routees selon les decisions D1, D4, D5 et clusters", () => {
    expect(vars["favori"], "D1 remplacee : etoile ambre").toBe("#c58a13")
    expect(vars["explorer-blue"], "boussole Explorer alignee Atlantic Teal").toBe("#087f8c")
    expect(vars["gmaps-blue"], "D5 : bleu Google conserve").toBe("#4285f4")
    expect(vars["cluster"], "clusters : Deep Navy").toBe("#122b3a")
  })
  it("fond de carte non touche (decision du 9 dec)", () => {
    expect(vars["map-sea"]).toBe("#a8d0dc")
    expect(vars["map-land"]).toBe("#e0dcc8")
  })
})

/** Couleurs de categories tranchees le 9 dec (D2, D3, section 3 des guidelines). */
const CAT_COLORS: Record<string, string> = {
  nature: "#15965b",
  plages: "#079bc4",
  restaurants: "#e65d42",
  culture: "#c58a13", // Patrimoine (ambre)
  activites: "#8054c7", // D3 maintenue : preparee, inactive
  pratique: "#3569d4",
  hebergement: "#b34b89",
}

describe("lot 1 : couleurs de categories selon les decisions du 9 dec", () => {
  for (const [id, hex] of Object.entries(CAT_COLORS)) {
    it(`${id} = ${hex}`, () => {
      expect(cat(id)?.color?.toLowerCase(), `${id} absent ou sans couleur`).toBe(hex)
    })
  }
  it("activites est prete mais inactive (contenu client a venir), sante reste inactive", () => {
    expect(cat("activites")?.active).toBe(false)
    expect(cat("sante")?.active).toBe(false)
  })
  it("shopping n'existe pas (D6 : non integre, Deep Blue reserve)", () => {
    expect(cat("shopping")).toBeUndefined()
  })
  it("7 couleurs de categories distinctes", () => {
    const cols = Object.keys(CAT_COLORS).map((id) => cat(id)?.color?.toLowerCase())
    expect(new Set(cols).size).toBe(7)
  })
  it("chaque categorie coloree declare la couleur de son pictogramme (onColor)", () => {
    for (const c of cfg.categories) if (c.color) expect(c.onColor, `${c.id} sans onColor`).toMatch(/^#[0-9a-fA-F]{6}$/)
  })
})

describe("lot 1 : pictogrammes lisibles sur leur pastille (U-22, 3:1)", () => {
  for (const c of cfg.categories.filter((x) => x.color)) {
    it(`${c.id} : pictogramme ${"onColor"} sur fond >= 3:1`, () => {
      const r = ratio(c.onColor as string, c.color as string)
      // Patrimoine (culture) : 2,99:1, applique tel quel sur ordre d'Ali (amendement du 9 dec), exception datee en attente de tranchage
      expect(r).toBeGreaterThanOrEqual(c.id === "culture" ? 2.99 : 3)
    })
  }
  it("chiffres blancs sur cluster Deep Navy >= 4,5", () => {
    expect(ratio(vars["on-color"], vars["cluster"])).toBeGreaterThanOrEqual(4.5)
  })
  it("icone inactive de la navigation >= 3:1 sur fond blanc", () => {
    expect(ratio(vars["nav-inactive"], "#ffffff")).toBeGreaterThanOrEqual(3)
  })
})

/** Encres des pictogrammes sur disque teinte 16 % (maquettes boutons validees par Ali, 9 dec). */
describe("encres de pictogrammes des pastilles", () => {
  const INK: Record<string, string> = { nature: "#0e6b3f", plages: "#06708f", restaurants: "#c24a33", culture: "#8a620c", pratique: "#2a4fa8", hebergement: "#8f3a6d" }
  for (const [id, hex] of Object.entries(INK)) it(`${id} ink = ${hex}`, () => expect((cat(id) as { ink?: string })?.ink?.toLowerCase()).toBe(hex))
})
