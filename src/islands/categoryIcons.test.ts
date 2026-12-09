import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { CategoryDot, iconSvg } from "./categoryIcons"

describe("pictogramme : couleur par categorie", () => {
  it("la pastille prend --cat-<id>-fg", () => expect(renderToStaticMarkup(createElement(CategoryDot, { id: "plages", icon: "waves" }))).toContain("var(--cat-plages-fg"))
  it("le marqueur de carte aussi", () => expect(iconSvg("waves", 16, 2, "plages")).toContain("var(--cat-plages-fg"))
  it("sans categorie : blanc du theme", () => expect(iconSvg("waves", 16)).toContain("var(--on-color)"))
})
