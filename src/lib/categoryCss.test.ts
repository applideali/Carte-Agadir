import { describe, expect, it } from "vitest"
import { categoryCssVars } from "./categoryCss"
import type { CategoryDef } from "../domain/categories"

const d = (id: string, glyph?: "light" | "dark"): CategoryDef => ({ id, order: 1, active: true, sourceLabels: [], short: {}, full: {}, color: "#123456", icon: "waves", ...(glyph ? { glyph } : {}) })
describe("categoryCssVars : couleur et couleur du pictogramme", () => {
  it("pictogramme sombre = jeton Deep Blue", () => expect(categoryCssVars([d("a", "dark")])).toContain("--cat-a-fg:var(--brand-deep);"))
  it("pictogramme clair ou absent = blanc du theme", () => {
    expect(categoryCssVars([d("a", "light")])).toContain("--cat-a-fg:var(--on-color);")
    expect(categoryCssVars([d("b")])).toContain("--cat-b-fg:var(--on-color);")
  })
  it("garde --cat-<id> inchange", () => expect(categoryCssVars([d("a")])).toContain("--cat-a:#123456;"))
})
