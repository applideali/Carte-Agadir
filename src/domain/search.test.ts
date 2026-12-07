import { describe, expect, it } from "vitest"
import { jsonPlaceRepository } from "../adapters/jsonPlaces"
import { ACTIVE_CATEGORIES } from "../config/categories"
import { categoryLabel } from "./categories"
import { SEARCH_MAX_PLACES, SEARCH_MIN_CHARS, searchSuggestions, type SearchCategory } from "./search"
import { toSearchable } from "../lib/searchable"

/** PRD T2 : suggestions en 500 ms (statut Propose). Budget du test, pas une regle du domaine. */
const SEARCH_RESPONSE_MS = 500
import type { Place } from "./types"

const p = (id: string, latin: string, extra: Partial<Place> = {}): Place => ({ id, category: "plages", name: { latin }, lat: 30.4, lng: -9.6, photos: [], example: false, ...extra })
const cats: SearchCategory[] = [{ id: "plages", label: "Plages", count: 3 }, { id: "culture", label: "Culture", count: 2 }]
const nameOf = (pl: Place, l: string) => (l === "ar" && pl.name.ar) || pl.name.latin
const run = (places: Place[], query: string, lang = "fr", c = cats) => searchSuggestions({ places: places.map((x) => toSearchable(x, lang, nameOf)), categories: c, query, lang })

describe("AC-06 : recherche, suggestions pendant la saisie apres 3 caracteres", () => {
  const places = [p("a", "Plage d'Agadir"), p("b", "Hôtel Atlantique", { category: "hebergement" }), p("c", "Kasbah Agadir Oufella", { category: "culture" })]
  it("le seuil est de 3 caracteres (PRD T2)", () => expect(SEARCH_MIN_CHARS).toBe(3))
  it("moins de 3 caracteres : aucune suggestion", () => {
    expect(run(places, "")).toEqual([])
    expect(run(places, "pl")).toEqual([])
    expect(run(places, "  p ")).toEqual([])
  })
  it("3 caracteres : trouve un lieu par son nom", () => expect(run(places, "kas").map((s) => s.id)).toEqual(["c"]))
  it("insensible aux accents et a la casse", () => expect(run(places, "HOTEL").map((s) => s.id)).toEqual(["b"]))
  it("l'apostrophe et les espaces en trop ne gênent pas", () => expect(run(places, "  plage d agadir ").map((s) => s.id)).toContain("a"))
  it("chaque suggestion dit son type : lieu, categorie, adresse", () => {
    const r = run([...places, p("d", "Autre", { address: { fr: "Boulevard du 20 Août" } })], "plag")
    expect(r.map((s) => s.kind)).toEqual(["place", "category"])
    expect(run([p("d", "Autre", { address: { fr: "Boulevard du 20 Août" } })], "boulevard").map((s) => s.kind)).toEqual(["address"])
  })
  it("une categorie propose son nombre de lieux", () => expect(run(places, "plag").find((s) => s.kind === "category")).toMatchObject({ id: "plages", count: 3 }))
  it("un lieu deja trouve par son nom n'apparait pas une seconde fois par son adresse", () => {
    const r = run([p("d", "Plage Sud", { address: { fr: "Rue de la Plage" } })], "plage")
    expect(r.filter((s) => s.id === "d")).toHaveLength(1)
  })
  it("ordre : lieux (debut de nom d'abord), puis categories, puis adresses", () => {
    const r = run([p("1", "Grande Plage"), p("2", "Plage Nord"), p("3", "X", { address: { fr: "Avenue de la plage" } })], "plage")
    expect(r.map((s) => s.kind + ":" + s.id)).toEqual(["place:2", "place:1", "category:plages", "address:3"])
  })
  it("nom local de la langue de la page : arabe trouve par son nom arabe et par son nom latin", () => {
    const pl = [p("a", "Plage d'Agadir", { name: { latin: "Plage d'Agadir", ar: "شاطئ أكادير" } })]
    expect(run(pl, "شاطئ", "ar").map((s) => s.id)).toEqual(["a"])
    expect(run(pl, "plage", "ar").filter((s) => s.kind === "place").map((s) => s.id)).toEqual(["a"])
    expect(run(pl, "شاطئ", "ar")[0].label).toBe("شاطئ أكادير")
  })
  it("AC-06 : la recherche arabe sans hamza trouve le nom avec hamza", () => {
    const pl = [p("a", "Agadir", { name: { latin: "Agadir", ar: "أكادير" } })]
    expect(run(pl, "اكادير", "ar").map((x) => x.id)).toEqual(["a"])
  })
  it("aucun resultat : liste vide (l'ecran dit Aucun lieu ne correspond)", () => expect(run(places, "zzzz")).toEqual([]))
  it("au plus 6 lieux", () => {
    const many = Array.from({ length: 12 }, (_, i) => p(`m${i}`, `Plage ${i}`))
    expect(run(many, "plage").filter((s) => s.kind === "place")).toHaveLength(SEARCH_MAX_PLACES)
  })
})

describe("AC-06 : integration avec les donnees reelles (adaptateur fichier) et delai de 500 ms", () => {
  it("trouve des lieux reels, chaque id existe, en moins de 500 ms", async () => {
    const all = await jsonPlaceRepository.all()
    const cs = ACTIVE_CATEGORIES.map((d) => ({ id: d.id, label: categoryLabel(d, "full", "fr"), count: all.filter((x) => x.category === d.id).length }))
    const t0 = performance.now()
    const r = searchSuggestions({ places: all.map((x) => toSearchable(x, "fr", nameOf)), categories: cs, query: "jardin", lang: "fr" })
    const dt = performance.now() - t0
    expect(r.some((s) => s.kind === "place")).toBe(true)
    for (const s of r) if (s.kind !== "category") expect(all.some((x) => x.id === s.id)).toBe(true)
    expect(dt).toBeLessThan(SEARCH_RESPONSE_MS)
  })
})
