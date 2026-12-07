import { expect, test } from "@playwright/test"

test("F4.5 / AC-13 : les reglages retirent les favoris gardes sur l'appareil", async ({ page }) => {
  await page.goto("/fr/lieu/osm-10/")
  await page.waitForTimeout(1000)
  await page.getByRole("button", { name: "Garder" }).first().tap()
  await expect(page.getByRole("button", { name: "Gardé" }).first()).toBeVisible()
  await page.goto("/fr/plus/")
  const clear = page.getByRole("button", { name: /Retirer mes favoris/ })
  await expect(clear).toBeVisible()
  await clear.click()
  await expect(page.getByText("Aucun favori enregistré")).toBeVisible()
  await page.goto("/fr/favoris/")
  await expect(page.getByRole("heading", { name: "Mes favoris (0)" })).toBeVisible()
})
