import { describe, expect, it } from "vitest"
import { CACHE_POLICY } from "./cachePolicy"

describe("CACHE_POLICY", () => {
  it("pages : au plus 50 entrees, 30 jours", () => {
    expect(CACHE_POLICY.pages).toEqual({ cacheName: "pages-v1", maxEntries: 50, maxAgeSeconds: 30 * 24 * 3600 })
  })
  it("glyphes : 60 entrees au plus", () => expect(CACHE_POLICY.glyphes.maxEntries).toBe(60))
  it("photos Sanity : 60 entrees au plus", () => expect(CACHE_POLICY.photos.maxEntries).toBe(60))
  it("photos Sanity : purge automatique sur quota plein", () => expect((CACHE_POLICY.photos as { purgeOnQuotaError?: boolean }).purgeOnQuotaError).toBe(true))
  it("polices : bornees", () => expect(CACHE_POLICY.polices.maxEntries).toBeLessThanOrEqual(10))
  it("chaque cache est borne et a un nom distinct", () => {
    const noms = Object.values(CACHE_POLICY).map((p) => p.cacheName)
    expect(new Set(noms).size).toBe(noms.length)
    for (const p of Object.values(CACHE_POLICY)) expect(p.maxEntries).toBeGreaterThan(0)
  })
})
