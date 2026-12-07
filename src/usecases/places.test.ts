import { describe, expect, it } from "vitest"
import { parseRows } from "../adapters/jsonPlaces"
import raw from "../../data/lieux_agadir.json"
import { emptyFilters, toggleCategory } from "../domain/filters"
import type { Place } from "../domain/types"
import type { FavoritesStore, PlaceRepository } from "./ports"
import { CATEGORY_DEFS } from "../config/categories"
import { LANGUAGES } from "../config/languages"
import { countByCategory, favoritePlaces, getFiche, listPlaces, toggleFavorite } from "./places"
import { directionsLinks } from "./directions"
import { countMatching, focusTarget, inBounds, visibleRows } from "../domain/mapView"

const full: Place = { id: "full", category: "plages", name: { latin: "Plage test" }, lat: 30.4155, lng: -9.615, photos: [], example: true, status: { kind: "open", note: { fr: "accès libre" } }, hours: { fr: "Ouvert" }, price: { fr: "Gratuit" }, verifiedAt: "2026-12-02" }
const repo: PlaceRepository = { all: async () => [...parseRows(raw), full] }
const mem = (): FavoritesStore => { let v: string[] = []; return { read: () => v, write: (x) => { v = x } } }
const now = new Date("2026-12-06T00:00:00Z")

describe("adaptateur JSON (fichier de Salma)", () => {
  it("20 lieux OSM, tous marques exemple (decision d'Ali), categories PRD", () => {
    const all = parseRows(raw)
    expect(all).toHaveLength(20)
    expect(all.every((p) => p.example)).toBe(true)
  })
  it("nom_ar pour 5 lieux, latin pour tous", () => {
    const all = parseRows(raw)
    expect(all.filter((p) => p.name.ar).length).toBe(5)
    expect(all.every((p) => p.name.latin)).toBe(true)
  })
  it("rejette une ligne invalide", () => {
    expect(() => parseRows({ rows: [{ id: "1", nom: "x", categorie: "zzz", lat: "1", lon: "1" }] })).toThrow()
    expect(() => parseRows({ rows: [{ id: "1", nom: "x", categorie: "Pratique", lat: "abc", lon: "1" }] })).toThrow()
  })
  it("comptage par categorie", async () => {
    const c = await countByCategory({ all: async () => parseRows(raw) }, CATEGORY_DEFS)
    expect(c).toEqual({ hebergement: 3, restaurants: 5, plages: 3, culture: 5, nature: 4, pratique: 0 })
  })
})

describe("cas d'usage", () => {
  it("liste filtree par categorie", async () => {
    const rows = await listPlaces(repo, toggleCategory(emptyFilters(), "culture"), "fr", LANGUAGES)
    expect(rows).toHaveLength(5)
  })
  it("tri par distance", async () => {
    const rows = await listPlaces(repo, emptyFilters(), "fr", LANGUAGES, { lat: 30.4155, lng: -9.615 })
    expect(rows[0].place.id).toBe("full")
  })
  it("fiche complete : badge verifie, sections", async () => {
    const f = await getFiche(repo, "full", "fr", now, LANGUAGES)
    expect(f?.verifiedAt).toBe("2026-12-02")
    expect(f?.sections.map((s) => s.key)).toEqual(["hours", "price"])
  })
  it("fiche : le modele 3D du lieu survit dans le view model", async () => {
    const repo3d: PlaceRepository = { all: async () => [{ ...full, id: "m3d", model3d: { url: "/m.glb", credit: "B" } }] }
    const f = await getFiche(repo3d, "m3d", "fr", now, LANGUAGES)
    expect(f?.model3d).toEqual({ url: "/m.glb", credit: "B" })
    const sans = await getFiche(repo, "full", "fr", now, LANGUAGES)
    expect(sans?.model3d).toBeUndefined()
  })
  it("fiche d'un lieu OSM : horaires non communiques seulement, pas de photo", async () => {
    const f = await getFiche(repo, "osm-1", "fr", now, LANGUAGES)
    expect(f?.sections).toEqual([{ key: "hours", text: null }])
    expect(f?.hasPhoto).toBe(false)
    expect(f?.statusKind).toBe("unknown")
    expect(await getFiche(repo, "nope", "fr", now, LANGUAGES)).toBeNull()
  })
  it("nom arabe seulement si nom_ar", async () => {
    const ar = await getFiche(repo, "osm-5", "ar", now, LANGUAGES)
    expect(ar?.name).toBe("كافيه ديل مار")
    const latin = await getFiche(repo, "osm-1", "ar", now, LANGUAGES)
    expect(latin?.name).toBe("The View Agadir")
  })
  it("favoris", async () => {
    const s = mem()
    expect(toggleFavorite(s, "osm-10")).toEqual(["osm-10"])
    expect((await favoritePlaces(repo, s, "fr", LANGUAGES)).map((r) => r.place.id)).toEqual(["osm-10"])
    expect(toggleFavorite(s, "osm-10")).toEqual([])
  })
  it("AC-12 : trois applications, dans cet ordre", () => expect(directionsLinks({ lat: 1, lng: 2 }).map((l) => l.id)).toEqual(["geo", "google", "waze"]))
  it("AC-12 : URL Plans (format unifie), Google Maps et Waze, point decimal, sans mode par defaut", () => {
    const u = Object.fromEntries(directionsLinks({ lat: 30.4155, lng: -9.615 }).map((l) => [l.id, l.url]))
    expect(u.geo).toBe("https://maps.apple.com/directions?destination=30.4155,-9.615")
    expect(u.google).toBe("https://www.google.com/maps/dir/?api=1&destination=30.4155,-9.615")
    expect(u.waze).toBe("https://waze.com/ul?ll=30.4155,-9.615&navigate=yes")
  })
  it("AC-12 : le mode, s'il est fixe, n'est ajoute que la ou l'application le documente", () => {
    const u = Object.fromEntries(directionsLinks({ lat: 1, lng: 2 }, "walking").map((l) => [l.id, l.url]))
    expect(u.geo).toContain("&mode=walking")
    expect(u.google).toContain("&travelmode=walking")
    expect(u.waze).not.toContain("walking")
  })
})

