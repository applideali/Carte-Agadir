import { readFileSync, readdirSync } from "node:fs"
import { describe, expect, it } from "vitest"

/**
 * Garde-fou des guidelines UI v2 (docs/UI-GUIDELINES.md), regles "Auto" de la section 10.
 * Chaque ecart doit etre couvert par une exception datee dans tests/ui-exceptions.json ;
 * la liste ne doit que diminuer (une exception qui ne couvre plus rien fait echouer le test).
 */

interface Ex { rule: string; file: string; values: string[]; reason: string; date: string; echeance?: string }
const exceptions = JSON.parse(readFileSync(new URL("../../tests/ui-exceptions.json", import.meta.url), "utf8")) as Ex[]
const used = new Set<Ex>()

const cssFiles = readdirSync(new URL(".", import.meta.url)).filter((f) => f.endsWith(".css"))
const css = cssFiles.map((f) => ({ f: `src/styles/${f}`, text: readFileSync(new URL(`./${f}`, import.meta.url), "utf8") }))

function cover(rule: string, file: string, value: string): boolean {
  const ex = exceptions.find((e) => e.rule === rule && e.file === file && (e.values.length === 0 || e.values.includes(value)))
  if (ex) used.add(ex)
  return !!ex
}

const SPACE_SCALE = new Set(["0", "2", "4", "6", "8", "12", "16", "24", "32"]) // U-01
const TEXT_SCALE = new Set(["12", "14", "16", "18", "22", "28"]) // U-34
const PHYSICAL = /(?<![-\w])(left|right|padding-left|padding-right|margin-left|margin-right|border-left|border-right)\s*:/ // U-28
const SPACING_PROP = /(?:^|[;{]\s*)(padding|padding-block|padding-inline|margin|margin-block|margin-inline|gap|row-gap|column-gap|inset|inset-block|inset-inline|top|bottom)\s*:\s*([^;}]*)/g
const HARD_COLOR = /#[0-9a-fA-F]{3,8}\b|rgba?\(/ // U-23 (theme.css est la source des couleurs)

describe("guidelines UI v2, controles automatiques (section 10)", () => {
  it("U-01 : echelle d'espacement fermee, ecarts couverts par exception datee", () => {
    const bad: string[] = []
    for (const { f, text } of css) {
      for (const m of text.matchAll(SPACING_PROP)) {
        if (m[2].includes("var(") || m[2].includes("calc(")) continue
        for (const v of m[2].matchAll(/(\d+(?:\.\d+)?)px/g)) {
          const num = v[1].replace(/\.0+$/, "")
          if (!SPACE_SCALE.has(num) && !cover("U-01", f, num)) bad.push(`${f} ${m[1]}: ${m[2].trim()} (${num}px)`)
        }
      }
    }
    expect(bad).toEqual([])
  })

  it("U-34 : echelle de texte fermee, ecarts couverts par exception datee", () => {
    const bad: string[] = []
    for (const { f, text } of css) {
      for (const m of text.matchAll(/font-size\s*:\s*(\d+(?:\.\d+)?)px/g)) {
        const num = m[1].replace(/\.0+$/, "")
        if (!TEXT_SCALE.has(num) && !cover("U-34", f, num)) bad.push(`${f} font-size ${num}px`)
      }
    }
    expect(bad).toEqual([])
  })

  it("U-28 : aucune propriete physique left/right", () => {
    const hits = css.flatMap(({ f, text }) => text.split("\n").map((l, i) => (PHYSICAL.test(l) && !cover("U-28", f, "") ? `${f}:${i + 1} ${l.trim()}` : null)).filter(Boolean))
    expect(hits).toEqual([])
  })

  it("U-23 : aucune couleur en dur hors theme.css", () => {
    const hits = css.filter(({ f }) => !f.endsWith("theme.css")).flatMap(({ f, text }) => text.split("\n").map((l, i) => (HARD_COLOR.test(l) && !cover("U-23", f, "") ? `${f}:${i + 1} ${l.trim()}` : null)).filter(Boolean))
    expect(hits).toEqual([])
  })

  it("U-36 : aucun text-transform: uppercase", () => {
    const hits = css.flatMap(({ f, text }) => text.split("\n").map((l, i) => (/text-transform\s*:\s*uppercase/.test(l) && !cover("U-36", f, "") ? `${f}:${i + 1} ${l.trim()}` : null)).filter(Boolean))
    expect(hits).toEqual([])
  })

  it("U-45 : aucun z-index numerique isole (tokens --z-*)", () => {
    const hits = css.flatMap(({ f, text }) => text.split("\n").map((l, i) => (/z-index\s*:\s*\d/.test(l) && !cover("U-45", f, "") ? `${f}:${i + 1} ${l.trim()}` : null)).filter(Boolean))
    expect(hits).toEqual([])
  })

  it("U-06 : aucun espacement ni valeur fixe en style en ligne dans les composants", () => {
    const tsx = ["../islands", "../components"].flatMap((d) => {
      try {
        return (readdirSync(new URL(`${d}/`, import.meta.url), { recursive: true }) as string[]).map((x) => `${d}/${x}`)
      } catch {
        return []
      }
    }).filter((x) => x.endsWith(".tsx"))
    const hits: string[] = []
    for (const x of tsx) {
      const file = x.replace("../", "src/")
      const text = readFileSync(new URL(x, import.meta.url), "utf8")
      for (const line of text.split("\n")) {
        const i = line.indexOf("style={{")
        if (i >= 0 && !cover("U-06", file, "")) hits.push(`${file} : ${line.slice(i, i + 80).trim()}`)
      }
    }
    expect(hits).toEqual([])
  })

  it("section 10 : chaque exception est datee, motivee, et couvre encore un ecart", () => {
    for (const e of exceptions) {
      expect(e.date, `${e.rule} ${e.file} sans date`).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(e.reason.length, `${e.rule} ${e.file} sans raison`).toBeGreaterThan(10)
    }
    const orphans = exceptions.filter((e) => !used.has(e) && e.rule !== "U-17").map((e) => `${e.rule} ${e.file}`)
    expect(orphans, "exceptions qui ne couvrent plus rien, a retirer").toEqual([])
  })
})
