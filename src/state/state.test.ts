import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { renderToString } from "react-dom/server"
import { createElement } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

function fakeStorage(opts: { failWrite?: boolean; data?: Record<string, string> } = {}) {
  const data = { ...(opts.data ?? {}) }
  const calls = { get: 0, set: 0 }
  return {
    data, calls,
    getItem: (k: string) => { calls.get++; return k in data ? data[k] : null },
    setItem: (k: string, v: string) => { calls.set++; if (opts.failWrite) throw new Error("QuotaExceededError"); data[k] = v },
  }
}

beforeEach(() => vi.resetModules())
afterEach(() => vi.unstubAllGlobals())

describe("hydratation : premier rendu client = rendu serveur", () => {
  it("aucune lecture du stockage a l'import ni au rendu ; le coeur est d'abord 'non garde'", async () => {
    const ls = fakeStorage({ data: { "agadir.favoris.v1": '["osm-9"]', "agadir.lang": "ar" } })
    vi.stubGlobal("localStorage", ls)
    const { default: FavoriteButton } = await import("../islands/FavoriteButton")
    const { default: OfflineBanner } = await import("../islands/OfflineBanner")
    const { $favorites } = await import("./favorites")
    const html = renderToString(createElement(FavoriteButton, { id: "osm-9", keep: "Garder", kept: "Gardé" }))
    expect(ls.calls.get).toBe(0)
    expect(html).toContain('aria-pressed="false"')
    expect(html).toContain('aria-label="Garder"')
    expect($favorites.get()).toEqual([])
    expect(renderToString(createElement(OfflineBanner, { text: "Hors connexion" }))).toBe("")
    expect(ls.calls.get).toBe(0)
  })
  it("le rendu serveur ne depend pas du contenu du stockage", async () => {
    vi.stubGlobal("localStorage", fakeStorage({ data: { "agadir.favoris.v1": '["osm-9"]' } }))
    const { default: FavoriteButton } = await import("../islands/FavoriteButton")
    const a = renderToString(createElement(FavoriteButton, { id: "osm-9", keep: "k", kept: "g" }))
    vi.resetModules(); vi.stubGlobal("localStorage", fakeStorage())
    const { default: Fresh } = await import("../islands/FavoriteButton")
    expect(renderToString(createElement(Fresh, { id: "osm-9", keep: "k", kept: "g" }))).toBe(a)
  })
})

describe("stores", () => {
  it("favoris : lus apres le montage, ecrits au toucher, ecriture refusee sans erreur", async () => {
    const ls = fakeStorage({ data: { "agadir.favoris.v1": '["a"]' } })
    vi.stubGlobal("localStorage", ls)
    vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {} })
    const f = await import("./favorites")
    expect(f.$favorites.get()).toEqual([])
    f.hydrateFavorites()
    expect(f.$favorites.get()).toEqual(["a"])
    f.toggleFavorite("b")
    expect(JSON.parse(ls.data["agadir.favoris.v1"])).toEqual(["a", "b"])
    vi.stubGlobal("localStorage", fakeStorage({ failWrite: true }))
    expect(() => f.toggleFavorite("c")).not.toThrow()
  })
  it("langue : la direction est derivee ; le choix est memorise seulement sur changeLanguage", async () => {
    const ls = fakeStorage()
    vi.stubGlobal("localStorage", ls)
    const l = await import("./lang")
    expect(l.$dir.get()).toBe("ltr")
    l.syncLang("ar")
    expect(l.$dir.get()).toBe("rtl")
    expect(ls.calls.set).toBe(0)
    l.changeLanguage("en")
    expect(ls.data["agadir.lang"]).toBe("en")
    expect(l.$dir.get()).toBe("ltr")
    vi.stubGlobal("localStorage", fakeStorage({ failWrite: true }))
    expect(() => l.changeLanguage("pl")).not.toThrow()
  })
  it("filtres : bascule et remise a zero", async () => {
    const s = await import("./filters")
    s.toggleCategoryFilter("plages"); s.toggleCategoryFilter("nature")
    expect(s.$filters.get().categories).toEqual(["plages", "nature"])
    s.toggleCategoryFilter("plages")
    expect(s.$filters.get().categories).toEqual(["nature"])
    s.clearFilters()
    expect(s.$filters.get().categories).toEqual([])
  })
  it("hors connexion : suit les evenements du navigateur", async () => {
    const handlers: Record<string, () => void> = {}
    vi.stubGlobal("window", { addEventListener: (e: string, h: () => void) => { handlers[e] = h }, removeEventListener: () => {} })
    const nav = { onLine: true }
    vi.stubGlobal("navigator", nav)
    const o = await import("./offline")
    o.watchOffline()
    expect(o.$offline.get()).toBe(false)
    nav.onLine = false; handlers.offline()
    expect(o.$offline.get()).toBe(true)
    nav.onLine = true; handlers.online()
    expect(o.$offline.get()).toBe(false)
  })
})

describe("pages statiques : aucune n'ecrit dans un store", () => {
  const root = new URL("..", import.meta.url).pathname
  const files: string[] = []
  const walk = (d: string) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else if (n.endsWith(".astro")) files.push(p) } }
  walk(root)
  it("aucun .astro n'importe state/ ou nanostores, aucun n'ecrit dans le stockage", () => {
    expect(files.length).toBeGreaterThan(4)
    for (const f of files) {
      const text = readFileSync(f, "utf8")
      expect(text, f).not.toMatch(/from ["'][^"']*(state\/|nanostores)/)
      expect(text, f).not.toMatch(/setItem|removeItem|localStorage\.clear/)
    }
  })
})
