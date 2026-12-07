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
