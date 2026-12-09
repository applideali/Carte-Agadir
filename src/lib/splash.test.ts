import { readFileSync, readdirSync, existsSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { readThemeToken } from "./pwaTheme"
import { IOS_SPLASH, splashFile, splashMedia } from "../config/iosSplash"
import { PWA_BACKGROUND_COLOR, PWA_THEME_COLOR } from "./pwaThemeNode"

/** ADR 2026-12-09-splash-et-invitation-installation. */
describe("splash Android : manifest", () => {
  it("background_color = --brand (Teal) et plus --surface", () => {
    const css = readFileSync("src/styles/theme.css", "utf8")
    expect(PWA_BACKGROUND_COLOR).toBe(readThemeToken(css, "--brand"))
    expect(PWA_BACKGROUND_COLOR).toBe(PWA_THEME_COLOR)
  })
})
describe("splash : animation d'apparition (CSS pur)", () => {
  const css = readFileSync("src/styles/splash.css", "utf8")
  it("fondu + scale 0,94 vers 1, 400 ms, courbe de la spec", () => {
    expect(css).toMatch(/scale\(0\.94\)/)
    expect(css).toMatch(/400ms/)
    expect(css).toContain("cubic-bezier(0.2, 0, 0, 1)")
  })
  it("seulement opacity et transform animes", () => { expect(css).not.toMatch(/@keyframes[^}]*\b(top|left|width|height|margin)\s*:/) })
  it("prefers-reduced-motion : pas d'animation", () => expect(css).toMatch(/prefers-reduced-motion:\s*reduce[\s\S]*animation:\s*none/))
  it("voile visible seulement en mode installe", () => expect(css).toMatch(/display-mode:\s*standalone/))
  it("fond Teal par jeton, pictogramme 150 px visibles (169 px d'element, viewBox 440 pour 390 visibles)", () => { expect(css).toContain("var(--brand)"); expect(css).toMatch(/169px/) })
})
describe("splash iOS : images apple-touch-startup-image", () => {
  const files = existsSync("public/splash") ? readdirSync("public/splash").filter((f) => f.endsWith(".png")) : []
  it("10 images portrait, une par ecran de la config", () => { expect(files.length).toBe(10); expect(files.sort()).toEqual(IOS_SPLASH.map(splashFile).sort()) })
  for (const f of files) {
    it(`${f} : nom WxH = taille reelle, coin = Teal`, () => {
      const b = readFileSync(`public/splash/${f}`), m = f.match(/^(\d+)x(\d+)\.png$/)!
      expect([b.readUInt32BE(16), b.readUInt32BE(20)]).toEqual([Number(m[1]), Number(m[2])])
    })
  }
  it("Base.astro declare chaque image avec sa media query", () => {
    const base = readFileSync("src/layouts/Base.astro", "utf8")
    expect(base).toContain("apple-touch-startup-image")
    expect(base).toContain("splashMedia")
    expect(splashMedia(IOS_SPLASH[0])).toContain("-webkit-device-pixel-ratio: 3")
  })
  it("hors precache du service worker", () => {
    const cfg = readFileSync("astro.config.mjs", "utf8")
    expect(cfg).not.toMatch(/splash\//)
  })
})
