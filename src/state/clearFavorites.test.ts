import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

beforeEach(() => vi.resetModules())
afterEach(() => vi.unstubAllGlobals())

describe("F4.5 / AC-13 reglages : retirer ses favoris", () => {
  it("AC-13 un toucher vide la liste gardee sur l'appareil", async () => {
    const data: Record<string, string> = { "agadir.favoris.v1": '["osm-1","osm-2"]' }
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => data[k] ?? null,
      setItem: (k: string, v: string) => { data[k] = v },
      removeItem: (k: string) => { delete data[k] },
    })
    const { $favorites, clearFavorites } = await import("./favorites")
    $favorites.set(["osm-1", "osm-2"])
    clearFavorites()
    expect($favorites.get()).toEqual([])
    expect(data["agadir.favoris.v1"]).toBe("[]")
  })
})
