import { expect, test } from "@playwright/test"

const box = (page: import("@playwright/test").Page) => page.getByRole("searchbox")

test("AC-06 : moins de 3 caracteres, aucune suggestion", async ({ page }) => {
  await page.goto("/fr/")
  await box(page).fill("pl")
  await expect(page.getByRole("region", { name: "Résultats de recherche" })).toHaveCount(0)
})
test("AC-06 : 3 caracteres, les suggestions apparaissent en moins de 500 ms (emule)", async ({ page }) => {
  await page.goto("/fr/")
  await box(page).focus()
  await page.keyboard.type("pla")
  const t0 = Date.now()
  await expect(page.getByRole("region", { name: "Résultats de recherche" }).getByRole("link").first()).toBeVisible({ timeout: 500 })
  expect(Date.now() - t0).toBeLessThan(500)
})
test("AC-06 : toucher un resultat ouvre la fiche", async ({ page }) => {
  await page.goto("/fr/")
  await box(page).fill("jardin")
  const first = page.getByRole("region", { name: "Résultats de recherche" }).getByRole("link").first()
  await first.click()
  await expect(page).toHaveURL(/\/fr\/lieu\/[^/]+\/$/)
})
test("AC-06 : aucun resultat, message et bouton Effacer les filtres", async ({ page }) => {
  await page.goto("/fr/")
  await box(page).fill("zzzzzz")
  await expect(page.getByText("Aucun lieu ne correspond")).toBeVisible()
  await page.getByRole("button", { name: "Effacer les filtres" }).click()
  await expect(box(page)).toHaveValue("")
})
test("AC-06 : une categorie trouvee applique le filtre", async ({ page }) => {
  await page.goto("/fr/")
  await box(page).fill("plage")
  await page.getByRole("region", { name: "Résultats de recherche" }).getByRole("button").first().click()
  await expect(page.locator(".ag-chip[aria-pressed=true]")).toHaveCount(1)
})
test("AC-06 : en arabe, la saisie et les resultats sont en rtl", async ({ page }) => {
  await page.goto("/ar/")
  await expect(page.locator(".ag-app")).toHaveAttribute("dir", "rtl")
  await box(page).fill("agadir")
  await expect(page.getByRole("region", { name: "نتائج البحث" })).toBeVisible()
})
test("AC-06 : la croix d'effacement a une cible d'au moins 44 px et vide la saisie", async ({ page }) => {
  await page.goto("/fr/")
  await page.getByRole("searchbox").fill("plage")
  const clear = page.getByRole("button", { name: "Effacer la recherche" })
  const b = await clear.boundingBox()
  expect(b!.width).toBeGreaterThanOrEqual(44)
  expect(b!.height).toBeGreaterThanOrEqual(44)
  await clear.tap()
  await expect(page.getByRole("searchbox")).toHaveValue("")
})
