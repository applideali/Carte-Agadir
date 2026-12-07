import { describe, expect, it } from "vitest"
import { seeResultsText } from "./seeResults"
import type { MapLabels } from "./mapContract"
import type { Filters } from "../domain/types"

const labels = {
  seeResults: { forms: { one: "Voir {n} lieu", other: "Voir {n} lieux" }, locale: "fr" },
  seeCategoryResults: { forms: { one: "Voir {n} {cat}", other: "Voir {n} {cat}" }, locale: "fr" },
  categories: [
    { id: "plages", icon: "beach", short: "Plages", full: "Plages", countLabel: "plages" },
    { id: "restaurants", icon: "food", short: "Restos", full: "Restaurants", countLabel: "restaurants" },
    { id: "sante", icon: "health", short: "Santé", full: "Santé" }, // countLabel absent : categorie desactivee
  ],
} as unknown as MapLabels

const f = (categories: string[], query = ""): Filters => ({ categories, query })

describe("Voir N <categorie> : le bouton nomme la categorie quand un seul filtre est actif (PRD 'Voir 9 plages')", () => {
  it("un seul filtre categorie : libelle de la categorie, pluriel inclus", () => {
    expect(seeResultsText(labels, f(["plages"]), 9)).toBe("Voir 9 plages")
    expect(seeResultsText(labels, f(["restaurants"]), 1)).toBe("Voir 1 restaurants")
  })
  it("zero ou plusieurs filtres : libelle generique 'lieux' avec pluriel", () => {
    expect(seeResultsText(labels, f(["plages", "restaurants"]), 12)).toBe("Voir 12 lieux")
    expect(seeResultsText(labels, f([]), 1)).toBe("Voir 1 lieu")
  })
  it("categorie sans countLabel (config) : repli generique, jamais de mot invente", () => {
    expect(seeResultsText(labels, f(["sante"]), 3)).toBe("Voir 3 lieux")
  })
})
