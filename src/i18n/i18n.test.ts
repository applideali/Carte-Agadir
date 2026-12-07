import { describe, expect, it } from "vitest"
import { LANGS, LANGUAGES } from "../config/languages"
import { MESSAGES, t, translate, type Catalog } from "./index"

const FORMS = ["zero", "one", "two", "few", "many", "other"]

describe("messages (un fichier par langue)", () => {
  it("une langue active = un fichier, memes cles, aucune valeur vide, 'other' present", () => {
    const keys = Object.keys(MESSAGES.fr).sort()
    for (const l of LANGS) {
      expect(MESSAGES[l], `fichier messages de ${l}`).toBeTruthy()
      const own = Object.keys(MESSAGES[l]).sort()
      // une langue avec repli (config) peut etre partielle (zgh : 3 cles), jamais avoir de cle inconnue ; sans repli : complete
      if (LANGUAGES.get(l)?.fallback) expect(own.filter((k) => !keys.includes(k)), `cles inconnues ${l}`).toEqual([])
      else expect(own).toEqual(keys)
      for (const k of own) {
        const m = MESSAGES[l][k]
        if (typeof m === "string") expect(m.trim().length).toBeGreaterThan(0)
        else {
          expect(m.other?.trim().length, `${l}.${k}.other`).toBeGreaterThan(0)
          for (const [f, v] of Object.entries(m)) { expect(FORMS).toContain(f); expect((v as string).trim().length).toBeGreaterThan(0) }
        }
      }
    }
  })
  it("variables conservees dans toutes les formes", () => {
    for (const l of LANGS) {
      for (const n of [0, 1, 2, 3, 11, 21, 100]) expect(t(l, "placesInZone", { n })).not.toContain("{n}")
      expect(t(l, "welcome", { lang: "X", code: "Y" })).not.toContain("{")
    }
  })
})

describe("pluriels (Intl.PluralRules)", () => {
  it("francais : 0 et 1 au singulier, 2 au pluriel", () => {
    expect(t("fr", "places", { n: 0 })).toBe("0 lieu")
    expect(t("fr", "places", { n: 1 })).toBe("1 lieu")
    expect(t("fr", "places", { n: 2 })).toBe("2 lieux")
  })
  it("anglais", () => {
    expect(t("en", "places", { n: 1 })).toBe("1 place")
    expect(t("en", "places", { n: 5 })).toBe("5 places")
  })
  it("polonais : one, few, many", () => {
    expect(t("pl", "places", { n: 1 })).toBe("1 miejsce")
    expect(t("pl", "places", { n: 3 })).toBe("3 miejsca")
    expect(t("pl", "places", { n: 5 })).toBe("5 miejsc")
  })
  it("arabe : les 6 formes", () => {
    const seen = new Set(([0, 1, 2, 3, 11, 100] as const).map((n) => t("ar", "places", { n })))
    expect(seen.size).toBe(6)
    expect(t("ar", "places", { n: 2 })).toBe("مكانان")
    expect(t("ar", "places", { n: 3 })).toBe("3 أماكن")
  })
  it("forme absente : repli sur 'other'", () => {
    const c: Record<string, Catalog> = { fr: { k: { other: "{n} autres" } } }
    expect(translate(c, LANGUAGES, "fr", "k", { n: 1 })).toBe("1 autres")
  })
  it("cle absente : repli sur la langue de repli de la config, puis la cle", () => {
    const c: Record<string, Catalog> = { fr: { k: "texte fr" }, en: {} }
    expect(translate(c, LANGUAGES, "en", "k")).toBe("texte fr")
    expect(translate(c, LANGUAGES, "en", "absent")).toBe("absent")
  })
})

describe("7 langues (decision d'Ali du 6 dec)", () => {
  it("russe : quatre formes de pluriel (Intl.PluralRules)", () => {
    expect(t("ru", "places", { n: 1 })).toBe("1 место")
    expect(t("ru", "places", { n: 2 })).toBe("2 места")
    expect(t("ru", "places", { n: 5 })).toBe("5 мест")
    expect(t("ru", "places", { n: 21 })).toBe("21 место")
  })
  it("allemand : un, autres", () => {
    expect(t("de", "places", { n: 1 })).toBe("1 Ort")
    expect(t("de", "places", { n: 3 })).toBe("3 Orte")
  })
  it("amazigh (zgh) : 3 cles propres en tifinagh, le reste retombe sur le francais", () => {
    expect(t("zgh", "language")).toBe("ⵜⵓⵜⵍⴰⵢⵜ")
    expect(t("zgh", "locate")).toBe(t("fr", "locate"))
    expect(t("zgh", "places", { n: 2 })).toBe(t("fr", "places", { n: 2 }))
  })
})

import { selectForm } from "../domain/plural"
import { pluralText } from "./index"
describe("compteur de zone : pluriel choisi cote navigateur avec le vrai nombre", () => {
  const z = (l: string, n: number) => { const p = pluralText(l, "placesInZone"); return selectForm(p.forms, p.locale, n).replaceAll("{n}", String(n)) }
  it("russe 1, 2, 5, 18, 21", () => {
    expect(z("ru", 1)).toBe("1 место в этой зоне")
    expect(z("ru", 2)).toBe("2 места в этой зоне")
    expect(z("ru", 18)).toBe("18 мест в этой зоне")
    expect(z("ru", 21)).toBe("21 место в этой зоне")
  })
  it("polonais 18 : forme many", () => expect(z("pl", 18)).toMatch(/^18 /))
  it("francais 0 et 1 : singulier ; repli zgh suit le francais", () => {
    expect(z("fr", 0)).toBe(z("zgh", 0))
    expect(z("fr", 1)).toBe(z("zgh", 1))
  })
  it("anglais 0 : pluriel", () => expect(z("en", 0)).toBe(t("en", "placesInZone", { n: 0 })))
})
