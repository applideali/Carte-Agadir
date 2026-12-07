import { describe, expect, it } from "vitest"
import { detectLang, dirOf, showWelcome } from "./language"
import { LANGUAGES } from "../config/languages"
import { displayName, normalize, pick } from "./text"
import { distanceM, walkMinutes } from "./geo"
import { ficheSections, verifiedBadge } from "./fiche"
import { categoriesFromQuery, emptyFilters, matchesFilters, showNoResult, toggleCategory, toggleId } from "./filters"
import { formatDayMonth, formatDistance } from "../lib/format"
import { bidiSafe, containsArabic, isolateLtr, nameIsLatinInArabicPage } from "../lib/bidi"
import type { Place } from "./types"

const base: Place = { id: "p1", category: "hebergement", name: { latin: "Hôtel Atlantique (exemple)", ar: "فندق" }, lat: 30.42, lng: -9.6, photos: [], example: true }

describe("langue", () => {
  it("detecte la langue du navigateur", () => {
    expect(detectLang(["pl-PL", "en"], LANGUAGES)).toBe("pl")
    expect(detectLang(["de-DE", "ar-MA"], LANGUAGES)).toBe("de")
    expect(detectLang(["es-ES", "ar-MA"], LANGUAGES)).toBe("ar")
    expect(detectLang(["es"], LANGUAGES)).toBe("fr")
    expect(detectLang([], LANGUAGES)).toBe("fr")
  })
  it("arabe de droite a gauche", () => {
    expect(dirOf("ar", LANGUAGES)).toBe("rtl")
    expect(dirOf("pl", LANGUAGES)).toBe("ltr")
  })
  it("pas de repli vers une autre langue pour les contenus", () => {
    expect(pick({ fr: "x" }, "en")).toBeNull()
    expect(pick({ fr: "x" }, "fr")).toBe("x")
  })
  it("nom : nom_ar si present en arabe, sinon nom latin, jamais traduit", () => {
    expect(displayName(base, "ar", LANGUAGES)).toBe("فندق")
    expect(displayName(base, "fr", LANGUAGES)).toBe("Hôtel Atlantique (exemple)")
    expect(displayName(base, "pl", LANGUAGES)).toBe("Hôtel Atlantique (exemple)")
    const noAr = { ...base, name: { latin: "Marina d'Agadir" } }
    expect(displayName(noAr, "ar", LANGUAGES)).toBe("Marina d'Agadir")
    expect(nameIsLatinInArabicPage(noAr, "ar")).toBe(true)
    expect(nameIsLatinInArabicPage(base, "ar")).toBe(false)
    expect(nameIsLatinInArabicPage(noAr, "fr")).toBe(false)
  })
})

describe("badge verifie le (AC-10)", () => {
  const now = new Date("2026-12-06T00:00:00Z")
  it("visible avant 6 mois", () => expect(verifiedBadge({ verifiedAt: "2026-06-07" }, now)).toBe("2026-06-07"))
  it("masque a 6 mois", () => expect(verifiedBadge({ verifiedAt: "2026-06-06" }, now)).toBeNull())
  it("masque si absent ou invalide ou futur", () => {
    expect(verifiedBadge({}, now)).toBeNull()
    expect(verifiedBadge({ verifiedAt: "n'importe quoi" }, now)).toBeNull()
    expect(verifiedBadge({ verifiedAt: "2027-01-01" }, now)).toBeNull()
  })
})

describe("sections de fiche (AC-09)", () => {
  it("masque les sections vides, garde horaires non communiques", () => {
    const s = ficheSections(base, "fr")
    expect(s).toEqual([{ key: "hours", text: null }])
  })
  it("affiche les sections renseignees dans la langue", () => {
    const p = { ...base, hours: { fr: "Ouvert tous les jours" }, price: { fr: "Gratuit" } }
    expect(ficheSections(p, "fr").map((x) => x.key)).toEqual(["hours", "price"])
    expect(ficheSections(p, "en")).toEqual([{ key: "hours", text: null }])
  })
})

describe("distance", () => {
  it("haversine ordre de grandeur", () => {
    const d = distanceM({ lat: 30.42, lng: -9.6 }, { lat: 30.43, lng: -9.6 })
    expect(d).toBeGreaterThan(1100)
    expect(d).toBeLessThan(1120)
  })
  it("format", () => {
    expect(formatDistance(650, "fr")).toBe("650 m")
    expect(formatDistance(2340, "fr")).toBe("2,3 km")
    expect(formatDistance(2340, "en")).toBe("2.3 km")
    expect(formatDistance(2340, "ar")).toBe("2,3 km")
  })
  it("minutes a pied au minimum 1", () => {
    expect(walkMinutes(10)).toBe(1)
    expect(walkMinutes(1200)).toBe(15)
  })
})

