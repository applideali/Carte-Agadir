import { describe, expect, it } from "vitest"
import { MAX_RECENTS, pushRecent, type Recent } from "./recentSearches"

const p = (id: string): Recent => ({ kind: "place", id, label: `Lieu ${id}` })

describe("Recherches recentes (T2 'Recents', go d'Ali du 7 dec) : stockees sur l'appareil, sans compte", () => {
  it("le choix le plus recent passe en tete, sans doublon", () => {
    expect(pushRecent([], p("a"))).toEqual([p("a")])
    expect(pushRecent([p("a"), p("b")], p("b"))).toEqual([p("b"), p("a")])
  })
  it("plafond : la plus ancienne sort de la liste", () => {
    let list: Recent[] = []
    for (const id of ["a", "b", "c", "d", "e", "f"]) list = pushRecent(list, p(id))
    expect(list).toHaveLength(MAX_RECENTS)
    expect(list[0].id).toBe("f")
    expect(list.some((r) => r.id === "a")).toBe(false)
  })
  it("un libelle vide n'est jamais garde", () => {
    expect(pushRecent([], { kind: "place", id: "x", label: "  " })).toEqual([])
  })
  it("categories et lieux cohabitent, dedup par kind+id", () => {
    const cat: Recent = { kind: "category", id: "plages", label: "Plages" }
    expect(pushRecent([{ kind: "place", id: "plages", label: "Plage" }], cat)).toHaveLength(2)
    expect(pushRecent([cat], cat)).toEqual([cat])
  })
})
