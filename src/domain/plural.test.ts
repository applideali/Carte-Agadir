import { describe, expect, it } from "vitest"
import { selectForm } from "./plural"

const forms = { one: "un", few: "peu", many: "beaucoup", other: "autre" }
describe("selectForm : categorie de pluriel selon la langue (Intl.PluralRules), repli other", () => {
  it("russe : one, few, many, other", () => {
    expect(selectForm(forms, "ru", 1)).toBe("un")
    expect(selectForm(forms, "ru", 3)).toBe("peu")
    expect(selectForm(forms, "ru", 11)).toBe("beaucoup")
    expect(selectForm(forms, "ru", 1.5)).toBe("autre")
  })
  it("forme absente : retombe sur other", () => expect(selectForm({ other: "x", one: "y" }, "ru", 5)).toBe("x"))
  it("francais : 0 et 1 au singulier ; anglais : 0 au pluriel", () => {
    expect(selectForm({ one: "s", other: "p" }, "fr", 0)).toBe("s")
    expect(selectForm({ one: "s", other: "p" }, "en", 0)).toBe("p")
  })
  it("nombre invalide : other", () => expect(selectForm(forms, "ru", Number.NaN)).toBe("autre"))
})
