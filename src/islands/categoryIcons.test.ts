import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { CategoryDot, iconSvg } from "./categoryIcons"

describe("pictogramme : couleur par categorie", () => {
  it("la pastille prend --cat-<id>-on", () => expect(renderToStaticMarkup(createElement(CategoryDot, { id: "plages", icon: "waves" }))).toContain("var(--cat-plages-on"))
  it("le marqueur de carte prend la couleur fournie", () => expect(iconSvg("waves", 16, 2, "var(--cat-plages-on)")).toContain("var(--cat-plages-on)"))
  it("sans couleur fournie : blanc du theme", () => expect(iconSvg("waves", 16)).toContain("var(--on-color)"))
})
