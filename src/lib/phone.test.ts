import { describe, expect, it } from "vitest"
import { firstPhone } from "./phone"

describe("firstPhone (doublon Telephone osm-2)", () => {
  it("extrait le premier numero d'une valeur sale", () => {
    const r = firstPhone("Téléphone: +212 528 38 84 84 Réservations: 0 528 38 48 60")
    expect(r?.href).toBe("tel:+212528388484")
    expect(r?.text).toBe("+212 528 38 84 84")
  })
  it("garde une valeur propre", () => {
    expect(firstPhone("+212 5 28 84 00 00")?.href).toBe("tel:+212528840000")
  })
  it("renvoie null sans chiffres", () => expect(firstPhone("sur demande")).toBeNull())
})
