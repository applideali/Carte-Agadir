import { expect, test } from "@playwright/test"

/** G1 / F4.1 / AC-14 : ecran Favoris. Ajouter ou retirer un lieu, retrouver sa liste, sans compte. */

test("AC-14 : l'onglet Favoris ouvre l'ecran, vide au depart avec le mode d'emploi", async ({ page }) => {
  await page.goto("/fr/")
  await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
  await page.getByRole("navigation").getByRole("link", { name: "Favoris" }).tap()
  await expect(page).toHaveURL(/\/fr\/favoris\/$/)
  await expect(page.locator("h1")).toHaveText("Mes favoris (0)")
  await expect(page.getByText("Touchez le cœur sur une fiche")).toBeVisible()
})

test("AC-14 : garder deux lieux depuis leur fiche, les retrouver dans Mes favoris, survit au rechargement", async ({ page }) => {
  await page.goto("/fr/lieu/osm-10/")
  await page.waitForTimeout(1000)
  await page.getByRole("button", { name: "Garder" }).first().tap()
  await expect(page.getByRole("button", { name: "Gardé" }).first()).toBeVisible()
  await page.goto("/fr/lieu/osm-2/")
  await page.waitForTimeout(1000)
  await page.getByRole("button", { name: "Garder" }).first().tap()
  await expect(page.getByRole("button", { name: "Gardé" }).first()).toBeVisible()

  await page.goto("/fr/favoris/")
  await page.waitForTimeout(800)
  await expect(page.locator("h1")).toHaveText("Mes favoris (2)")
  const rows = page.locator(".fav-row")
  await expect(rows).toHaveCount(2)
  await expect(page.getByRole("link", { name: "Voir sur la carte" })).toHaveAttribute("href", "/fr/")

  // survit au rechargement (liste enregistree sur l'appareil)
  await page.reload()
  await page.waitForTimeout(800)
  await expect(page.locator("h1")).toHaveText("Mes favoris (2)")

  // une ligne ouvre la fiche
  await rows.first().tap()
  await expect(page).toHaveURL(/\/fr\/lieu\//)
})

test("AC-14 : retirer un lieu depuis sa fiche le fait disparaitre de Mes favoris", async ({ page }) => {
  await page.goto("/fr/lieu/osm-10/")
  await page.waitForTimeout(1000)
  await page.getByRole("button", { name: "Garder" }).first().tap()
  await page.goto("/fr/favoris/")
  await page.waitForTimeout(800)
  await expect(page.locator("h1")).toHaveText("Mes favoris (1)")
  await page.goto("/fr/lieu/osm-10/")
  await page.waitForTimeout(1000)
  await page.getByRole("button", { name: "Gardé" }).first().tap()
  await page.goto("/fr/favoris/")
  await page.waitForTimeout(800)
  await expect(page.locator("h1")).toHaveText("Mes favoris (0)")
})
