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
  await page.waitForFunction(async () => !!(await caches.match("/fr/lieu/osm-2/")), null, { timeout: 15_000 })
  await context.setOffline(true)
  await page.goto("/fr/lieu/osm-9/").catch(() => {})
  await expect(page.locator("h1")).toHaveText("Hors ligne")
  await page.goto("/fr/lieu/osm-2/")
  await expect(page.locator("ul.fi-fields")).toHaveCount(1)
})

for (const lang of ["fr", "en", "ar", "de", "ru", "pl", "zgh"]) {
  test(`page de repli stylee (${lang}) : titre en grand, icone, bouton plein couleur primaire`, async ({ page }) => {
    await page.goto(`/${lang}/hors-ligne/`)
    const h1 = await page.locator("h1").evaluate((e) => parseFloat(getComputedStyle(e).fontSize))
    expect(h1).toBeGreaterThanOrEqual(22)
    await expect(page.locator("main svg").first()).toBeVisible()
    const btn = page.locator("a.fi-btn.fi-btn-primary")
    await expect(btn).toHaveAttribute("href", `/${lang}/`)
    expect(await btn.evaluate((e) => getComputedStyle(e).backgroundColor)).toBe("rgb(8, 127, 140)")
    expect(await btn.evaluate((e) => e.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44)
  })
}
test("page de repli : se recharge quand le reseau revient (web.dev offline-fallback-page)", async ({ page }) => {
  await page.goto("/fr/hors-ligne/")
  await page.evaluate(() => { (window as any).__reloaded = 0; window.addEventListener("beforeunload", () => { sessionStorage.setItem("reloaded", "1") }) })
  await page.evaluate(() => window.dispatchEvent(new Event("online")))
  await page.waitForFunction(() => sessionStorage.getItem("reloaded") === "1", null, { timeout: 5000 })
})
test("visuel page de repli fr/ar", async ({ page }) => {
  for (const lang of ["fr", "ar"]) {
    await page.goto(`/${lang}/hors-ligne/`)
    await expect(page).toHaveScreenshot(`hors-ligne-${lang}.png`, { animations: "disabled", maxDiffPixelRatio: 0.01 })
  }
})