describe("filtres et favoris", () => {
  it("categorie et recherche sans accents", () => {
    const f = toggleCategory(emptyFilters(), "hebergement")
    expect(matchesFilters(base, f, "fr")).toBe(true)
    expect(matchesFilters(base, toggleCategory(emptyFilters(), "plages"), "fr")).toBe(false)
    expect(matchesFilters(base, { categories: [], query: "hotel atlantique" }, "fr")).toBe(true)
    expect(normalize("Éé")).toBe("ee")
  })
  it("basculer un favori", () => {
    expect(toggleId([], "a")).toEqual(["a"])
    expect(toggleId(["a", "b"], "a")).toEqual(["b"])
  })
})

describe("bidi (arabe)", () => {
  it("date jour/mois fixe", () => expect(formatDayMonth("2026-12-02")).toBe("02/12"))
  it("fragment isole seulement en arabe", () => {
    expect(bidiSafe("02/12", "ar")).toBe(isolateLtr("02/12"))
    expect(bidiSafe("02/12", "ar").startsWith("\u2066")).toBe(true)
    expect(bidiSafe("02/12", "ar").endsWith("\u2069")).toBe(true)
    expect(bidiSafe("02/12", "fr")).toBe("02/12")
  })
})

describe("regle du nom arabe (OSM)", () => {
  it("name:ar d'abord", () => expect(displayName({ name: { latin: "Plage", ar: "شاطئ" } }, "ar", LANGUAGES)).toBe("شاطئ"))
  it("sinon name s'il contient de l'arabe : pas isole en ltr", () => {
    const p = { name: { latin: "مطعم" } }
    expect(displayName(p, "ar", LANGUAGES)).toBe("مطعم")
    expect(containsArabic("مطعم")).toBe(true)
    expect(nameIsLatinInArabicPage(p, "ar")).toBe(false)
  })
  it("sinon name tel quel, isole en ltr", () => expect(nameIsLatinInArabicPage({ name: { latin: "Hotel X" } }, "ar")).toBe(true))
})

describe("etat Aucun resultat (T2, T4)", () => {
  it("filtre actif et jeu vide : oui", () => expect(showNoResult({ categories: ["plage"], query: "" }, 0)).toBe(true))
  it("filtre actif, lieux existants (meme hors zone visible) : non", () => expect(showNoResult({ categories: ["plage"], query: "" }, 3)).toBe(false))
  it("aucun filtre : non", () => expect(showNoResult({ categories: [], query: "" }, 0)).toBe(false))
  it("recherche texte sans resultat : oui", () => expect(showNoResult({ categories: [], query: "xyz" }, 0)).toBe(true))
})

describe("AC-06 : normalisation de la recherche, arabe", () => {
  it("variantes d'alif : sans hamza trouve avec hamza", () => {
    expect(normalize("اكادير")).toBe(normalize("أكادير"))
    expect(normalize("اسفي")).toBe(normalize("إسفي"))
    expect(normalize("القصبة")).toBe(normalize("ٱلقصبة"))
    expect(normalize("آ")).toBe(normalize("ا"))
  })
  it("voyelles breves (tashkil) et tatwil ignores", () => {
    expect(normalize("أَكَادِير")).toBe(normalize("أكادير"))
    expect(normalize("أكــادير")).toBe(normalize("أكادير"))
  })
  it("alef maqsura = ya", () => expect(normalize("مصطفى")).toBe(normalize("مصطفي")))
  it("le latin et les accents ne changent pas", () => expect(normalize("  Hôtel  ")).toBe("hotel"))
  it("tifinagh : aucune transformation (pas de casse ni de signe a retirer), correspondance exacte", () => {
    expect(normalize("ⴰⴳⴰⴷⵉⵔ")).toBe("ⴰⴳⴰⴷⵉⵔ")
  })
})

describe("AC-16 : message de bienvenue (ecran A2 du PRD) : langue detectee, pas encore choisie", () => {
  it("affiche quand aucune langue n'est gardee et que la page est dans la langue du telephone", () => expect(showWelcome(null, ["fr-FR"], "fr", LANGUAGES)).toBe(true))
  it("n'affiche pas quand l'utilisateur a deja choisi une langue", () => expect(showWelcome("ar", ["fr-FR"], "ar", LANGUAGES)).toBe(false))
  it("n'affiche pas quand la page n'est pas la langue detectee (lien direct dans une autre langue)", () => expect(showWelcome(null, ["de-DE"], "fr", LANGUAGES)).toBe(false))
  it("langue du telephone inconnue : la langue par defaut est la detectee", () => expect(showWelcome(null, ["ja-JP"], "fr", LANGUAGES)).toBe(true))
})

describe("T0 : categorie demandee par le lien (?cat=)", () => {
  it("garde seulement les categories connues", () => {
    expect(categoriesFromQuery("?cat=plages", ["plages", "culture"])).toEqual(["plages"])
    expect(categoriesFromQuery("?cat=plages&cat=culture", ["plages", "culture"])).toEqual(["plages", "culture"])
    expect(categoriesFromQuery("?cat=nexiste-pas", ["plages"])).toEqual([])
    expect(categoriesFromQuery("", ["plages"])).toEqual([])
  })
})
