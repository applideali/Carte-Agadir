import { expect, test } from "@playwright/test"

/**
 * AC-23 : regression de la galerie avec une photo reelle (voie normale : donnee -> build -> page).
 * Une fiche avec photo doit hydrater sans erreur et montrer "k/N" + credit. Saute si aucun lieu du build n'a de photo.
 */
test("AC-23 : une fiche avec photo hydrate la galerie sans erreur et affiche le credit", async ({ page, request }) => {
  const id = process.env.E2E_PHOTO_PLACE ?? "x-demo-agadir-oufella"
  const res = await request.get(`/fr/lieu/${id}/`)
  test.skip(res.status() !== 200 || !(await res.text()).includes("gal-strip"), "aucun lieu avec photo dans ce build")
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(String(e)))
  await page.goto(`/fr/lieu/${id}/`)
  await expect(page.locator("[data-testid=gallery]")).toBeVisible()
  await expect(page.locator(".fi-credit")).toContainText("1/")
  await expect(page.locator(".fi-credit")).toContainText("Photo :")
  expect(errors).toEqual([])
})
