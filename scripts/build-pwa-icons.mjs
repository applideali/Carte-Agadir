/** Icones PWA PROVISOIRES : epingle lucide (l'onglet Carte) sur fond de marque.
 *  Le depot n'a pas de logo : ces icones sont a remplacer par la charte client.
 *  Couleurs lues depuis src/styles/theme.css, jamais recopiees. Outil local, gratuit. */
import { readFileSync, mkdirSync } from "node:fs"
import { chromium } from "playwright"

const css = readFileSync("src/styles/theme.css", "utf-8")
const token = (nom) => css.match(new RegExp(`${nom}:\\s*([^;]+);`))[1].trim()
const MARQUE = token("--brand"), SUR_MARQUE = token("--brand-foreground")
const PIN = '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>'
const page_html = (taille, echelle) => `<!doctype html><html><body style="margin:0">
<svg width="${taille}" height="${taille}" viewBox="0 0 ${taille} ${taille}" xmlns="http://www.w3.org/2000/svg">
<rect width="${taille}" height="${taille}" fill="${MARQUE}"/>
<svg x="${taille * (1 - echelle) / 2}" y="${taille * (1 - echelle) / 2}" width="${taille * echelle}" height="${taille * echelle}" viewBox="0 0 24 24" fill="none" stroke="${SUR_MARQUE}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${PIN}</svg>
</svg></body></html>`

const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--enable-unsafe-swiftshader", "--use-angle=swiftshader"] })
const page = await (await browser.newContext()).newPage()
mkdirSync("public/icons", { recursive: true })
for (const [nom, taille, echelle] of [["icon-192.png", 192, 0.75], ["icon-512.png", 512, 0.75], ["icon-maskable-512.png", 512, 0.55], ["apple-touch-icon.png", 180, 0.75]]) {
  await page.setViewportSize({ width: taille, height: taille })
  await page.setContent(page_html(taille, echelle))
  await page.screenshot({ path: `public/icons/${nom}`, omitBackground: false })
  console.log("icone", nom, taille)
}
await browser.close()
