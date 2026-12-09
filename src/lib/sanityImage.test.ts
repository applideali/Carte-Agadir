import { describe, expect, it } from "vitest"
import { sanityImageUrl } from "./sanityImage"

const CDN = "https://cdn.sanity.io/images/t8syjk0l/production/abc-1200x654.jpg"
describe("sanityImageUrl (taille + format negocie, lot hors ligne)", () => {
  it("ajoute largeur et auto=format a une URL cdn.sanity.io", () => {
    expect(sanityImageUrl(CDN, 800)).toBe(`${CDN}?w=800&auto=format`)
    expect(sanityImageUrl(CDN, 1600)).toBe(`${CDN}?w=1600&auto=format`)
  })
  it("ne touche pas aux autres hotes", () => {
    const u = "https://upload.wikimedia.org/x.jpg"
    expect(sanityImageUrl(u, 800)).toBe(u)
  })
  it("ne double pas les parametres deja presents", () => {
    expect(sanityImageUrl(`${CDN}?w=800&auto=format`, 800)).toBe(`${CDN}?w=800&auto=format`)
  })
})
