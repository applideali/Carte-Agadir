import { expect, test } from "@playwright/test"

/** Lot 5 (guidelines 9 dec) : composants communs. Transitions courtes, etats focus/actif coherents Atlantic Blue, tailles tactiles. */
const ms = (d: string) => Math.max(...d.split(",").map((x) => parseFloat(x) * (x.includes("ms") ? 1 : 1000)))
for (const lang of ["fr", "ar"]) {
  test(`composants (${lang}) : pastilles, bouton liste, bouton position ont une transition courte (<= 200 ms)`, async ({ page }) => {
    await page.goto(`/${lang}/`)
    for (const sel of [".ag-chip", ".ag-listbtn", ".ag-locate"]) {
      const d = await page.locator(sel).first().evaluate((e) => getComputedStyle(e).transitionDuration)
      expect(ms(d), sel).toBeGreaterThan(0); expect(ms(d), sel).toBeLessThanOrEqual(200)
    }
  })
  test(`composants (${lang}) : barre de recherche, anneau Atlantic Blue au focus`, async ({ page }) => {
    await page.goto(`/${lang}/`)
    const bar = page.locator(".ag-search").first()
    await bar.click()
    const input = page.locator(".ag-search-input").first()
    if (await input.count()) await input.focus()
    await page.waitForTimeout(300) // fin de la transition 150 ms
    const sh = await bar.evaluate((e) => getComputedStyle(e).boxShadow)
    expect(sh).toContain("rgb(8, 127, 156)")
  })
  test(`composants (${lang}) : pastille au clavier, contour de focus Atlantic Blue visible`, async ({ page }) => {
    await page.goto(`/${lang}/`)
    await page.locator(".ag-chip").first().focus()
    await page.keyboard.press("Shift+Tab"); await page.keyboard.press("Tab")
    const o = await page.locator(".ag-chip").first().evaluate((e) => { const c = getComputedStyle(e); return { w: parseFloat(c.outlineWidth), col: c.outlineColor, st: c.outlineStyle } })
    expect(o.st).not.toBe("none"); expect(o.w).toBeGreaterThanOrEqual(2); expect(o.col).toBe("rgb(8, 127, 156)")
  })
}