describe("liste synchronisee avec la zone visible (AC-07)", () => {
  const b = { west: -9.62, south: 30.40, east: -9.58, north: 30.43 }
  it("inBounds", () => {
    expect(inBounds({ lat: 30.41, lng: -9.6 }, b)).toBe(true)
    expect(inBounds({ lat: 30.5, lng: -9.6 }, b)).toBe(false)
  })
  it("ne garde que la zone, triee par distance, stable", async () => {
    const all = (await repo.all()).map((p) => ({ id: p.id, lat: p.lat, lng: p.lng }))
    const origin = { lat: 30.4155, lng: -9.6 }
    const rows = visibleRows(all, b, origin)
    expect(rows.length).toBeGreaterThan(3)
    expect(rows.length).toBeLessThanOrEqual(21)
    for (let i = 1; i < rows.length; i++) expect(rows[i].distanceM).toBeGreaterThanOrEqual(rows[i - 1].distanceM)
    expect(rows.every((r) => inBounds(r.item, b))).toBe(true)
  })
})

describe("AC-07 : toucher un lieu dans la liste le montre sur la carte", () => {
  it("centre sur le lieu, sans reculer le zoom, et sans depasser le zoom maximal", () => {
    const place = { lat: 30.41, lng: -9.6 }
    expect(focusTarget(place, 11.5)).toEqual({ center: [-9.6, 30.41], zoom: 14 })
    expect(focusTarget(place, 14)).toEqual({ center: [-9.6, 30.41], zoom: 14 })
    expect(focusTarget(place, 12.5, 13)).toEqual({ center: [-9.6, 30.41], zoom: 13 })
  })
})

describe("AC-11 : compter les lieux d'une selection de categories", () => {
  const ps = [{ category: "plages" }, { category: "plages" }, { category: "culture" }]
  it("sans filtre : tous", () => expect(countMatching(ps, { categories: [], query: "" })).toBe(3))
  it("une categorie", () => expect(countMatching(ps, { categories: ["plages"], query: "" })).toBe(2))
  it("plusieurs categories se combinent", () => expect(countMatching(ps, { categories: ["plages", "culture"], query: "" })).toBe(3))
  it("categorie sans lieu : 0", () => expect(countMatching(ps, { categories: ["nature"], query: "" })).toBe(0))
})

describe("champs optionnels photo et 3D", () => {
  const row = { id: "9", nom: "X", categorie: "Pratique", lat: "30.4", lon: "-9.6" }
  it("absents : rien", () => {
    const p = parseRows({ rows: [row] })[0]
    expect(p.photos).toEqual([])
    expect(p.model3d).toBeUndefined()
  })
  it("presents : affiches", () => {
    const p = parseRows({ rows: [{ ...row, photo_url: "/p.jpg", photo_credit: "A", modele_3d_url: "/m.glb" }] })[0]
    expect(p.photos).toEqual([{ url: "/p.jpg", credit: "A" }])
    expect(p.model3d).toEqual({ url: "/m.glb" })
  })
})
