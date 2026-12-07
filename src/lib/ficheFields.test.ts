import { describe, expect, it } from "vitest"
import { ficheCategoryFields } from "./ficheFields"
import type { Place } from "../domain/types"
import type { CategoryDef } from "../domain/categories"

const langs = ["fr", "en", "de", "ru", "pl", "ar", "zgh"] as const
type Lang = (typeof langs)[number]

const hotel: Place = {
  id: "x-hotel-atlantique",
  name: { latin: "Hôtel Atlantique" },
  category: "hebergement",
  lat: 30.42,
  lng: -9.6,
  stars: 4,
  priceFrom: { amount: 80, currency: "EUR", indicative: true },
  capacity: { fr: "120 chambres", en: "120 rooms" },
  services: ["piscine", "spa", "conferences"],
  photos: [],
  example: true,
}

const def: CategoryDef = {
  id: "hebergement",
  order: 1,
  active: true,
  sourceLabels: [],
  short: { fr: "Hôtels" },
  full: { fr: "Hébergements" },
  ficheFields: ["stars", "priceFrom", "capacity", "services"], // le test couvre tout le registre ; la config reelle n'utilise que capacity+services (etoiles et prix deja sous le titre, maquette PRD)
}

describe("F3.12 / AC-32 : champs propres a la categorie sur la fiche (mapping config, aucun if par categorie)", () => {
  it("formate chaque champ present : etoiles, prix dès, capacite, services (libelles i18n)", () => {
    const rows = ficheCategoryFields(hotel, "fr" as Lang, langs as unknown as readonly Lang[], def)
    expect(rows.map((r) => r.field)).toEqual(["stars", "priceFrom", "capacity", "services"])
    const stars = rows.find((r) => r.field === "stars")
    expect(stars?.text).toBe("★★★★")
    expect(stars?.label).toBe("Étoiles")
    const price = rows.find((r) => r.field === "priceFrom")
    expect(price?.text).toContain("80")
    expect(price?.text).toContain("€")
    expect(price?.text).toContain("(indicatif)")
    expect(price?.text.toLowerCase()).toContain("dès")
    const cap = rows.find((r) => r.field === "capacity")
    expect(cap?.text).toBe("120 chambres")
    const svc = rows.find((r) => r.field === "services")
    expect(svc?.text.split(/[·,]/).map((s) => s.trim())).toHaveLength(3)
    expect(svc?.text).not.toContain("piscine") // libelles i18n, pas la cle de donnee
  })

  it("arbitrage d'Ali du 7 dec (delegue a la bonne pratique) : 5 services max, '+ X autres' au-dela, donnees conservees", () => {
    const many = { ...hotel, services: ["piscine", "spa", "conferences", "restaurants", "sport", "piscine", "spa"] } as unknown as Place
    const rows = ficheCategoryFields(many, "fr" as Lang, langs as unknown as readonly Lang[], def)
    const svc = rows.find((r) => r.field === "services")!
    expect(svc.text).toContain("+ 2 autres")
    expect(svc.text.split("·")).toHaveLength(6) // 5 services + le compteur
    const five = { ...hotel, services: ["piscine", "spa", "conferences", "restaurants", "sport"] } as unknown as Place
    expect(ficheCategoryFields(five, "fr" as Lang, langs as unknown as readonly Lang[], def).find((r) => r.field === "services")!.text).not.toContain("autres")
  })

  it("aucun repli silencieux : un champ sans texte dans la langue n'est pas affiche", () => {
    const rows = ficheCategoryFields(hotel, "de" as Lang, langs as unknown as readonly Lang[], def)
    expect(rows.find((r) => r.field === "capacity")).toBeUndefined()
    expect(rows.find((r) => r.field === "stars")?.text).toBe("★★★★")
  })

  it("AC-09 : un champ sans donnee n'est pas affiche (pas de ligne vide)", () => {
    const noStars = { ...hotel, stars: undefined, services: [] } as unknown as Place
    const rows = ficheCategoryFields(noStars, "fr" as Lang, langs as unknown as readonly Lang[], def)
    expect(rows.map((r) => r.field)).toEqual(["priceFrom", "capacity"])
  })

  it("une categorie sans ficheFields ne produit aucune ligne", () => {
    const rows = ficheCategoryFields(hotel, "fr" as Lang, langs as unknown as readonly Lang[], { ...def, ficheFields: undefined })
    expect(rows).toEqual([])
  })

  it("un identifiant de champ inconnu dans la config est une erreur explicite, jamais ignore", () => {
    const bad = { ...def, ficheFields: ["stars", "wifi-gratuit"] }
    expect(() => ficheCategoryFields(hotel, "fr" as Lang, langs as unknown as readonly Lang[], bad)).toThrow(/ficheFields/)
  })
})
