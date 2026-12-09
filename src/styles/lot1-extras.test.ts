import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8")
describe("lot 1 : jetons branches (texte, fond de page, navigation, voile)", () => {
  it("le texte est Deep Blue", () => expect(read("./theme.css")).toMatch(/--text:\s*var\(--deep-blue\)/))
  it("le fond de page est le Background officiel", () => expect(read("./base.css")).toMatch(/body \{ background: var\(--bg\)/))
  it("les onglets inactifs utilisent --nav-inactive (D7)", () => expect(read("./bottombar.css")).toMatch(/font-size: 12px; color: var\(--nav-inactive\)/))
  it("le voile du Drawer vient d'un jeton, plus de bg-black", () => { expect(read("../components/ui/drawer.tsx")).not.toContain("bg-black"); expect(read("./theme.css")).toContain("--scrim-soft") })
})
