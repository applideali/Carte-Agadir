import { describe, expect, it } from "vitest"
import { parseRows } from "../adapters/jsonPlaces"
import { CATEGORY_DEFS } from "../config/categories"
import { LANGUAGES } from "../config/languages"
import { translate, type Catalog } from "../i18n"
import { languageOptions } from "../lib/languageOptions"
import { parseCategories } from "./categories"
import { LanguageConfigError, makeLanguageSet, parseLanguages } from "./languages"
import { swapLangPath } from "../lib/languagePaths"
import { detectLang, dirOf } from "./language"
import { displayName } from "./text"
import { bidiSafe, nameIsLatinInArabicPage } from "../lib/bidi"

const he = { code: "he", nativeName: "עברית", shortCode: "HE", dir: "rtl", active: true, default: false, nameField: "he", fallback: "fr" }
const set = makeLanguageSet(parseLanguages({ languages: [...LANGUAGES.all, he] }))

describe("langue fictive RTL ajoutee par la config seule (aucun code modifie)", () => {
  it("route : la langue fait partie des chemins generes", () => {
    expect(set.codes).toEqual(["fr", "en", "de", "ru", "ar", "zgh", "pl", "he"])
    expect(swapLangPath("/fr/lieu/osm-9/", "he", set)).toBe("/he/lieu/osm-9/")
  })
  it("selecteur : la langue est proposee, avec la meme page (la fiche reste une fiche)", () => {
    const o = languageOptions("he", "/he/lieu/osm-9/", set)
    expect(o.map((x) => x.nativeName)).toEqual(["Français", "English", "Deutsch", "Русский", "العربية", "ⵜⴰⵎⴰⵣⵉⵖⵜ", "Polski", "עברית"])
    expect(o.find((x) => x.code === "fr")?.href).toBe("/fr/lieu/osm-9/")
    expect(o.find((x) => x.current)?.code).toBe("he")
  })
  it("direction : rtl, isolation des fragments ltr", () => {
    expect(dirOf("he", set)).toBe("rtl")
    expect(bidiSafe("02/12", "he", set).startsWith("\u2066")).toBe(true)
    expect(detectLang(["he-IL"], set)).toBe("he")
    expect(detectLang(["he-IL"], LANGUAGES)).toBe("fr")
  })
  it("noms : colonne nom_he lue, sinon nom latin isole", () => {
    const [a, b] = parseRows({ rows: [{ id: "1", nom: "Marina", nom_he: "מרינה", categorie: "Plages et loisirs", lat: "30.4", lon: "-9.6" }, { id: "2", nom: "Souk", categorie: "Plages et loisirs", lat: "30.4", lon: "-9.6" }] }, CATEGORY_DEFS, set)
    expect(displayName(a, "he", set)).toBe("מרינה")
    expect(displayName(b, "he", set)).toBe("Souk")
    expect(nameIsLatinInArabicPage(b, "he", set)).toBe(true)
    expect(nameIsLatinInArabicPage(a, "he", set)).toBe(false)
  })
  it("categories : libelles exiges dans la nouvelle langue", () => {
    const icons = ["waves"]
    const base = { id: "a", order: 1, active: true, sourceLabels: [], color: "#123456", icon: "waves" }
    const lab = (l: string[]) => Object.fromEntries(l.map((x) => [x, "x"]))
    expect(() => parseCategories({ categories: [{ ...base, short: lab(set.codes), full: lab(set.codes) }] }, { langs: set.codes, icons })).not.toThrow()
    expect(() => parseCategories({ categories: [{ ...base, short: lab(LANGUAGES.codes), full: lab(LANGUAGES.codes) }] }, { langs: set.codes, icons })).toThrow(/he/)
  })
  it("pluriels : formes de l'hebreu (one, two, other), repli sur le francais pour une cle absente", () => {
    const c: Record<string, Catalog> = { fr: { only: "seulement fr" }, he: { places: { one: "1 מקום", two: "2 מקומות", other: "{n} מקומות" } } }
    expect(translate(c, set, "he", "places", { n: 1 })).toBe("1 מקום")
    expect(translate(c, set, "he", "places", { n: 2 })).toBe("2 מקומות")
    expect(translate(c, set, "he", "places", { n: 7 })).toBe("7 מקומות")
    expect(translate(c, set, "he", "only")).toBe("seulement fr")
  })
})

describe("config des langues : validation", () => {
  const ok = { code: "xx", nativeName: "X", shortCode: "XX", dir: "ltr", active: true, default: true, nameField: null, fallback: null }
  it("rejette avec la raison", () => {
    expect(() => parseLanguages({ languages: [ok, ok] })).toThrow(/double|une langue par defaut/)
    expect(() => parseLanguages({ languages: [{ ...ok, dir: "up" }] })).toThrow(/direction/)
    expect(() => parseLanguages({ languages: [{ ...ok, default: false }] })).toThrow(/par defaut/)
    expect(() => parseLanguages({ languages: [{ ...ok, fallback: "zz" }] })).toThrow(LanguageConfigError)
    expect(() => parseLanguages({ languages: [{ ...ok, active: false }] })).toThrow(/active/)
  })
  it("la config livree : fr par defaut, ar rtl, ordre du selecteur", () => {
    expect(LANGUAGES.defaultCode).toBe("fr")
    expect(LANGUAGES.codes).toEqual(["fr", "en", "de", "ru", "ar", "zgh", "pl"])
    expect(dirOf("ar", LANGUAGES)).toBe("rtl")
  })
  it("decision d'Ali du 6 dec : 7 langues, traductions provisoires sauf la source, zgh en ltr avec repli fr", () => {
    expect(LANGUAGES.active.map((l) => l.translationStatus)).toEqual(["source", "provisional", "provisional", "provisional", "provisional", "provisional", "provisional"])
    expect(dirOf("zgh", LANGUAGES)).toBe("ltr")
    expect(LANGUAGES.get("zgh")?.fallback).toBe("fr")
    expect(LANGUAGES.get("ru")?.nativeName).toBe("Русский")
  })
})
