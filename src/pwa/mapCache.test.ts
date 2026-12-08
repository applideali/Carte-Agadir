import { describe, expect, it } from "vitest"
import { MAP_ARCHIVE_PATH, MAP_OFFLINE, MAP_VERSION, isMapArchiveRequest, mapCacheName, outdatedMapCaches } from "./mapCache"

describe("mapCache (cache de la carte hors ligne, reglage MAP_OFFLINE)", () => {
  it("le reglage MAP_OFFLINE est active (ordre d'Ali, 8 dec)", () => {
    expect(MAP_OFFLINE).toBe(true)
  })
  it("le nom de cache est versionne par MAP_VERSION", () => {
    expect(mapCacheName(1)).toBe("agadir-map-v1")
    expect(mapCacheName(MAP_VERSION)).toBe(`agadir-map-v${MAP_VERSION}`)
    expect(mapCacheName(2)).not.toBe(mapCacheName(1))
  })
  it("reconnait l'archive pmtiles sur l'origine du site seulement", () => {
    expect(isMapArchiveRequest(new URL(`https://carte.example${MAP_ARCHIVE_PATH}`), "https://carte.example")).toBe(true)
    expect(isMapArchiveRequest(new URL(`https://autre.example${MAP_ARCHIVE_PATH}`), "https://carte.example")).toBe(false)
    expect(isMapArchiveRequest(new URL("https://carte.example/fr/"), "https://carte.example")).toBe(false)
    expect(isMapArchiveRequest(new URL("https://carte.example/q/agadir"), "https://carte.example")).toBe(false)
  })
  it("liste les anciens caches de carte a purger, jamais le cache courant ni les autres caches", () => {
    const names = ["agadir-map-v1", "agadir-map-v2", "pages-v1", "glyphes-v1", "workbox-precache-v2-x"]
    expect(outdatedMapCaches(names, 2)).toEqual(["agadir-map-v1"])
    expect(outdatedMapCaches(names, 3)).toEqual(["agadir-map-v1", "agadir-map-v2"])
    expect(outdatedMapCaches([], 1)).toEqual([])
  })
})
