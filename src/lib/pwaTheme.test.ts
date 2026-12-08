import { describe, expect, it } from "vitest"
import { readFileSync } from "node:fs"
const themeCss = readFileSync(new URL("../styles/theme.css", import.meta.url), "utf-8")
import { readThemeToken } from "./pwaTheme"

describe("readThemeToken", () => {
  it("lit un jeton", () => expect(readThemeToken(":root{ --brand: #0c3c4c; }", "--brand")).toBe("#0c3c4c"))
  it("echoue si le jeton manque", () => expect(() => readThemeToken(":root{}", "--brand")).toThrow(/introuvable/))
  it("trouve --brand et --surface dans le vrai theme", () => {
    expect(readThemeToken(themeCss, "--brand")).toMatch(/^#[0-9a-f]{6}$/i)
    expect(readThemeToken(themeCss, "--surface")).toMatch(/^#[0-9a-f]{6}$/i)
  })
})
