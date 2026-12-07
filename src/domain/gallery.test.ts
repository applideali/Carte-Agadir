import { describe, expect, it } from "vitest"
import { GALLERY_MAX, galleryPhotos } from "./gallery"
import type { Photo } from "./types"

const ph = (n: number): Photo => ({ url: `https://img/ph${n}.jpg`, credit: `cr${n}` })

describe("AC-23 : galerie creditee, 1 a 6 photos (plafond PM valide par Ali le 7 dec)", () => {
  it("ignore les photos sans URL (jamais un cadre vide)", () => {
    expect(galleryPhotos([{ url: null, credit: "x" }, ph(1), { url: "  ", credit: null }])).toEqual([ph(1)])
  })
  it("plafond : 8 photos en donnee, 6 affichees, dans l'ordre", () => {
    const out = galleryPhotos(Array.from({ length: 8 }, (_, i) => ph(i + 1)))
    expect(out).toHaveLength(GALLERY_MAX)
    expect(out[5].url).toBe("https://img/ph6.jpg")
  })
  it("conserve le credit de chaque photo, null compris (affiche 'Credit : a renseigner' cote vue)", () => {
    expect(galleryPhotos([ph(1), { url: "https://img/x.jpg", credit: null }])[1].credit).toBeNull()
  })
})
