import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

const FICHE = async (page: import("@playwright/test").Page, lang = "fr") => {
  await page.goto(`/${lang}/`)
  const href = await page.evaluate(() => (document.querySelector(".ag-row-link") as HTMLElement | null) ? null : null)
  void href
}
void FICHE

async function firstFicheUrl(page: import("@playwright/test").Page): Promise<string> {
  await page.goto("/fr/")
  await page.getByRole("searchbox").fill("jardin")
  const a = page.getByRole("region", { name: "Résultats de recherche" }).getByRole("link").first()
  return (await a.getAttribute("href"))!
}

test("404 : lien inconnu, message dans la langue du telephone et sortie vers la carte", async ({ browser }) => {
  const ctx = await browser.newContext({ locale: "fr-FR" })
  const page = await ctx.newPage()
  const r = await page.goto("/fr/lieu/n-existe-pas/")
  expect(r?.status()).toBe(404)
  await expect(page.getByRole("link", { name: "Voir la carte" }).first()).toBeVisible()
  await expect(page.getByText("Lien partagé introuvable").first()).toBeVisible()
  await ctx.close()
})
test("carte en echec : fond de carte bloque, message et Reessayer", async ({ page }) => {
  await page.route("**/*.pmtiles", (r) => r.abort())
  await page.goto("/fr/")
  await expect(page.getByText("Chargement impossible")).toBeVisible({ timeout: 30_000 })
  await expect(page.getByRole("button", { name: "Réessayer" })).toBeVisible()
  await expect(page.getByRole("link", { name: "Retour à la carte" })).toBeVisible()
})
test("hors ligne : le bandeau apparait puis disparait au retour du reseau", async ({ page, context }) => {
  await page.goto("/fr/")
  await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
  await context.setOffline(true)
  await expect(page.getByText("Hors connexion.")).toBeVisible()
  await context.setOffline(false)
  await expect(page.getByText("Hors connexion.")).toHaveCount(0)
})
test("AC-08 : la fiche montre nom, categorie, sections, et dit clairement quand une information manque", async ({ page }) => {
  const url = await firstFicheUrl(page)
  await page.goto(url)
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  await expect(page.getByRole("heading", { name: "Horaires" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Y aller" })).toBeVisible()
  await expect(page.getByText(/non communiqués|Horaires non/i).first()).toBeVisible()
})
test("AC-14 : un favori garde sur la fiche est relu apres rechargement", async ({ page }) => {
  const url = await firstFicheUrl(page)
  await page.goto(url)
  const heart = page.locator(".fi-keep")
  await expect(heart).toHaveAttribute("aria-pressed", "false")
  await heart.tap()
  await expect(heart).toHaveAttribute("aria-pressed", "true")
  await page.reload()
  await expect(page.locator(".fi-keep")).toHaveAttribute("aria-pressed", "true")
})
test("AC-14 : le coeur de la liste de la carte suit le meme favori", async ({ page }) => {
  await page.goto("/fr/")
  await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
  await page.locator(".ag-listbtn").tap()
  const h = page.locator(".ag-row-heart").first()
  await h.tap()
  await expect(h).toHaveAttribute("aria-pressed", "true")
  await page.reload()
  await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
  await page.locator(".ag-listbtn").tap()
  await expect(page.locator(".ag-row-heart[aria-pressed=true]")).toHaveCount(1)
})
test("langues : la meme fiche existe dans les 7 langues, avec lang et dir corrects", async ({ page }) => {
  const url = await firstFicheUrl(page)
  const id = url.split("/").filter(Boolean).pop()!
  for (const [l, dir] of [["fr", "ltr"], ["en", "ltr"], ["de", "ltr"], ["ru", "ltr"], ["ar", "rtl"], ["zgh", "ltr"], ["pl", "ltr"]] as const) {
    const r = await page.goto(`/${l}/lieu/${id}/`)
    expect(r?.status(), l).toBe(200)
    await expect(page.locator("html")).toHaveAttribute("lang", l)
    await expect(page.locator("html")).toHaveAttribute("dir", dir)
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  }
})
test("RTL : aucune page principale ne deborde horizontalement en arabe", async ({ page }) => {
  for (const path of ["/ar/", "/ar/explorer/", "/ar/categories/", "/ar/plus/"]) {
    await page.goto(path)
    const over = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
    expect(over, path).toBe(false)
  }
})

for (const path of ["/fr/", "/ar/", "/fr/explorer/", "/fr/categories/", "/fr/plus/"]) {
  test(`contraste AA (axe-core, regle color-contrast) : ${path}`, async ({ page }) => {
    await page.goto(path)
    if (path === "/fr/" || path === "/ar/") await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
    const r = await new AxeBuilder({ page }).withRules(["color-contrast"]).exclude(".maplibregl-canvas").analyze()
    expect(r.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target.join(" ") + " | " + (n.any[0]?.message ?? "")) }))).toEqual([])
  })
}
