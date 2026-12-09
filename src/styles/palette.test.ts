import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

/** Lot 1 (jetons) : palette officielle d'Ali (guidelines du 9 dec 04:39 UTC) et decisions D1 a D7 (04:43 UTC). */
const css = readFileSync(new URL("./theme.css", import.meta.url), "utf8")
const tok = (n: string): string => css.match(new RegExp(`--${n}:\\s*([^;]+);`))?.[1].trim().toLowerCase() ?? ""
const cfg = JSON.parse(readFileSync(new URL("../../config/categories.json", import.meta.url), "utf8")) as { categories: { id: string; color?: string; glyph?: string }[] }
const color = (id: string) => cfg.categories.find((c) => c.id === id)?.color?.toLowerCase()

describe("palette officielle (jetons de theme.css)", () => {
  it("couleur principale = Atlantic Blue", () => expect(tok("brand")).toBe("#087f9c"))
  it("Deep Blue = jeton de texte et de pictogramme sombre", () => { expect(tok("brand-deep")).toBe("#123f55"); expect(tok("text")).toBe("var(--brand-deep)") })
  it("fond de page #F5F8F8, surface blanche", () => { expect(tok("page-bg")).toBe("#f5f8f8"); expect(tok("surface")).toBe("#ffffff") })
  it("D1 favori garde le dore", () => expect(tok("favori")).toBe("#c28a00"))
  it("D4 Explorer = Atlantic Blue", () => expect(tok("explorer-blue")).toBe("var(--brand)"))
  it("D5 Google Maps garde le bleu Google", () => expect(tok("gmaps-blue")).toBe("#4285f4"))
  it("D7 navigation inactive #5C7A87", () => expect(tok("nav-inactive")).toBe("#5c7a87"))
  it("clusters = Atlantic Blue (chiffres et contour blancs)", () => { expect(tok("cluster")).toBe("var(--brand)"); expect(tok("on-color")).toBe("#ffffff") })
  it("fond de carte non touche : mer et terre inchangees", () => { expect(tok("map-sea")).toBe("#a8d0dc"); expect(tok("map-land")).toBe("#e0dcc8") })
})

describe("couleurs de categories (config)", () => {
  it("hebergement Atlantic, restaurants Corail, plages Turquoise, culture Jaune, nature Turquoise (D2), pratique Atlantic (D2)", () => {
    expect(color("hebergement")).toBe("#087f9c")
    expect(color("restaurants")).toBe("#f47745")
    expect(color("plages")).toBe("#20b8a8")
    expect(color("culture")).toBe("#ffca28")
    expect(color("nature")).toBe("#20b8a8")
    expect(color("pratique")).toBe("#087f9c")
  })
  it("pictogramme sombre sur les couleurs claires (corail, turquoise, jaune), clair ailleurs", () => {
    for (const id of ["restaurants", "plages", "culture", "nature"]) expect(cfg.categories.find((c) => c.id === id)?.glyph, id).toBe("dark")
    for (const id of ["hebergement", "pratique"]) expect(cfg.categories.find((c) => c.id === id)?.glyph ?? "light", id).toBe("light")
  })
})
