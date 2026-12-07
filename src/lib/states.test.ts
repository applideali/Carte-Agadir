import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { createElement } from "react"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { LANGS } from "../config/languages"
import { t as tr, type MessageKey } from "../i18n"
const t = (l: string, k: string) => tr(l, k as MessageKey)
import StateNotice from "../islands/StateNotice"
import { pickLangScript } from "./langScript"

const KEYS = ["offline", "errorTitle", "errorText", "retry", "backToMap", "noResultTitle", "noResultText", "clearFilters", "locUnavailTitle", "locUnavailText", "linkGoneTitle", "linkGoneText", "seeMap"]
const root = new URL("..", import.meta.url).pathname

function run(stored: string | null, browser: string[], throwsOnRead = false) {
  const writes: string[] = []
  const storage = { getItem: () => { if (throwsOnRead) throw new Error("denied"); return stored }, setItem: (k: string) => writes.push(k) }
  const code = pickLangScript(LANGS, "fr", "agadir.lang") + "return picked"
  const picked = new Function("localStorage", "navigator", code)(storage, { languages: browser })
  return { picked, writes }
}

describe("choix de langue partage par la racine et la 404 (AC-16)", () => {
  it("memorisee d'abord", () => expect(run("pl", ["en"]).picked).toBe("pl"))
  it("sinon navigateur", () => expect(run(null, ["es-ES", "ar-MA"]).picked).toBe("ar"))
  it("sinon defaut, meme si le stockage est refuse", () => expect(run(null, ["es"], true).picked).toBe("fr"))
  it("valeur memorisee inconnue ignoree", () => expect(run("xx", ["en-US"]).picked).toBe("en"))
  it("n'ecrit jamais dans le stockage", () => expect(run("ar", ["fr"]).writes).toEqual([]))
  it("racine et 404 utilisent la meme fonction", () => {
    expect(readFileSync(join(root, "pages/index.astro"), "utf8")).toContain("pickLangScript")
    expect(readFileSync(join(root, "pages/404.astro"), "utf8")).toContain("pickLangScript")
  })
})

describe("composant d'etat unique", () => {
  it("affiche titre, texte et chaque action (jamais d'impasse)", () => {
    const html = renderToString(createElement(StateNotice, { title: "T", text: "X", role: "alert", actions: [{ label: "Reessayer", onClick: () => {} }, { label: "Carte", href: "/fr/" }] }))
    expect(html).toContain("T")
    expect(html).toContain('role="alert"')
    expect(html).toContain("<button")
    expect(html).toContain('href="/fr/"')
  })
})

describe("messages d'etat : une cle par langue, aucun texte en dur", () => {
  it("toutes les cles existent, non vides, dans chaque langue active", () => {
    for (const l of LANGS) for (const k of KEYS) { const v = t(l, k); expect(v, `${l}.${k}`).toBeTruthy(); expect(v, `${l}.${k}`).not.toBe(k) }
  })
  it("le bandeau hors ligne ne promet pas de favoris lisibles (S3, pas de cache)", () => {
    expect(t("fr", "offline")).toBe("Hors connexion.")
  })
  it("aucun texte francais des etats dans les composants ni la 404", () => {
    const fr = ["errorTitle", "errorText", "noResultTitle", "noResultText", "clearFilters", "locUnavailTitle", "locUnavailText", "linkGoneTitle", "linkGoneText", "seeMap", "backToMap"].map((k) => t("fr", k))
    const files = [...readdirSync(join(root, "islands")).filter((n) => n.endsWith(".tsx")).map((n) => join(root, "islands", n)), join(root, "pages/404.astro")]
    for (const f of files) { const text = readFileSync(f, "utf8"); for (const s of fr) expect(text, f).not.toContain(s) }
  })
})
