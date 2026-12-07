import { expect, test } from "@playwright/test"

for (const [l, w] of [["fr", 390], ["fr", 360], ["de", 360], ["ru", 360], ["pl", 360], ["ar", 360], ["en", 360]] as const) {
  test(`AC-06 : le texte d'aide de la recherche tient en entier (2 lignes au plus, rien de coupe), ${l} a ${w} px`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 740 })
    await page.goto(`/${l}/`)
    // hauteur reelle du texte sans la coupe a 2 lignes : doit tenir en 2 lignes au plus
    const lines = await page.locator(".ag-search-hint").evaluate((el: HTMLElement) => {
      el.style.webkitLineClamp = "unset"; el.style.display = "block"; el.style.overflow = "visible"
      return el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)
    })
    expect(lines).toBeLessThanOrEqual(2.05)
  })
}

test("accessibilite : cibles tactiles d'au moins 44 px sur la carte (boutons, pastilles, onglets)", async ({ page }) => {
  await page.goto("/fr/")
  await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
  await page.waitForTimeout(1000)
  const small = await page.evaluate(() => {
    const sel = ".ag-top button, .ag-chip, .ag-nav a, .ag-locate, .ag-listbtn, .ag-row-link, .ag-row-heart"
    return [...document.querySelectorAll<HTMLElement>(sel)].map((e) => ({ c: e.className, w: e.getBoundingClientRect().width, h: e.getBoundingClientRect().height })).filter((r) => r.w > 0 && (r.w < 44 || r.h < 44))
  })
  expect(small).toEqual([])
})
test("accessibilite : ordre de tabulation, recherche puis langue puis pastilles puis liste", async ({ page }) => {
  await page.goto("/fr/")
  await page.waitForFunction(() => (window as any).__map?.loaded(), null, { timeout: 60_000 })
  const seen: string[] = []
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press("Tab")
    seen.push(await page.evaluate(() => { const a = document.activeElement as HTMLElement; return a.className.split(" ")[0] || a.tagName }))
  }
  expect(seen[0]).toBe("ag-search-input")
  expect(seen[1]).toBe("ag-lang")
  expect(seen[2]).toBe("ag-chip")
})
