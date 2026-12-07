// Brique liens courts / QR (go d'Ali du 7 dec, spec Hicham) : config unique, cibles relatives, jamais d'URL externe.
import { describe, expect, it } from "vitest"
import { parseShortlinks, redirectsFrom } from "./shortlinks.mjs"

const base = { origin: "https://carte-agadir.vercel.app", links: [{ code: "agadir", target: "/" }] }

describe("config des liens courts : refusee si dangereuse, jamais de redirection ouverte", () => {
  it("accepte une config saine : cible relative, code en minuscules", () => {
    const c = parseShortlinks(base)
    expect(c.links[0]).toEqual({ code: "agadir", target: "/" })
    expect(c.origin).toBe("https://carte-agadir.vercel.app")
  })
  it("refuse une cible externe (http, protocole relatif, sans slash)", () => {
    for (const target of ["https://evil.com", "//evil.com", "evil.com", "http://x/"]) {
      expect(() => parseShortlinks({ ...base, links: [{ code: "a", target }] })).toThrow(/cible/)
    }
  })
  it("refuse un code invalide (majuscules, espaces, slash, vide, trop long)", () => {
    for (const code of ["Agadir", "a b", "a/b", "", "a".repeat(33), "-a", "a-"]) {
      expect(() => parseShortlinks({ ...base, links: [{ code, target: "/" }] })).toThrow(/code/)
    }
  })
  it("refuse un doublon de code et une origine non https", () => {
    expect(() => parseShortlinks({ ...base, links: [{ code: "a", target: "/" }, { code: "a", target: "/" }] })).toThrow(/double/)
    expect(() => parseShortlinks({ origin: "http://x", links: base.links })).toThrow(/origine/)
    expect(() => parseShortlinks({ origin: "ftp://x", links: base.links })).toThrow(/origine/)
  })
})

describe("regles generees : deux regles exactes par code, temporaire (307), joker interdit", () => {
  it("/q/<code> et /q/<code>/ (Vercel ne couvre pas la barre finale), destination la cible, permanent false", () => {
    const rules = redirectsFrom(parseShortlinks(base))
    expect(rules).toEqual([
      { source: "/q/agadir", destination: "/", permanent: false },
      { source: "/q/agadir/", destination: "/", permanent: false },
    ])
  })
  it("aucune regle a joker", () => {
    const rules = redirectsFrom(parseShortlinks({ ...base, links: [{ code: "a", target: "/" }, { code: "b2", target: "/" }] }))
    expect(rules.every((r) => !r.source.includes(":") && !r.source.includes("*"))).toBe(true)
  })
})

describe("directLanguage : regles Accept-Language", () => {
  const cfg = { origin: "https://x.example", directLanguage: true, links: [{ code: "agadir", target: "/" }] }
  const rules = redirectsFrom(parseShortlinks(cfg), ["fr", "en", "ar"])
  const hit = (header) => rules.find((r) => r.source === "/q/agadir" && r.has?.some((h) => new RegExp(h.value).test(header)))?.destination ?? "/"
  it("1re langue preferee -> /<langue>/, sinon /", () => {
    expect(hit("fr-FR,fr;q=0.9,en;q=0.8")).toBe("/fr/")
    expect(hit("en-US,en;q=0.9")).toBe("/en/")
    expect(hit("ar")).toBe("/ar/")
    expect(hit("de-DE")).toBe("/")
    expect(hit("fra")).toBe("/")
  })
  it("sans option : une seule regle par chemin, vers la cible", () => {
    expect(redirectsFrom(parseShortlinks({ ...cfg, directLanguage: false }), ["fr"])).toHaveLength(2)
  })
})
