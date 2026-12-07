import { expect, test } from "@playwright/test"

/** Captures de non-regression : la zone de carte est masquee (tuiles et rendu GPU instables). Les references sont relues par un humain. */
const SIZES = [{ w: 390, h: 844 }, { w: 768, h: 1024 }, { w: 1280, h: 800 }]
for (const lang of ["fr", "ar"]) {
  for (const { w, h } of SIZES) {
    test(`visuel ${lang} ${w} : carte (zone de carte masquee)`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h })
      await page.goto(`/${lang}/`)
      await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
      await page.waitForTimeout(1200)
      await expect(page).toHaveScreenshot(`carte-${lang}-${w}.png`, { mask: [page.locator(".ag-map")], animations: "disabled", maxDiffPixelRatio: 0.01 })
    })
    test(`visuel ${lang} ${w} : fiche`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h })
      await page.goto(`/${lang}/lieu/osm-10/`)
      await expect(page).toHaveScreenshot(`fiche-${lang}-${w}.png`, { animations: "disabled", maxDiffPixelRatio: 0.01 })
    })
    test(`visuel ${lang} ${w} : explorer`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h })
      await page.goto(`/${lang}/explorer/`)
      await expect(page).toHaveScreenshot(`explorer-${lang}-${w}.png`, { animations: "disabled", maxDiffPixelRatio: 0.01 })
    })
  }
}
