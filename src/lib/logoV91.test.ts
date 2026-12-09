import { readFileSync, existsSync } from "node:fs"
import { describe, expect, it } from "vitest"

/** Logo V9-1 (ADR 2026-12-09-logo-v9-1) : tailles exactes des icones, favicon declare, SVG sources livres. */
const size = (f: string) => { const b = readFileSync(f); return [b.readUInt32BE(16), b.readUInt32BE(20)] }

describe("logo V9-1 : icones", () => {
  it("apple-touch-icon 180x180", () => expect(size("public/icons/apple-touch-icon.png")).toEqual([180, 180]))
  it("icon-192 192x192", () => expect(size("public/icons/icon-192.png")).toEqual([192, 192]))
  it("icon-512 512x512", () => expect(size("public/icons/icon-512.png")).toEqual([512, 512]))
  it("icon-maskable-512 512x512", () => expect(size("public/icons/icon-maskable-512.png")).toEqual([512, 512]))
  it("favicon-32 present, 32x32", () => { expect(existsSync("public/icons/favicon-32.png")).toBe(true); expect(size("public/icons/favicon-32.png")).toEqual([32, 32]) })
  it("SVG sources livres", () => { for (const f of ["pictogramme-v9-1.svg", "pictogramme-v9-1-blanc.svg", "pictogramme-v9-1-mono-navy.svg"]) expect(existsSync(`public/icons/${f}`), f).toBe(true) })
})
describe("logo V9-1 : Base.astro", () => {
  const base = readFileSync("src/layouts/Base.astro", "utf8")
  it("declare le favicon 32x32", () => expect(base).toMatch(/<link rel="icon" type="image\/png" sizes="32x32" href="\/icons\/favicon-32\.png"/))
  it("garde l'apple-touch-icon", () => expect(base).toContain('rel="apple-touch-icon" href="/icons/apple-touch-icon.png"'))
})
