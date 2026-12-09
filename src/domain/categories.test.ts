import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { ACTIVE_CATEGORIES, CATEGORY_DEFS } from "../config/categories"
import { iconNames } from "../config/iconNames"
import { iconComponent } from "../islands/iconRegistry"
import { mapLabels } from "../lib/mapProps"
import { parseRows } from "../adapters/jsonPlaces"
import { countByCategory, inActiveCategories } from "../usecases/places"
import { activeCategories, CategoryConfigError, parseCategories } from "./categories"
import { categoryCssVars } from "../lib/categoryCss"
import { Waves } from "lucide-react"

const opts = () => ({ langs: ["fr"], icons: iconNames() })
const labels = (fr: string) => ({ fr, en: fr, pl: fr, ar: fr })
const cat = (id: string, order: number, extra: object = {}) => ({ id, order, active: true, sourceLabels: [fr(id)], short: labels(id), full: labels(id), color: "#123456", icon: "waves", ...extra })
const fr = (id: string) => `Libelle ${id}`

describe("categories : donnees, pas code", () => {
  it("la config livree = C4 propose : 6 actives dans l'ordre, Sante inactive", () => {
    expect(ACTIVE_CATEGORIES.map((c: { id: string }) => c.id)).toEqual(["hebergement", "restaurants", "plages", "culture", "nature", "pratique"])
    expect(CATEGORY_DEFS.find((c) => c.id === "sante")?.active).toBe(false)
  })

  it("ajouter une categorie de test sans toucher au code : lieu accepte, compte, couleur, libelles", async () => {
    const defs = parseCategories({ categories: [...CATEGORY_DEFS, cat("velo", 8)] }, opts())
    const places = parseRows({ rows: [{ id: "1", nom: "Piste", categorie: "Libelle velo", lat: "30.4", lon: "-9.6" }] }, defs)
    expect(places[0].category).toBe("velo")
    expect((await countByCategory({ all: async () => places }, defs)).velo).toBe(1)
    expect(categoryCssVars(defs)).toContain("--cat-velo:#123456;")
    const view = mapLabels("fr", activeCategories(defs), "/fr/").categories
    expect(view.at(-1)).toMatchObject({ id: "velo", short: "velo", icon: "waves" })
    expect(Object.keys(await countByCategory({ all: async () => [] }, defs))).toEqual(["hebergement", "restaurants", "plages", "culture", "nature", "pratique", "velo"])
  })

  it("rejette un identifiant de categorie inconnu avec un message clair", () => {
    expect(() => parseRows({ rows: [{ id: "7", nom: "X", categorie: "Zoo", lat: "1", lon: "1" }] })).toThrow(/categorie inconnue "Zoo".*ligne 0.*lieu 7.*config\/categories\.json/)
  })

  it("rejette une config invalide, avec la raison", () => {
    expect(() => parseCategories({ categories: [cat("a", 1), cat("a", 2)] }, opts())).toThrow(/double/)
    expect(() => parseCategories({ categories: [cat("a", 1, { color: "rouge" })] }, opts())).toThrow(/couleur/)
    expect(() => parseCategories({ categories: [cat("a", 1, { icon: "nope" })] }, opts())).toThrow(/icone inconnue/)
    expect(() => parseCategories({ categories: [cat("a", 1, { short: {} })] }, opts())).toThrow(CategoryConfigError)
    expect(() => parseCategories({ categories: [cat("A b", 1)] }, opts())).toThrow(/identifiant/)
  })

  it("l'ordre vient de la config, pas de l'ordre du fichier", () => {
    const defs = parseCategories({ categories: [cat("b", 2), cat("a", 1), cat("c", 3)] }, opts())
    expect(activeCategories(defs).map((c: { id: string }) => c.id)).toEqual(["a", "b", "c"])
  })

  it("une categorie inactive disparait : pastilles, comptes, lieux, couleurs", async () => {
    const defs = parseCategories({ categories: [cat("a", 1), cat("b", 2, { active: false })] }, opts())
    const places = parseRows({ rows: [{ id: "1", nom: "A", categorie: "a", lat: "1", lon: "1" }, { id: "2", nom: "B", categorie: "b", lat: "1", lon: "1" }] }, defs)
    expect(inActiveCategories(places, defs).map((p) => p.category)).toEqual(["a"])
    expect(Object.keys(await countByCategory({ all: async () => places }, defs))).toEqual(["a"])
    expect(mapLabels("fr", activeCategories(defs), "/fr/").categories.map((c: { id: string }) => c.id)).toEqual(["a"])
    expect(categoryCssVars(defs)).not.toContain("--cat-b")
  })

  it("chaque nom d'icone de la config a un composant enregistre (presentation), nom inconnu refuse", () => {
    for (const n of iconNames()) expect(() => iconComponent(n)).not.toThrow()
    expect(() => iconComponent("nope")).toThrow(/icone inconnue/)
  })

  it("aucun nom, libelle, couleur ou id de categorie dans le code (hors tests et config)", () => {
    const root = new URL("..", import.meta.url).pathname
    const files: string[] = []
    const walk = (d: string) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else if (/\.(ts|tsx|astro|css)$/.test(n) && !/\.test\.ts$/.test(n)) files.push(p) } }
    walk(root)
    const needles = new Set<string>()
    for (const c of CATEGORY_DEFS) {
      needles.add(`"${c.id}"`); needles.add(`'${c.id}'`)
      for (const l of [...Object.values(c.short), ...Object.values(c.full), ...c.sourceLabels]) needles.add(l as string)
      if (c.color) needles.add(c.color.toLowerCase())
    }
    const hits: string[] = []
    for (const f of files) {
      if (f.includes("/i18n/")) continue // textes d'interface generiques, verifies ci-dessous
      const text = readFileSync(f, "utf8").toLowerCase()
      // theme.css est la source des couleurs de marque : Atlantic Blue y est aussi la couleur de deux categories (decision d'Ali, lot 1)
      const themeFile = f.endsWith("/styles/theme.css")
      for (const n of needles) if (!(themeFile && n.startsWith("#")) && text.includes(n.toLowerCase())) hits.push(`${f.replace(root, "src/")} : ${n}`)
    }
    expect(hits).toEqual([])
    for (const f of files.filter((x) => x.includes("/i18n/"))) {
      const text = readFileSync(f, "utf8")
      expect(text).not.toMatch(/cat_[a-z]/)
    }
  })
})
