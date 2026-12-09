import { describe, expect, it } from "vitest"
import { clusterSize } from "./clusterSize"

/** Lot 3 (guidelines 9 dec) : taille du cluster adaptee au nombre, cibles tactiles >= 44 px, croissance monotone, plafond. */
describe("clusterSize", () => {
  it("tiers : 2-9 => 44, 10-49 => 48, 50-199 => 54, 200+ => 60", () => {
    expect([2, 9, 10, 49, 50, 199, 200, 5000].map(clusterSize)).toEqual([44, 44, 48, 48, 54, 54, 60, 60])
  })
  it("jamais sous 44 px (cible tactile) ni au-dessus de 60 px, monotone", () => {
    let prev = 0
    for (let n = 1; n <= 1000; n++) { const s = clusterSize(n); expect(s).toBeGreaterThanOrEqual(44); expect(s).toBeLessThanOrEqual(60); expect(s).toBeGreaterThanOrEqual(prev); prev = s }
  })
})
