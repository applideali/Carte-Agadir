import { expect, test } from "@playwright/test"

const FICHE = "/fr/lieu/osm-10/"
async function anyFiche(page: import("@playwright/test").Page) {
  await page.goto("/fr/")
  await page.getByRole("searchbox").fill("jardin")
  await page.getByRole("region", { name: "Résultats de recherche" }).getByRole("link").first().click()
  await expect(page).toHaveURL(/\/fr\/lieu\//)
}

test("AC-12 : Y aller ouvre le choix d'application en 1 touche, l'application en 2 touches", async ({ page }) => {
  await anyFiche(page)
  await page.getByRole("button", { name: "Y aller" }).tap()
  const dialog = page.getByRole("dialog")
  await expect(dialog.getByRole("heading", { name: "Ouvrir avec" })).toBeVisible()
  await expect(dialog.getByRole("link")).toHaveCount(3)
})
test("AC-12 : les 3 liens (Plans, Google Maps, Waze) portent les coordonnees du lieu, avec point decimal, et rel noopener", async ({ page }) => {
  await anyFiche(page)
  await page.getByRole("button", { name: "Y aller" }).tap()
  const links = page.getByRole("dialog").getByRole("link")
  const hrefs = await links.evaluateAll((as) => as.map((a) => ({ text: a.textContent, href: (a as HTMLAnchorElement).href, rel: (a as HTMLAnchorElement).rel })))
  expect(hrefs.map((h) => h.text)).toEqual(["Plans", "Google Maps", "Waze"])
  expect(hrefs[0].href).toMatch(/^https:\/\/maps\.apple\.com\/directions\?destination=-?\d+\.\d+,-?\d+\.\d+$/)
  expect(hrefs[1].href).toMatch(/^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=-?\d+\.\d+,-?\d+\.\d+$/)
  expect(hrefs[2].href).toMatch(/^https:\/\/waze\.com\/ul\?ll=-?\d+\.\d+,-?\d+\.\d+&navigate=yes$/)
  for (const h of hrefs) expect(h.rel).toContain("noopener")
})
test("AC-12 : en arabe, les coordonnees gardent le point decimal (pas de virgule arabe)", async ({ page }) => {
  await page.goto("/ar/")
  await page.getByRole("searchbox").fill("agadir")
  await page.getByRole("region").getByRole("link").first().click()
  await page.locator(".fi-btn-primary").tap()
  const hrefs = await page.getByRole("dialog").getByRole("link").evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href))
  for (const h of hrefs) expect(h).toMatch(/-?\d+\.\d+,-?\d+\.\d+/)
})
test("AC-12 : sans application installee, le lien reste une page web utilisable (AC-28, simule : cible interceptee)", async ({ page }) => {
  await page.route("https://www.google.com/**", (r) => r.fulfill({ status: 200, contentType: "text/html", body: "<title>web</title>ok" }))
  await anyFiche(page)
  await page.getByRole("button", { name: "Y aller" }).tap()
  await page.getByRole("link", { name: "Google Maps" }).tap()
  await expect(page).toHaveURL(/^https:\/\/www\.google\.com\/maps\/dir\//)
})
void FICHE
