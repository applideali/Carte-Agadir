import { describe, expect, it } from "vitest"
import { clampZoom, slideIndex } from "./galleryView"

describe("AC-23 : galerie, logique de defilement et de zoom", () => {
  it("slideIndex : la diapo visible = position de defilement arrondie a la largeur", () => {
    expect(slideIndex(0, 390)).toBe(0)
    expect(slideIndex(380, 390)).toBe(1)
    expect(slideIndex(779, 390)).toBe(2)
  })
  it("clampZoom : entre 1 et 4, jamais de zoom negatif ni infini", () => {
    expect(clampZoom(0.5)).toBe(1)
    expect(clampZoom(1)).toBe(1)
    expect(clampZoom(2.5)).toBe(2.5)
    expect(clampZoom(99)).toBe(4)
  })
})
