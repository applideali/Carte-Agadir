import { describe, expect, it } from "vitest"
import { categoryCssVars } from "./categoryCss"
import type { CategoryDef } from "../domain/categories"

const d = (id: string, onColor?: string): CategoryDef => ({ id, order: 1, active: true, sourceLabels: [], short: {}, full: {}, color: "#123456", icon: "waves", ...(onColor ? { onColor } : {}) })
describe("categoryCssVars : couleur et couleur du pictogramme", () => {
  it("pictogramme = onColor de la config", () => expect(categoryCssVars([d("a", "#123F55")])).toContain("--cat-a-on:#123F55;"))
  it("onColor absent = blanc", () => expect(categoryCssVars([d("b")])).toContain("--cat-b-on:#ffffff;"))
  it("garde --cat-<id> inchange", () => expect(categoryCssVars([d("a")])).toContain("--cat-a:#123456;"))
})
