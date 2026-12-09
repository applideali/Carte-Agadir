import { describe, expect, it } from "vitest"
import { galleryIslandProps } from "./galleryProps"

describe("galleryIslandProps tailles", () => {
  it("miniature 800, plein ecran 1600 pour cdn.sanity.io", () => {
    const u = "https://cdn.sanity.io/images/t8syjk0l/production/abc-1200x654.jpg"
    const p = galleryIslandProps([{ url: u, credit: "x" } as never], "fr").photos[0] as { url: string; fullUrl: string }
    expect(p.url).toBe(`${u}?w=800&auto=format`)
    expect(p.fullUrl).toBe(`${u}?w=1600&auto=format`)
  })
})
