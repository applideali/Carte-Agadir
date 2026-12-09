import { expect, test } from "@playwright/test"

test("fiche : un seul bloc .fi-fields (osm-2)", async ({ page }) => {
  await page.goto("/fr/lieu/osm-2/")
  await expect(page.locator("ul.fi-fields")).toHaveCount(1)
})
test("page de repli hors ligne servie en 7 langues", async ({ page }) => {
  for (const l of ["fr", "en", "ar", "de", "ru", "pl", "zgh"]) {
    const r = await page.goto(`/${l}/hors-ligne/`)
    expect(r?.status(), l).toBe(200)
  }
})

test("hors ligne : fiche jamais visitee = page de repli, fiche visitee = contenu", async ({ page, context }) => {
  await page.goto("/fr/")
  await page.evaluate(async () => { await navigator.serviceWorker.ready })
  await page.reload()
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 30_000 })
  await page.goto("/fr/lieu/osm-2/")
  await page.waitForTimeout(1500)
  await context.setOffline(true)
  await page.goto("/fr/lieu/osm-9/").catch(() => {})
  await expect(page.locator("h1")).toHaveText("Hors ligne")
  await page.goto("/fr/lieu/osm-2/")
  await expect(page.locator("ul.fi-fields")).toHaveCount(1)
})
