import { describe, expect, it } from "vitest"
import { createElement } from "react"
import { renderToString } from "react-dom/server"
import Gallery from "./Gallery"
import { galleryIslandProps } from "../lib/galleryProps"

/** Regression AC-23 : une prop-fonction ne survit pas a la serialisation des props d'ilot Astro (JSON) ; la galerie plantait avec une photo. */
const astroLike = <T>(props: T): T => JSON.parse(JSON.stringify(props))

describe("AC-23 : Gallery avec les props telles qu'Astro les serialise", () => {
  const photos = [
    { url: "/p/1.jpg", credit: "Daniel*D, CC BY-SA 3.0" },
    { url: "/p/2.jpg", credit: null },
  ]
  it("les props d'ilot sont des donnees pures (aucune perte au JSON)", () => {
    const p = galleryIslandProps(photos, "fr")
    expect(astroLike(p)).toEqual(p)
  })
  it("rend le compteur et le credit apres aller-retour JSON, en fr et en ar", () => {
    for (const lang of ["fr", "ar"]) {
      const html = renderToString(createElement(Gallery, astroLike(galleryIslandProps(photos, lang))))
      expect(html).toContain("1/2")
      expect(html).toContain("Daniel*D, CC BY-SA 3.0")
      expect(html).toContain('src="/p/1.jpg"')
    }
  })
  it("credit manquant : le libelle 'a renseigner' de la langue, pas de plantage", () => {
    const p = galleryIslandProps([{ url: "/p/2.jpg", credit: null }], "fr")
    expect(p.photos[0].label).toMatch(/.+/)
    expect(() => renderToString(createElement(Gallery, astroLike(p)))).not.toThrow()
  })
})
