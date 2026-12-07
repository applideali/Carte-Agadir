// Tests des regles d'import extraites de import-excel.mjs (reserve R2 d'Hicham).
import { describe, expect, it } from "vitest"
import { mkdtempSync, readFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { findDuplicates, resolveZone, writeReport } from "./importRules.mjs"

const bbox = { agadir: { minLat: 30.3, maxLat: 30.5, minLng: -9.8, maxLng: -9.5 }, "souss-massa": { minLat: 30.0, maxLat: 30.6, minLng: -10.2, maxLng: -9.7 } }
const doc = (id, latin, loc) => ({ _id: id, name: [{ _key: "latin", value: latin }], ...(loc ? { location: loc } : {}) })

describe("findDuplicates : quasi-doublon de nom ou de position, jamais importe", () => {
  it("nom proche d'un document existant (levenshtein <= 2)", () => {
    const near = findDuplicates({ nameN: "hotelatlanic", existing: [doc("place-1", "Hôtel Atlantic")], batchNames: [] })
    expect(near.join(" ")).toContain("place-1")
  })
  it("meme nom dans le lot (autre feuille)", () => {
    const near = findDuplicates({ nameN: "cafebahia", existing: [], batchNames: ["cafebahia"] })
    expect(near.join(" ")).toContain("lot Excel")
  })
  it("position a moins de 50 m d'un document existant", () => {
    const near = findDuplicates({ nameN: "xx", existing: [doc("place-2", "Autre", { lat: 30.42, lng: -9.6 })], batchNames: [], position: { lat: 30.4201, lng: -9.6 } })
    expect(near.join(" ")).toContain("place-2 (<50 m)")
  })
  it("rien de proche : pas de doublon", () => {
    expect(findDuplicates({ nameN: "timbuktu", existing: [doc("place-3", "Marina")], batchNames: [] })).toEqual([])
  })
})

describe("resolveZone : la position tranche entre les deux rectangles de config", () => {
  it("dans son rectangle : zone gardee", () => {
    expect(resolveZone("agadir", 30.42, -9.6, bbox)).toEqual({ zone: "agadir", rectified: false, horsZone: false })
  })
  it("dans l'autre rectangle : zone rectifiee, jamais silencieux", () => {
    expect(resolveZone("agadir", 30.55, -9.9, bbox)).toEqual({ zone: "souss-massa", rectified: true, horsZone: false })
  })
  it("hors des deux rectangles : signale hors zone", () => {
    expect(resolveZone("agadir", 31.6, -8.0, bbox)).toEqual({ zone: "agadir", rectified: false, horsZone: true })
  })
})

describe("writeReport : rapport json et ndjson ecrits", () => {
  it("ecrit les deux fichiers", () => {
    const dir = mkdtempSync(`${tmpdir()}/import-rules-`)
    writeReport(dir, "essai", { importees: ["a"] }, [{ _id: "place-x" }])
    expect(JSON.parse(readFileSync(`${dir}/essai-report.json`, "utf8"))).toEqual({ importees: ["a"] })
    expect(readFileSync(`${dir}/essai.ndjson`, "utf8")).toBe('{"_id":"place-x"}\n')
  })
})
