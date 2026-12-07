import { expect, test } from "@playwright/test"

test("AC-40 : l'onglet Explorer ouvre l'accueil aux quatre portes", async ({ page }) => {
  await page.goto("/fr/")
  await page.getByRole("navigation").getByRole("link", { name: "Explorer" }).tap()
  await expect(page).toHaveURL(/\/fr\/explorer\/$/)
  await expect(page.getByRole("heading", { name: "Découvrir Agadir" })).toBeVisible()
  await expect(page.getByText("Par où commencer ?")).toBeVisible()
})
test("AC-40 : quatre grandes portes, dans l'ordre du PRD, chacune avec sa phrase", async ({ page }) => {
  await page.goto("/fr/explorer/")
  const doors = page.locator(".door")
  await expect(doors).toHaveCount(4)
  const texts = await doors.allInnerTexts()
  expect(texts[0]).toContain("Autour de moi")
  expect(texts[0]).toContain("À moins de 15 min à pied")
  expect(texts[1]).toContain("Les incontournables")
  expect(texts[1]).toContain("Kasbah, promenade, souk")
  expect(texts[2]).toContain("Selon mes envies")
  expect(texts[2]).toContain("Plage, gastronomie, famille…")
  expect(texts[3]).toContain("Ma journée")
  expect(texts[3]).toContain("Circuits avec durée et étapes")
  for (const b of await doors.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))) expect(b).toBeGreaterThanOrEqual(44)
})
test("AC-40 : Autour de moi mene a la carte, Selon mes envies au choix de categorie", async ({ page }) => {
  await page.goto("/fr/explorer/")
  await page.locator(".door", { hasText: "Selon mes envies" }).tap()
  await expect(page).toHaveURL(/\/fr\/categories\/$/)
  await page.goto("/fr/explorer/")
  await page.locator(".door", { hasText: "Autour de moi" }).tap()
  await expect(page).toHaveURL(/\/fr\/$/)
})
test("AC-40 : les portes non construites (incontournables, ma journee) ne sont pas des liens vers du vide", async ({ page }) => {
  await page.goto("/fr/explorer/")
  for (const n of ["Les incontournables", "Ma journée"]) {
    const d = page.locator(".door", { hasText: n })
    await expect(d).toHaveAttribute("aria-disabled", "true")
    await expect(d).not.toHaveAttribute("href", /.+/)
  }
})
test("AC-40 : en arabe, accueil en rtl avec les quatre portes", async ({ page }) => {
  await page.goto("/ar/explorer/")
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl")
  await expect(page.locator(".door")).toHaveCount(4)
})
