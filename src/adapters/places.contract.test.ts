import { describe, expect, it } from "vitest"
import raw from "../../data/lieux_agadir.json"
import { parseRows, type Row } from "./jsonPlaces"
import { SANITY_CONFIG } from "./sanity/config"
import type { SanityDoc } from "./sanity/doc"
import { parseDocs } from "./sanity/parse"
import { sanityPlaceRepository, type FetchLike } from "./sanity/repository"
import { rowsToDocs } from "./sanity/serialize"
import { serviceLabels } from "../lib/serviceLabels"
import type { Place } from "../domain/types"

/** Reponses simulees : une seule vraie requete sert de preuve de connexion, hors tests. */
const okFetch = (docs: SanityDoc[]): FetchLike => async () => ({ ok: true, status: 200, json: async () => ({ result: docs }) })
const statusFetch = (status: number): FetchLike => async () => ({ ok: false, status, json: async () => ({}) })
const downFetch: FetchLike = async () => { throw new TypeError("fetch failed") }

const rows = (raw as { rows: Row[] }).rows
const byId = (a: Place, b: Place) => a.id.localeCompare(b.id)

describe("contrat commun fichier/Sanity", () => {
  it("memes 20 lieux, memes ids et ordre (tri par id), champs absents = absents", async () => {
    const filePlaces = (await parseRows(raw)).sort(byId)
    const docs = rowsToDocs(rows)
    const sanityPlaces = parseDocs({ result: docs }).sort(byId)
    expect(sanityPlaces).toHaveLength(20)
    expect(sanityPlaces).toEqual(filePlaces)
    for (const p of sanityPlaces) {
      expect("area" in p).toBe(false)
      expect("hours" in p).toBe(false)
      expect("status" in p).toBe(false)
      expect("photos" in p).toBe(true)
    }
  })
  it("les deux adaptateurs derriere PlaceRepository renvoient la meme liste", async () => {
    const docs = rowsToDocs(rows)
    const sanityRepo = sanityPlaceRepository(SANITY_CONFIG, okFetch(docs))
    const fromSanity = (await sanityRepo.all()).sort(byId)
    const fromFile = (await parseRows(raw)).sort(byId)
    expect(fromSanity).toEqual(fromFile)
  })
  it("lieu sans nom latin refuse", () => {
    const docs = rowsToDocs(rows)
    docs[0].name = docs[0].name.filter((n) => n._key !== "latin")
    expect(() => parseDocs({ result: docs })).toThrow(/nom latin/)
  })
  it("location manquante ou incomplete refusee", () => {
    const docs = rowsToDocs(rows)
    delete (docs[1] as Partial<SanityDoc>).location
    expect(() => parseDocs({ result: docs })).toThrow(/location/)
    const docs2 = rowsToDocs(rows)
    docs2[1].location = { _type: "geopoint", lat: Number.NaN, lng: -9.6 }
    expect(() => parseDocs({ result: docs2 })).toThrow(/lat/)
    const docs3 = rowsToDocs(rows)
    docs3[1].location = { _type: "geopoint", lat: 30.4, lng: Number.NaN }
    expect(() => parseDocs({ result: docs3 })).toThrow(/lng/)
  })
  it("categorie inconnue refusee avec message clair", () => {
    const docs = rowsToDocs(rows)
    docs[2].category = "zzz"
    expect(() => parseDocs({ result: docs })).toThrow(/categorie inconnue "zzz"/)
  })
  it("402 = erreur nette, jamais liste vide", async () => {
    const repo = sanityPlaceRepository(SANITY_CONFIG, statusFetch(402))
    await expect(repo.all()).rejects.toThrow(/402/)
  })
  it("la requete ne lit que la zone agadir avec position, jamais le champ email (decisions Ali/Hicham 7 dec)", async () => {
    let seen = ""
    const spy: FetchLike = async (url) => { seen = decodeURIComponent(url); return { ok: true, status: 200, json: async () => ({ result: [] }) } }
    await sanityPlaceRepository(SANITY_CONFIG, spy).all()
    expect(seen).toContain('_type == "place" && zone == "agadir" && defined(location)')
    expect(seen).not.toContain("email")
  })
  it("services en identifiants valides, traduits a l'affichage seulement, identifiant inconnu refuse", () => {
    const docs = rowsToDocs(rows)
    docs[0].services = ["piscine", "spa"]
    const places = parseDocs({ result: docs })
    expect(places[0].services).toEqual(["piscine", "spa"])
    expect(serviceLabels(places[0].services ?? [], "fr")).toEqual(["Piscine", "Spa"])
    expect(serviceLabels(places[0].services ?? [], "ar")[0]).toBeTruthy()
    const bad = rowsToDocs(rows)
    bad[0].services = ["zzz"]
    expect(() => parseDocs({ result: bad })).toThrow(/service inconnu "zzz"/)
  })
  it("reseau coupe = erreur nette, jamais liste vide", async () => {
    const repo = sanityPlaceRepository(SANITY_CONFIG, downFetch)
    await expect(repo.all()).rejects.toThrow(/Sanity injoignable/)
  })
  it("reponse inattendue = erreur nette", async () => {
    const repo = sanityPlaceRepository(SANITY_CONFIG, async () => ({ ok: true, status: 200, json: async () => ({}) }))
    await expect(repo.all()).rejects.toThrow(/reponse/)
  })
})

describe("serialisation vers les documents Sanity", () => {
  it("chaque document porte id, categorie, nom latin, lat/lng, source ODbL", () => {
    const docs = rowsToDocs(rows)
    expect(docs).toHaveLength(20)
    for (const d of docs) {
      expect(d._type).toBe("place")
      expect(d._id).toBe(`place-${d.id}`)
      expect(d.name.find((n) => n._key === "latin")?.value).toBeTruthy()
      expect(d.location?._type).toBe("geopoint")
      expect(typeof d.location?.lat).toBe("number")
      expect(typeof d.location?.lng).toBe("number")
      expect(d.licence).toBe("ODbL")
      expect(d.source).toMatch(/^OpenStreetMap /)
      expect(d.sourceUrl).toMatch(/^https:\/\/www\.openstreetmap\.org\//)
      expect(d.extractionDate).toBe("2026-12-06")
      expect(d.example).toBe(true)
      expect(d.zone).toBe("agadir")
    }
  })
  it("nom_ar present pour 5 lieux, absent ailleurs", () => {
    const docs = rowsToDocs(rows)
    expect(docs.filter((d) => d.name.some((n) => n._key === "ar"))).toHaveLength(5)
  })
})
