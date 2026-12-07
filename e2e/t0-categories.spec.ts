import { expect, test } from "@playwright/test"

test("T0 : toucher une categorie ouvre la carte filtree sur cette categorie (forme non ecrite au PRD)", async ({ page }) => {
  await page.goto("/fr/categories/")
  await page.getByRole("link", { name: /Restaurants/ }).tap()
  await expect(page).toHaveURL(/\/fr\/\?cat=restaurants$/)
  await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
  await expect(page.locator(".ag-chip[aria-pressed=true]")).toHaveCount(1)
  await expect(page.locator(".ag-chip[aria-pressed=true]")).toContainText("Restauration")
  await page.waitForTimeout(500)
  for (const t of await page.locator(".ag-row-sub").allInnerTexts()) expect(t).toContain("Restaurants")
})
test("T0 : Tout voir ouvre la carte avec tous les lieux, sans filtre", async ({ page }) => {
  await page.goto("/fr/categories/")
  await page.getByRole("link", { name: "Tout voir" }).tap()
  await expect(page).toHaveURL(/\/fr\/$/)
  await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
  await expect(page.locator(".ag-chip[aria-pressed=true]")).toHaveCount(0)
  await page.waitForTimeout(500)
  expect(await page.locator(".ag-row").count()).toBeGreaterThan(10)
})
test("T0 : une categorie inconnue dans le lien est ignoree (carte complete)", async ({ page }) => {
  await page.goto("/fr/?cat=nexiste-pas")
  await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
  await expect(page.locator(".ag-chip[aria-pressed=true]")).toHaveCount(0)
})
test("T0 : en arabe, les cartes de categories sont des liens rtl vers la carte filtree", async ({ page }) => {
  await page.goto("/ar/categories/")
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl")
  const first = page.locator(".t0-card a, a.t0-card").first()
  await expect(first).toHaveAttribute("href", /\/ar\/\?cat=/)
})
test("T0 : une categorie sans lieu (Pratique, 0 lieu) reste grisee et n'est pas un lien", async ({ page }) => {
  await page.goto("/fr/categories/")
  const card = page.locator(".t0-card", { hasText: "Pratique" })
  await expect(card).toHaveAttribute("aria-disabled", "true")
  await expect(card).not.toHaveAttribute("href", /.+/)
})
