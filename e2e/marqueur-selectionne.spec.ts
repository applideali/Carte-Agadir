import { expect, test } from "@playwright/test"

/** U-52 / ADR Atlantic Modern : marqueur selectionne = meme couleur de categorie + contour Navy epais + halo. */
for (const lang of ["fr", "ar"]) {
  test(`marqueur selectionne (${lang}) : couleur de categorie gardee, contour Navy >= 4 px, halo`, async ({ page }) => {
    await page.goto(`/${lang}/`)
    await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
    await page.evaluate(() => (window as any).__map.jumpTo({ zoom: 15 }))
    await page.waitForSelector(".ag-marker", { timeout: 20_000 })
    const m = page.locator(".ag-marker").first()
    const before = await m.evaluate((e) => ({ bg: getComputedStyle(e).backgroundColor, bd: getComputedStyle(e).borderTopColor }))
    expect(before.bd).toBe("rgb(255, 255, 255)") // standard : contour blanc
    await m.dispatchEvent("click")
    await page.waitForSelector(".ag-marker.is-selected")
    await page.waitForTimeout(400)
    const s = await page.locator(".ag-marker.is-selected").first().evaluate((e) => { const c = getComputedStyle(e); return { bg: c.backgroundColor, bw: parseFloat(c.borderTopWidth), bc: c.borderTopColor, sh: c.boxShadow } })
    expect(s.bg).toBe(before.bg)
    expect(s.bc).toBe("rgb(18, 43, 58)")
    expect(s.bw).toBeGreaterThanOrEqual(4)
    expect(s.sh).not.toBe("none"); expect(s.sh).toMatch(/\d+px \d+px \d+px (\d+px)/) // halo (ombre etalee)
  })
}
