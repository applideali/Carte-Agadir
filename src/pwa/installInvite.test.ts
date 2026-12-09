import { describe, expect, it } from "vitest"
import { DAY_MS, EMPTY, MIN_DELAY_MS, detectKind, dismissForever, dismissLater, markInstalled, parseState, shouldShow, withVisit, type InviteState } from "./installInvite"

const ctx = { standalone: false, kind: "android" as const, openedForMs: MIN_DELAY_MS, now: 10 * DAY_MS }
const second: InviteState = { ...EMPTY, visits: 2 }

describe("invitation a installer : quand afficher", () => {
  it("jamais a la 1re visite", () => expect(shouldShow({ ...EMPTY, visits: 1 }, ctx)).toBe(false))
  it("a la 2e visite", () => expect(shouldShow(second, ctx)).toBe(true))
  it("pas avant 30 s d'ouverture", () => expect(shouldShow(second, { ...ctx, openedForMs: MIN_DELAY_MS - 1 })).toBe(false))
  it("jamais en mode installe", () => expect(shouldShow(second, { ...ctx, standalone: true })).toBe(false))
  it("jamais si aucun moyen d'installer (kind none)", () => expect(shouldShow(second, { ...ctx, kind: "none" })).toBe(false))
  it("ios : affiche les instructions", () => expect(shouldShow(second, { ...ctx, kind: "ios" })).toBe(true))
})
describe("invitation : refus respectes", () => {
  it("Plus tard : masque 7 jours puis re-propose", () => {
    const s = dismissLater(second, ctx.now)
    expect(shouldShow(s, { ...ctx, now: ctx.now + 7 * DAY_MS - 1 })).toBe(false)
    expect(shouldShow(s, { ...ctx, now: ctx.now + 7 * DAY_MS })).toBe(true)
  })
  it("croix : jamais plus", () => expect(shouldShow(dismissForever(second), { ...ctx, now: ctx.now + 400 * DAY_MS })).toBe(false))
  it("installe : jamais plus", () => expect(shouldShow(markInstalled(second), { ...ctx, now: ctx.now + 400 * DAY_MS })).toBe(false))
})
describe("invitation : visites", () => {
  it("une visite par session (pas de double comptage)", () => {
    const a = withVisit(EMPTY, true)
    expect(a.visits).toBe(1)
    expect(withVisit(a, false).visits).toBe(1)
  })
  it("une session nouvelle ajoute une visite", () => expect(withVisit({ ...EMPTY, visits: 1 }, true).visits).toBe(2))
})
describe("invitation : stockage et detection", () => {
  it("parseState tolere le contenu invalide", () => { expect(parseState("{oops")).toEqual(EMPTY); expect(parseState(null)).toEqual(EMPTY); expect(parseState('{"visits":"x"}')).toEqual(EMPTY) })
  it("parseState relit un etat valide", () => expect(parseState(JSON.stringify({ ...second, laterAt: 5 }))).toEqual({ ...second, laterAt: 5 }))
  const safari = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1"
  const chromeIos = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/123.0 Mobile/15E148 Safari/604.1"
  const android = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0 Mobile Safari/537.36"
  it("iOS Safari = ios", () => expect(detectKind(safari, false)).toBe("ios"))
  it("Chrome iOS = none (non cible)", () => expect(detectKind(chromeIos, false)).toBe("none"))
  it("Android avec evenement = android", () => expect(detectKind(android, true)).toBe("android"))
  it("Android sans evenement = none", () => expect(detectKind(android, false)).toBe("none"))
})
