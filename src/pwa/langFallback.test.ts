import { describe, expect, it } from "vitest"
import { langHomePath } from "./langFallback"

describe("langFallback (repli de navigation sur la page de langue)", () => {
  it("ramene toute page d'une langue a la page d'accueil de cette langue", () => {
    expect(langHomePath("/fr/lieu/osm-10/")).toBe("/fr/")
    expect(langHomePath("/ar/")).toBe("/ar/")
    expect(langHomePath("/de/explorer/")).toBe("/de/")
  })
  it("renvoie null hors des routes de langue", () => {
    expect(langHomePath("/q/agadir")).toBeNull()
    expect(langHomePath("/")).toBeNull()
    expect(langHomePath("/agadir.pmtiles")).toBeNull()
    expect(langHomePath("/_astro/index.js")).toBeNull()
  })
})
