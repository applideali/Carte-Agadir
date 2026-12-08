import { describe, expect, it } from "vitest"
import { checkPrecache, parsePrecacheUrls } from "./precacheCheck.mjs"

const sw = (urls) => `precacheAndRoute([${urls.map((u) => `{url:\`${u}\`,revision:null}`).join(",")}])`

describe("parsePrecacheUrls", () => {
  it("lit les url de la liste injectee", () => {
    expect(parsePrecacheUrls(sw(["_astro/a.js", "icons/i.png"]))).toEqual(["_astro/a.js", "icons/i.png"])
  })
  it("accepte guillemets doubles et simples", () => {
    expect(parsePrecacheUrls(`[{"url":"a.js"},{url:'b.js'}]`)).toEqual(["a.js", "b.js"])
  })
})

describe("checkPrecache", () => {
  const size = () => 1000
  it("echoue si la liste est vide", () => {
    expect(checkPrecache([], size).errors.join()).toMatch(/vide/)
  })
  it("echoue sur pmtiles, /q/, glyphes, .map", () => {
    for (const bad of ["agadir.pmtiles", "q/agadir", "/q/agadir", "map-assets/fonts/x.pbf", "_astro/a.js.map"]) {
      expect(checkPrecache(["_astro/ok.js", bad], size).errors.length, bad).toBeGreaterThan(0)
    }
  })
  it("echoue sur doublons", () => {
    expect(checkPrecache(["a.js", "/a.js"], size).errors.join()).toMatch(/doublon/)
  })
  it("echoue au-dessus du plafond de 3 Mo", () => {
    expect(checkPrecache(["a.js"], () => 3 * 1024 * 1024 + 1).errors.join()).toMatch(/plafond/)
  })
  it("passe sur un precache sain et rend le poids", () => {
    const r = checkPrecache(["_astro/a.js", "icons/i.png"], size)
    expect(r.errors).toEqual([])
    expect(r.count).toBe(2)
    expect(r.totalBytes).toBe(2000)
  })
})
