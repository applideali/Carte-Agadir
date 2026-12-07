import { expect, test } from "@playwright/test"

/** T2 "Recents" (go d'Ali du 7 dec) : les choix de recherche sont gardes sur l'appareil, sans compte. */

async function ready(page: import("@playwright/test").Page) {
  await page.goto("/fr/")
  await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
  await page.waitForTimeout(1200)
}

test("Recents : ouvrir un lieu depuis la recherche l'ajoute a la section, visible au focus, survit au rechargement", async ({ page }) => {
  await ready(page)
  const search = page.getByRole("searchbox")
  await search.fill("jardin")
  const first = page.getByRole("region", { name: "Résultats de recherche" }).getByRole("link").first()
  const name = (await first.locator(".ag-suggest-label").innerText()).trim()
  await first.click()
  await expect(page).toHaveURL(/\/fr\/lieu\//)
  await page.goBack()
  await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
  await page.getByRole("searchbox").focus()
  const panel = page.getByRole("region", { name: "Récents" })
  await expect(panel).toBeVisible()
  await expect(panel.locator(".ag-suggest-label").first()).toHaveText(name)
  // survit au rechargement
  await page.reload()
  await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
  await page.getByRole("searchbox").focus()
  await expect(page.getByRole("region", { name: "Récents" }).locator(".ag-suggest-label").first()).toHaveText(name)
})

test("Recents : sans historique, aucune section au focus ; la saisie seule n'enregistre rien", async ({ page }) => {
  await ready(page)
  const search = page.getByRole("searchbox")
  await search.focus()
  await expect(page.getByRole("region", { name: "Récents" })).toHaveCount(0)
  await search.fill("jardi")
  await search.press("Escape")
  await search.fill("")
  await search.focus()
  await expect(page.getByRole("region", { name: "Récents" })).toHaveCount(0)
})
