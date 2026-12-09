import { chromium } from "@playwright/test"
import { mkdirSync } from "node:fs"

const base = process.env.BASE ?? "http://localhost:4321"
const out = process.env.OUT ?? "/downloads/captures"
mkdirSync(out, { recursive: true })

const placeId = process.env.PLACE_ID ?? "plage-agadir"
const pages = [
  [`carte-fr`, `/fr/`],
  [`carte-ar`, `/ar/`],
  [`explorer-fr`, `/fr/explorer/`],
  [`explorer-ar`, `/ar/explorer/`],
  [`fiche-fr`, `/fr/lieu/${placeId}/`],
  [`fiche-ar`, `/ar/lieu/${placeId}/`],
  [`favoris-fr`, `/fr/favoris/`],
]

const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const page = await ctx.newPage()
for (const [name, path] of pages) {
  try {
    await page.goto(base + path, { waitUntil: "networkidle", timeout: 30000 })
    await page.waitForTimeout(1500)
    await page.screenshot({ path: `${out}/${name}.png` })
    console.log(`OK ${name}`)
  } catch (e) {
    console.log(`FAIL ${name}: ${e.message.split("\n")[0]}`)
  }
}
await browser.close()
